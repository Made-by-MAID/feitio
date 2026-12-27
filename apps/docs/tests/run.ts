/**
 * The documentation site in a real browser, as a person uses it. For every page in every language:
 * no broken request or script error, no axe violation by day (every rule) and no contrast failure at
 * night (axe's color-contrast: only the colors change at night), no sideways scroll on a phone. Then each component's behavior: the playground, the Notice's close and time, the language
 * Menu with the keyboard, the rich text editor, the diff and the chat. Screenshots go to tests/screenshots/ for a human to look at.
 * Run with `bun run test:docs` (it builds the site first).
 */
import { mkdir, readdir, readFile } from 'node:fs/promises';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { parseHTML } from 'linkedom';
import { chromium, type Page } from 'playwright';
import { INLINE_STYLE_ALLOWED } from '../../../packages/react/parity/cases.ts';
import { fitView } from '../../../packages/vanilla/src/graph/calculations/graph-view.ts';
import { inkPastBorder } from './calculations/ink-past-border.ts';

type AxeResults = { violations: { id: string; help: string; nodes: { target: string[] }[] }[] };

const repo = join(import.meta.dir, '..', '..', '..');
const dist = join(import.meta.dir, '..', 'dist');
const shots = join(import.meta.dir, 'screenshots');
const axeSource = await readFile(join(repo, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
const LOCALES = ['pt', 'en', 'es', 'fr', 'de'];
const content = join(import.meta.dir, '..', 'src', 'content');
const drafts = [
  ...JSON.parse(await readFile(join(content, 'drafts.json'), 'utf8')),
  // More pages, one file per set of components.
  ...(
    await Promise.all(
      (
        await readdir(join(content, 'drafts'))
      )
        .filter((file) => file.endsWith('.json'))
        .sort()
        .map(async (file) => JSON.parse(await readFile(join(content, 'drafts', file), 'utf8'))),
    )
  ).flat(),
] as { slug: string }[];
const areas = JSON.parse(
  await readFile(join(import.meta.dir, '..', 'src', 'content', 'areas.json'), 'utf8'),
) as { pages: { area: string; slug: string }[] };
const PAGES = [
  '',
  ...drafts.map((d) => `components/${d.slug}/`),
  ...areas.pages.map((p) =>
    p.area === 'components' && p.slug === 'index' ? 'components/' : `${p.area}/${p.slug}/`,
  ),
].filter(
  (p) => !process.env.PAGES || process.env.PAGES.split(',').some((only) => p.includes(only)),
);

const core = join(repo, 'packages', 'core');
const parityFile = Bun.file(join(dist, 'parity.json'));
const parity = (await parityFile.exists())
  ? ((await parityFile.json()) as Record<string, string>)
  : {};

/**
 * A page with some components as the Astro components render them (the parity cases), Feitio's own
 * CSS and fonts, and a Content Security Policy that forbids inline styles and scripts, like a
 * consumer's strict page. Nothing on it may need a style attribute to look right.
 */
function fixture(ids: string[], mode: string): Response {
  const body = ids
    .map((id) => `<div class="fixture" data-case="${id}">${parity[id] ?? ''}</div>`)
    .join('');
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Fixture</title><link rel="stylesheet" href="/core/css/fonts.css"><link rel="stylesheet" href="/core/css/feitio.css"><link rel="stylesheet" href="/fixture.css"><body class="feitio-root" data-theme="casa" data-mode="${mode}">${body}</body></html>`;
  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-security-policy': "default-src 'self'; style-src 'self'; script-src 'none'",
    },
  });
}
const FIXTURE_CSS = `body { margin: 0; padding: var(--feitio-space-4); background: var(--feitio-color-surface); color: var(--feitio-color-text); }
.fixture { display: inline-block; margin: var(--feitio-space-2); vertical-align: top; }
.fixture:has(.feitio-heatmap, .feitio-masonry, .feitio-app) { display: block; }`;

const server = Bun.serve({
  port: 0,
  async fetch(request) {
    const url = new URL(request.url);
    const path = decodeURIComponent(url.pathname);
    if (path === '/fixture')
      return fixture(
        (url.searchParams.get('ids') ?? '').split(','),
        url.searchParams.get('mode') ?? 'light',
      );
    if (path === '/fixture.css')
      return new Response(FIXTURE_CSS, { headers: { 'content-type': 'text/css' } });
    if (path.startsWith('/core/')) {
      const file = Bun.file(join(core, path.slice('/core/'.length)));
      return (await file.exists())
        ? new Response(file)
        : new Response('not found', { status: 404 });
    }
    const file = Bun.file(join(dist, path.endsWith('/') ? `${path}index.html` : path));
    return (await file.exists()) ? new Response(file) : new Response('not found', { status: 404 });
  },
});
const origin = `http://localhost:${server.port}`;
const problems: string[] = [];

function check(condition: boolean, what: string): void {
  if (!condition) problems.push(what);
}

/** axe on the page: every rule, or only color contrast (the night run: only colors change). */
async function axe(page: Page, state: string, contrastOnly = false): Promise<void> {
  if ((await page.evaluate('typeof axe')) === 'undefined')
    await page.addScriptTag({ content: axeSource });
  const options = contrastOnly ? "{ runOnly: { type: 'rule', values: ['color-contrast'] } }" : '{}';
  const results = (await page.evaluate(`axe.run(document, ${options})`)) as AxeResults;
  for (const violation of results.violations) {
    const where = violation.nodes.map((node) => node.target.join(' ')).join(', ');
    problems.push(`${state}: ${violation.id} (${violation.help}) at ${where}`);
  }
}

/**
 * Reports what goes wrong on a page under its name. A page that is reused for many URLs passes the
 * name as a function, read when each event happens; a request is reported under the URL it was made
 * for, and one that a new navigation cut short (net::ERR_ABORTED) belongs to the page left behind.
 */
function watch(page: Page, state: string | (() => string)): void {
  const name = typeof state === 'string' ? () => state : state;
  const madeFor = new WeakMap<object, string>();
  page.on('pageerror', (error) => problems.push(`${name()}: script error: ${error.message}`));
  page.on('requestfailed', (request) => {
    const when = madeFor.get(request) ?? name();
    if (request.failure()?.errorText === 'net::ERR_ABORTED' && when !== name()) return;
    problems.push(`${when}: failed request ${request.url()}`);
  });
  // Nothing goes to anyone else: no fonts, scripts or images from another site (privacy).
  page.on('request', (request) => {
    madeFor.set(request, name());
    const url = request.url();
    if (!url.startsWith(origin) && !url.startsWith('data:'))
      problems.push(`${name()}: request to another site ${url}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && response.url().startsWith(origin))
      problems.push(
        `${madeFor.get(response.request()) ?? name()}: ${response.status()} ${response.url()}`,
      );
  });
}

/** Waits for what a check needs: the page loaded, its fonts in, and two frames painted. */
async function settled(page: Page): Promise<void> {
  await page.waitForLoadState('load');
  await page.evaluate(() =>
    document.fonts.ready.then(
      () =>
        new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(0)))),
    ),
  );
}

await mkdir(shots, { recursive: true });
const browser = await chromium.launch();

// Every page, every language: day (full axe), night (axe's color contrast: only colors change at
// night) and a phone (no sideways scroll). ONLY=behavior skips this, to run the rest quickly.
// A small pool of workers shares the pages; each worker keeps three pages open (day, night, phone)
// and only navigates them, with axe loaded on each navigation by an init script. DOCS_WORKERS sets
// the pool (4 on CI, whose runner has 4 vCPUs; locally, half the CPUs, between 2 and 8: each
// worker drives three Chromium pages, and more workers than that only make them wait). It prints its
// progress, so a run in CI never looks stuck.
const pageLangs = process.env.ONLY === 'behavior' ? [] : LOCALES;
const pageList = pageLangs.flatMap((lang) =>
  PAGES.map((path) => ({
    lang,
    path,
    name: `${lang}-${path.replaceAll('/', '-').replace(/-$/, '') || 'home'}`,
  })),
);
const pageTotal = pageList.length;
const workers = Math.max(
  1,
  Math.min(
    pageTotal,
    Number(process.env.DOCS_WORKERS) ||
      (process.env.CI ? 4 : Math.min(8, Math.max(2, Math.floor(cpus().length / 2)))),
  ),
);
let pageNext = 0;
let pageDone = 0;
const pagesStarted = performance.now();
if (pageTotal)
  console.log(
    `Pages: ${pageTotal} (${PAGES.length} in ${pageLangs.length} languages), day, night and phone, ${workers} at a time`,
  );

async function pageWorker(): Promise<void> {
  let label = '';
  const open = async (options: Parameters<typeof browser.newPage>[0]): Promise<Page> => {
    const page = await browser.newPage(options);
    await page.addInitScript({ content: axeSource });
    return page;
  };
  const day = await open({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const night = await open({ viewport: { width: 1440, height: 900 }, colorScheme: 'dark' });
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(day, () => label);
  watch(night, () => label);
  while (pageNext < pageTotal) {
    const item = pageList[pageNext++];
    if (!item) break;
    const url = `${origin}/${item.lang}/${item.path}`;
    for (const [mode, page] of [
      ['light', day],
      ['dark', night],
    ] as const) {
      label = `${item.name} ${mode}`;
      await page.goto(url);
      await settled(page);
      await axe(page, label, mode === 'dark');
      if (item.lang === 'pt')
        await page.screenshot({ path: join(shots, `${item.name}-${mode}.png`), fullPage: true });
    }
    await phone.goto(url);
    await settled(phone);
    const sideways = await phone.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    check(!sideways, `${item.name} phone: sideways scroll`);
    if (item.lang === 'pt')
      await phone.screenshot({ path: join(shots, `${item.name}-phone.png`), fullPage: true });
    pageDone += 1;
    if (pageDone % 25 === 0 || pageDone === pageTotal)
      console.log(`Pages: ${pageDone} of ${pageTotal}, ${problems.length} problem(s) so far`);
  }
  // The pages are left behind: what they do after this belongs to no check.
  label = 'closed';
  await Promise.all([day.close(), night.close(), phone.close()]);
}

await Promise.all(Array.from({ length: pageTotal ? workers : 0 }, () => pageWorker()));
if (pageTotal)
  console.log(`Pages: done in ${((performance.now() - pagesStarted) / 1000).toFixed(0)}s`);
console.log('Behaviors: playgrounds, Notice, Menu, forms, Kanban…');

// Search and link previews, read from the built files: every page in every language has its
// description, canonical, the five languages plus x-default, its preview image (which exists), and is
// in the sitemap.
{
  const sitemap = await readFile(join(dist, 'sitemap-0.xml'), 'utf8').catch(() => '');
  const links = new Set<string>();
  check(sitemap.length > 0, 'sitemap: sitemap-0.xml is missing');
  for (const lang of LOCALES) {
    for (const path of PAGES) {
      const name = `${lang}/${path}`;
      const html = await readFile(join(dist, lang, path, 'index.html'), 'utf8');
      const { document } = parseHTML(html);
      const content = (selector: string) =>
        document.querySelector(selector)?.getAttribute('content') ?? '';
      check(content('meta[name="description"]').length > 20, `${name}: no description`);
      const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '';
      check(
        canonical.startsWith('http') && canonical.endsWith(`/${lang}/${path}`),
        `${name}: canonical is "${canonical}"`,
      );
      const alternates = [...document.querySelectorAll('link[rel="alternate"][hreflang]')];
      check(
        alternates.length === 6 &&
          alternates.every((l) => l.getAttribute('href')?.startsWith('http')),
        `${name}: hreflang should be five languages plus x-default, absolute`,
      );
      check(sitemap.includes(`<loc>${canonical}</loc>`), `${name}: not in the sitemap`);
      const image = content('meta[property="og:image"]');
      const file = Bun.file(join(dist, new URL(image).pathname));
      check(
        image.endsWith('.png') && (await file.exists()) && file.size < 300_000,
        `${name}: preview image ${image} missing or over 300 KB`,
      );
      check(
        content('meta[name="twitter:card"]') === 'summary_large_image',
        `${name}: no twitter card`,
      );
      check(
        document.querySelector('script[type="application/ld+json"]') !== null,
        `${name}: no structured data`,
      );
      // Every link inside the site leads to a page or file that exists.
      for (const link of document.querySelectorAll('a[href^="/"]')) {
        const target = (link.getAttribute('href') ?? '').split(/[#?]/)[0] ?? '';
        if (!target || links.has(target)) continue;
        links.add(target);
        const file = target.endsWith('/') ? join(dist, target, 'index.html') : join(dist, target);
        check(await Bun.file(file).exists(), `${name}: broken link ${target}`);
      }
    }
  }
}

// The page for an address that does not exist: in the site's frame, accessible by day and at night,
// and kept out of search.
for (const mode of ['light', 'dark'] as const) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: mode });
  watch(page, `404 ${mode}`);
  await page.goto(`${origin}/404.html`);
  await axe(page, `404 ${mode}`);
  check(
    (await page.locator('meta[name="robots"]').getAttribute('content')) === 'noindex',
    '404: not noindex',
  );
  check(
    (await page.locator('.feitio-link-card').count()) === 4,
    '404: the other four languages are missing',
  );
  await page.close();
}

// Button: the playground changes the live button and its code together.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}/en/components/button/`);
  await page.click('[data-prop="variant"][data-value="primary"]');
  await page.click('[data-prop="size"][data-value="large"]');
  await page.fill('[data-text]', 'Send it');
  const live = await page
    .locator('.playground .live .feitio-button')
    .evaluate((b) => [b.getAttribute('data-variant'), b.getAttribute('data-size'), b.textContent]);
  check(live.join('|') === 'primary|large|Send it', `button playground: live is ${live.join('|')}`);
  const code = (await page.locator('.playground .feitio-code pre').textContent()) ?? '';
  check(
    code.includes('data-variant="primary"') && code.includes('Send it'),
    'button playground: the code did not follow',
  );
  await page.close();
}

// Notice: the close button closes; the timed one goes away; showing it again while on screen does not land it again.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}/en/components/notice/`);
  await page.click('#ex-n-fechar .close');
  await page.waitForTimeout(700);
  check(await page.locator('#ex-n-fechar').isHidden(), 'notice: the close button did not close it');
  await page.click('[data-notice-show="ex-n-fechar"]');
  check(await page.locator('#ex-n-fechar').isVisible(), 'notice: show again did not bring it back');
  await page.locator('#ex-n-tempo').scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(9000);
  check(await page.locator('#ex-n-tempo').isHidden(), 'notice: the timed notice did not go away');
  await page.click('[data-notice-show="ex-n-tempo"]');
  await page.waitForTimeout(300);
  await page.evaluate(() =>
    document.getElementById('ex-n-tempo')?.classList.remove('feitio-place'),
  );
  await page.click('[data-notice-show="ex-n-tempo"]');
  const placedAgain = await page
    .locator('#ex-n-tempo')
    .evaluate((n) => n.classList.contains('feitio-place'));
  check(!placedAgain, 'notice: showing it again while on screen landed it again');
  await page.close();
}

// Menu: opens on its button, the focus goes to the current language, arrows move it, Esc closes.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}/pt/components/button/`);
  await page.click('[popovertarget="lang-list"]');
  await page.waitForTimeout(300);
  check(
    (await page.locator('#lang-list').evaluate((l) => l.matches(':popover-open'))) === true,
    'menu: did not open',
  );
  check(
    (await page.evaluate(() => document.activeElement?.textContent?.trim())) === 'Português',
    'menu: the focus is not on the current language',
  );
  await page.keyboard.press('ArrowDown');
  check(
    (await page.evaluate(() => document.activeElement?.textContent?.trim())) === 'English',
    'menu: ArrowDown did not move the focus',
  );
  await page.keyboard.press('Escape');
  check(
    (await page.locator('#lang-list').evaluate((l) => l.matches(':popover-open'))) === false,
    'menu: Esc did not close it',
  );
  await page.click('[popovertarget="lang-list"]');
  await page.click('#lang-list a[hreflang="es"]');
  await page.waitForURL('**/es/components/button/');
  await page.close();
}

// Menu items keep their words on one line, actions as links, and the list grows to fit them: an
// action item (a button) once laid its text in the icon's narrow column, one word per line. A danger
// item is in the error color, after a line.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'menu items');
  await page.goto(`${origin}/fixture?ids=menu,menu-actions-long&mode=light`);
  const lines = (await page.evaluate(`(() => {
    // One at a time: opening a popover closes the other.
    return [...document.querySelectorAll('.feitio-menu-list')].flatMap((list) => {
      list.showPopover();
      const lines = [...list.querySelectorAll('li > a, li > button')].map((item) => {
        const range = document.createRange();
        range.selectNodeContents(item.querySelector('span') ?? item);
        const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
        return [item.textContent.trim(), tops.size, list.scrollWidth <= list.clientWidth];
      });
      list.hidePopover();
      return lines;
    });
  })()`)) as [string, number, boolean][];
  check(lines.length === 5, `menu items: ${lines.length} items instead of 5`);
  for (const [text, count, fits] of lines) {
    check(count === 1, `menu items: "${text}" takes ${count} lines`);
    check(fits, `menu items: the list does not fit "${text}"`);
  }
  const danger = (await page.evaluate(`(() => {
    const list = document.querySelector('[data-case="menu-actions-long"] .feitio-menu-list');
    list.showPopover();
    const item = list.querySelector('[data-variant="danger"]');
    const probe = document.createElement('span');
    probe.style.color = 'var(--feitio-color-error)';
    list.append(probe);
    const error = getComputedStyle(probe).color;
    probe.remove();
    return {
      same: getComputedStyle(item).color === error,
      line: getComputedStyle(item.parentElement).borderTopStyle,
      icons: list.querySelectorAll('.feitio-icon').length,
    };
  })()`)) as { same: boolean; line: string; icons: number };
  check(danger.same, 'menu items: the danger item is not in the error color');
  check(danger.line === 'solid', 'menu items: no line before the danger item');
  check(danger.icons === 3, `menu items: ${danger.icons} icons instead of 3`);
  await page.close();
}

// Nav: a count is read with its words; collapsed, a rail of icons whose links keep their text as
// their name, shown beside them on focus. Page: one link back above the title, in place of the trail.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'nav rail');
  await page.goto(`${origin}/fixture?ids=nav-count,nav-rail,page-back&mode=light`);
  const count = page.locator('[data-case="nav-count"]');
  check(
    (await count.getByRole('link', { name: 'Revisar 4 a revisar' }).count()) === 1,
    'nav: the count is not read with its words',
  );
  const rail = page.locator('[data-case="nav-rail"]');
  check(
    (await rail.getByRole('link', { name: 'Revisar 12 a revisar' }).count()) === 1,
    'nav rail: a link lost its name',
  );
  const shown = async (): Promise<number> =>
    rail.locator('a[href="#revisar"] > .text').evaluate((t) => t.getBoundingClientRect().width);
  const before = await rail
    .locator('a[href="#revisar"] > .text')
    .evaluate((t) => getComputedStyle(t).clipPath);
  check(before.startsWith('inset(50%'), `nav rail: the text shows before focus (${before})`);
  check(
    (await rail.locator('.group-title').evaluate((t) => getComputedStyle(t).display)) === 'none',
    'nav rail: the group title still shows',
  );
  const width = await rail.locator('.feitio-nav').evaluate((n) => n.getBoundingClientRect().width);
  check(width <= 48, `nav rail: ${width}px wide, not a rail`);
  await rail.locator('a[href="#revisar"]').focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  check(
    (await rail
      .locator('a[href="#revisar"] > .text')
      .evaluate((t) => getComputedStyle(t).clipPath)) === 'none' && (await shown()) > 0,
    'nav rail: the text does not show on focus',
  );
  const back = page.locator('[data-case="page-back"] .feitio-page-header');
  check(
    (await back.getByRole('link', { name: 'Posts' }).getAttribute('href')) === '/posts/',
    'page: no link back',
  );
  check(
    (await back.locator('.feitio-breadcrumbs').count()) === 0,
    'page: the trail shows beside the link back',
  );
  await page.close();
}

// TabList: the current tab in ink with its 3px stroke, links in the Tab order and no arrow keys; hover
// draws a thinner stroke in the line's color, never cutting the hairline. On a phone the long row
// scrolls sideways, opens with the current tab in view and shows its soft edge while there is more.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'tablist');
  await page.goto(`${origin}/en/components/tablist/`);
  const first = page.locator('.feitio-example .feitio-tabs').first();
  const stroke = (await first.locator('a[aria-current="page"]').evaluate((a) => {
    const after = getComputedStyle(a, '::after');
    const probe = document.createElement('span');
    probe.style.color = 'var(--feitio-color-text)';
    a.append(probe);
    const ink = getComputedStyle(probe).color;
    probe.remove();
    return {
      height: after.height,
      ink: after.backgroundColor === ink,
      color: getComputedStyle(a).color === ink,
    };
  })) as { height: string; ink: boolean; color: boolean };
  check(
    stroke.height === '3px' && stroke.ink && stroke.color,
    `tablist: the current tab is not ink with a 3px stroke (${JSON.stringify(stroke)})`,
  );
  const other = first.locator('a:not([aria-current])').first();
  await other.hover();
  await page.waitForTimeout(500);
  const hover = await other.evaluate((a) => getComputedStyle(a, '::after').height);
  check(hover === '2px', `tablist: hover draws a ${hover} stroke`);
  check((await first.getByRole('tab').count()) === 0, 'tablist: the tabs are not links');
  await page.close();
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(phone, 'tablist phone');
  await phone.goto(`${origin}/en/components/tablist/`);
  await settled(phone);
  const many = phone.locator('.feitio-example:has(#ex-abas-celular) .feitio-tabs');
  const row = (await many.evaluate((nav) => {
    const ul = nav.querySelector('ul') as HTMLElement;
    const current = nav.querySelector('a[aria-current="page"]') as HTMLElement;
    const box = ul.getBoundingClientRect();
    const tab = current.getBoundingClientRect();
    return {
      scrolls: ul.scrollWidth > ul.clientWidth,
      inView: tab.left >= box.left - 1 && tab.right <= box.right + 1,
      edge: nav.hasAttribute('data-more-start') || nav.hasAttribute('data-more-end'),
    };
  })) as { scrolls: boolean; inView: boolean; edge: boolean };
  check(row.scrolls, 'tablist phone: the long row does not scroll sideways');
  check(row.inView, 'tablist phone: the current tab is not in view');
  check(row.edge, 'tablist phone: no soft edge while there is more');
  await phone.close();
}

// Toast: each button brings its toast into the stack, the newest on top; a fourth pushes the oldest
// out; the error is an alert with no timer and stays; the close button closes; the stack is a polite
// status region.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'toast');
  await page.goto(`${origin}/en/components/toast/`);
  const stack = page.locator('.feitio-toasts');
  check((await stack.getAttribute('role')) === 'status', 'toast: the stack is not a status region');
  for (const n of [1, 2, 3, 4]) await page.click(`[data-toast-show="ex-toast-${n}"]`);
  await page.waitForTimeout(700);
  const seen = (await stack.evaluate((s) =>
    [...s.querySelectorAll<HTMLElement>('.feitio-toast')]
      .filter((t) => !t.hidden)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)
      .map((t) => t.id),
  )) as string[];
  check(
    seen.join() === 'ex-toast-4,ex-toast-3,ex-toast-2',
    `toast: in sight, from the top, ${seen.join()} instead of the newest three`,
  );
  const error = page.locator('#ex-toast-4');
  check((await error.getAttribute('role')) === 'alert', 'toast: the error is not an alert');
  check((await error.locator('.timer').count()) === 0, 'toast: the error has a timer');
  const fixed = await stack.evaluate((s) => getComputedStyle(s).position);
  check(fixed === 'fixed', `toast: the stack is ${fixed}, not fixed at the top right`);
  await page.click('#ex-toast-4 .close');
  await page.waitForTimeout(700);
  check(await error.isHidden(), 'toast: the close button did not close the error');
  await page.close();
}

// DataTable: checking a row brings the selection bar in place of the filters, says how many, and
// half checks the header box; the whole page offers every row; clear takes the bar away and gives the
// focus to the header box. On a phone, cards with no boxes. The failed table is an alert.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'datatable');
  await page.goto(`${origin}/en/components/datatable/`);
  const table = page.locator('#ex-dt-ready');
  const filters = table.locator('> .filters');
  const bar = table.locator('> .selection');
  check(await filters.isVisible(), 'datatable: the filters do not show');
  check(await bar.isHidden(), 'datatable: the selection bar shows with nothing selected');
  await table.getByRole('checkbox', { name: 'Select Pinned versions' }).check();
  check(await bar.isVisible(), 'datatable: no selection bar after checking a row');
  check(await filters.isHidden(), 'datatable: the filters stay beside the selection bar');
  check(
    (await bar.locator('.count').textContent()) === '1 posts selected',
    `datatable: the bar says "${await bar.locator('.count').textContent()}"`,
  );
  const header = table.getByRole('checkbox', { name: 'Select all on this page' });
  check(
    await header.evaluate((box) => (box as HTMLInputElement).indeterminate),
    'datatable: the header box is not half checked',
  );
  await header.check();
  await bar.getByRole('button', { name: 'Select all 48' }).click();
  check(
    (await bar.locator('.count').textContent()) === '48 posts selected',
    'datatable: selecting all did not count the whole list',
  );
  await bar.getByRole('button', { name: 'Clear selection' }).click();
  check(await bar.isHidden(), 'datatable: the bar stays after clearing');
  check(
    await header.evaluate((box) => document.activeElement === box),
    'datatable: the focus did not go back to the header box',
  );
  check(
    (await page.locator('#ex-dt-failed [role="alert"]').count()) === 1,
    'datatable: the failure is not an alert',
  );
  const menu = table.getByRole('button', { name: 'More for Pinned versions' });
  await menu.click();
  await page.waitForTimeout(300);
  check(
    (await menu.getAttribute('aria-expanded')) === 'true',
    'datatable: the row menu did not open',
  );
  await page.keyboard.press('Escape');
  await page.close();
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(phone, 'datatable phone');
  await phone.goto(`${origin}/en/components/datatable/`);
  const boxes = await phone
    .locator('#ex-dt-ready td.select')
    .first()
    .evaluate((td) => getComputedStyle(td).display);
  check(boxes === 'none', `datatable phone: the cards show their boxes (${boxes})`);
  await phone.close();
}

// PageHeader: an action that cannot run now stays, disabled, its reason tied to it; on a phone the
// actions go under the facts.
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(page, 'pageheader');
  await page.goto(`${origin}/en/components/pageheader/`);
  const button = page.locator('[aria-describedby="ex-ph-why"]');
  check(await button.isDisabled(), 'pageheader: the unavailable action is not disabled');
  check(
    (await page.locator('#ex-ph-why').textContent())?.includes('approve') === true,
    'pageheader: the reason is not written',
  );
  const order = (await page
    .locator('.feitio-example .feitio-page-header')
    .first()
    .evaluate((h) => {
      const top = (s: string) => (h.querySelector(s) as HTMLElement).getBoundingClientRect().top;
      return [
        top('.feitio-breadcrumbs'),
        top('h3'),
        top('.feitio-tag'),
        top('.facts'),
        top('.actions'),
      ];
    })) as number[];
  check(
    order.every((y, i) => i === 0 || y > (order[i - 1] ?? 0)),
    `pageheader phone: not stacked trail, title, status, facts, actions (${order.join()})`,
  );
  await page.close();
}

// Textarea with a limit, on its page: the counter follows the typing and, past the limit, says how many
// too many and marks the field invalid, without cutting the text. Tag: the plain one has no icon.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'textarea limit');
  await page.goto(`${origin}/en/components/textarea/`);
  const field = page.locator('#ex-ta-limit');
  const long = 'x'.repeat(127);
  await field.fill('Hello');
  check(
    (await page.locator('#ex-ta-limit-count').textContent()) === '5 / 120',
    'textarea limit: the counter did not follow',
  );
  await field.fill(long);
  check(
    (await page.locator('#ex-ta-limit-count').textContent()) === '7 too many',
    `textarea limit: past it, the counter says "${await page.locator('#ex-ta-limit-count').textContent()}"`,
  );
  check(
    (await field.getAttribute('aria-invalid')) === 'true',
    'textarea limit: not invalid past it',
  );
  check((await field.inputValue()) === long, 'textarea limit: the text was cut');
  await page.goto(`${origin}/en/components/tag/`);
  check(
    (await page.locator('.feitio-example .feitio-tag[data-variant="plain"]').count()) === 4 &&
      (await page.locator('.feitio-example .feitio-tag[data-variant="plain"] svg').count()) === 0,
    'tag: the plain examples are missing or carry an icon',
  );
  await page.close();
}

// Dates, numbers and codes, on their pages. DateInput: typing gets its slashes and says the weekday;
// the calendar button opens the Calendar under the field with the focus on the pick; the arrows move
// it, Enter picks and the focus goes back to the field; Esc closes it the same way. DateRangeInput:
// the days are counted, and "To" before "From" is an error on "To". NumberInput: written back the
// Brazilian way. OtpField: one field, its code drawn in the boxes. Radios cards: the row's button
// picks its card, whose follow-up shows. Button copy: says it copied, heard too.
{
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  watch(page, 'dates and choices');
  await page.goto(`${origin}/en/components/dateinput/`);
  const date = page.locator('#ex-date');
  await date.pressSequentially('20122026');
  check((await date.inputValue()) === '20/12/2026', 'dateinput: the slashes did not come in');
  check(
    (await page.locator('.feitio-date-input:has(#ex-date) .weekday').textContent()) === 'Sunday',
    'dateinput: the weekday was not said back',
  );
  await page.click('.feitio-date-input:has(#ex-date) .pick');
  await page.waitForTimeout(400);
  const popover = page.locator('#ex-date-calendar');
  check(await popover.isVisible(), 'dateinput: the calendar did not open');
  const below =
    ((await popover.boundingBox())?.y ?? 0) >= ((await date.boundingBox())?.y ?? 0) + 30;
  check(below, 'dateinput: the calendar is not under the field');
  check(
    (await page.evaluate(() => document.activeElement?.getAttribute('data-day'))) === '2026-12-20',
    'calendar: the focus is not on the pick',
  );
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  check((await date.inputValue()) === '28/12/2026', 'calendar: the keys and Enter did not pick');
  check(
    (await page.evaluate(() => document.activeElement?.id)) === 'ex-date',
    'calendar: the focus did not go back to the field',
  );
  await page.click('.feitio-date-input:has(#ex-date) .pick');
  await page.waitForTimeout(400);
  await page.keyboard.press('PageDown');
  check(
    (await page.locator('#ex-date-calendar .title').textContent()) === 'January 2027',
    'calendar: Page Down did not turn the month',
  );
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  check(!(await popover.isVisible()), 'calendar: Esc did not close it');
  check(
    (await page.evaluate(() => document.activeElement?.id)) === 'ex-date',
    'calendar: after Esc, the focus is not on the field',
  );
  check((await date.inputValue()) === '28/12/2026', 'calendar: Esc changed the date');
  await date.fill('');
  await date.pressSequentially('01122026');
  await date.press('Tab');
  check(
    (await date.getAttribute('aria-invalid')) === 'true',
    'dateinput: a date before the limit was not marked invalid',
  );

  await page.goto(`${origin}/en/components/daterangeinput/`);
  check(
    (await page.locator('#ex-range .days').textContent()) === '6 days',
    'daterangeinput: the days are not counted',
  );
  const to = page.locator('#ex-range-to');
  await to.fill('');
  await to.pressSequentially('15122026');
  check(
    (await to.getAttribute('aria-invalid')) === 'true' &&
      (await page.locator('#ex-range-order').isVisible()) &&
      ((await page.locator('#ex-range-order').textContent()) ?? '').includes('15/12/2026'),
    'daterangeinput: "To" before "From" is not an error on "To" with both dates',
  );

  await page.goto(`${origin}/en/components/numberinput/`);
  const money = page.locator('#ex-num-money');
  await money.fill('980,5');
  await money.press('Tab');
  check((await money.inputValue()) === '980,50', 'numberinput: not written back with its decimals');
  await money.fill('nine');
  await money.press('Tab');
  check(
    (await money.getAttribute('aria-invalid')) === 'true',
    'numberinput: not a number, not invalid',
  );

  await page.goto(`${origin}/en/components/otpfield/`);
  const otp = page.locator('#ex-otp');
  await otp.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Backspace');
  await page.keyboard.insertText('902 117');
  check(
    (await page.evaluate(() =>
      [...document.querySelectorAll('.feitio-otp:has(#ex-otp) .box')]
        .map((b) => b.textContent)
        .join(''),
    )) === '902117',
    'otpfield: the pasted code did not fill the boxes',
  );
  await page.keyboard.press('Backspace');
  check((await otp.inputValue()) === '90211', 'otpfield: Backspace did not go back a box');
  check(
    (await page.locator('.feitio-otp:has(#ex-otp) .boxes[aria-hidden="true"]').count()) === 1,
    'otpfield: the boxes are not hidden from screen readers',
  );

  await page.goto(`${origin}/en/components/radios/`);
  await page.click(
    '.feitio-choices[data-layout="row"] .feitio-choice-card:nth-child(2) [data-pick]',
  );
  check(
    await page
      .locator('.feitio-choices[data-layout="row"] .feitio-choice-card:nth-child(2) .head input')
      .isChecked(),
    'radios cards: the row button did not pick its card',
  );
  check(
    await page
      .locator(
        '.feitio-choices[data-layout="row"] .feitio-choice-card:nth-child(2) .follow .feitio-fieldset',
      )
      .isVisible(),
    'radios cards: the follow-up did not show on the picked card',
  );
  const card = await page
    .locator('.feitio-choices[data-layout="inline"] .feitio-choice-card')
    .first()
    .boundingBox();
  check((card?.width ?? 0) >= 300, `radios cards: a card is ${card?.width}px wide`);

  await page.goto(`${origin}/en/components/button/`);
  await page.click('[data-copy-from="ex-copy-link"]');
  await page.waitForTimeout(200);
  check(
    (await page.evaluate(() => navigator.clipboard.readText())) === 'feitio.bymaid.com/en/',
    'button copy: did not copy',
  );
  check(
    (await page.locator('[data-copy-from="ex-copy-link"] + [data-copy-status]').textContent()) ===
      'Copied',
    'button copy: "Copied" was not said',
  );
  await page.waitForTimeout(2200);
  check(
    await page.locator('[data-copy-from="ex-copy-link"] .idle').isVisible(),
    'button copy: did not come back after two seconds',
  );
  await context.close();
}

// Files: on the FileInput's page, a picture and a GIF chosen at once: the picture joins the list under
// it, the GIF says its name and why; dragging over the area turns its words; Remove takes a row away.
// Status and numbers: the bars carry their role and value, the unknown one and a pulsing dot stand
// still with less motion, the Stepper marks the current step, a relative Timestamp carries the exact one.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'files and status');
  await page.goto(`${origin}/en/components/fileinput/`);
  await settled(page);
  const rows = page.locator('.feitio-example [data-demo-files] .feitio-attachments > li');
  await page.setInputFiles('#demo-file-input', [
    { name: 'art.png', mimeType: 'image/png', buffer: Buffer.from('png') },
    { name: 'banner.gif', mimeType: 'image/gif', buffer: Buffer.from('gif') },
  ]);
  await page.waitForTimeout(200);
  check(
    (await rows.count()) === 2,
    `fileinput: ${await rows.count()} rows after choosing a picture`,
  );
  check(
    (await rows.nth(1).locator('.name').textContent()) === 'art.png',
    'fileinput: the accepted picture did not join the list',
  );
  const refused = await page.locator('.feitio-example .feitio-file-input .refused').textContent();
  check(
    refused === '“banner.gif” was not added: use PNG, JPG or WebP.',
    `fileinput: the refusal says "${refused}"`,
  );
  await page.locator('.feitio-example .drop').dispatchEvent('dragover');
  check(
    await page
      .locator('.feitio-example .feitio-file-input')
      .evaluate((box) => 'over' in (box as HTMLElement).dataset),
    'fileinput: dragging over the area does not mark it',
  );
  check(
    await page.locator('.feitio-example .feitio-file-input .over').isVisible(),
    'fileinput: the words for dropping do not show',
  );
  await page.locator('.feitio-example .drop').dispatchEvent('dragleave');
  await rows.nth(1).getByRole('button', { name: 'Remove art.png' }).click();
  check((await rows.count()) === 1, 'fileinput: Remove did not take the row away');

  await page.goto(`${origin}/en/components/progressbar/`);
  await settled(page);
  const known = page.getByRole('progressbar', { name: '3 of 5 texts written' }).first();
  check(
    (await known.getAttribute('aria-valuenow')) === '3',
    'progressbar: no value on the known bar',
  );
  const meter = page.locator('.feitio-example').getByRole('meter', { name: 'Hacker News' });
  check(
    (await meter.getAttribute('aria-valuetext')) === '0.81' &&
      (await meter.locator('.number').textContent()) === '0.81',
    'progressbar: the value bar does not carry its number',
  );
  const lined = await page
    .locator('.feitio-example [data-variant="value"] .rail')
    .evaluateAll(
      (rails) => new Set(rails.map((r) => Math.round(r.getBoundingClientRect().left))).size,
    );
  check(lined === 1, 'progressbar: the value bars of a list do not line up');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  check(
    (await page
      .locator('.feitio-example [data-state="unknown"] svg')
      .first()
      .evaluate((svg) => getComputedStyle(svg).animationName)) === 'none',
    'progressbar: the unknown bar moves under reduced motion',
  );
  await page.goto(`${origin}/en/components/statusdot/`);
  check(
    (await page
      .locator('.feitio-example .feitio-status-dot[data-pulse] .lamp')
      .evaluate((lamp) => getComputedStyle(lamp).animationName)) === 'none',
    'statusdot: the dot pulses under reduced motion',
  );
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  await page.goto(`${origin}/en/components/stepper/`);
  check(
    (await page.locator('.feitio-example .feitio-stepper [aria-current="step"]').count()) === 1,
    'stepper: the current step is not marked once',
  );
  await page.goto(`${origin}/en/components/timestamp/`);
  const minutes = page.locator('.feitio-example .feitio-timestamp').nth(1);
  check(
    ((await minutes.textContent()) ?? '').startsWith('3 minutes ago') &&
      ((await minutes.getAttribute('title')) ?? '').includes('2026'),
    `timestamp: "${await minutes.textContent()}" has no exact moment`,
  );
  await page.close();
}

// Forms: the Switch says its state, AM/PM swaps once per click, the SegmentedControl marks its choice,
// the FilterField filters and counts, and the playground re-renders with its controls.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}/en/components/switch/`);
  await page.click('.playground .live .feitio-switch');
  check(
    (await page.locator('.playground .live .feitio-switch .state').textContent())?.trim() === 'On',
    'switch: the state did not say On',
  );
  await page.click('[data-prop="state"][data-value="disabled"]');
  check(
    await page.locator('.playground .live .feitio-switch input').isDisabled(),
    'switch playground: disabled did not apply',
  );
  await page.goto(`${origin}/en/components/timeinput/`);
  await page.click('[data-prop="cycle"][data-value="12"]');
  const before = (await page.locator('.playground .live .period').textContent())?.trim();
  await page.click('.playground .live .period');
  const after = (await page.locator('.playground .live .period').textContent())?.trim();
  check(before !== after && Boolean(after), `timeinput: AM/PM did not swap (${before} → ${after})`);
  await page.goto(`${origin}/en/components/segmented/`);
  await page.click('[data-prop="count"][data-value="3"]');
  await page.click('.playground .live .feitio-segmented button:nth-child(3)');
  check(
    (await page
      .locator('.playground .live .feitio-segmented button:nth-child(3)')
      .getAttribute('aria-pressed')) === 'true',
    'segmented: the choice was not marked',
  );
  await page.goto(`${origin}/en/components/filterfield/`);
  await page.fill('#pg-filter', 'plants');
  const visible = await page.locator('#pg-filter-list li:not([hidden])').count();
  check(visible === 1, `filterfield: ${visible} items left instead of 1`);
  check(
    ((await page.locator('[data-count="pg-filter-list"]').textContent()) ?? '').includes('1'),
    'filterfield: the count did not follow',
  );
  // With the debounce and the async search on: it waits, then it is busy, then the results arrive.
  await page.click('[data-prop="debounce"][data-value="on"]');
  await page.click('[data-prop="async"][data-value="on"]');
  await page.fill('#pg-filter', 'photos');
  check(
    (await page.locator('.playground .feitio-filter').getAttribute('data-state')) === 'waiting',
    'filterfield: it did not wait (debounce)',
  );
  await page.waitForTimeout(800);
  check(
    (await page.locator('.playground .feitio-filter').getAttribute('data-state')) === 'busy',
    'filterfield: it was not busy during the async search',
  );
  check(
    ((await page.locator('[data-count="pg-filter-list"]').textContent()) ?? '').includes(
      'Searching',
    ),
    'filterfield: the count did not say Searching',
  );
  await page.waitForTimeout(1300);
  check(
    (await page.locator('.playground .feitio-filter').getAttribute('data-state')) === null,
    'filterfield: it stayed busy after the results',
  );
  check(
    (await page.locator('#pg-filter-list li:not([hidden])').count()) === 1,
    'filterfield: the async results were not applied',
  );
  // Kanban: the move button lists only where the card may go; the move says so above the board.
  await page.goto(`${origin}/en/components/kanban/`);
  await page.click('#kb-en .feitio-kanban-card[data-id="k10"] .move');
  const choices = await page.locator('#kb-en-move button').allTextContents();
  check(choices.join(',') === 'Published', `kanban: the move list offered ${choices.join(',')}`);
  await page.click('#kb-en-move button');
  await page.waitForTimeout(400);
  check(
    (await page
      .locator('#kb-en .col[data-col="publicado"] .feitio-kanban-card[data-id="k10"]')
      .count()) === 1,
    'kanban: the card did not move with the button',
  );
  check(
    ((await page.locator('#kb-en .col[data-col="publicado"] .col-head .n').textContent()) ?? '') ===
      '2',
    'kanban: the count did not follow the move',
  );
  check(
    (
      (await page
        .locator('[data-demo-kanban]:has(#kb-en) > .feitio-notice strong')
        .first()
        .textContent()) ?? ''
    ).includes('Published'),
    'kanban: the notice above the board did not say where the card went',
  );
  // Dragging with the mouse: the card follows, the folder opens, and letting go moves it.
  const drag = page.locator('#kb-en .feitio-kanban-card[data-id="k11"]');
  await drag.scrollIntoViewIfNeeded();
  const from = await drag.boundingBox();
  const art = await page.locator('#kb-en .col[data-col="arte"]').boundingBox();
  if (from && art) {
    await page.mouse.move(from.x + 30, from.y + from.height - 12);
    await page.mouse.down();
    await page.mouse.move(art.x + art.width / 2, art.y + 120, { steps: 20 });
    check(
      (await page.locator('.feitio-kanban-ghost').count()) === 1,
      'kanban: the held card did not follow the hand',
    );
    check(
      (await page.locator('#kb-en .col[data-col="arte"] .slot').count()) === 1,
      'kanban: the folder did not open a place',
    );
    await page.mouse.up();
    await page.waitForTimeout(400);
    check(
      (await page
        .locator('#kb-en .col[data-col="arte"] .feitio-kanban-card[data-id="k11"]')
        .count()) === 1,
      'kanban: letting go did not move the card',
    );
  }
  // A new idea: the form takes the button's place, and saving adds the card.
  await page.click('#kb-en .col[data-col="ideia"] .add');
  await page.fill('#kb-en .col[data-col="ideia"] .draft textarea', 'A fresh idea');
  await page.click('#kb-en .col[data-col="ideia"] .draft [type="submit"]');
  check(
    (await page
      .locator('#kb-en .col[data-col="ideia"] .feitio-kanban-card[aria-label="A fresh idea"]')
      .count()) === 1,
    'kanban: the new idea did not become a card',
  );
  // On a phone the stages are tabs: one shows at a time, and the chosen one opens in view.
  await page.setViewportSize({ width: 390, height: 844 });
  {
    const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await phone.goto(`${origin}/en/components/kanban/`);
    await phone.waitForTimeout(400);
    const seen = await phone.locator('#kb-en .tabs').evaluate((row) => {
      const tab = row.querySelector('[aria-pressed="true"]') as HTMLElement;
      const r = row.getBoundingClientRect();
      const t = tab.getBoundingClientRect();
      return t.left >= r.left && t.right <= r.right;
    });
    check(seen, 'kanban: the chosen stage opened out of view in the tab row');
    await phone.close();
  }
  await page.click('#kb-en .tabs [data-col="publicado"]');
  check(
    (await page.locator('#kb-en .col[data-col="publicado"]').isVisible()) &&
      !(await page.locator('#kb-en .col[data-col="aprovado"]').isVisible()),
    'kanban: the phone tabs did not switch the stage',
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${origin}/en/components/field/`);
  await page.click('[data-prop="state"][data-value="error"]');
  check(
    (await page.locator('.playground .live input').getAttribute('aria-invalid')) === 'true',
    'field playground: the error did not mark the input',
  );
  await page.close();
}

// RichTextEditor, on its page: the hidden field holds the Markdown; a new list item and Ctrl+B write
// it; the toolbar is one Tab stop moved with the arrows; pasting keeps only the forms it knows (no
// script runs, no picture comes in). RichTextView: HTML written in it stays text.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'rich text');
  await page.goto(`${origin}/en/components/richtexteditor/`);
  const markdown = () => page.locator('#ex-rte input[name="notes"]').inputValue();
  check(
    (await markdown()).startsWith('Notes for the art of **Pinned versions**:'),
    `rich text: the hidden field holds "${await markdown()}"`,
  );
  await page.click('#ex-rte-area li:last-child');
  await page.evaluate(() => {
    const item = document.querySelector('#ex-rte-area li:last-child');
    if (item) getSelection()?.selectAllChildren(item);
    getSelection()?.collapseToEnd();
  });
  await page.keyboard.press('Enter');
  await page.keyboard.type('a third');
  for (let i = 0; i < 5; i += 1) await page.keyboard.press('Shift+ArrowLeft');
  await page.keyboard.press('Control+b');
  check(
    (await markdown()).endsWith('- no screenshots of code\n- a **third**'),
    `rich text: typing and Ctrl+B wrote "${await markdown()}"`,
  );
  check(
    (await page.getAttribute('#ex-rte [data-tool="bold"]', 'aria-pressed')) === 'true',
    'rich text: Bold is not pressed on bold words',
  );
  await page.evaluate(() => {
    const area = document.querySelector<HTMLElement>('#ex-rte-area');
    if (!area) return;
    area.focus();
    const data = new DataTransfer();
    data.setData(
      'text/html',
      '<p>Pasted <b>bold</b><img src="https://example.com/x.png"><script>window.pasted = 1</script></p>',
    );
    area.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }),
    );
  });
  check(
    (await page.locator('#ex-rte-area img, #ex-rte-area script').count()) === 0,
    'rich text: a pasted picture or script came in',
  );
  check(
    (await markdown()).includes('Pasted **bold**'),
    `rich text: pasting kept "${await markdown()}"`,
  );
  await page.focus('#ex-rte [data-tool="bold"]');
  await page.keyboard.press('ArrowRight');
  check(
    (await page.evaluate(() => document.activeElement?.getAttribute('data-tool'))) === 'italic',
    'rich text: the arrows do not move through the tools',
  );
  await page.goto(`${origin}/en/components/richtextview/`);
  check(
    (await page.locator('.feitio-example .feitio-rich-text-view strong').textContent()) ===
      'Pinned versions',
    'rich text view: the Markdown is not shown with its forms',
  );
  await page.close();
}

// DiffView: one line removed and one added, each with its sign and its hidden word; the unchanged
// lines fold, and a click unfolds them.
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(page, 'diff view');
  await page.goto(`${origin}/en/components/diffview/`);
  const diff = page.locator('.feitio-example .feitio-diff');
  check(
    (await diff.locator('.line[data-kind="removed"] del').textContent()) ===
      'Removed: Restarts in two seconds instead of forty.',
    'diff view: the removed line does not say so',
  );
  check(
    (await diff.locator('.line[data-kind="added"] .sign').textContent()) === '+',
    'diff view: the added line has no sign',
  );
  const fold = diff.locator('details.fold').first();
  check(!(await fold.locator('.line').first().isVisible()), 'diff view: the fold is open');
  await fold.locator('summary').click();
  check(await fold.locator('.line').first().isVisible(), 'diff view: a click does not unfold');
  await page.close();
}

// MarkdownEditor: side by side on a wide screen only; "[[" lists the notes and Enter writes a
// relative link, byte for byte in the hidden field; Esc keeps the typed text; a broken link is
// counted; Tab writes two spaces and Esc then Tab leaves; Preview shows the note as it reads.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'markdown editor');
  await page.goto(`${origin}/en/components/markdowneditor/`);
  await settled(page);
  const editor = page.locator('.feitio-example .feitio-markdown-editor').first();
  const source = editor.locator('textarea');
  const hidden = editor.locator('input[type="hidden"]');
  const start = await hidden.inputValue();
  check(
    (await editor.locator('.broken').textContent()) === '1 link points to no note: fluxo-antigo',
    'markdown editor: the broken link is not counted',
  );
  check(
    await editor.locator('.views [data-view="side"]').isVisible(),
    'markdown editor: no side by side on a wide screen',
  );
  // The caret at the end of the text, then typing as a person does.
  async function toEnd(): Promise<void> {
    await source.focus();
    await source.evaluate((el) => {
      const field = el as HTMLTextAreaElement;
      field.setSelectionRange(field.value.length, field.value.length);
    });
  }
  await toEnd();
  await page.keyboard.type('Veja [[ru');
  const pick = editor.locator('.pick');
  check(await pick.isVisible(), 'markdown editor: "[[" does not open the notes');
  check(
    (await editor.locator('.pick [aria-selected="true"] .name').textContent()) === 'rules',
    'markdown editor: the matching note is not the active one',
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await axe(page, 'markdown editor with the notes open');
  await page.screenshot({ path: join(shots, 'markdown-editor-pick.png') });
  await page.keyboard.press('Enter');
  check(!(await pick.isVisible()), 'markdown editor: Enter did not close the notes');
  check(
    (await hidden.inputValue()) === `${start}Veja [rules](../career/linkedin/posts/rules.md)`,
    `markdown editor: the link written is ${JSON.stringify((await hidden.inputValue()).slice(start.length))}`,
  );
  await page.keyboard.type(' [[zz');
  await page.keyboard.press('Escape');
  check(!(await pick.isVisible()), 'markdown editor: Esc did not close the notes');
  check(
    (await source.inputValue()).endsWith('[[zz'),
    'markdown editor: Esc did not keep the typed text',
  );
  await page.keyboard.type(']]');
  check(
    (await editor.locator('.broken').textContent()) ===
      '2 links point to no note: fluxo-antigo, zz',
    'markdown editor: the new broken link is not counted',
  );
  // The Esc that closed the notes is not the Esc that leaves: Tab still writes.
  await page.keyboard.press('Tab');
  check(
    (await source.inputValue()).endsWith('[[zz]]  '),
    'markdown editor: Tab did not write two spaces',
  );
  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');
  check(
    !(await source.evaluate((el) => el === document.activeElement)),
    'markdown editor: Esc then Tab kept the focus (a keyboard trap)',
  );
  await editor.locator('.views [data-view="preview"]').click();
  check(
    (await editor.locator('.preview h4').textContent()) === 'Fluxo dos posts',
    'markdown editor: the preview does not show the heading',
  );
  check(!(await source.isVisible()), 'markdown editor: Preview still shows the source');
  await page.setViewportSize({ width: 390, height: 844 });
  check(
    !(await editor.locator('.views [data-view="side"]').isVisible()),
    'markdown editor: side by side offered on a phone',
  );
  await page.close();
}

// NetworkGraph: the canvas is drawn; Tab enters on the most linked note and says it, the arrows move,
// Enter picks (and the demo's panel shows it), Esc unpicks; the wheel zooms without scrolling the
// page; "Show as a table" puts the tables in the drawing's place; the local view hides the rest.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'network graph');
  await page.goto(`${origin}/en/components/networkgraph/`);
  await settled(page);
  const graph = page.locator('#graph-notes');
  const canvas = graph.locator('canvas');
  check(
    await canvas.evaluate((el) => {
      const c = el as HTMLCanvasElement;
      const data = c.getContext('2d')?.getImageData(0, 0, c.width, c.height).data ?? [];
      return c.width > 0 && Array.prototype.some.call(data, (v: number) => v !== 0);
    }),
    'network graph: nothing is drawn',
  );
  await canvas.focus();
  const now = graph.locator('[data-now]');
  check(
    (await now.textContent())?.startsWith('tasks/README.md, tasks,') === true,
    `network graph: focus says "${await now.textContent()}", not the most linked note`,
  );
  await page.keyboard.press('ArrowDown');
  const moved = await now.textContent();
  check(!moved?.startsWith('tasks/README.md'), 'network graph: the arrow did not move');
  await page.keyboard.press('Enter');
  const picked = await graph.getAttribute('data-picked');
  check(Boolean(picked), 'network graph: Enter did not pick');
  check(
    (await page.locator('.feitio-example [data-demo-graph-panel]').textContent())?.startsWith(
      picked ?? '-',
    ) === true,
    'network graph: the pick did not reach the page',
  );
  await page.screenshot({ path: join(shots, 'network-graph-picked.png') });
  await page.keyboard.press('Escape');
  check((await graph.getAttribute('data-picked')) === null, 'network graph: Esc did not unpick');
  const scrolled = await page.evaluate(() => window.scrollY);
  const box = await canvas.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, -400);
  }
  check(
    (await page.evaluate(() => window.scrollY)) === scrolled,
    'network graph: the wheel scrolled the page',
  );
  await graph.locator('[data-table-switch]').click();
  check(
    (await graph.locator('.tables table').first().isVisible()) && !(await canvas.isVisible()),
    'network graph: the table switch does not show the tables',
  );
  // At the top, where the BackToTop button is not out yet.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await axe(page, 'network graph as a table');
  await graph.locator('[data-table-switch]').click();
  check(
    (await graph.locator('[data-table-switch]').textContent()) === 'Show as a table',
    'network graph: the switch does not say "Show as a table" again',
  );
  const local = page.locator('#graph-local');
  check(
    (await local.locator('[data-nodes] > tr:not([hidden])').count()) <
      (await local.locator('[data-nodes] > tr').count()),
    'network graph: the local view shows every note',
  );
  await page.close();
}

// NetworkGraph in motion: the zoom eases and ends on the very drawing an instant zoom (reduced motion)
// gives; a dragged dot follows the pointer, is not picked, and stays where it is dropped.
{
  const drawings: string[] = [];
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion });
    watch(page, 'network graph motion');
    await page.goto(`${origin}/en/components/networkgraph/`);
    await settled(page);
    await page.waitForTimeout(900);
    const graph = page.locator('#graph-notes');
    await graph.locator('[data-zoom="in"]').click();
    await graph.locator('[data-zoom="in"]').click();
    const early = await graph
      .locator('canvas')
      .evaluate((c) => (c as HTMLCanvasElement).toDataURL());
    await page.waitForTimeout(600);
    const drawing = await graph
      .locator('canvas')
      .evaluate((c) => (c as HTMLCanvasElement).toDataURL());
    if (reducedMotion === 'no-preference')
      check(early !== drawing, 'network graph: the zoom did not ease (it was already there)');
    drawings.push(drawing);
    if (reducedMotion === 'reduce') {
      await page.close();
      continue;
    }
    // Back to Fit, then drag the most linked note a little way.
    await graph.locator('[data-zoom="fit"]').click();
    await page.waitForTimeout(600);
    const canvas = graph.locator('canvas');
    const box = await canvas.boundingBox();
    const rows = await graph.locator('[data-nodes] > tr').evaluateAll((trs) =>
      trs.map((tr) => {
        const row = tr as HTMLElement;
        return {
          label: row.querySelector('th')?.textContent ?? '',
          x: Number(row.dataset.x),
          y: Number(row.dataset.y),
          r: Number(row.dataset.r),
          degree: Number(row.dataset.degree),
          shown: !row.hidden,
        };
      }),
    );
    const shown = rows.filter((r) => r.shown);
    const view = fitView(shown, box?.width ?? 0, box?.height ?? 0);
    const hub = [...shown].sort((a, b) => b.degree - a.degree)[0];
    if (box && hub) {
      const from = { x: box.x + hub.x * view.k + view.x, y: box.y + hub.y * view.k + view.y };
      const to = { x: from.x + 90, y: from.y + 60 };
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(to.x, to.y, { steps: 12 });
      await page.mouse.up();
      await page.waitForTimeout(1500);
      check((await graph.getAttribute('data-picked')) === null, 'network graph: a drag picked');
      await page.mouse.move(to.x + 1, to.y);
      await page.mouse.move(to.x, to.y);
      check(
        (await graph.locator('.tip strong').textContent()) === hub.label &&
          (await graph.locator('.tip').isVisible()),
        'network graph: the dragged note is not where it was dropped',
      );
    }
    await page.close();
  }
  check(
    drawings[0] === drawings[1],
    'network graph: the eased zoom ends somewhere other than the instant one',
  );
}

// ChatThread with its ChatComposer: it opens at the end; Send is disabled with nothing to send; a
// message sent while reading above does not pull the reader down, "New messages" shows and takes them
// there; Send again sends. ChatComposer: an unsent text survives a reload. ProposalCard: Refuse asks
// the reason in one line, and the decision becomes the record.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'chat');
  await page.goto(`${origin}/en/components/chatthread/`);
  const log = '#ex-chat-en .log';
  const fromEnd = () =>
    page.evaluate((s) => {
      const box = document.querySelector(s);
      return box ? box.scrollHeight - box.scrollTop - box.clientHeight : -1;
    }, log);
  check((await fromEnd()) <= 24, 'chat: the thread does not open at its end');
  check(
    await page.isDisabled('#ex-chat-box-en button[type="submit"]'),
    'chat: Send is on with nothing to send',
  );
  await page.fill('#ex-chat-box-en-text', 'Make the art warmer.');
  check(
    (await page.getAttribute('#ex-chat-box-en button[type="submit"]', 'data-variant')) ===
      'primary',
    'chat: Send is not the orange action with text',
  );
  await page.evaluate((s) => document.querySelector(s)?.scrollTo({ top: 0 }), log);
  await page.waitForTimeout(100);
  await page.press('#ex-chat-box-en-text', 'Enter');
  check(
    (await page.getAttribute('#ex-chat-box-en', 'data-state')) === 'sending' &&
      (await page.inputValue('#ex-chat-box-en-text')) === 'Make the art warmer.',
    'chat: sending does not keep the text',
  );
  await page.waitForTimeout(900);
  check(
    (await page.inputValue('#ex-chat-box-en-text')) === '',
    'chat: the field is not empty once sent',
  );
  check(await page.isVisible('#ex-chat-en > .new'), 'chat: no "New messages" for a reader above');
  check(
    (await page.evaluate((s) => document.querySelector(s)?.scrollTop, log)) === 0,
    'chat: a new message pulled the reader down',
  );
  await page.click('#ex-chat-en > .new');
  await page.waitForTimeout(900);
  check((await fromEnd()) <= 24, 'chat: "New messages" does not take the reader down');
  check(!(await page.isVisible('#ex-chat-en > .new')), 'chat: "New messages" stays');
  await page.click('#ex-chat-en [data-retry]');
  check(
    (await page.locator('#ex-chat-en .message[data-status="failed"]').count()) === 0,
    'chat: Send again does not send',
  );
  await page.goto(`${origin}/en/components/chatcomposer/`);
  await page.fill('#ex-composer-en-text', 'Half a thought');
  await page.reload();
  check(
    (await page.inputValue('#ex-composer-en-text')) === 'Half a thought',
    'chat: the unsent text did not survive a reload',
  );
  await page.goto(`${origin}/en/components/proposalcard/`);
  const card = '#ex-pc-move-en';
  await page.click(`${card} [data-decide="refuse"]`);
  check(
    (await page.evaluate(() => document.activeElement?.id)) === 'ex-pc-move-en-reason',
    'proposal: Refuse does not ask for the reason',
  );
  await page.keyboard.type('It loses the sandbox.');
  await page.keyboard.press('Enter');
  check(
    (await page.getAttribute(card, 'data-status')) === 'refused' &&
      ((await page.textContent(`${card} .record`)) ?? '').includes('It loses the sandbox.') &&
      (await page.locator(`${card} button`).count()) === 0,
    'proposal: the refusal did not become the record',
  );
  await page.close();
}

// ScrollFade and BackToTop inside a box: the fade shows while there is more, BackToTop after half a box, and it goes back up.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}/en/components/backtotop/`);
  check(
    (await page.locator('#pg-scroll .feitio-scroll-fade').getAttribute('data-visible')) !== null,
    'scrollfade: no fade while there is more below',
  );
  await page.locator('#pg-scroll').evaluate((box) => box.scrollTo({ top: box.scrollHeight }));
  await page.waitForTimeout(300);
  check(
    (await page.locator('#pg-scroll .feitio-back-to-top').getAttribute('data-visible')) !== null,
    'backtotop: it did not show after scrolling',
  );
  check(
    (await page.locator('#pg-scroll .feitio-scroll-fade').getAttribute('data-visible')) === null,
    'scrollfade: the fade stayed at the end',
  );
  await page.click('#pg-scroll .feitio-back-to-top');
  await page.waitForTimeout(900);
  check(
    (await page.locator('#pg-scroll').evaluate((box) => box.scrollTop)) === 0,
    'backtotop: it did not go back to the top',
  );
  // The content shrinks with no scroll at all: the fade leaves, since nothing is below anymore.
  await page.locator('#pg-scroll').evaluate((box) => {
    for (const child of [...box.children]) {
      if (!child.matches('.feitio-scroll-fade, .feitio-back-to-top'))
        (child as HTMLElement).style.display = 'none';
    }
  });
  await page.waitForTimeout(300);
  check(
    (await page.locator('#pg-scroll .feitio-scroll-fade').getAttribute('data-visible')) === null,
    'scrollfade: the fade stayed after the content shrank',
  );
  await page.close();
}

// Dialog and Drawer: the button opens them; the typed confirmation turns the danger action on; the Drawer opens from the chosen edge.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}/en/components/dialog/`);
  await page.click('[data-prop="kind"][data-value="word"]');
  await page.click('.playground .live [data-open-dialog]');
  await page.waitForTimeout(300);
  check(
    await page.locator('#pg-dialog').evaluate((d) => (d as HTMLDialogElement).open),
    'dialog: the button did not open it',
  );
  check(
    await page.locator('#pg-dialog [data-variant="danger"]').isDisabled(),
    'dialog: the danger action was on before typing',
  );
  await page.keyboard.type('DELETE');
  check(
    await page.locator('#pg-dialog [data-variant="danger"]').isEnabled(),
    'dialog: typing the word did not turn the action on',
  );
  await page.keyboard.press('Escape');
  await page.goto(`${origin}/en/components/drawer/`);
  await page.click('[data-prop="side"][data-value="bottom"]');
  await page.click('.playground .live [popovertarget="pg-drawer"]');
  await page.waitForTimeout(500);
  check(
    await page
      .locator('#pg-drawer')
      .evaluate((d) => d.matches(':popover-open') && d.getAttribute('data-side') === 'bottom'),
    'drawer: it did not open from the bottom',
  );
  await page.close();
}

// Home, Try it: the new row slides in (the slide animation runs), and the notice lands as paper.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}/en/`);
  await page.click('#try-save');
  await page.waitForTimeout(50);
  const anim = await page
    .locator('#try-list li')
    .first()
    .evaluate((li) => getComputedStyle(li).animationName);
  check(anim === 'try-slide', `home: the new row did not slide (${anim})`);
  check(await page.locator('#try-notice').isVisible(), 'home: the notice did not show');
  await page.goto(`${origin}/en/design/espaco/`);
  const bars = await page
    .locator('.ruler .bar')
    .evaluateAll((all) => all.map((b) => b.getBoundingClientRect().height));
  check(bars.length === 7 && bars.every((h) => h > 0), 'space: the ruler bars do not show');
  await page.close();
}

// No letter is cut by a border (issue #24): every bordered component that wraps a short word, with
// words that end in letters reaching past their width, by day and at night. The ink of each word
// (measured with a canvas in the page's own font) must stay at least 1px inside the inner edge of
// every border or background around it, its hand-cut corners included.
{
  const ids = Object.keys(parity).filter((id) => id.startsWith('glyph-'));
  check(ids.length > 0, 'glyphs: no glyph-* case in parity.json (build with FEITIO_PARITY=1)');
  for (const mode of ['light', 'dark'] as const) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
    });
    watch(page, `glyphs ${mode}`);
    page.on('console', (message) => {
      if (message.text().includes('Content Security Policy'))
        problems.push(`glyphs ${mode}: ${message.text()}`);
    });
    await page.goto(`${origin}/fixture?ids=${ids.join(',')}&mode=${mode}`);
    const results = (await page.evaluate(`(async () => {
      const inkPastBorder = ${inkPastBorder.toString()};
      await document.fonts.ready;
      const canvas = document.createElement('canvas').getContext('2d');
      const out = [];
      for (const fixture of document.querySelectorAll('.fixture')) {
        const walker = document.createTreeWalker(fixture, NodeFilter.SHOW_TEXT);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const raw = node.textContent;
          const text = raw.trim();
          const element = node.parentElement;
          if (!text || element.closest('.feitio-visually-hidden')) continue;
          const style = getComputedStyle(element);
          const font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ');
          await document.fonts.load(font, text);
          canvas.font = font;
          const metrics = canvas.measureText(text);
          const range = document.createRange();
          const start = raw.length - raw.trimStart().length;
          range.setStart(node, start);
          range.setEnd(node, start + text.length);
          const box = range.getBoundingClientRect();
          const baseline = box.top + metrics.fontBoundingBoxAscent;
          const ink = {
            left: box.left - metrics.actualBoundingBoxLeft,
            right: box.left + metrics.actualBoundingBoxRight,
            top: baseline - metrics.actualBoundingBoxAscent,
            bottom: baseline + metrics.actualBoundingBoxDescent,
          };
          for (let around = element; around && fixture.contains(around); around = around.parentElement) {
            const s = getComputedStyle(around);
            const widths = ['Top', 'Right', 'Bottom', 'Left'].map((side) => parseFloat(s['border' + side + 'Width']));
            const painted = widths.some((w) => w > 0) || s.backgroundColor !== 'rgba(0, 0, 0, 0)';
            if (!painted) continue;
            const r = around.getBoundingClientRect();
            const inner = { left: r.left + widths[3] + 1, top: r.top + widths[0] + 1, right: r.right - widths[1] - 1, bottom: r.bottom - widths[2] - 1 };
            const radius = (corner, x, y) => {
              const [h, v = h] = s['border' + corner + 'Radius'].split(' ').map(parseFloat);
              return [Math.max(0, h - widths[x]), Math.max(0, v - widths[y])];
            };
            const past = inkPastBorder(ink, inner, {
              topLeft: radius('TopLeft', 3, 0),
              topRight: radius('TopRight', 1, 0),
              bottomRight: radius('BottomRight', 1, 2),
              bottomLeft: radius('BottomLeft', 3, 2),
            });
            if (past > 0) out.push(fixture.dataset.case + ' "' + text + '" in ' + (around.className || around.tagName) + ' by ' + past.toFixed(2) + 'px');
          }
        }
      }
      return out;
    })()`)) as string[];
    for (const result of results) problems.push(`glyphs ${mode}: ink past the border: ${result}`);
    await page.close();
  }
}

// Heatmap and Masonry under a strict CSP (no inline style): they render from their classes and
// data attributes alone. The squares stay square, at size-square on a wide screen, smaller on a
// phone, and never wider than the screen.
for (const [width, name] of [
  [1440, 'wide'],
  [390, 'phone'],
] as const) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
  watch(page, `csp ${name}`);
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy'))
      problems.push(`csp ${name}: ${message.text()}`);
  });
  await page.goto(
    `${origin}/fixture?ids=heatmap,heatmap-count,masonry-min,masonry-narrow&mode=light`,
  );
  const result = (await page.evaluate(`(() => {
    const styled = document.querySelectorAll('.fixture [style]').length;
    const squares = [...document.querySelectorAll('.feitio-heatmap td[data-tone]')].map((td) => {
      const s = getComputedStyle(td, '::before');
      return [parseFloat(s.width), parseFloat(s.height)];
    });
    const sideways = document.documentElement.scrollWidth > innerWidth;
    const columns = getComputedStyle(document.querySelector('.feitio-masonry[data-min="wide"]')).columnWidth;
    return { styled, squares, sideways, columns };
  })()`)) as { styled: number; squares: number[][]; sideways: boolean; columns: string };
  check(result.styled === 0, `csp ${name}: ${result.styled} element(s) with a style attribute`);
  check(result.squares.length > 0, `csp ${name}: the Heatmap drew no squares`);
  for (const [w, h] of result.squares) {
    check(
      Math.abs((w ?? 0) - (h ?? 0)) < 0.5 && (w ?? 0) > 4,
      `csp ${name}: a square is ${w}×${h}`,
    );
    if (name === 'wide')
      check(Math.abs((w ?? 0) - 16) < 0.5, `csp ${name}: a square is ${w}px, not 16`);
  }
  check(!result.sideways, `csp ${name}: sideways scroll`);
  check(
    result.columns === '320px',
    `csp ${name}: data-min="wide" gives columns of ${result.columns}`,
  );
  await page.close();
}

// No inline style anywhere a component renders (consumers serve `style-src 'self'`): not in any
// component's HTML (every parity case, Astro side, which React matches), and nowhere on any
// component page in any language, playground combinations included. The one exception is the
// legacy Grid length, in its parity case only.
{
  const allowed = new Set(INLINE_STYLE_ALLOWED);
  for (const [id, html] of Object.entries(parity))
    if (!allowed.has(id) && /\sstyle=/.test(html))
      problems.push(`inline style: the ${id} case renders a style attribute`);
  for (const lang of LOCALES)
    for (const draft of drafts) {
      const html = await readFile(join(dist, lang, 'components', draft.slug, 'index.html'), 'utf8');
      const { document } = parseHTML(html);
      for (const element of document.querySelectorAll('[style]'))
        problems.push(
          `inline style: ${lang}/${draft.slug}: <${element.tagName.toLowerCase()} class="${element.getAttribute('class') ?? ''}" style="${element.getAttribute('style')}">`,
        );
      const combos = [...document.querySelectorAll('[data-combos]')].map(
        (n) => n.textContent ?? '',
      );
      if (combos.some((json) => /\sstyle=/.test(json)))
        problems.push(`inline style: ${lang}/${draft.slug}: a playground combination`);
    }
}

// Anchor: a click scrolls the box smoothly to the section, writes the hash, moves the focus there
// and marks the link; scrolling the box marks the section in view. With reduced motion, at once.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'anchor');
  await page.goto(`${origin}/en/components/anchor/`);
  const demo = page.locator('.anchor-demo');
  const box = demo.locator('.anchor-demo-box');
  await demo.scrollIntoViewIfNeeded();
  check(
    (await demo.locator('a[aria-current="location"]').getAttribute('href')) === '#demo-water',
    'anchor: on load the first section is not the current one',
  );
  // Sample the box's scroll on every frame while it travels: smooth means positions in between.
  const samples = box.evaluate(
    (b) =>
      new Promise<number[]>((resolve) => {
        const seen: number[] = [];
        const start = performance.now();
        const frame = (): void => {
          seen.push(b.scrollTop);
          if (performance.now() - start < 1500) requestAnimationFrame(frame);
          else resolve(seen);
        };
        requestAnimationFrame(frame);
      }),
  );
  await demo.locator('a[href="#demo-soil"]').click();
  const seen = await samples;
  const landed = await box.evaluate((b) => {
    const target = b.querySelector('#demo-soil') as HTMLElement;
    return target.getBoundingClientRect().top - b.getBoundingClientRect().top;
  });
  const end = await box.evaluate((b) => b.scrollTop);
  check(
    seen.some((top) => top > 0 && top < end - 1),
    `anchor: the scroll did not travel smoothly (${[...new Set(seen.map(Math.round))].join(', ')})`,
  );
  check(Math.abs(landed - 16) < 4, `anchor: the section landed ${landed}px from the box's top`);
  check(
    new URL(page.url()).hash === '#demo-soil',
    `anchor: the hash is "${new URL(page.url()).hash}"`,
  );
  check(
    (await page.evaluate(() => document.activeElement?.id)) === 'demo-soil',
    'anchor: the focus did not move to the section',
  );
  check(
    (await demo.locator('a[aria-current="location"]').getAttribute('href')) === '#demo-soil',
    'anchor: the clicked section is not the current one',
  );
  await box.evaluate((b) => {
    const target = b.querySelector('#demo-light') as HTMLElement;
    b.scrollTop += target.getBoundingClientRect().top - b.getBoundingClientRect().top;
  });
  await page.waitForTimeout(300);
  check(
    (await demo.locator('a[aria-current="location"]').getAttribute('href')) === '#demo-light',
    'anchor: scrolling the box did not mark the section in view',
  );
  // The page's own index follows the window's scroll too.
  await page.evaluate(() => {
    const target = document.getElementById('a11y') as HTMLElement;
    window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - 20);
  });
  await page.waitForTimeout(400);
  check(
    (await page.locator('.site-toc a[aria-current="location"]').getAttribute('href')) === '#a11y',
    'anchor: the page index does not follow the window',
  );
  await page.close();
  const still = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  await still.goto(`${origin}/en/components/anchor/`);
  const stillBox = still.locator('.anchor-demo-box');
  await still.locator('.anchor-demo a[href="#demo-pruning"]').click();
  const atOnce = await stillBox.evaluate((b) => b.scrollTop);
  await still.waitForTimeout(800);
  const later = await stillBox.evaluate((b) => b.scrollTop);
  check(
    atOnce > 0 && atOnce === later,
    `anchor: with reduced motion the scroll is not instant (${atOnce}, then ${later})`,
  );
  await still.close();
}

// A page arrives still and then moves (settle()): marked while it loads, so nothing transitions as its fonts,
// theme and container queries settle; the mark gone once it has painted, so its transitions are back.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'arrival');
  await page.goto(`${origin}/en/components/tag/`);
  await page.waitForTimeout(400);
  const after = (await page.evaluate(`({
    marked: document.documentElement.hasAttribute('data-feitio-arriving'),
    moves: getComputedStyle(document.querySelector('.site-main h1')).transitionDuration !== '0s',
  })`)) as { marked: boolean; moves: boolean };
  check(!after.marked, 'arrival: the page is still marked as arriving after it loaded');
  check(after.moves, 'arrival: the page has no transitions after it settled');
  const html = await (await fetch(`${origin}/en/components/tag/`)).text();
  check(
    /<html[^>]*data-feitio-arriving/.test(html),
    'arrival: the page is not marked as arriving when it is served',
  );
  await page.close();
}

// Every component of the navigation has its card on the Components page, in every language: the cards are written
// apart from the navigation, and five once went missing.
for (const lang of ['pt', 'en', 'es', 'fr', 'de']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, `component cards ${lang}`);
  await page.goto(`${origin}/${lang}/components/`);
  const missing = (await page.evaluate(`(() => {
    const slug = (href) => (href.match(/\\/components\\/([a-z-]+)\\//) || [])[1];
    const cards = new Set([...document.querySelectorAll('.comp-card')].map((a) => slug(a.getAttribute('href'))));
    const nav = [...document.querySelectorAll('a[href*="/components/"]')]
      .filter((a) => !a.closest('.comp-card'))
      .map((a) => slug(a.getAttribute('href')))
      .filter((s) => s && s !== 'docpage');
    return [...new Set(nav)].filter((s) => !cards.has(s));
  })()`)) as string[];
  check(
    missing.length === 0,
    `component cards ${lang}: no card on the Components page for ${missing.join(', ')}`,
  );
  const counted = (await page.evaluate(`(() => {
    const cards = document.querySelectorAll('.comp-card').length;
    const said = (document.querySelector('.site-main p')?.textContent.match(/\\d+/) || [])[0];
    return { cards, said: Number(said) };
  })()`)) as { cards: number; said: number };
  check(
    counted.said === counted.cards,
    `component cards ${lang}: the page says ${counted.said} components and shows ${counted.cards}`,
  );
  await page.close();
}

// A Skeleton's lines beside a circle in an Inline stay beside it, with room, on a phone: a min() with 100% once
// shrank them and dropped them below the circle.
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watch(page, 'skeleton beside');
  await page.goto(`${origin}/en/components/skeleton/`);
  const row = (await page.evaluate(`(() => {
    const live = [...document.querySelectorAll('.feitio-example .live')].find((l) => l.querySelector('.feitio-skeleton[data-shape="circle"]'));
    const circle = live.querySelector('.feitio-skeleton[data-shape="circle"]').getBoundingClientRect();
    const lines = live.querySelector('.feitio-skeleton[data-shape="text"]').getBoundingClientRect();
    return { beside: lines.top < circle.bottom && lines.left >= circle.right, width: lines.width };
  })()`)) as { beside: boolean; width: number };
  check(row.beside, 'skeleton beside: the lines fell below the circle');
  check(row.width >= 150, `skeleton beside: the lines are ${row.width}px wide beside the circle`);
  // The last line of a silent two-line Skeleton (no label span) is the short one.
  const short = (await page.evaluate(`(() => {
    const bones = [...document.querySelector('.feitio-skeleton[data-shape="text"][aria-hidden="true"]').querySelectorAll('.bone')];
    return bones.length === 2 && bones[1].getBoundingClientRect().width < bones[0].getBoundingClientRect().width * 0.8;
  })()`)) as boolean;
  check(short, 'skeleton beside: the last line of a silent two-line Skeleton is not the short one');
  await page.close();
}

// A filterable item clips to slide shut, with room for what its card casts: the lifted card's shadow on hover
// once lost its bottom-right corner to the clip.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'card shadow');
  await page.goto(`${origin}/en/components/`);
  const before = (await page.evaluate(
    `getComputedStyle(document.querySelector('[data-search]')).overflow`,
  )) as string;
  check(
    before === 'visible',
    `card shadow: before any filter a card's item clips (overflow ${before})`,
  );
  await page.locator('.feitio-filter input').first().fill('button');
  await page.waitForTimeout(400);
  await page.locator('[data-search]:not([hidden]) .comp-card').first().hover();
  await page.waitForTimeout(200);
  const room = (await page.evaluate(
    `parseFloat(getComputedStyle(document.querySelector('[data-search]:not([hidden]):hover')).overflowClipMargin) || 0`,
  )) as number;
  check(
    room >= 8,
    `card shadow: after a filter a hovered item clips with ${room}px of room, too little for a lifted card's shadow`,
  );
  await page.close();
}

// The site's search: "/" opens it, and a word finds this page's sections and other pages (Pagefind), with no
// error on the page (a missing variable once left it empty).
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'search');
  await page.goto(`${origin}/en/components/tag/`);
  await page.evaluate('document.activeElement?.blur()');
  await page.keyboard.press('/');
  await page.waitForTimeout(300);
  check(
    (await page.evaluate('document.getElementById("busca")?.open === true')) as boolean,
    'search: "/" did not open it',
  );
  await page.keyboard.type('button');
  await page.waitForTimeout(1500);
  const found = (await page.evaluate(
    'document.querySelectorAll("#busca .results li").length',
  )) as number;
  check(found > 0, 'search: "button" found nothing');
  await page.close();
}

// AppShell on a wide screen: the navigation column stays put while a long page scrolls.
{
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  watch(page, 'app shell');
  await page.goto(`${origin}/fixture?ids=app-shell&mode=light`);
  await page.evaluate(`(() => {
    const app = document.querySelector('.feitio-app');
    const frame = document.createElement('div');
    frame.className = 'feitio-app-frame';
    app.before(frame);
    frame.append(app);
    const main = app.querySelector('.feitio-app-main');
    for (let i = 0; i < 200; i += 1) {
      const p = document.createElement('p');
      p.textContent = 'A long page, line ' + (i + 1);
      main.append(p);
    }
    window.scrollTo(0, 2000);
  })()`);
  await page.waitForTimeout(200);
  const nav = (await page.evaluate(`(() => {
    const link = document.querySelector('.feitio-app-nav a').getBoundingClientRect();
    return { top: link.top, bottom: link.bottom, width: link.width, scrolled: window.scrollY };
  })()`)) as { top: number; bottom: number; width: number; scrolled: number };
  check(nav.width > 0, 'app shell: the navigation column is not shown at 1440px');
  check(nav.scrolled >= 2000, `app shell: the page scrolled only ${nav.scrolled}px`);
  check(
    nav.top >= 0 && nav.bottom <= 900,
    `app shell: after scrolling 2000px the nav's first link is at ${nav.top}px, out of view`,
  );
  await page.close();
}

// AppShell on a wide screen with a short page (#34): it fills the window and no more, so nothing scrolls and its
// ScrollFade stays hidden; the navigation column's line reaches the window's bottom.
{
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  watch(page, 'app shell short');
  await page.goto(`${origin}/fixture?ids=app-shell&mode=light`);
  await page.evaluate(`(() => {
    const app = document.querySelector('.feitio-app');
    // The app's own shell, right in the body: only that one fills the window.
    const frame = document.createElement('div');
    frame.className = 'feitio-app-frame';
    frame.append(app);
    document.body.replaceChildren(frame);
    document.body.style.padding = '0';
  })()`);
  await page.waitForTimeout(200);
  const short = (await page.evaluate(`(() => {
    const nav = document.querySelector('.feitio-app-nav').getBoundingClientRect();
    const fade = document.querySelector('.feitio-scroll-fade');
    return {
      height: document.documentElement.scrollHeight,
      window: document.documentElement.clientHeight,
      navBottom: nav.bottom,
      fade: fade ? fade.hasAttribute('data-visible') : false,
    };
  })()`)) as { height: number; window: number; navBottom: number; fade: boolean };
  check(
    short.height <= short.window,
    `app shell: a short page is ${short.height}px tall in a ${short.window}px window, so it scrolls`,
  );
  check(!short.fade, 'app shell: a short page shows its ScrollFade');
  check(
    Math.abs(short.navBottom - short.window) < 2,
    `app shell: the navigation column ends at ${short.navBottom}px, not at the window's bottom (${short.window}px)`,
  );
  // More links than the window holds: the column scrolls on its own and the page still does not.
  await page.evaluate(`(() => {
    const list = document.querySelector('.feitio-app-nav .drawer-body ul, .feitio-app-nav .drawer-body ol');
    const item = list.lastElementChild;
    for (let i = 0; i < 40; i++) list.append(item.cloneNode(true));
  })()`);
  await page.waitForTimeout(200);
  const long = (await page.evaluate(`({
    height: document.documentElement.scrollHeight,
    window: document.documentElement.clientHeight,
    navBottom: document.querySelector('.feitio-app-nav').getBoundingClientRect().bottom,
  })`)) as { height: number; window: number; navBottom: number };
  check(
    long.height <= long.window,
    `app shell: with a long navigation a short page is ${long.height}px tall in a ${long.window}px window, so it scrolls`,
  );
  check(
    Math.abs(long.navBottom - long.window) < 2,
    `app shell: with a long navigation the column ends at ${long.navBottom}px, not at the window's bottom (${long.window}px)`,
  );
  await page.close();
}

// A sticky Anchor in a detail Page's summary (MAID's Settings): one scroll at most, never two nested, and no
// scrollbar on the summary while it fits: the summary's own scroll and the Anchor's negative margin once gave it
// bars both ways.
{
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  watch(page, 'detail anchor');
  await page.goto(`${origin}/fixture?ids=page-detail,anchor-sticky&mode=light`);
  await page.evaluate(`(() => {
    const aside = document.querySelector('.feitio-page-detail > .aside');
    aside.replaceChildren(document.querySelector('.feitio-anchor[data-sticky]'));
    document.querySelector('.feitio-page').style.inlineSize = '72rem';
  })()`);
  await page.waitForTimeout(200);
  const box = (await page.evaluate(`(() => {
    const aside = document.querySelector('.feitio-page-detail > .aside');
    const anchor = aside.querySelector('.feitio-anchor');
    const scrolls = (el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
    return {
      beside: aside.getBoundingClientRect().left > document.querySelector('.feitio-page-detail > .main').getBoundingClientRect().right,
      aside: scrolls(aside),
      anchor: scrolls(anchor),
    };
  })()`)) as { beside: boolean; aside: boolean; anchor: boolean };
  check(
    box.beside,
    'detail anchor: the summary is not beside the content, so the case was not tried',
  );
  check(!box.aside, 'detail anchor: the summary holding a sticky Anchor scrolls while it fits');
  check(!box.anchor, 'detail anchor: the Anchor in the summary scrolls while it fits');
  // Taller than the window: the summary alone scrolls, downward only, and stays inside the detail grid.
  await page.evaluate(`(() => {
    const list = document.querySelector('.feitio-page-detail > .aside .feitio-anchor :is(ol, ul)');
    const item = list.lastElementChild;
    for (let i = 0; i < 40; i++) list.append(item.cloneNode(true));
  })()`);
  await page.waitForTimeout(200);
  const tall = (await page.evaluate(`(() => {
    const aside = document.querySelector('.feitio-page-detail > .aside');
    const anchor = aside.querySelector('.feitio-anchor');
    return {
      down: aside.scrollHeight > aside.clientHeight + 1,
      across: aside.scrollWidth > aside.clientWidth + 1,
      anchor: anchor.scrollHeight > anchor.clientHeight + 1,
      past: aside.getBoundingClientRect().right - document.querySelector('.feitio-page-detail').getBoundingClientRect().right,
    };
  })()`)) as { down: boolean; across: boolean; anchor: boolean; past: number };
  check(tall.down, 'detail anchor: a summary taller than the window does not scroll');
  check(!tall.across, 'detail anchor: a tall summary scrolls sideways');
  check(
    !tall.anchor,
    'detail anchor: the Anchor scrolls inside a tall summary (two nested scrolls)',
  );
  check(
    tall.past <= 1,
    `detail anchor: the summary passes the detail grid's edge by ${tall.past}px`,
  );
  // On a phone width the Anchor in the summary stays inside it.
  // A real phone: the window itself narrow, so a sideways scroll of the page would show.
  await page.setViewportSize({ width: 390, height: 844 });
  // The fixture box shrinks to its content, so the page is given the phone's width (less its gutters).
  await page.evaluate(
    `document.querySelector('.feitio-page').style.inlineSize = 'calc(100vw - 3rem)'`,
  );
  await page.waitForTimeout(200);
  const narrow = (await page.evaluate(`(() => {
    const aside = document.querySelector('.feitio-page-detail > .aside');
    const anchor = aside.querySelector('.feitio-anchor');
    const box = aside.getBoundingClientRect();
    const inner = anchor.getBoundingClientRect();
    return {
      // The Anchor inside the summary, the summary's content inside it, and no sideways scroll of the page.
      aside: aside.scrollWidth > aside.clientWidth + 1,
      anchor: inner.left < box.left - 1 || inner.right > box.right + 1 || anchor.scrollWidth > anchor.clientWidth + 1,
      page: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    };
  })()`)) as { aside: boolean; anchor: boolean; page: boolean };
  check(
    !narrow.aside && !narrow.anchor && !narrow.page,
    `detail anchor: on a narrow page something scrolls sideways (${JSON.stringify(narrow)})`,
  );
  await page.close();
}

// A sticky Anchor that fits hands the wheel to the page (#35): over it, on a long page, the window scrolls.
{
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  watch(page, 'anchor wheel');
  await page.goto(`${origin}/fixture?ids=anchor-sticky&mode=light`);
  await page.evaluate(`(() => {
    for (let i = 0; i < 200; i += 1) {
      const p = document.createElement('p');
      p.textContent = 'A long page, line ' + (i + 1);
      document.body.append(p);
    }
  })()`);
  await page.locator('.feitio-anchor[data-sticky]').hover();
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(400);
  const scrolled = (await page.evaluate('window.scrollY')) as number;
  check(scrolled > 0, 'anchor: the wheel over a sticky Anchor that fits did not scroll the page');
  await page.close();
}

// Masonry's max: on a 2560px screen, six narrow blocks would make more than three columns; with
// data-max="3" they make at most three, from the class alone (the page forbids inline styles).
{
  const page = await browser.newPage({
    viewport: { width: 2560, height: 1200 },
    reducedMotion: 'reduce',
  });
  watch(page, 'masonry max');
  await page.goto(`${origin}/fixture?ids=masonry-max,masonry-uncapped&mode=light`);
  // Each Masonry gets six Blocks of different heights, built in the page (no style attribute).
  await page.evaluate(`(() => {
    for (const masonry of document.querySelectorAll('.feitio-masonry')) {
      masonry.replaceChildren(...[3, 1, 4, 2, 5, 1].map((lines) => {
        const block = document.createElement('div');
        block.className = 'feitio-block';
        for (let i = 0; i < lines; i += 1) block.append(document.createElement('p'), 'Line');
        return block;
      }));
    }
  })()`);
  const columns =
    (await page.evaluate(`(() => [...document.querySelectorAll('.feitio-masonry')].map(
    (m) => new Set([...m.children].map((c) => Math.round(c.getBoundingClientRect().left))).size,
  ))()`)) as number[];
  const [capped = 0, uncapped = 0] = columns;
  check(capped > 1 && capped <= 3, `masonry max: data-max="3" makes ${capped} column(s) at 2560px`);
  check(
    uncapped > 3,
    `masonry max: without data-max, ${uncapped} column(s) at 2560px (expected more than 3)`,
  );
  await page.close();
}

// Heatmap: a named table; every square says its title and its level; the legend has the words.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}/en/components/heatmap/`);
  const weeks = page.locator('#ex-hm-weeks');
  check(
    (await weeks.getByRole('table', { name: 'Last 13 weeks, one square a day' }).count()) === 1,
    'heatmap: the weeks table has no accessible name',
  );
  check(
    (await weeks.locator('td[data-tone]').count()) === 91,
    'heatmap: 13 weeks by 7 days is not 91 squares',
  );
  check(
    (await weeks.getByRole('cell', { name: 'Nov 22, 2026, Down' }).count()) === 1,
    'heatmap: the last square does not say its title and level',
  );
  check(
    (await weeks.locator('thead th[scope="col"]').allTextContents()).join(' ') === 'Sep Oct Nov',
    'heatmap: the month labels are not Sep Oct Nov',
  );
  check(
    (await weeks.locator('tbody th[scope="row"]').count()) === 4,
    'heatmap: not every other weekday is labelled',
  );
  check(
    (await page.locator('#ex-hm-hours thead th[scope="col"]').allTextContents()).join(' ') ===
      '00h 06h 12h 18h',
    'heatmap: the hours are not labelled every 6 hours',
  );
  check(
    (await weeks.locator('.legend li').allTextContents()).join('|') ===
      'All answered|Some missed|Down|No data',
    'heatmap: the legend does not give every level its words',
  );
  check(
    (await page.locator('.feitio-heatmap[style], .feitio-heatmap [style]').count()) === 0,
    'heatmap: an inline style in the rendered HTML',
  );
  await page.close();
}

// The memory's components. InfoTip: the pointer resting opens it below the "i", touching it; the
// pointer can move onto the bubble and it stays, then goes a second after leaving both; the keyboard's
// focus opens it at once and Esc closes it with the focus kept; only one is open; axe with it open; on a
// phone a tap opens it and a tap elsewhere closes it.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'infotip');
  await page.goto(`${origin}/en/components/infotip/`);
  await settled(page);
  const mark = page.locator('.feitio-example [aria-describedby="ex-tip-close"]');
  const bubble = page.locator('#ex-tip-close');
  check(
    (await mark.getAttribute('aria-label')) === 'About Close in meaning',
    'infotip: the "i" is not named after its heading',
  );
  const size = await mark.boundingBox();
  check(
    Math.round(size?.width ?? 0) === 18 && Math.round(size?.height ?? 0) === 18,
    `infotip: the "i" is not 18px (${size?.width}×${size?.height})`,
  );
  await mark.hover();
  await page.waitForTimeout(100);
  check(!(await bubble.isVisible()), 'infotip: it opened before the pointer rested');
  await page.waitForTimeout(400);
  check(await bubble.isVisible(), 'infotip: the pointer resting does not open it');
  const at = (await page.evaluate(() => {
    const m = document.querySelector(
      '.feitio-example [aria-describedby="ex-tip-close"]',
    ) as HTMLElement;
    const b = document.getElementById('ex-tip-close') as HTMLElement;
    const r = m.getBoundingClientRect();
    const t = b.getBoundingClientRect();
    const gap = Number.parseFloat(getComputedStyle(b).getPropertyValue('--tip-gap'));
    return { gap: t.top - r.bottom, bridge: gap, below: b.dataset.side };
  })) as { gap: number; bridge: number; below: string };
  check(
    at.below === 'below' && Math.abs(at.gap - at.bridge) < 1,
    `infotip: the bubble does not touch the "i" (${JSON.stringify(at)})`,
  );
  const box = await bubble.boundingBox();
  if (box) {
    await page.mouse.move((size?.x ?? 0) + 9, (size?.y ?? 0) + 17);
    await page.mouse.move(box.x + 20, box.y - 2, { steps: 3 });
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 5 });
  }
  await page.waitForTimeout(1300);
  check(await bubble.isVisible(), 'infotip: moving onto the bubble closed it');
  await page.mouse.move(5, 5);
  await page.waitForTimeout(500);
  check(await bubble.isVisible(), 'infotip: it went at once when the pointer left');
  await page.waitForTimeout(1200);
  check(!(await bubble.isVisible()), 'infotip: it stays after the pointer left a second ago');
  await mark.focus();
  check(await bubble.isVisible(), 'infotip: the focus does not open it at once');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  check(!(await bubble.isVisible()), 'infotip: Esc does not close it');
  check(
    (await page.evaluate(() => document.activeElement?.getAttribute('aria-describedby'))) ===
      'ex-tip-close',
    'infotip: Esc moved the focus',
  );
  // axe with one open, at the top of the page (BackToTop, out of the landmarks on purpose, waits below).
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await mark.focus();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  check(await bubble.isVisible(), 'infotip: scrolling closed the one open by the focus');
  const follows = await page.evaluate(() => {
    const m = document.querySelector(
      '.feitio-example [aria-describedby="ex-tip-close"]',
    ) as HTMLElement;
    const b = document.getElementById('ex-tip-close') as HTMLElement;
    const tip = b.getBoundingClientRect();
    const i = m.getBoundingClientRect();
    // Below the "i", or above it when the window has no room under it.
    return Math.abs(tip.top - i.bottom) < 12 || Math.abs(tip.bottom - i.top) < 12;
  });
  check(follows, 'infotip: the bubble does not follow the "i" when the page scrolls');
  await axe(page, 'infotip open');
  await page.locator('[aria-describedby="ex-tip-links"]').focus();
  await page.waitForTimeout(400);
  check(
    (await page.locator('.feitio-infotip-bubble:popover-open').count()) === 1,
    'infotip: more than one open at a time',
  );
  await page.close();
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  watch(phone, 'infotip phone');
  await phone.goto(`${origin}/en/components/infotip/`);
  await settled(phone);
  await phone.locator('.feitio-example [aria-describedby="ex-tip-close"]').tap();
  await phone.waitForTimeout(400);
  const tip = phone.locator('#ex-tip-close');
  check(await tip.isVisible(), 'infotip phone: a tap does not open it');
  const inside = (await tip.boundingBox()) ?? { x: -1, width: 0 };
  check(
    inside.x >= 0 && inside.x + inside.width <= 390,
    'infotip phone: the bubble goes past the screen',
  );
  await phone.locator('h1').tap();
  await phone.waitForTimeout(400);
  check(!(await tip.isVisible()), 'infotip phone: a tap elsewhere does not close it');
  await phone.close();
}

// Tree: one Tab stop on the current file, its folders open; ↑ ↓ → ← and Enter move, open and close; a
// closed folder's items come into the page when it opens; type-ahead; the filter marks the matches and
// keeps the folders that lead to them; nothing matching says so. The long name is cut, whole in its title.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'tree');
  await page.goto(`${origin}/en/components/tree/`);
  await settled(page);
  const tree = page.locator('.feitio-example #ex-tree-memory');
  check(
    (await tree.getByRole('tree', { name: 'Memory' }).count()) === 1,
    'tree: no tree named Memory',
  );
  check(
    (
      await tree
        .locator('[tabindex="0"]')
        .evaluateAll((r) => r.map((x) => (x as HTMLElement).dataset.id))
    ).join() === 'fluxo',
    'tree: the one Tab stop is not the current file',
  );
  check(
    (await tree.locator('[data-id="tasks"]').getAttribute('aria-expanded')) === 'true',
    'tree: the current file’s folder is not open',
  );
  check(
    (await tree.locator('[data-id="cv"]').count()) === 0,
    'tree: a closed folder’s items are in the page',
  );
  const cut = await tree.locator('[data-id="fluxo"] .name').evaluate((n) => ({
    cut: n.scrollWidth > n.clientWidth || getComputedStyle(n).textOverflow === 'ellipsis',
    title: n.getAttribute('title'),
  }));
  check(
    cut.cut && cut.title === 'fluxo-automatico-dos-posts-linkedin.md',
    'tree: a long name is not cut with its title',
  );
  await tree.locator('[data-id="fluxo"]').focus();
  const focused = () =>
    page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.id ?? '');
  await page.keyboard.press('ArrowDown');
  check((await focused()) === 'publicacao', 'tree: ArrowDown does not move down');
  await page.keyboard.press('End');
  check((await focused()) === 'inbox', 'tree: End does not go to the last row');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  check((await focused()) === 'career', 'tree: ArrowUp does not skip a closed folder’s items');
  await page.keyboard.press('ArrowRight');
  check(
    (await tree.locator('[data-id="career"]').getAttribute('aria-expanded')) === 'true' &&
      (await tree.locator('[data-id="cv"]').isVisible()),
    'tree: ArrowRight does not open the folder with its items',
  );
  await page.keyboard.press('ArrowRight');
  check((await focused()) === 'linkedin', 'tree: ArrowRight does not enter the open folder');
  await page.keyboard.press('ArrowLeft');
  check((await focused()) === 'career', 'tree: ArrowLeft does not go up');
  await page.keyboard.press('ArrowLeft');
  check(
    (await tree.locator('[data-id="career"]').getAttribute('aria-expanded')) === 'false',
    'tree: ArrowLeft does not close the folder',
  );
  await page.keyboard.press('c');
  check((await focused()) === 'codex', 'tree: typing does not jump to a name');
  check((await tree.locator('[tabindex="0"]').count()) === 1, 'tree: more than one Tab stop');
  check(
    (
      await tree.locator('[data-id="inbox"]').evaluate((r) => {
        const id = r.getAttribute('aria-describedby') ?? '';
        return document.getElementById(id)?.textContent ?? '';
      })
    ).startsWith('Nothing here'),
    'tree: the empty folder does not say so',
  );
  const filtered = page.locator('.feitio-example #ex-tree-filter');
  check(
    (await filtered.locator('mark').allTextContents()).every(
      (m) => m.toLowerCase() === 'linkedin',
    ) && (await filtered.locator('mark').count()) === 3,
    'tree: the filter does not mark the matches',
  );
  check(
    (await filtered.locator('[data-id="cv"], [data-id="people"], [data-id="inbox"]').count()) === 0,
    'tree: the filter keeps what does not match',
  );
  check(
    ((await page.locator('.feitio-example #ex-tree-none').textContent()) ?? '').includes('zzz'),
    'tree: nothing matching does not say so',
  );
  await page.close();
}

// Tag dot: the dot before the word, decorative, from its group's colour; with href, the whole tag is
// the link. Heatmap values: the number in each cell, light on the dark ones, the empty a dot, links.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'tag dot');
  await page.goto(`${origin}/en/components/tag/`);
  const dots = page.locator('.feitio-example .feitio-tag[data-dot] > .dot[aria-hidden="true"]');
  check((await dots.count()) === 12, 'tag dot: the dots are missing or not decorative');
  const colours = new Set(
    await dots.evaluateAll((all) => all.map((d) => getComputedStyle(d).backgroundColor)),
  );
  check(colours.size === 6, `tag dot: not six colours (${colours.size})`);
  check(
    (await page.locator('.feitio-example a.feitio-tag[data-dot]').count()) === 6,
    'tag dot: the linked tags are not links',
  );
  await page.goto(`${origin}/en/components/heatmap/`);
  const values = page.locator('#ex-hm-values');
  check(
    (await values.getByRole('link', { name: /^117\b.*Over 100$/ }).count()) === 1,
    'heatmap values: the cell does not write its number as a link',
  );
  const high = await values
    .locator('td[data-tone="high"]')
    .first()
    .evaluate((td) => ({
      color: getComputedStyle(td).color,
      background: getComputedStyle(td).backgroundColor,
    }));
  check(
    high.color !== high.background,
    'heatmap values: the number is not readable on the dark cell',
  );
  check(
    (
      await values
        .locator('td[data-tone="empty"]')
        .first()
        .evaluate((td) => getComputedStyle(td, '::before').content)
    ).includes('·'),
    'heatmap values: an empty cell is not a dot',
  );
  await page.close();
}

// ScheduleCalendar: two weeks from Sunday with every day, the slots and the posts in them; the month
// as a table; Earlier, Later, Back to today and the switch move it (the docs draw the ranges), and
// the focus stays on the control. On a phone the days stack and nothing scrolls sideways.
for (const [width, name] of [
  [1440, 'wide'],
  [390, 'phone'],
] as const) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(`${origin}/en/components/schedulecalendar/`);
  const at = `schedulecalendar ${name}`;
  const weeks = '#ex-schedule-weeks';
  const range = async () => (await page.textContent(`${weeks} .range`)) ?? '';
  check(
    (await page.getByRole('group', { name: 'Posts' }).count()) >= 2,
    `${at}: the calendars have no name`,
  );
  check((await page.locator(`${weeks} .week`).count()) === 2, `${at}: not two weeks`);
  check(
    (await page.locator(`${weeks} .week .head > span`).allTextContents()).slice(0, 7).join(' ') ===
      'Sun Mon Tue Wed Thu Fri Sat',
    `${at}: the week does not run Sunday to Saturday`,
  );
  check((await range()) === 'Dec 13 – Dec 26', `${at}: the range is ${await range()}`);
  const today = page.locator(`${weeks} .day[aria-current="date"]`);
  check(
    (await today.locator('time').getAttribute('datetime')) === '2026-12-16',
    `${at}: today is not marked`,
  );
  check(
    (await today.locator('.row[data-slot]').first().textContent())?.includes(
      'Why I write the test first',
    ) === true,
    `${at}: the post does not sit in its slot`,
  );
  check(
    (await today.locator('.item .feitio-tag[data-variant="plain"] svg').count()) === 0 &&
      (await today.locator('.item .feitio-tag[data-variant="plain"]').textContent()) === 'New',
    `${at}: the kind is not a plain Tag`,
  );
  check(
    (await page.locator(`${weeks} .day[data-weekend] .empty`).first().textContent()) === 'No posts',
    `${at}: a weekend does not say No posts`,
  );
  check(
    (await page.locator(`${weeks} [data-go="today"]`).count()) === 0,
    `${at}: Back to today shows at today`,
  );
  if (name === 'wide') {
    const boxes = await page
      .locator(`${weeks} .week`)
      .first()
      .locator(':scope > .day')
      .evaluateAll((days) => days.map((d) => Math.round(d.getBoundingClientRect().width)));
    check(
      (boxes[0] ?? 0) < (boxes[1] ?? 0) && (boxes[6] ?? 0) < (boxes[5] ?? 0),
      `${at}: the weekends are not narrower (${boxes.join(', ')})`,
    );
  } else {
    const lefts = await page
      .locator(`${weeks} .week`)
      .first()
      .locator(':scope > .day')
      .evaluateAll(
        (days) => new Set(days.map((d) => Math.round(d.getBoundingClientRect().left))).size,
      );
    check(lefts === 1, `${at}: the days do not stack on a phone`);
  }
  // The steps: Later, then Back to today, with the focus kept.
  await page.click(`${weeks} [data-go="later"]`);
  check((await range()) === 'Dec 27 – Jan 9', `${at}: Later went to ${await range()}`);
  check(
    (await page.evaluate(() => document.activeElement?.getAttribute('data-go'))) === 'later',
    `${at}: the focus left Later`,
  );
  await page.click(`${weeks} [data-go="today"]`);
  check((await range()) === 'Dec 13 – Dec 26', `${at}: Back to today went to ${await range()}`);
  await page.click(`${weeks} .feitio-segmented button:nth-child(2)`);
  check(
    (await page.locator(`${weeks} table.month caption`).textContent()) === 'December 2026',
    `${at}: the switch did not show the month`,
  );
  // The month: a table, Sunday first; the other months' days soft; today ringed; one line a post.
  const month = '#ex-schedule-month';
  check(
    (await page.locator(`${month} thead th`).allTextContents()).join(' ') ===
      'Sun Mon Tue Wed Thu Fri Sat',
    `${at}: the month's head does not run Sunday to Saturday`,
  );
  check(
    (await page.locator(`${month} td[data-out]`).count()) === 4,
    `${at}: the days of the other months are not marked`,
  );
  check(
    (await page.locator(`${month} td[aria-current="date"] time`).getAttribute('datetime')) ===
      '2026-12-16',
    `${at}: today is not ringed in the month`,
  );
  const lines = await page.locator(`${month} .chip`).evaluateAll((chips) =>
    chips.map((c) => {
      const box = c.getBoundingClientRect();
      const cell = c.closest('td')?.getBoundingClientRect();
      const height = Number.parseFloat(getComputedStyle(c).lineHeight);
      return box.height < height * 2 && !!cell && box.right <= cell.right + 1;
    }),
  );
  check(
    lines.length > 0 && lines.every(Boolean),
    `${at}: a chip in the month takes more than one line or leaves its day`,
  );
  check(
    (await page.locator(`${month} .chip`).first().getAttribute('title'))?.includes(', ') === true,
    `${at}: a chip does not say its kind`,
  );
  await page.click(`${month} [data-go="earlier"]`);
  check(
    (await page.locator(`${month} [data-go="today"]`).count()) === 1,
    `${at}: away from today, Back to today does not appear`,
  );
  check(
    (await page.locator('.feitio-schedule[style], .feitio-schedule [style]').count()) === 0,
    `${at}: an inline style in the rendered HTML`,
  );
  await page.close();
}

// Masonry: columns on a wide screen, one on a phone; no block split between columns; no inline style.
for (const [width, name] of [
  [1440, 'wide'],
  [390, 'phone'],
] as const) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(`${origin}/en/components/masonry/`);
  const layout = (await page.evaluate(`(() => {
    const masonry = document.querySelector('.feitio-example .feitio-masonry');
    const children = [...masonry.children];
    return {
      columns: new Set(children.map((c) => Math.round(c.getBoundingClientRect().left))).size,
      split: children.filter((c) => c.getClientRects().length > 1).length,
      styled: document.querySelectorAll('.feitio-masonry[style], .feitio-masonry [style]').length,
    };
  })()`)) as { columns: number; split: number; styled: number };
  check(
    name === 'wide' ? layout.columns > 1 : layout.columns === 1,
    `masonry ${name}: ${layout.columns} column(s)`,
  );
  check(layout.split === 0, `masonry ${name}: ${layout.split} block(s) split between columns`);
  check(layout.styled === 0, `masonry ${name}: an inline style in the rendered HTML`);
  await page.close();
}

// Choosing from many. Combobox: typing filters (at most eight, the match in heavy type, how many more),
// the arrows and Enter pick, Esc keeps what was there; the filter look; an asynchronous search; axe with
// the list open. MultiSelector: tags in a row, Backspace, the limit. CheckboxTree: a group checks all,
// mixed in between. The reorderable lists by keyboard (each move said) and by dragging. Select's filter look.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'combobox');
  await page.goto(`${origin}/en/components/combobox/`);
  const field = page.locator('#ex-cb-fonte');
  await field.fill('hacker');
  const shown = () =>
    page.locator('#ex-cb-fonte-list [role="option"]:not([hidden])').allTextContents();
  check(
    (await shown()).join('|') ===
      'Hacker News · front page|Hacker News · Show HN|The Hacker Bulletin',
    `combobox: typing shows ${(await shown()).join('|')}`,
  );
  check(
    (await page.locator('#ex-cb-fonte-list mark').first().textContent()) === 'Hacker',
    'combobox: the matching part is not in a mark',
  );
  // At the top, as a page is checked: BackToTop (out of the landmarks, on purpose) waits below.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await axe(page, 'combobox open');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  check(
    (await field.inputValue()) === 'Hacker News · Show HN',
    `combobox: Enter picked "${await field.inputValue()}"`,
  );
  check(
    (await field.getAttribute('aria-expanded')) === 'false',
    'combobox: Enter did not close it',
  );
  await field.fill('lobsterz');
  check(
    (await page.locator('.feitio-combobox:has(#ex-cb-fonte) .note').textContent()) ===
      'Nothing called “lobsterz”. Check the spelling.',
    'combobox: nothing matching is not said',
  );
  await page.keyboard.press('Escape');
  check(
    (await field.inputValue()) === 'Hacker News · Show HN',
    'combobox: Esc did not keep what was there',
  );
  await field.fill('');
  await page.keyboard.press('ArrowDown');
  check((await shown()).length === 8, `combobox: ${(await shown()).length} shown, not 8 at most`);
  check(
    (
      (await page.locator('.feitio-combobox:has(#ex-cb-fonte) .note').textContent()) ?? ''
    ).startsWith('4 more'),
    'combobox: how many more match is not said',
  );
  await page.keyboard.press('Escape');
  // The filter look: "All" is a value; a filter that is on shows the ink line.
  const filter = page.locator('.feitio-combobox:has(#ex-cb-filtro)');
  const line = () => filter.locator('.box').evaluate((b) => getComputedStyle(b).borderTopColor);
  const on = await line();
  await page.click('#ex-cb-filtro');
  await page.click('#ex-cb-filtro-0');
  check(
    (await page.inputValue('#ex-cb-filtro')) === 'All',
    'combobox filter: All did not become the value',
  );
  check((await line()) !== on, 'combobox filter: All keeps the ink line of a filter that is on');
  // Searching on the server: it says so, then the page's answer shows.
  await page.locator('#ex-cb-post').fill('mac');
  check(
    (await page.locator('.feitio-combobox:has(#ex-cb-post) .note').textContent()) === 'Searching…',
    'combobox async: it does not say it is searching',
  );
  await page.waitForTimeout(1300);
  check(
    (await page.locator('#ex-cb-post-list [role="option"]:not([hidden])').count()) === 2,
    'combobox async: the answer did not show',
  );
  await page.close();
  // On a phone, the open filter list stays inside the screen.
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await phone.goto(`${origin}/en/components/combobox/`);
  await phone.click('#ex-cb-filtro');
  check(
    await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    'combobox phone: the open list scrolls the page sideways',
  );
  await phone.close();
}
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'multiselector');
  await page.goto(`${origin}/en/components/multiselector/`);
  const tags = () =>
    page.locator('.feitio-combobox:has(#ex-ms-tags) .picks > li').allTextContents();
  await page.locator('#ex-ms-tags').fill('soft');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  check(
    (await tags()).join('|') === '#testing|#tdd|#softwareengineering|#softskills',
    `multiselector: two picks in a row gave ${(await tags()).join('|')}`,
  );
  check(
    (await page.getAttribute('#ex-ms-tags', 'aria-expanded')) === 'true',
    'multiselector: the list closed after a pick',
  );
  // At the top, as a page is checked: BackToTop (out of the landmarks, on purpose) waits below.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await axe(page, 'multiselector open');
  await page.keyboard.press('Backspace');
  check((await tags()).length === 3, 'multiselector: Backspace did not remove the last tag');
  await page.click('.feitio-combobox:has(#ex-ms-tags) .picks button[aria-label="Remove #tdd"]');
  check(!(await tags()).includes('#tdd'), 'multiselector: the tag’s button did not remove it');
  check(
    (await page.evaluate(() => document.activeElement?.id)) === 'ex-ms-tags',
    'multiselector: after a removal the focus is not in the field',
  );
  check(
    (await page.locator('.feitio-combobox:has(#ex-ms-limite) .limit').textContent()) ===
      '3 of 3: remove one to add another.',
    'multiselector: the full one does not say so',
  );
  await page.click('#ex-ms-limite');
  check(
    (await page.getAttribute('#ex-ms-limite', 'aria-expanded')) === 'false',
    'multiselector: the full one opened its list',
  );
  await page.close();
}
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'checkboxtree');
  await page.goto(`${origin}/en/components/checkboxtree/`);
  const posts = page.locator('#ex-ct-perm .group').first();
  const group = posts.locator('input[data-group]');
  check(
    await group.evaluate((i) => (i as HTMLInputElement).indeterminate),
    'checkboxtree: partly on is not mixed',
  );
  await group.check();
  check(
    (await posts.locator('.items input:checked').count()) === 3 &&
      (await posts.locator('.count').textContent()) === '3 of 3',
    'checkboxtree: the group did not check all of it',
  );
  await posts.locator('.items input').first().uncheck();
  check(
    await group.evaluate((i) => (i as HTMLInputElement).indeterminate),
    'checkboxtree: one item off did not make it mixed',
  );
  const closed = page.locator('#ex-ct-perm .group').nth(1);
  check(await closed.locator('.items').isHidden(), 'checkboxtree: the closed group shows');
  await closed.locator('.toggle').click();
  check(await closed.locator('.items').isVisible(), 'checkboxtree: the button did not open it');
  await page.close();
}
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'reorderablechecklist');
  await page.goto(`${origin}/en/components/reorderablechecklist/`);
  const order = () =>
    page
      .locator('#ex-rc-colunas li[data-id]')
      .evaluateAll((l) => l.map((li) => (li as HTMLElement).dataset.id).join('|'));
  const status = page.locator('#ex-rc-colunas [role="status"]');
  await page.focus('#ex-rc-colunas li[data-id="palavras"] .handle');
  await page.keyboard.press('Space');
  check(
    (await status.textContent()) === 'Words picked up, 3 of 4.',
    `reorder: picking up said "${await status.textContent()}"`,
  );
  await page.keyboard.press('ArrowUp');
  check((await order()) === 'post|palavras|etapa|data', `reorder: ArrowUp gave ${await order()}`);
  check(
    (await status.textContent()) === 'Words, 2 of 4',
    `reorder: the move said "${await status.textContent()}"`,
  );
  check(
    (await page.evaluate(() => document.activeElement?.closest('li')?.dataset.id)) === 'palavras',
    'reorder: the handle lost the focus',
  );
  await page.keyboard.press('Escape');
  check((await order()) === 'post|etapa|palavras|data', 'reorder: Esc did not take it back');
  // Dragging: the row follows the pointer, and letting go moves it.
  const handle = await page.locator('#ex-rc-colunas li[data-id="post"] .handle').boundingBox();
  if (handle) {
    await page.mouse.move(handle.x + 10, handle.y + 10);
    await page.mouse.down();
    await page.mouse.move(handle.x + 12, handle.y + 60, { steps: 4 });
    await page.mouse.move(handle.x + 12, handle.y + 140, { steps: 4 });
    check(
      (await page.locator('#ex-rc-colunas li.gap').count()) === 1,
      'reorder: no gap shows where the row lands',
    );
    await page.mouse.up();
  }
  check((await order()) === 'etapa|palavras|post|data', `reorder: the drag gave ${await order()}`);
  await page.close();
}
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'reorderabletiles');
  await page.goto(`${origin}/en/components/reorderabletiles/`);
  const month = page.locator('#ex-rt-filtros li[data-id="mes"]');
  await month.locator('.toggle').click();
  check(
    (await month.getAttribute('data-hidden')) === '' &&
      (await month.locator('.word').textContent()) === 'Show',
    'tiles: Hide did not hide it',
  );
  await page.focus('#ex-rt-filtros li[data-id="mes"] .handle');
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowLeft');
  const order = await page
    .locator('#ex-rt-filtros li[data-id]')
    .evaluateAll((l) => l.map((li) => (li as HTMLElement).dataset.id).join('|'));
  check(order === 'mes|etapa|fonte', `tiles: ArrowLeft gave ${order}`);
  await page.close();
}
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page, 'select filter');
  await page.goto(`${origin}/en/components/select/`);
  const stage = page.locator('.feitio-select[data-look="filter"]:has(#ex-sel-etapa)');
  const line = () => stage.evaluate((b) => getComputedStyle(b).borderTopColor);
  const on = await line();
  await page.selectOption('#ex-sel-etapa', '');
  check((await line()) !== on, 'select filter: All keeps the ink line of a filter that is on');
  check(
    (await stage.locator('label').textContent()) === 'Stage:',
    'select filter: no name before the value',
  );
  await page.close();
}

// For agents: every page has its Markdown, every language its llms.txt and llms-full.txt, and the root llms.txt lists them.
{
  const root = await readFile(join(dist, 'llms.txt'), 'utf8').catch(() => '');
  check(
    LOCALES.every((l) => root.includes(`${l}/llms.txt`)),
    'llms.txt: the root does not list every language',
  );
  for (const lang of LOCALES) {
    const index = await readFile(join(dist, lang, 'llms.txt'), 'utf8').catch(() => '');
    check(index.includes('index.md'), `llms.txt: ${lang} lists no page`);
    const full = await readFile(join(dist, lang, 'llms-full.txt'), 'utf8').catch(() => '');
    check(full.length > 50000, `llms-full.txt: ${lang} is too short`);
    for (const path of PAGES) {
      const md = await readFile(join(dist, lang, path, 'index.md'), 'utf8').catch(() => '');
      check(md.startsWith('# '), `markdown: ${lang}/${path} has no Markdown copy`);
    }
  }
}

await browser.close();
server.stop();
if (problems.length) {
  console.error(
    `The docs site has ${problems.length} problem(s):\n${problems.map((p) => `- ${p}`).join('\n')}`,
  );
  process.exit(1);
}
console.log(`The docs site passed. Screenshots in ${shots}`);
