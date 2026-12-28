import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { renderHtmlElements } from '../modules/render/actions/render-html-elements.ts';
import { renderPenpotObjects } from '../modules/render/actions/render-penpot-objects.ts';
import { screenshotHtmlPage } from '../modules/render/actions/screenshot-html-page.ts';
import {
  type ComparisonRow,
  comparisonPage,
} from '../modules/render/calculations/comparison-page.ts';
import { kebabCase } from '../modules/render/calculations/kebab-case.ts';
import { referenceMarkup } from '../modules/render/calculations/reference-markup.ts';
import { referencePage } from '../modules/render/calculations/reference-page.ts';
import type { PenpotRpc } from '../modules/rpc/data/penpot-rpc.ts';

type Json = Record<string, unknown>;

export type CompareOptions = {
  readonly rpc: PenpotRpc;
  readonly penpot: string;
  readonly tokenFile: string;
  readonly publicUrl: string;
  readonly chrome: string;
  readonly feitioCore: string;
  readonly fileId: string;
  readonly out: string;
  readonly log: (line: string) => void;
};

function visualSize(shape: Json): { width: number; height: number } {
  const stroke = ((shape.strokes ?? []) as Json[])[0];
  const outside = stroke?.strokeAlignment === 'outer' ? Number(stroke.strokeWidth) * 2 : 0;
  return { width: Number(shape.width) + outside, height: Number(shape.height) + outside };
}

/**
 * Draws every variant of the library twice, by Penpot (its render page) and by Feitio's CSS, and writes one
 * side-by-side page per set, as HTML and PNG, into `out`.
 */
export async function compareLibrary(options: CompareOptions): Promise<string[]> {
  const file = await options.rpc.call<Json>('get-file', { id: options.fileId });
  const data = file.data as Json;
  const index = data.pagesIndex as Record<string, Json>;
  const pageId = (data.pages as string[]).find((id) => index[id]?.name === 'Components');
  if (!pageId) throw new Error('the library has no Components page: run sync first');
  const objects = index[pageId]?.objects as Record<string, Json>;
  const components = data.components as Record<string, Json>;
  const sets = Object.values(objects).filter((o) => o.isVariantContainer);

  const variants = sets.flatMap((set) => {
    const setKey = kebabCase(String(set.name));
    return [...(set.shapes as string[])].reverse().map((id) => {
      const shape = objects[id] as Json;
      const props = (
        (components[String(shape.componentId)]?.variantProperties ?? []) as Json[]
      ).map((p) => String(p.value));
      return {
        id,
        shape,
        setKey,
        setName: String(set.name),
        props,
        slug: `${setKey}--${props.join('-')}`,
      };
    });
  });
  await mkdir(join(options.out, 'penpot'), { recursive: true });
  await mkdir(join(options.out, 'feitio'), { recursive: true });

  const margin = 16;
  await renderPenpotObjects({
    penpot: options.penpot,
    tokenFile: options.tokenFile,
    publicUrl: options.publicUrl,
    chrome: options.chrome,
    fileId: options.fileId,
    pageId,
    targets: variants.map((v) => ({
      id: v.id,
      file: join(options.out, 'penpot', `${v.slug}.png`),
    })),
    margin,
    scale: 2,
  });
  options.log(`penpot: ${variants.length} variants drawn`);

  const css = ['tokens.css', 'fonts.css', 'base.css', 'components.css'].map((f) =>
    join(options.feitioCore, 'css', f),
  );
  const sprite = await Bun.file(join(options.feitioCore, 'icons', 'sprite.svg')).text();
  const known = variants.filter((v) => referenceMarkup(v.setKey, v.props) !== undefined);
  const htmlFile = join(options.out, 'feitio', 'reference.html');
  await Bun.write(
    htmlFile,
    referencePage(
      css,
      sprite,
      known.map((v) => ({ id: v.slug, html: referenceMarkup(v.setKey, v.props) as string })),
    ),
  );
  const sizes = await renderHtmlElements({
    chrome: options.chrome,
    htmlFile,
    targets: known.map((v) => ({
      selector: `[data-ref="${v.slug}"]`,
      file: join(options.out, 'feitio', `${v.slug}.png`),
    })),
    margin,
    scale: 2,
  });
  options.log(`feitio: ${known.length} variants drawn`);

  const pages: string[] = [];
  for (const set of sets) {
    const rows: ComparisonRow[] = known.flatMap((v, i) =>
      v.setName === set.name
        ? [
            {
              name: v.props.join(' · '),
              penpot: join(options.out, 'penpot', `${v.slug}.png`),
              feitio: join(options.out, 'feitio', `${v.slug}.png`),
              penpotSize: visualSize(v.shape),
              feitioSize: sizes[i] as { width: number; height: number },
            },
          ]
        : [],
    );
    const name = kebabCase(String(set.name));
    const html = join(options.out, `${name}.html`);
    await Bun.write(
      html,
      comparisonPage(`${set.name}: Penpot (left) and Feitio's CSS (right)`, rows),
    );
    await screenshotHtmlPage(options.chrome, html, join(options.out, `${name}.png`));
    pages.push(join(options.out, `${name}.png`));
  }
  return pages;
}
