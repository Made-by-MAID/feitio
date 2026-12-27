/**
 * The React port in a real browser: the page is rendered on the server, hydrated (with no mismatch),
 * and each behavior the hooks wire is driven as a person would: the Menu with the keyboard, the
 * Switch's words, the SegmentedControl, AM/PM, a Notice closing and shown from code, the Dialog's
 * typed word, the FilterField, the Textarea's counter, a StatusOverlay driven by state, a
 * ScheduleCalendar moving through time, a DataTable's selection, Toasts from state, the
 * RichTextEditor's onChange, the MarkdownEditor's onChange, the NetworkGraph's onPick, the ChatComposer's onSend, a ProposalCard's onAccept, and the
 * components for choosing from many (Combobox, MultiSelector, CheckboxTree, ReorderableChecklist),
 * the dates, the number, the code, the cards, the copy button, the FileInput's checks, the InfoTip,
 * the Tree and a Heatmap's cell. Then a page React rendered on the server and never hydrates, with
 * only the vanilla behaviors: a closed Tree folder, and one inside it, open and show their rows.
 */
import { join } from 'node:path';
import { chromium } from 'playwright';
import { renderToString } from 'react-dom/server';
import { Tree } from '../src/Tree.tsx';
import { App } from './app.tsx';

const core = join(import.meta.dir, '..', '..', 'core');
const built = await Bun.build({
  entrypoints: [join(import.meta.dir, 'client.tsx')],
  target: 'browser',
});
if (!built.success) throw new Error(built.logs.join('\n'));
const script = await built.outputs[0]?.text();
const vanillaBuilt = await Bun.build({
  entrypoints: [join(import.meta.dir, 'vanilla-client.ts')],
  target: 'browser',
});
if (!vanillaBuilt.success) throw new Error(vanillaBuilt.logs.join('\n'));
const vanillaScript = await vanillaBuilt.outputs[0]?.text();
const staticHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Feitio, server only</title>
<link rel="stylesheet" href="/feitio/css/feitio.css"></head>
<body>${renderToString(
  <Tree
    id="ssr"
    label="Memory"
    nodes={[
      {
        id: 'career',
        name: 'career/',
        children: [
          {
            id: 'linkedin',
            name: 'linkedin/',
            children: [
              { id: 'posts', name: 'posts.md', href: '#posts' },
              { id: 'old', name: 'old/', children: [{ id: 'first', name: 'first.md' }] },
            ],
          },
          { id: 'cv', name: 'cv.md' },
        ],
      },
      { id: 'readme', name: 'README.md' },
    ]}
  />,
)}<script type="module" src="/vanilla.js"></script></body></html>`;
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
    if (path === '/static')
      return new Response(staticHtml, { headers: { 'content-type': 'text/html' } });
    if (path === '/vanilla.js')
      return new Response(vanillaScript, { headers: { 'content-type': 'text/javascript' } });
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
const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
const page = await context.newPage();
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

// DateInput: typing gets the slashes, the value reaches React; the Calendar picks with the keys.
await page.locator('#publish').pressSequentially('18122026');
check((await page.inputValue('#publish')) === '18/12/2026', 'DateInput: the slashes');
await page.waitForTimeout(100);
check((await page.textContent('#day')) === '2026-12-18', 'DateInput: onChange');
check(
  (await page.textContent('.feitio-date-input:has(#publish) .weekday')) === 'Sexta-feira',
  'DateInput: the weekday said back',
);
await page.click('.feitio-date-input:has(#publish) .pick');
await page.waitForTimeout(100);
check(
  (await page.evaluate(() => document.activeElement?.getAttribute('data-day'))) === '2026-12-18',
  'Calendar: opens with the focus on the pick',
);
await page.keyboard.press('ArrowRight');
await page.keyboard.press('Enter');
await page.waitForTimeout(100);
check((await page.inputValue('#publish')) === '19/12/2026', 'Calendar: Enter picks');
check(
  (await page.evaluate(() => document.activeElement?.id)) === 'publish',
  'Calendar: the focus goes back to the field',
);

// DateRangeInput: both ends reach React; the days are counted.
await page.locator('#period-from').pressSequentially('18122026');
await page.locator('#period-to').pressSequentially('23122026');
await page.waitForTimeout(100);
check((await page.textContent('#range')) === '2026-12-18..2026-12-23', 'DateRangeInput: onChange');
check((await page.textContent('#period .days')) === '6 dias', 'DateRangeInput: counts the days');

// NumberInput: written back the Brazilian way when left.
await page.fill('#amount', '1250,5');
await page.press('#amount', 'Tab');
await page.waitForTimeout(100);
check((await page.inputValue('#amount')) === '1.250,50', 'NumberInput: the number in shape');
check((await page.textContent('#amount-value')) === '1250.5', 'NumberInput: onChange');

// OtpField: a pasted code fills every box and completes.
await page.click('#code');
await page.keyboard.insertText('481902');
await page.waitForTimeout(100);
check(
  (await page.evaluate(() =>
    [...document.querySelectorAll('.feitio-otp .box')].map((b) => b.textContent).join(''),
  )) === '481902',
  'OtpField: the boxes',
);
check((await page.textContent('#code-value')) === '481902', 'OtpField: onComplete');

// Radios cards in a row: the button picks its card.
await page.click('.feitio-choice-card [data-pick]');
await page.waitForTimeout(100);
check((await page.textContent('#text-value')) === 'b', 'Radios card: the button picks');
check(
  await page.isVisible('.feitio-choice-card .follow .feitio-fieldset'),
  'Radios card: the follow-up shows on the picked card',
);

// Button copy: copies and says so for two seconds.
await page.click('[data-copy-from="link"]');
await page.waitForTimeout(100);
check(
  (await page.evaluate(() => navigator.clipboard.readText())) === 'maid.bymaid.com/p/42',
  'Button copy: copies',
);
check((await page.textContent('[data-copy-status]')) === 'Copiado', 'Button copy: says Copiado');

// FileInput: the good file reaches onSelect; the others say their name and why.
await page.setInputFiles('#pictures', [
  { name: 'art.png', mimeType: 'image/png', buffer: Buffer.from('png') },
  { name: 'banner.gif', mimeType: 'image/gif', buffer: Buffer.from('gif') },
  { name: 'huge.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(4096) },
]);
await page.waitForTimeout(100);
check((await page.textContent('#chosen')) === 'art.png', 'FileInput: onSelect gets the good file');
check(
  (await page.locator('.feitio-file-input .refused .feitio-error-message').allTextContents()).join(
    ' | ',
  ) === '“banner.gif” não entrou: use PNG, JPG. | “huge.jpg” não entrou: passa de 1 KB.',
  `FileInput: the refusals say "${(await page.locator('.feitio-file-input .refused').textContent()) ?? ''}"`,
);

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

// MarkdownEditor: "[[" and Enter write a relative link, and onChange gets the text byte for byte.
await page.focus('#mde');
await page.evaluate(() => {
  const field = document.getElementById('mde') as HTMLTextAreaElement | null;
  field?.setSelectionRange(field.value.length, field.value.length);
});
await page.keyboard.type(' [[ru');
await page.keyboard.press('Enter');
await page.waitForTimeout(100);
check(
  (await page.textContent('#note')) === JSON.stringify('# Nota [rules](../career/rules.md)'),
  `MarkdownEditor: onChange got ${await page.textContent('#note')}`,
);

// NetworkGraph: Tab into the drawing and Enter picks; onPick reaches React state.
await page.focus('#ng canvas');
await page.keyboard.press('Enter');
await page.waitForTimeout(100);
check((await page.textContent('#picked-node')) !== '', 'NetworkGraph: onPick');
await page.keyboard.press('Escape');
await page.waitForTimeout(100);
check((await page.textContent('#picked-node')) === '', 'NetworkGraph: Esc did not unpick');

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

// InfoTip: the keyboard's focus opens it at once, Esc closes it and the focus stays; the pointer
// resting opens it after a moment; only one open at a time.
await page.focus('[aria-describedby="tip-a"]');
await page.waitForTimeout(50);
check(await page.isVisible('#tip-a'), 'InfoTip: the focus does not open it');
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
check(!(await page.isVisible('#tip-a')), 'InfoTip: Esc does not close it');
check(
  (await page.evaluate(() => document.activeElement?.getAttribute('aria-describedby'))) === 'tip-a',
  'InfoTip: Esc moved the focus',
);
await page.hover('[aria-describedby="tip-b"]');
await page.waitForTimeout(500);
check(await page.isVisible('#tip-b'), 'InfoTip: the pointer resting does not open it');
check(!(await page.isVisible('#tip-a')), 'InfoTip: two open at once');
await page.mouse.move(0, 0);
await page.waitForTimeout(1500);
check(
  !(await page.isVisible('#tip-b')),
  'InfoTip: it does not close a second after the pointer leaves',
);

// Tree: the arrows open a closed folder (React draws its items), Enter picks an item (onSelect),
// and a new filter draws only what matches.
await page.focus('#mem [data-id="fluxo"]');
await page.keyboard.press('ArrowUp');
await page.keyboard.press('ArrowRight');
await page.waitForTimeout(100);
check((await page.textContent('#opened')) === 'done true', 'Tree: onToggle');
check(
  (await page.locator('#mem [data-id="old"]').count()) === 1,
  'Tree: the open folder draws its items',
);
await page.keyboard.press('ArrowDown');
await page.keyboard.press('Enter');
await page.waitForTimeout(100);
check((await page.textContent('#picked')) === 'old', 'Tree: onSelect');
await page.keyboard.press('ArrowLeft');
await page.keyboard.press('ArrowLeft');
await page.waitForTimeout(100);
check(
  (await page.locator('#mem [data-id="old"]').count()) === 0,
  'Tree: a closed folder draws nothing',
);
check(
  (await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.id)) ===
    'done',
  'Tree: closing a folder keeps the focus on it',
);
// Tree, hydrated: a folder whose items the server kept in a template opens with React's rows only.
await page.click('#mem [data-id="career"]');
await page.waitForTimeout(100);
check(
  (await page.locator('#mem [data-id="cv"]').count()) === 1 &&
    (await page.locator('#mem [data-id="career"] + [role="group"] > template').count()) === 0,
  'Tree, hydrated: an opened folder draws its items once',
);

await page.click('#tree-filter');
await page.waitForTimeout(100);
check(
  (
    await page
      .locator('#mem [role="treeitem"]')
      .evaluateAll((rows) => rows.map((r) => (r as HTMLElement).dataset.id))
  ).join(' ') === 'career cv',
  'Tree: the filter draws only what matches',
);

// Heatmap: a cell that is a button tells onCell.
await page.click('#hm button[data-action="see"]');
await page.waitForTimeout(100);
check((await page.textContent('#cell')) === '6', 'Heatmap: onCell');

// Tree, rendered on the server and never hydrated: the vanilla behavior brings a closed folder's
// rows in from its template, with a click and with the keyboard, a nested folder included.
const ssr = await context.newPage();
ssr.on('pageerror', (error) => problems.push(`server-only page: ${error.message}`));
await ssr.goto(`http://localhost:${server.port}/static`);
await ssr.waitForTimeout(200);
async function inSight(): Promise<string> {
  return (
    await ssr
      .locator('#ssr [role="treeitem"]:visible')
      .evaluateAll((rows) => rows.map((r) => (r as HTMLElement).dataset.id))
  ).join(' ');
}
check(
  (await inSight()) === 'career readme',
  `Tree, server only: closed at first (${await inSight()})`,
);
await ssr.click('#ssr [data-id="career"]');
await ssr.waitForTimeout(100);
check(
  (await inSight()) === 'career linkedin cv readme',
  `Tree, server only: a click opens a closed folder (${await inSight()})`,
);
await ssr.focus('#ssr [data-id="linkedin"]');
await ssr.keyboard.press('ArrowRight');
await ssr.waitForTimeout(100);
check(
  (await inSight()) === 'career linkedin posts old cv readme',
  `Tree, server only: → opens a nested folder (${await inSight()})`,
);
await ssr.keyboard.press('ArrowDown');
await ssr.keyboard.press('ArrowDown');
await ssr.keyboard.press('Enter');
await ssr.waitForTimeout(100);
check(
  (await inSight()) === 'career linkedin posts old first cv readme',
  `Tree, server only: Enter opens a folder inside it (${await inSight()})`,
);
await ssr.keyboard.press('ArrowLeft');
await ssr.waitForTimeout(100);
check(
  (await inSight()) === 'career linkedin posts old cv readme' &&
    (await ssr.getAttribute('#ssr [data-id="old"]', 'aria-expanded')) === 'false',
  'Tree, server only: ← closes it again',
);
await ssr.keyboard.press('ArrowRight');
await ssr.waitForTimeout(100);
check(
  (await ssr.locator('#ssr [data-id="first"]').count()) === 1,
  'Tree, server only: opening it again does not draw its rows twice',
);

await browser.close();
server.stop();
if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'));
  process.exit(1);
}
console.log('React in the browser: hydration and every behavior work');
