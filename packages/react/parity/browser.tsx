/**
 * The React port in a real browser: the page is rendered on the server, hydrated (with no mismatch),
 * and each behavior the hooks wire is driven as a person would: the Menu with the keyboard, the
 * Switch's words, the SegmentedControl, AM/PM, a Notice closing and shown from code, the Dialog's
 * typed word, the FilterField, the Textarea's counter, the dates, the number, the code, the cards,
 * the copy button, a StatusOverlay driven by state and a ScheduleCalendar moving through time.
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

await browser.close();
server.stop();
if (problems.length) {
  console.error(problems.map((p) => `✗ ${p}`).join('\n'));
  process.exit(1);
}
console.log('React in the browser: hydration and every behavior work');
