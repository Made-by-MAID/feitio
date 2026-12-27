/**
 * The React port in a real browser: the page is rendered on the server, hydrated (with no mismatch),
 * and each behavior the hooks wire is driven as a person would: the Menu with the keyboard, the
 * Switch's words, the SegmentedControl, AM/PM, a Notice closing and shown from code, the Dialog's
 * typed word, the FilterField, the Textarea's counter, a StatusOverlay driven by state, a
 * ScheduleCalendar moving through time, a DataTable's selection, Toasts from state, the
 * RichTextEditor's onChange, the ChatComposer's onSend, a ProposalCard's onAccept, and the
 * components for choosing from many (Combobox, MultiSelector, CheckboxTree, ReorderableChecklist).
 */
import { join } from 'node:path';
import { chromium } from 'playwright';
import { renderToString } from 'react-dom/server';
import { App } from './app.tsx';

const core = join(import.meta.dir, '..', '..', 'core');
const built = await Bun.build({
  entrypoints: [join(import.meta.dir, 'client.tsx')],
  target: 'browser',
});
if (!built.success) throw new Error(built.logs.join('\n'));
const script = await built.outputs[0]?.text();
const html = `<!doctype html><html lang="pt"><head><meta charset="utf-8"><title>Feitio React</title>
<link rel="stylesheet" href="/feitio/css/feitio.css"></head>
<body><div id="app">${renderToString(<App />)}</div><script type="module" src="/client.js"></script></body></html>`;

const server = Bun.serve({
  port: 0,
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === '/') return new Response(html, { headers: { 'content-type': 'text/html' } });
    // No icon: the browser asks for one anyway, and a 404 would read as a failure.
    if (path === '/favicon.ico') return new Response(null, { status: 204 });
    if (path === '/client.js')
      return new Response(script, { headers: { 'content-type': 'text/javascript' } });
    const file = Bun.file(join(core, path.replace(/^\/feitio\//, '')));
    return (await file.exists()) ? new Response(file) : new Response('not found', { status: 404 });
  },
});

const problems: string[] = [];
function check(condition: boolean, what: string): void {
  if (!condition) problems.push(what);
}

const browser = await chromium.launch(
  process.env.SHOT_BROWSER ? { executablePath: process.env.SHOT_BROWSER } : {},
);
const page = await browser.newPage();
page.on('pageerror', (error) => problems.push(`script error: ${error.message}`));
page.on('console', (message) => {
  if (message.type() === 'error') problems.push(`console: ${message.text()}`);
});
await page.goto(`http://localhost:${server.port}/`);
await page.waitForTimeout(300);
const hydration = await page.evaluate(
  () => (window as Window & { hydrationErrors?: string[] }).hydrationErrors ?? [],
);
check(hydration.length === 0, `hydration: ${hydration.join(' | ')}`);

// Menu: opens on click, the current item takes the focus, the arrows move it.
await page.click('.feitio-menu > button');
await page.waitForTimeout(100);
check(
  (await page.getAttribute('.feitio-menu > button', 'aria-expanded')) === 'true',
  'Menu: aria-expanded',
);
check(
  (await page.evaluate(() => document.activeElement?.textContent)) === 'Português',
  'Menu: focus on the current item',
);
await page.keyboard.press('ArrowDown');
check(
  (await page.evaluate(() => document.activeElement?.textContent)) === 'English',
  'Menu: ArrowDown moves the focus',
);
await page.keyboard.press('Escape');

// Switch: says its state in words.
await page.click('.feitio-switch input');
check((await page.textContent('.feitio-switch .state')) === 'Ligado', 'Switch: says Ligado');

// SegmentedControl: marks the choice, and onChange reaches React state.
await page.click('.feitio-segmented button:nth-child(2)');
check(
  (await page.getAttribute('.feitio-segmented button:nth-child(2)', 'aria-pressed')) === 'true',
  'SegmentedControl: aria-pressed',
);
check((await page.textContent('#view')) === 'Grade', 'SegmentedControl: onChange');

// TimeInput: AM/PM swaps.
await page.click('.feitio-time-field .period');
check((await page.textContent('.feitio-time-field .period')) === 'PM', 'TimeInput: AM becomes PM');

// Notice: the close button closes it; useNotices().show brings a hidden one in.
await page.click('#closable .close');
await page.waitForTimeout(900);
check(
  await page.evaluate(() => document.getElementById('closable')?.hidden === true),
  'Notice: closes',
);
await page.click('#show');
await page.waitForTimeout(200);
check(
  await page.evaluate(() => document.getElementById('saved')?.hidden === false),
  'Notice: show()',
);

// Dialog: the opener opens it, and the danger button waits for the typed word.
await page.click('[data-open-dialog="erase"]');
check(
  await page.evaluate(() => (document.getElementById('erase') as HTMLDialogElement).open),
  'Dialog: opens',
);
const danger = '#erase [data-variant="danger"]';
check(await page.isDisabled(danger), 'Dialog: danger starts off');
await page.fill('#erase-word', 'APAGAR');
check(!(await page.isDisabled(danger)), 'Dialog: the word turns it on');
await page.click('#erase [value="cancel"]');

// FilterField: filters the list and counts what is left.
await page.fill('#filter', 'ma');
await page.waitForTimeout(100);
check(
  (await page.evaluate(
    () =>
      [...document.querySelectorAll('#fruits li')].filter((li) => !(li as HTMLElement).hidden)
        .length,
  )) === 2,
  'FilterField: filters',
);
check((await page.textContent('[data-count="fruits"]')) === '2 / 3', 'FilterField: counts');

// Textarea: the counter follows the text; past the limit it says how many too many, never cutting.
await page.fill('#post', 'Hello');
check((await page.textContent('#post-count')) === '5 / 5', 'Textarea: counts');
await page.fill('#post', 'Hello, world');
check((await page.textContent('#post-count')) === '7 a mais', 'Textarea: says how many too many');
check(
  (await page.getAttribute('#post', 'aria-invalid')) === 'true',
  'Textarea: invalid past the limit',
);
check((await page.inputValue('#post')) === 'Hello, world', 'Textarea: the text was cut');

// StatusOverlay: driven by React state.
await page.click('#save');
check(
  (await page.getAttribute('.feitio-status-host', 'data-state')) === 'ok',
  'StatusOverlay: state',
);
check((await page.textContent('.feitio-status .label')) === 'Salvo', 'StatusOverlay: label');

// ScheduleCalendar: moves itself through time and between views, and tells onNavigate first.
const range = async () => (await page.textContent('#agenda .range')) ?? '';
const home = await range();
await page.click('#agenda [data-go="later"]');
await page.waitForTimeout(150);
check((await page.textContent('#moved')) === 'later 2026-12-27', 'ScheduleCalendar: onNavigate');
check((await range()) !== home, 'ScheduleCalendar: Later moves the range');
check(
  (await page.locator('#agenda [data-go="today"]').count()) === 1,
  'ScheduleCalendar: Back to today away from today',
);
await page.click('#agenda [data-go="today"]');
await page.waitForTimeout(150);
check((await range()) === home, 'ScheduleCalendar: Back to today comes home');
check(
  (await page.evaluate(() => document.activeElement?.getAttribute('data-go'))) === 'later',
  'ScheduleCalendar: the focus goes to Later',
);
await page.click('#agenda .feitio-segmented button:nth-child(2)');
await page.waitForTimeout(150);
check(
  (await page.locator('#agenda table.month td[aria-current="date"] .chip').count()) === 1,
  'ScheduleCalendar: the month, with today and its item',
);
check(
  (await page.getAttribute('#agenda .feitio-segmented button:nth-child(2)', 'aria-pressed')) ===
    'true',
  'ScheduleCalendar: the switch shows the month',
);

// DataTable: a row box brings the bar and reaches onSelectionChange; the page offers the whole list.
await page.check('#posts td.select input[value="p2"]');
await page.waitForTimeout(100);
check((await page.textContent('#posts .selection .count')) === '1 posts', 'DataTable: the count');
check((await page.textContent('#selected')) === 'p2', 'DataTable: onSelectionChange');
await page.check('#posts th.select input');
await page.click('#posts .selection .all');
await page.waitForTimeout(100);
check((await page.textContent('#selected')) === 'all', 'DataTable: select all');
await page.click('#posts .selection .clear');
await page.waitForTimeout(100);
check(
  (await page.textContent('#selected')) === 'none',
  `DataTable: clear (${await page.textContent('#selected')})`,
);

// Toast from state: rendered in its stack it arrives; a fourth pushes the oldest out, and onClose
// takes it out of the state.
for (let n = 0; n < 4; n += 1) await page.click('#alert');
await page.waitForTimeout(900);
check(
  (await page.locator('.feitio-toasts .feitio-toast').count()) === 3,
  `Toast: ${await page.locator('.feitio-toasts .feitio-toast').count()} in the stack instead of 3`,
);
check((await page.locator('#toast-1').count()) === 0, 'Toast: the oldest stayed');
await page.click('#toast-4 .close');
await page.waitForTimeout(900);
check((await page.locator('#toast-4').count()) === 0, 'Toast: onClose did not take it out');

// RichTextEditor: typing reaches onChange as Markdown.
await page.evaluate(() => {
  const area = document.getElementById('rte-area');
  if (!area) return;
  area.focus();
  getSelection()?.selectAllChildren(area);
  getSelection()?.collapseToEnd();
});
await page.keyboard.type(' e mais');
await page.waitForTimeout(100);
check(
  (await page.textContent('#notes')) === 'Uma **nota** aqui e mais',
  `RichTextEditor: onChange got "${await page.textContent('#notes')}"`,
);

// ChatComposer: Enter sends through onSend, and the field empties once it resolves.
await page.fill('#cc-text', 'Oi');
await page.press('#cc-text', 'Enter');
await page.waitForTimeout(100);
check((await page.textContent('#sent')) === 'Oi', 'ChatComposer: onSend');
check((await page.inputValue('#cc-text')) === '', 'ChatComposer: the field did not empty');

// ProposalCard, inside a ChatThread: Accept reaches onAccept once.
await page.click('#pc [data-decide="accept"]');
await page.waitForTimeout(100);
check((await page.textContent('#decided')) === 'aceita', 'ProposalCard: onAccept');

// Combobox: typing filters, Enter picks, and onChange reaches React state.
await page.fill('#source', 'lob');
await page.keyboard.press('Enter');
check((await page.inputValue('#source')) === 'Lobsters', 'Combobox: Enter picks');
await page
  .waitForFunction(
    () => document.getElementById('source-value')?.textContent === 'Lobsters',
    null,
    {
      timeout: 2000,
    },
  )
  .catch(() => undefined);
check((await page.textContent('#source-value')) === 'Lobsters', 'Combobox: onChange');

// Combobox with onSearch: the answer shows in the list.
await page.fill('#find', 'mac');
await page.waitForTimeout(100);
check(
  (await page.textContent('#find-list [role="option"]')) === 'Post sobre mac',
  'Combobox: onSearch fills the list',
);
await page.keyboard.press('Escape');

// MultiSelector: a pick adds a tag, value and onChange in React state re-render nothing twice.
await page.fill('#tags', '#home');
await page.keyboard.press('Enter');
check(
  (await page.locator('.picks > li').allTextContents()).join(' ') === '#tdd #homelab',
  'MultiSelector: the tag is added once',
);
await page
  .waitForFunction(
    () => document.getElementById('tags-value')?.textContent === '#tdd #homelab',
    null,
    { timeout: 2000 },
  )
  .catch(() => undefined);
check((await page.textContent('#tags-value')) === '#tdd #homelab', 'MultiSelector: onChange');
await page.keyboard.press('Backspace');
check((await page.locator('.picks > li').count()) === 1, 'MultiSelector: Backspace removes');
await page.keyboard.press('Escape');

// CheckboxTree: the group checks all of it, and onChange says so.
await page.check('#perms input[data-group]');
await page.waitForTimeout(100);
check((await page.textContent('#perms-value')) === 'ler aprovar', 'CheckboxTree: onChange');

// ReorderableChecklist: Space and an arrow move the row, said, and onChange has the order.
await page.focus('#cols li[data-id="etapa"] .handle');
await page.keyboard.press('Space');
await page.keyboard.press('ArrowUp');
await page.waitForTimeout(100);
check((await page.textContent('#cols-value')) === 'etapa post', 'ReorderableChecklist: onChange');
check(
  (await page.textContent('#cols [role="status"]')) === 'Etapa, 1 de 2',
  'ReorderableChecklist: the move is said',
);

await browser.close();
server.stop();
if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'));
  process.exit(1);
}
console.log('React in the browser: hydration and every behavior work');
