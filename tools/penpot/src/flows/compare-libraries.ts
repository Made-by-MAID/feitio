import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { definitionsByFile } from '../components/index.ts';
import { loadKit } from '../modules/catalog/actions/load-kit.ts';
import type { ComponentDefinition } from '../modules/catalog/data/component-definition.ts';
import { libraryFiles } from '../modules/catalog/data/library-files.ts';
import { renderHtmlElements } from '../modules/render/actions/render-html-elements.ts';
import { renderPenpotObjects } from '../modules/render/actions/render-penpot-objects.ts';
import { screenshotHtmlPage } from '../modules/render/actions/screenshot-html-page.ts';
import {
  type ComparisonRow,
  comparisonPage,
} from '../modules/render/calculations/comparison-page.ts';
import { kebabCase } from '../modules/render/calculations/kebab-case.ts';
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
  readonly projectId: string;
  readonly only: readonly string[];
  readonly out: string;
  readonly log: (line: string) => void;
};

function visualSize(shape: Json): { width: number; height: number } {
  const stroke = ((shape.strokes ?? []) as Json[])[0];
  const outside = stroke?.strokeAlignment === 'outer' ? Number(stroke.strokeWidth) * 2 : 0;
  return { width: Number(shape.width) + outside, height: Number(shape.height) + outside };
}

/**
 * Draws every variant of each library file twice, by Penpot (its render page) and by Feitio's CSS, and
 * writes one side-by-side page per set, as HTML and PNG, into `out/<file>/`.
 */
export async function compareLibraries(options: CompareOptions): Promise<string[]> {
  const { kit } = await loadKit(options.feitioCore, join(import.meta.dir, '..', '..', 'fonts'));
  const files = await options.rpc.call<{ id: string; name: string }[]>('get-project-files', {
    projectId: options.projectId,
  });
  const pages: string[] = [];
  for (const library of libraryFiles.filter(
    (f) => options.only.length === 0 || options.only.includes(f.slug),
  )) {
    const fileId = files.find((f) => f.name === library.name)?.id;
    if (!fileId) continue;
    const definitions = definitionsByFile[library.slug] ?? [];
    const keyOf = new Map(
      definitions.flatMap((d) =>
        d.sets(kit).map((set) => [set.name, { key: set.key, definition: d }] as const),
      ),
    );
    pages.push(...(await compareFile(options, fileId, keyOf, join(options.out, library.slug))));
  }
  return pages;
}

async function compareFile(
  options: CompareOptions,
  fileId: string,
  keyOf: ReadonlyMap<string, { key: string; definition: ComponentDefinition }>,
  out: string,
): Promise<string[]> {
  const file = await options.rpc.call<Json>('get-file', { id: fileId });
  const data = file.data as Json;
  const index = data.pagesIndex as Record<string, Json>;
  const components = data.components as Record<string, Json>;
  const all = (data.pages as string[]).flatMap((pageId) =>
    Object.values(index[pageId]?.objects as Record<string, Json>)
      .filter((o) => o.isVariantContainer)
      .map((set) => ({ pageId, set, objects: index[pageId]?.objects as Record<string, Json> })),
  );
  const variants = all.flatMap(({ pageId, set, objects }) => {
    const known = keyOf.get(String(set.name));
    const setKey = known?.key ?? kebabCase(String(set.name));
    return [...(set.shapes as string[])].reverse().map((id) => {
      const shape = objects[id] as Json;
      const props = (
        (components[String(shape.componentId)]?.variantProperties ?? []) as Json[]
      ).map((p) => String(p.value));
      const html = known?.definition.reference(setKey, props);
      return {
        id,
        pageId,
        shape,
        setKey,
        setName: String(set.name),
        props,
        html,
        slug: `${setKey}--${props.join('-')}`,
      };
    });
  });
  await mkdir(join(out, 'penpot'), { recursive: true });
  await mkdir(join(out, 'feitio'), { recursive: true });
  const margin = 16;
  for (const pageId of new Set(variants.map((v) => v.pageId))) {
    await renderPenpotObjects({
      penpot: options.penpot,
      tokenFile: options.tokenFile,
      publicUrl: options.publicUrl,
      chrome: options.chrome,
      fileId,
      pageId,
      targets: variants
        .filter((v) => v.pageId === pageId)
        .map((v) => ({ id: v.id, file: join(out, 'penpot', `${v.slug}.png`) })),
      margin,
      scale: 2,
    });
  }
  options.log(`${out}: ${variants.length} variants drawn by Penpot`);
  const css = ['tokens.css', 'fonts.css', 'base.css', 'components.css'].map((f) =>
    join(options.feitioCore, 'css', f),
  );
  const sprite = await Bun.file(join(options.feitioCore, 'icons', 'sprite.svg')).text();
  const known = variants.filter((v) => v.html !== undefined);
  const htmlFile = join(out, 'feitio', 'reference.html');
  await Bun.write(
    htmlFile,
    referencePage(
      css,
      sprite,
      known.map((v) => ({ id: v.slug, html: v.html as string })),
    ),
  );
  const sizes = known.length
    ? await renderHtmlElements({
        chrome: options.chrome,
        htmlFile,
        targets: known.map((v) => ({
          selector: `[data-ref="${v.slug}"]`,
          file: join(out, 'feitio', `${v.slug}.png`),
        })),
        margin,
        scale: 2,
      })
    : [];
  const pages: string[] = [];
  for (const setName of new Set(variants.map((v) => v.setName))) {
    const rows: ComparisonRow[] = known.flatMap((v, i) =>
      v.setName === setName
        ? [
            {
              name: v.props.join(' · '),
              penpot: join(out, 'penpot', `${v.slug}.png`),
              feitio: join(out, 'feitio', `${v.slug}.png`),
              penpotSize: visualSize(v.shape),
              feitioSize: sizes[i] as { width: number; height: number },
            },
          ]
        : [],
    );
    if (!rows.length) continue;
    const name = kebabCase(setName);
    const html = join(out, `${name}.html`);
    await Bun.write(
      html,
      comparisonPage(`${setName}: Penpot (left) and Feitio's CSS (right)`, rows),
    );
    await screenshotHtmlPage(options.chrome, html, join(out, `${name}.png`));
    pages.push(join(out, `${name}.png`));
  }
  return pages;
}
