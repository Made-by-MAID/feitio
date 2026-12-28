import { chromium } from 'playwright-core';
import { checkLocalUrl } from '../../rpc/calculations/check-local-url.ts';

export type RenderTarget = { readonly id: string; readonly file: string };

/**
 * PNGs of Penpot shapes as Penpot itself draws them: its render page (the one its exporter uses), opened in
 * headless Chrome. Requests to Penpot on 127.0.0.1 carry the access token; every other request is blocked,
 * so the token goes nowhere else. Each shape is shot with `margin` px around it, for lines and shadows
 * that sit outside its box.
 */
export async function renderPenpotObjects(options: {
  penpot: string;
  tokenFile: string;
  publicUrl: string;
  chrome: string;
  fileId: string;
  pageId: string;
  targets: readonly RenderTarget[];
  margin: number;
  scale: number;
}): Promise<void> {
  const origin = checkLocalUrl(options.penpot);
  const token = (await Bun.file(options.tokenFile).text()).trim();
  const browser = await chromium.launch({ executablePath: options.chrome });
  try {
    const context = await browser.newContext({
      deviceScaleFactor: options.scale,
      viewport: { width: 1600, height: 1200 },
    });
    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      if (url.pathname === '/js/config.js') {
        // The frontend calls the API at its public address: point it at 127.0.0.1 instead.
        const response = await route.fetch();
        const body = (await response.text()).replaceAll(options.publicUrl, origin);
        return route.fulfill({ response, body });
      }
      return route.continue({
        headers: { ...route.request().headers(), authorization: `Token ${token}` },
      });
    });
    const page = await context.newPage();
    const query = new URLSearchParams({
      'file-id': options.fileId,
      'page-id': options.pageId,
      route: 'objects',
    });
    for (const target of options.targets) query.append('object-id', target.id);
    await page.goto(`${origin}/render.html?${query}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({
      content: `svg[id^="screenshot-"] { overflow: visible; display: block; margin: ${options.margin * 2}px; }`,
    });
    for (const target of options.targets) {
      const element = page.locator(`#screenshot-${target.id}`);
      await element.evaluate((e) => e.scrollIntoView({ block: 'center' }));
      const box = await element.boundingBox();
      if (!box) throw new Error(`Penpot did not draw ${target.id}`);
      await page.screenshot({
        path: target.file,
        clip: {
          x: box.x - options.margin,
          y: box.y - options.margin,
          width: box.width + 2 * options.margin,
          height: box.height + 2 * options.margin,
        },
      });
    }
  } finally {
    await browser.close();
  }
}
