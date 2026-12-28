import { chromium } from 'playwright-core';

/** A PNG of a whole local HTML page (files only; any network request is blocked). */
export async function screenshotHtmlPage(
  chrome: string,
  htmlFile: string,
  out: string,
): Promise<void> {
  const browser = await chromium.launch({ executablePath: chrome });
  try {
    const page = await browser.newPage({
      viewport: { width: 1400, height: 900 },
      deviceScaleFactor: 2,
    });
    await page.route('**/*', (route) =>
      route.request().url().startsWith('file:') ? route.continue() : route.abort(),
    );
    await page.goto(`file://${htmlFile}`);
    await page.screenshot({ path: out, fullPage: true });
  } finally {
    await browser.close();
  }
}
