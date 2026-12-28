import { chromium } from 'playwright-core';

/**
 * PNGs of the elements of a local HTML page (Feitio's own CSS rendering its components), each shot with
 * `margin` px around it, and each element's size. The page may load files only: any network request is blocked.
 */
export async function renderHtmlElements(options: {
  chrome: string;
  htmlFile: string;
  targets: readonly { readonly selector: string; readonly file: string }[];
  margin: number;
  scale: number;
}): Promise<{ width: number; height: number }[]> {
  const browser = await chromium.launch({ executablePath: options.chrome });
  try {
    const context = await browser.newContext({
      deviceScaleFactor: options.scale,
      viewport: { width: 1600, height: 1200 },
      colorScheme: 'light',
      reducedMotion: 'reduce',
    });
    await context.route('**/*', (route) =>
      route.request().url().startsWith('file:') ? route.continue() : route.abort(),
    );
    const page = await context.newPage();
    await page.goto(`file://${options.htmlFile}`);
    await page.evaluate(() => document.fonts.ready);
    const sizes: { width: number; height: number }[] = [];
    for (const target of options.targets) {
      const element = page.locator(target.selector);
      await element.evaluate((e) => e.scrollIntoView({ block: 'center' }));
      const box = await element.boundingBox();
      if (!box) throw new Error(`nothing drawn for ${target.selector}`);
      sizes.push({ width: box.width, height: box.height });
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
    return sizes;
  } finally {
    await browser.close();
  }
}
