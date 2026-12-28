import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { libraryFiles } from '../modules/catalog/data/library-files.ts';
import { renderPenpotObjects } from '../modules/render/actions/render-penpot-objects.ts';
import { screenshotHtmlPage } from '../modules/render/actions/screenshot-html-page.ts';
import type { PenpotRpc } from '../modules/rpc/data/penpot-rpc.ts';

type Json = Record<string, unknown>;

/**
 * Each file's cover as Penpot draws it, at full size and at the size of a dashboard thumbnail (250px
 * wide), plus one sheet of every thumbnail side by side, into `out`.
 */
export async function renderCovers(options: {
  rpc: PenpotRpc;
  penpot: string;
  tokenFile: string;
  publicUrl: string;
  chrome: string;
  projectId: string;
  only: readonly string[];
  out: string;
}): Promise<string[]> {
  await mkdir(options.out, { recursive: true });
  const files = await options.rpc.call<{ id: string; name: string }[]>('get-project-files', {
    projectId: options.projectId,
  });
  const written: string[] = [];
  for (const library of libraryFiles.filter(
    (f) => options.only.length === 0 || options.only.includes(f.slug),
  )) {
    const fileId = files.find((f) => f.name === library.name)?.id;
    if (!fileId) continue;
    const data = (await options.rpc.call<Json>('get-file', { id: fileId })).data as Json;
    const index = data.pagesIndex as Record<string, Json>;
    const pageId = (data.pages as string[]).find((id) => index[id]?.name === 'Cover');
    if (!pageId) continue;
    const board = Object.values(index[pageId]?.objects as Record<string, Json>).find(
      (o) => o.useForThumbnail,
    );
    if (!board) continue;
    for (const [suffix, scale] of [
      ['full', 0.5],
      ['thumb', 250 / 1920],
    ] as const) {
      const file = join(options.out, `${library.slug}-${suffix}.png`);
      await renderPenpotObjects({
        ...options,
        fileId,
        pageId,
        targets: [{ id: String(board.id), file }],
        margin: 0,
        scale,
      });
      written.push(file);
    }
  }
  const thumbs = written.filter((f) => f.endsWith('-thumb.png'));
  const sheet = join(options.out, 'sheet.html');
  await Bun.write(
    sheet,
    `<!doctype html><body style="margin:24px;background:#2a2a2a;display:grid;grid-template-columns:repeat(4,250px);gap:24px">${thumbs
      .map((f) => `<img src="file://${f}" style="width:250px;border-radius:6px">`)
      .join('')}</body>`,
  );
  await screenshotHtmlPage(options.chrome, sheet, join(options.out, 'sheet.png'));
  return [...written, join(options.out, 'sheet.png')];
}
