import { join } from 'node:path';
import { definitionsByFile } from '../components/index.ts';
import { loadKit } from '../modules/catalog/actions/load-kit.ts';
import { type LibraryFile, libraryFiles } from '../modules/catalog/data/library-files.ts';
import { layOut, type Measure } from '../modules/design/calculations/lay-out.ts';
import { scaleDesign } from '../modules/design/calculations/scale-design.ts';
import type { DesignNode, TextStyle } from '../modules/design/data/node.ts';
import { loadDrafts } from '../modules/docs/actions/load-drafts.ts';
import { componentDoc } from '../modules/docs/calculations/component-doc.ts';
import type { ComponentDoc } from '../modules/docs/data/component-doc.ts';
import type { Theme } from '../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../modules/feitio/data/component-set.ts';
import { createFontkitMeasurer } from '../modules/fonts/actions/create-fontkit-measurer.ts';
import { ensureTeamFonts } from '../modules/fonts/actions/ensure-team-fonts.ts';
import { latinFontFaces } from '../modules/fonts/calculations/latin-font-faces.ts';
import { findOrCreateFile } from '../modules/library/actions/find-or-create-file.ts';
import { componentKey, componentPage } from '../modules/library/calculations/component-page.ts';
import { cover, type Hero } from '../modules/library/calculations/cover.ts';
import { type DocImages, docBoards } from '../modules/library/calculations/doc-boards.ts';
import { foundationPages } from '../modules/library/calculations/foundation-pages.ts';
import { libraryAssets } from '../modules/library/calculations/library-assets.ts';
import { summarizeFile } from '../modules/library/calculations/summarize-file.ts';
import { syncChanges } from '../modules/library/calculations/sync-changes.ts';
import type { ComponentRecord, LibraryPlan, PagePlan } from '../modules/library/data/library.ts';
import { laidToShapes } from '../modules/penpot/calculations/laid-to-shapes.ts';
import { rootId, type ShapeContext } from '../modules/penpot/data/shape.ts';
import type { PenpotRpc } from '../modules/rpc/data/penpot-rpc.ts';
import { uuidFromName } from '../shared/uuid-from-name.ts';

type Json = Record<string, unknown>;

export type SyncOptions = {
  readonly rpc: PenpotRpc;
  readonly feitioCore: string;
  readonly docsContent: string;
  readonly teamId: string;
  readonly projectId: string;
  /** The slugs of the files to sync; all when empty. */
  readonly only: readonly string[];
  readonly log: (line: string) => void;
  /** Pictures of the docs' demos for a component page, uploaded to the file (none when absent). */
  readonly docImages?: (fileId: string, doc: ComponentDoc) => Promise<DocImages>;
};

/** Everything the files share: the tokens, the theme, the fonts, the measure, the icons and the docs. */
async function prepare(options: SyncOptions) {
  const { library, resolvedBySet, kit } = await loadKit(options.feitioCore);
  const faces = latinFontFaces(await Bun.file(join(options.feitioCore, 'css', 'fonts.css')).text());
  const fontIds = await ensureTeamFonts(
    options.rpc,
    options.teamId,
    join(options.feitioCore, 'fonts'),
    faces,
  );
  const measurer = createFontkitMeasurer(join(options.feitioCore, 'fonts'), faces);
  function measure(text: string, style: TextStyle): number {
    const face = {
      family: style.family,
      weight: style.weight,
      style: style.italic ? ('italic' as const) : ('normal' as const),
    };
    return measurer.width(text, face, style.size, style.letterSpacing);
  }
  const docs = new Map(
    (await loadDrafts(options.docsContent)).map((d) => [d.name, componentDoc(d, 'en')]),
  );
  return { library, resolvedBySet, theme: kit.theme, fontIds, measure, kit, docs };
}

/** The cover's hero: the first variant of up to five of the file's sets, enlarged, laid down the colour field. */
function heroes(sets: readonly ComponentSet[], measure: Measure): Hero[] {
  const picked = sets.slice(0, 5);
  let y = 110;
  return picked.flatMap((set, i) => {
    const variant = set.variants[0];
    if (!variant) return [];
    const scale = i === 0 ? 3 : 2.4;
    const design = {
      ...scaleDesign(variant.design, scale),
      key: `hero-${i + 1}`,
      instanceOf: componentKey(set, variant.props),
    } as DesignNode;
    const h = layOut(design, { x: 0, y: 0 }, measure).box.h;
    const hero = { design, at: { x: 110 + (i % 2) * 140, y } };
    y += h + 70;
    return [hero];
  });
}

function coverPage(
  theme: Theme,
  file: LibraryFile,
  sets: readonly ComponentSet[],
  measure: Measure,
  ctx: ShapeContext,
  id: string,
): PagePlan {
  const laid = layOut(cover(theme, file, heroes(sets, measure)), { x: 0, y: 0 }, measure);
  return {
    id,
    name: 'Cover',
    shapes: laidToShapes(
      laid,
      ['cover'],
      { parentId: rootId, frameId: rootId, inLayout: false },
      ctx,
    ),
  };
}

/**
 * Builds Feitio's Penpot libraries: the team fonts, Foundations (tokens, assets, colour, type and
 * spacing pages, the icons) and one file per family of components, each linked to Foundations and taking
 * its tokens from it, with a cover and a page per component (its sets and its design notes). Running it
 * again replaces what it made, with the same ids.
 */
export async function syncLibraries(options: SyncOptions): Promise<Map<string, string>> {
  const { rpc, log } = options;
  const shared = await prepare(options);
  const { library, theme, measure, kit } = shared;

  const fileIds = new Map<string, string>();
  for (const file of libraryFiles)
    fileIds.set(file.slug, await findOrCreateFile(rpc, options.projectId, file.name));
  const setsByFile = new Map(
    libraryFiles.map((file) => [
      file.slug,
      (definitionsByFile[file.slug] ?? []).map((d) => ({ definition: d, sets: d.sets(kit) })),
    ]),
  );
  const owner = new Map<string, string>();
  for (const [slug, defs] of setsByFile)
    for (const { sets } of defs) for (const set of sets) owner.set(set.key, slug);
  const foundationsId = fileIds.get('foundations') as string;

  const selected = libraryFiles.filter(
    (f) => options.only.length === 0 || options.only.includes(f.slug),
  );
  for (const file of selected) {
    const fileId = fileIds.get(file.slug) as string;
    const id = (name: string) => uuidFromName(`feitio-penpot:${fileId}:${name}`);
    const ctx: ShapeContext = {
      fileId,
      fontIds: shared.fontIds,
      shapeId: (path) => uuidFromName(`feitio-penpot:${fileId}:shape:${path.join('/')}`),
      shapeIdIn: (other, path) => uuidFromName(`feitio-penpot:${other}:shape:${path.join('/')}`),
      component: (key) => {
        const setKey = key.split('/')[0] ?? '';
        const ownerId = fileIds.get(owner.get(setKey) ?? file.slug) as string;
        return {
          id: uuidFromName(`feitio-penpot:${ownerId}:component:${key}`),
          fileId: ownerId,
          mainPath: ['component', ...key.split('/')],
        };
      },
    };
    const defs = setsByFile.get(file.slug) ?? [];
    const ordered = file.components.flatMap((name) =>
      defs.filter((d) => d.definition.name === name),
    );
    const allSets = ordered.flatMap((d) => d.sets);
    const pages: PagePlan[] = [
      coverPage(
        theme,
        file,
        file.slug === 'foundations' ? [] : allSets,
        measure,
        ctx,
        id('page:cover'),
      ),
    ];
    if (file.slug === 'foundations')
      pages.push(...foundationPages(library.sets, theme, measure, ctx, (k) => id(`page:${k}`)));
    const components: ComponentRecord[] = [];
    for (const { definition, sets } of ordered) {
      const doc = shared.docs.get(definition.name);
      const images = doc && options.docImages ? await options.docImages(fileId, doc) : undefined;
      const notes = doc ? docBoards(theme, doc, images) : [];
      const built = componentPage(
        {
          id: id(`page:${definition.name}`),
          key: definition.name,
          name: definition.name,
          family: file.name,
          lede: doc?.lede ?? '',
        },
        sets,
        notes,
        theme,
        measure,
        ctx,
      );
      pages.push(built.page);
      components.push(...built.components);
    }

    const isFoundations = file.slug === 'foundations';
    const tokenIds = {
      set: (name: string) => id(`token-set:${name}`),
      theme: (group: string, name: string) => id(`token-theme:${group}/${name}`),
    };
    const assets = libraryAssets(library.sets, shared.resolvedBySet, shared.fontIds, id, 'Feitio');
    const plan: LibraryPlan = {
      pages,
      components,
      tokenSets: isFoundations
        ? library.sets.map((set) => ({
            id: id(`token-set:${set.name}`),
            name: set.name,
            tokens: set.tokens.map((t) => ({
              id: id(`token:${set.name}:${t.name}`),
              name: t.name,
              type: t.type,
              value: t.value,
              description: t.description,
            })),
          }))
        : [],
      tokenThemes: isFoundations
        ? library.themes.map((t) => ({
            id: id(`token-theme:${t.group}/${t.name}`),
            group: t.group,
            name: t.name,
            sets: t.sets,
          }))
        : [],
      ...(isFoundations
        ? {
            activeTheme: {
              themeIds: [id(`token-theme:${library.themes[0]?.group}/${library.themes[0]?.name}`)],
              setIds: (library.themes[0]?.sets ?? []).map((name) => id(`token-set:${name}`)),
            },
          }
        : { tokensSource: { fileId, libraryId: foundationsId } }),
      typographies: isFoundations ? assets.typographies : [],
      colors: isFoundations ? assets.colors : [],
      assetPath: 'Feitio',
    };
    if (!isFoundations) {
      const used = (await rpc.call<Json[]>('get-file-libraries', { fileId })).map((l) =>
        String(l.id),
      );
      if (!used.includes(foundationsId))
        await rpc.call('link-file-to-library', { fileId, libraryId: foundationsId });
    }
    const current = await rpc.call<Json>('get-file', { id: fileId });
    const changes = syncChanges(summarizeFile(current, tokenIds), plan);
    await rpc.call('update-file', {
      id: fileId,
      sessionId: crypto.randomUUID(),
      revn: current.revn,
      vern: current.vern,
      changes,
    });
    const after = summarizeFile(await rpc.call<Json>('get-file', { id: fileId }), tokenIds);
    const missing = plan.pages.filter(
      (p) => after.pages.find((a) => a.id === p.id)?.objects !== p.shapes.length + 1,
    );
    if (missing.length)
      throw new Error(
        `${file.name}: pages not as written: ${missing.map((p) => p.name).join(', ')}`,
      );
    log(
      `${file.name}: ${pages.length} pages, ${components.length} components (${ordered.length}/${file.components.length} drawn)`,
    );
  }
  return fileIds;
}
