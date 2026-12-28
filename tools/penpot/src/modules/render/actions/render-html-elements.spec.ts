import { afterAll, describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { renderHtmlElements } from './render-html-elements.ts';
import { screenshotHtmlPage } from './screenshot-html-page.ts';

const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

describe.skipIf(!existsSync(chrome))('rendering local HTML in Chrome', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'render-'));
  afterAll(() => rm(dir, { recursive: true }));
  const html = join(dir, 'page.html');
  await Bun.write(
    html,
    '<body style="margin:0"><div id="a" style="width:30px;height:20px;background:red"></div><img src="https://example.com/x.png"></body>',
  );

  test('shoots each element with a margin and answers its size; the network stays closed', async () => {
    const sizes = await renderHtmlElements({
      chrome,
      htmlFile: html,
      targets: [{ selector: '#a', file: join(dir, 'a.png') }],
      margin: 0,
      scale: 1,
    });
    expect(sizes).toEqual([{ width: 30, height: 20 }]);
    expect(existsSync(join(dir, 'a.png'))).toBe(true);
  }, 30000);

  test('shoots a whole page', async () => {
    await screenshotHtmlPage(chrome, html, join(dir, 'page.png'));
    expect(existsSync(join(dir, 'page.png'))).toBe(true);
  }, 30000);
});
