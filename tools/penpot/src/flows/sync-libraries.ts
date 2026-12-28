import { join } from 'node:path';
import { definitionsByFile } from '../components/index.ts';
import { loadKit } from '../modules/catalog/actions/load-kit.ts';
import { type LibraryFile, libraryFiles } from '../modules/catalog/data/library-files.ts';
import { layOut, type Measure } from '../modules/design/calculations/lay-out.ts';
import { scaleDesign } from '../modules/design/calculations/scale-design.ts';
import type { DesignNode, FrameNode, TextStyle } from '../modules/design/data/node.ts';
import { loadDrafts } from '../modules/docs/actions/load-drafts.ts';
import { componentDoc } from '../modules/docs/calculations/component-doc.ts';
import type { ComponentDoc } from '../modules/docs/data/component-doc.ts';
import { corners, flex, frame, line, px } from '../modules/feitio/calculations/build.ts';
import type { Theme } from '../modules/feitio/calculations/make-theme.ts';
import type { ComponentSet } from '../modules/feitio/data/component-set.ts';
import { createFontkitMeasurer } from '../modules/fonts/actions/create-fontkit-measurer.ts';
import { ensureTeamFonts } from '../modules/fonts/actions/ensure-team-fonts.ts';
import { bundledFontFaces } from '../modules/fonts/calculations/bundled-font-faces.ts';
import { clearFrameThumbnails } from '../modules/library/actions/clear-frame-thumbnails.ts';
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
  /** Only the covers: the other pages are left as they are. */
  readonly coversOnly?: boolean;
  /** Pictures of the docs' demos for a component page, uploaded to the file (none when absent). */
  readonly docImages?: (fileId: string, doc: ComponentDoc) => Promise<DocImages>;
};

/** Everything the files share: the tokens, the theme, the fonts, the measure, the icons and the docs. */
async function prepare(options: SyncOptions) {
  const fontsDir = join(import.meta.dir, '..', '..', 'fonts');
  const { library, resolvedBySet, kit, fontMetrics } = await loadKit(options.feitioCore, fontsDir);

  const faces = bundledFontFaces([...new Bun.Glob('*.woff2').scanSync(fontsDir)]);
  const fontIds = await ensureTeamFonts(options.rpc, options.teamId, fontsDir, faces);
  const measurer = createFontkitMeasurer(fontsDir, faces);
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
  function metrics(style: TextStyle) {
    return measurer.metrics({
      family: style.family,
      weight: style.weight,
      style: style.italic ? 'italic' : 'normal',
    });
  }
  return {
    library,
    resolvedBySet,
    theme: kit.theme,
    fontIds,
    measure,
    metrics,
    fontMetrics,
    kit,
    docs,
  };
}

const coverIcons = [
  'palette',
  'edit',
  'calendar',
  'idea',
  'chat',
  'check',
  'bell',
  'image',
  'home',
];

/** Foundations' hero: a few of the hand-drawn icons, very large, in a loose grid. */
function iconHeroes(set: ComponentSet): Hero[] {
  return coverIcons.flatMap((name, i) => {
    const variant = set.variants.find((v) => v.props[0] === name);
    if (!variant) return [];
    const design = {
      ...scaleDesign(variant.design, 9),
      key: `hero-${i + 1}`,
      instanceOf: componentKey(set, variant.props),
    } as DesignNode;
    return [
      {
        design,
        at: {
          x: 70 + (i % 3) * 250 + (Math.floor(i / 3) % 2) * 50,
          y: 110 + Math.floor(i / 3) * 280,
        },
      },
    ];
  });
}

/** How wide each hero piece is drawn on the cover's field, and where its left edge sits. */
const heroSlots = [
  { width: 900, x: 60 },
  { width: 560, x: 200 },
  { width: 640, x: 40 },
  { width: 480, x: 300 },
  { width: 600, x: 120 },
];

/**
 * The cover's hero: the first variant of up to five of the file's sets, enlarged to fill the colour
 * field (the first one wider than the field, cropped by its edge), staggered down it.
 */
function heroes(
  theme: Theme,
  file: LibraryFile,
  sets: readonly ComponentSet[],
  measure: Measure,
): Hero[] {
  if (sets.length === 1 && sets[0]?.key === 'icon') return iconHeroes(sets[0]);
  const picks = (
    file.hero ?? sets.map((s) => ({ set: s.key, match: undefined as string | undefined }))
  )
    .map((pick) => {
      const set = sets.find((s) => s.key === pick.set);
      const variant =
        set?.variants.find((v) => !pick.match || v.props.join('-').includes(pick.match)) ??
        set?.variants[0];
      return set && variant ? { set, variant } : undefined;
    })
    .filter((p) => p !== undefined);
  let y = 90;
  return picks.slice(0, heroSlots.length).flatMap(({ set, variant }, i) => {
    const slot = heroSlots[i];
    if (!variant || !slot) return [];
    const natural = layOut(variant.design, { x: 0, y: 0 }, measure).box;
    const scale = Math.min(4, Math.max(1.6, slot.width / natural.w));
    const design = {
      ...scaleDesign(variant.design, scale),
      key: `hero-${i + 1}`,
      instanceOf: componentKey(set, variant.props),
    } as DesignNode;
    // A piece without paper of its own (tabs, a tree, a chart) is laid on a sheet, to read on the colour.
    const bare = design.kind === 'frame' && !(design as FrameNode).fill;
    const pad = 28;
    const laidOn = bare
      ? frame(`sheet-${i + 1}`, 'sheet', [design], {
          layout: flex('row', px(0), [px(pad), px(pad), px(pad), px(pad)]),
          fill: theme.color('surface'),
          stroke: line(theme, theme.color('text')),
          radius: corners(theme)?.map((r) => px(r.value * 3)) as FrameNode['radius'],
          shadows: [theme.shadow('lift')],
        })
      : design;
    const hero = { design: laidOn, at: { x: slot.x, y } };
    y += natural.h * scale + 56 + (bare ? pad * 2 : 0);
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
  const laid = layOut(
    cover(theme, file, heroes(theme, file, sets, measure), measure),
    { x: 0, y: 0 },
    measure,
  );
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
    const fid = (name: string) => uuidFromName(`feitio-penpot:${foundationsId}:${name}`);
    const ctx: ShapeContext = {
      fileId,
      fontIds: shared.fontIds,
      text: { measure, metrics: shared.metrics },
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
    const pages: PagePlan[] = [coverPage(theme, file, allSets, measure, ctx, id('page:cover'))];
    if (file.slug === 'foundations' && !options.coversOnly)
      pages.push(...foundationPages(library.sets, theme, measure, ctx, (k) => id(`page:${k}`)));
    const components: ComponentRecord[] = [];
    for (const { definition, sets } of options.coversOnly ? [] : ordered) {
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
    const assets = libraryAssets(
      library.sets,
      shared.resolvedBySet,
      shared.fontIds,
      id,
      'Feitio',
      shared.fontMetrics,
    );
    const plan: LibraryPlan = {
      pages,
      components,
      tokenSets:
        isFoundations && !options.coversOnly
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
      tokenThemes:
        isFoundations && !options.coversOnly
          ? library.themes.map((t) => ({
              id: id(`token-theme:${t.group}/${t.name}`),
              group: t.group,
              name: t.name,
              sets: t.sets,
            }))
          : [],
      // A file that takes Foundations' tokens also takes its active theme (Penpot copies it so).
      activeTheme: {
        themeIds: [fid(`token-theme:${library.themes[0]?.group}/${library.themes[0]?.name}`)],
        setIds: (library.themes[0]?.sets ?? []).map((name) => fid(`token-set:${name}`)),
      },
      ...(isFoundations ? {} : { tokensSource: { fileId, libraryId: foundationsId } }),
      typographies: isFoundations && !options.coversOnly ? assets.typographies : [],
      colors: isFoundations && !options.coversOnly ? assets.colors : [],
      assetPath: options.coversOnly ? '\u0000' : 'Feitio',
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
    await clearFrameThumbnails(
      rpc,
      fileId,
      plan.pages.map((p) => p.id),
    );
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
