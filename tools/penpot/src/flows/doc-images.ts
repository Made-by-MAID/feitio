import { createHash } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { ComponentDoc } from '../modules/docs/data/component-doc.ts';
import { type Media, uploadMedia } from '../modules/library/actions/upload-media.ts';
import type { DemoImage, DocImages } from '../modules/library/calculations/doc-boards.ts';
import { renderDemos } from '../modules/render/actions/render-demos.ts';
import type { PenpotRpc } from '../modules/rpc/data/penpot-rpc.ts';

export type DocImageOptions = {
  readonly rpc: PenpotRpc;
  readonly chrome: string;
  readonly feitioCore: string;
  readonly docsStyles: string;
  /** Where the pictures and the cache of uploaded media go. */
  readonly out: string;
};

/**
 * The pictures of a component page: its anatomy demo (with where its numbered parts are) and each do
 * and don't, drawn by Feitio's CSS and uploaded to the file. A picture already uploaded to the file
 * (same HTML) is reused from the cache in `out`.
 */
export async function docImages(
  options: DocImageOptions,
  fileId: string,
  doc: ComponentDoc,
): Promise<DocImages> {
  const demos = [
    ...(doc.anatomy
      ? [{ key: 'anatomy', html: doc.anatomy.demo.html, wrap: 'anatomy' as const }]
      : []),
    ...doc.pairs.flatMap((p, i) => [
      { key: `pair-${i + 1}-do`, html: p.good.html, wrap: 'pair' as const },
      { key: `pair-${i + 1}-dont`, html: p.bad.html, wrap: 'pair' as const },
    ]),
  ];
  if (!demos.length) return { pairs: [] };
  const dir = join(options.out, doc.slug);
  await mkdir(dir, { recursive: true });
  const css = [
    ...['tokens.css', 'fonts.css', 'base.css', 'components.css'].map((f) =>
      join(options.feitioCore, 'css', f),
    ),
    join(options.docsStyles, 'demos.css'),
  ];
  const sprite = await Bun.file(join(options.feitioCore, 'icons', 'sprite.svg')).text();
  const rendered = await renderDemos({
    chrome: options.chrome,
    cssFiles: css,
    sprite,
    demos,
    outDir: dir,
    maxWidth: 480,
  });
  const cacheFile = join(options.out, 'media-cache.json');
  const cache: Record<string, Media> = (await Bun.file(cacheFile).exists())
    ? await Bun.file(cacheFile).json()
    : {};
  const pictures = new Map<
    string,
    DemoImage & {
      parts: DocImages extends { anatomy?: infer A }
        ? A extends { parts: infer P }
          ? P
          : never
        : never;
    }
  >();
  for (const demo of rendered) {
    const bytes = new Uint8Array(await Bun.file(demo.file).arrayBuffer());
    const key = `${fileId}:${createHash('sha1').update(bytes).digest('hex')}`;
    const media =
      cache[key] ?? (await uploadMedia(options.rpc, fileId, `${doc.slug}-${demo.key}`, bytes));
    cache[key] = media;
    pictures.set(demo.key, {
      ...media,
      shown: { width: demo.width, height: demo.height },
      parts: demo.parts,
    });
  }
  await Bun.write(cacheFile, JSON.stringify(cache, null, 2));
  const anatomy = pictures.get('anatomy');
  return {
    ...(anatomy ? { anatomy } : {}),
    pairs: doc.pairs.map((_, i) => ({
      good: pictures.get(`pair-${i + 1}-do`),
      bad: pictures.get(`pair-${i + 1}-dont`),
    })),
  };
}
