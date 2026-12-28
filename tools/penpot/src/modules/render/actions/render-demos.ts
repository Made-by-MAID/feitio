import { join } from 'node:path';
import { chromium } from 'playwright-core';
import type { PartBox } from '../../library/calculations/doc-boards.ts';

export type RenderedDemo = {
  readonly key: string;
  readonly file: string;
  /** Its size on the page, in CSS px (the PNG is drawn at twice that). */
  readonly width: number;
  readonly height: number;
  /** The numbered parts (`data-part`) of an anatomy demo, in CSS px from its corner. */
  readonly parts: readonly PartBox[];
};

/**
 * PNGs of the docs' demos drawn by Feitio's CSS (core and the docs' demo styles), each inside the
 * wrapper the docs put it in (`.do .demo`, `.sketch-anatomy .parts`), at most `maxWidth` wide, with the
 * boxes of its numbered parts. Files only: any network request is blocked.
 */
export async function renderDemos(options: {
  chrome: string;
  cssFiles: readonly string[];
  sprite: string;
  demos: readonly { key: string; html: string; wrap: 'pair' | 'anatomy' }[];
  outDir: string;
  maxWidth: number;
}): Promise<RenderedDemo[]> {
  const links = options.cssFiles.map((f) => `<link rel="stylesheet" href="file://${f}">`).join('');
  const boxes = options.demos
    .map((d) =>
      d.wrap === 'pair'
        ? `<div class="do" style="display:inline-block;max-width:${options.maxWidth}px"><div class="demo" id="${d.key}">${d.html}</div></div>`
        : `<div class="sketch-anatomy" style="display:inline-block;max-width:${options.maxWidth}px"><div class="parts" id="${d.key}" style="display:inline-block">${d.html}</div></div>`,
    )
    .map((b) => `<div style="padding:24px">${b}</div>`)
    .join('');
  const page = join(options.outDir, 'demos.html');
  await Bun.write(
    page,
    `<!doctype html><html lang="en"><head><meta charset="utf-8">${links}</head><body style="margin:0"><div hidden>${options.sprite}</div>${boxes}</body></html>`,
  );
  const browser = await chromium.launch({ executablePath: options.chrome });
  try {
    const context = await browser.newContext({
      deviceScaleFactor: 2,
      viewport: { width: 1200, height: 900 },
      colorScheme: 'light',
      reducedMotion: 'reduce',
    });
    await context.route('**/*', (route) =>
      route.request().url().startsWith('file:') ? route.continue() : route.abort(),
    );
    const tab = await context.newPage();
    await tab.goto(`file://${page}`);
    await tab.evaluate(() => document.fonts.ready);
    const out: RenderedDemo[] = [];
    for (const demo of options.demos) {
      const element = tab.locator(`[id="${demo.key}"]`);
      await element.evaluate((e) => e.scrollIntoView({ block: 'center' }));
      const box = await element.boundingBox();
      if (!box || box.width < 1 || box.height < 1) continue;
      const parts = await element.evaluate((root) => {
        const r = root.getBoundingClientRect();
        return [...root.querySelectorAll('[data-part]')]
          .sort((a, b) => Number(a.getAttribute('data-part')) - Number(b.getAttribute('data-part')))
          .map((p) => {
            const b = p.getBoundingClientRect();
            return { x: b.x - r.x, y: b.y - r.y, w: b.width, h: b.height };
          });
      });
      const file = join(options.outDir, `${demo.key}.png`);
      await tab.screenshot({ path: file, clip: box });
      out.push({ key: demo.key, file, width: box.width, height: box.height, parts });
    }
    return out;
  } finally {
    await browser.close();
  }
}
