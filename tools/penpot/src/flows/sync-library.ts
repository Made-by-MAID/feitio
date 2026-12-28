import { join } from 'node:path';
import type { TextStyle } from '../modules/design/data/node.ts';
import { loadIcons } from '../modules/feitio/actions/load-icons.ts';
import { breadcrumbsSet } from '../modules/feitio/calculations/breadcrumbs-set.ts';
import { buttonSet } from '../modules/feitio/calculations/button-set.ts';
import { checkboxSet } from '../modules/feitio/calculations/checkbox-set.ts';
import { iconSet } from '../modules/feitio/calculations/icon-set.ts';
import { inputSet } from '../modules/feitio/calculations/input-set.ts';
import { linkCardSet } from '../modules/feitio/calculations/link-card-set.ts';
import { makeTheme } from '../modules/feitio/calculations/make-theme.ts';
import { noticeSet } from '../modules/feitio/calculations/notice-set.ts';
import { segmentedSet } from '../modules/feitio/calculations/segmented-set.ts';
import { tabListSet } from '../modules/feitio/calculations/tab-list-set.ts';
import { tagSet } from '../modules/feitio/calculations/tag-set.ts';
import type { Icon } from '../modules/feitio/data/icon.ts';
import { createFontkitMeasurer } from '../modules/fonts/actions/create-fontkit-measurer.ts';
import { ensureTeamFonts } from '../modules/fonts/actions/ensure-team-fonts.ts';
import { latinFontFaces } from '../modules/fonts/calculations/latin-font-faces.ts';
import { findOrCreateFile } from '../modules/library/actions/find-or-create-file.ts';
import { componentsPage } from '../modules/library/calculations/components-page.ts';
import { libraryAssets } from '../modules/library/calculations/library-assets.ts';
import { summarizeFile } from '../modules/library/calculations/summarize-file.ts';
import { syncChanges } from '../modules/library/calculations/sync-changes.ts';
import { tokensPage } from '../modules/library/calculations/tokens-page.ts';
import type { LibraryPlan } from '../modules/library/data/library.ts';
import type { ShapeContext } from '../modules/penpot/data/shape.ts';
import type { PenpotRpc } from '../modules/rpc/data/penpot-rpc.ts';
import { loadFeitioTokenFiles } from '../modules/tokens/actions/load-feitio-token-files.ts';
import { buildTokenLibrary } from '../modules/tokens/calculations/build-token-library.ts';
import { resolveTokens } from '../modules/tokens/calculations/resolve-tokens.ts';
import { uuidFromName } from '../shared/uuid-from-name.ts';

/** The icons the pilot draws: those its components use, and a few more to show the set. */
export const iconNames = [
  'check',
  'close',
  'info',
  'warn',
  'chevron-right',
  'arrow-left',
  'plus',
  'search',
  'edit',
  'trash',
  'calendar',
  'link',
];

export type SyncOptions = {
  readonly rpc: PenpotRpc;
  readonly feitioCore: string;
  readonly teamId: string;
  readonly projectId: string;
  readonly fileName: string;
  readonly log: (line: string) => void;
};

type Json = Record<string, unknown>;

/**
 * Builds Feitio in Penpot: the team fonts, then the library file with its tokens, assets, a Tokens page and
 * a Components page of variant sets. Running it again replaces what it made, with the same ids.
 */
export async function syncLibrary(
  options: SyncOptions,
): Promise<{ fileId: string; pageIds: string[] }> {
  const { rpc, feitioCore, log } = options;
  const files = await loadFeitioTokenFiles(feitioCore);
  const library = buildTokenLibrary(files);
  const [base, ...themed] = library.sets;
  if (!base) throw new Error('Feitio has no base tokens');
  const resolvedBySet = new Map(
    themed.map((set) => [set.name, resolveTokens([...base.tokens, ...set.tokens], 16)]),
  );
  const day = resolvedBySet.get(themed[0]?.name ?? '');
  if (!day) throw new Error('Feitio has no theme');
  resolvedBySet.set(base.name, day);
  const theme = makeTheme(day);

  const faces = latinFontFaces(await Bun.file(join(feitioCore, 'css', 'fonts.css')).text());
  const fontIds = await ensureTeamFonts(rpc, options.teamId, join(feitioCore, 'fonts'), faces);
  log(`fonts: ${[...fontIds.keys()].join(', ')}`);
  const measurer = createFontkitMeasurer(join(feitioCore, 'fonts'), faces);
  function measure(text: string, style: TextStyle): number {
    const face = {
      family: style.family,
      weight: style.weight,
      style: style.italic ? ('italic' as const) : ('normal' as const),
    };
    return measurer.width(text, face, style.size, style.letterSpacing);
  }
  const icons = await loadIcons(join(feitioCore, 'icons'), iconNames);
  const icon = new Map(icons.map((i) => [i.name, i]));
  function get(name: string): Icon {
    return icon.get(name) as Icon;
  }

  const fileId = await findOrCreateFile(rpc, options.projectId, options.fileName);
  const id = (name: string) => uuidFromName(`feitio-penpot:${fileId}:${name}`);
  const ctx: ShapeContext = {
    fileId,
    fontIds,
    shapeId: (path) => id(`shape:${path.join('/')}`),
    component: (key) => ({
      id: id(`component:${key}`),
      mainPath: ['components', ...key.split('/')],
    }),
  };
  const sets = [
    iconSet(theme, icons),
    buttonSet(theme, get('check')),
    inputSet(theme, get('close')),
    checkboxSet(theme),
    tagSet(theme, icon),
    noticeSet(theme, icon),
    linkCardSet(theme, get('chevron-right')),
    tabListSet(theme),
    segmentedSet(theme),
    breadcrumbsSet(theme, get('chevron-right')),
  ];
  const tokens = tokensPage(library.sets, theme, measure, ctx, id('page:tokens'));
  const { page: components, components: records } = componentsPage(
    sets,
    measure,
    ctx,
    id('page:components'),
  );
  const assets = libraryAssets(library.sets, resolvedBySet, fontIds, id, 'Feitio');
  const plan: LibraryPlan = {
    pages: [tokens, components],
    components: records,
    tokenSets: library.sets.map((set) => ({
      id: id(`token-set:${set.name}`),
      name: set.name,
      tokens: set.tokens.map((t) => ({
        id: id(`token:${set.name}:${t.name}`),
        name: t.name,
        type: t.type,
        value: t.value,
        description: t.description,
      })),
    })),
    tokenThemes: library.themes.map((t) => ({
      id: id(`token-theme:${t.group}/${t.name}`),
      group: t.group,
      name: t.name,
      sets: t.sets,
    })),
    activeTheme: {
      themeIds: [id(`token-theme:${library.themes[0]?.group}/${library.themes[0]?.name}`)],
      setIds: (library.themes[0]?.sets ?? []).map((name) => id(`token-set:${name}`)),
    },
    typographies: assets.typographies,
    colors: assets.colors,
    assetPath: 'Feitio',
  };

  const file = await rpc.call<Json>('get-file', { id: fileId });
  const tokenIds = {
    set: (name: string) => id(`token-set:${name}`),
    theme: (group: string, name: string) => id(`token-theme:${group}/${name}`),
  };
  const changes = syncChanges(summarizeFile(file, tokenIds), plan);
  log(`file ${fileId}: ${changes.length} changes`);
  await rpc.call('update-file', {
    id: fileId,
    sessionId: crypto.randomUUID(),
    revn: file.revn,
    vern: file.vern,
    changes,
  });

  // Read it back: what was written must be there.
  const after = summarizeFile(await rpc.call<Json>('get-file', { id: fileId }), tokenIds);
  const problems = [
    ...plan.pages.flatMap((page) => {
      const found = after.pages.find((p) => p.id === page.id);
      return found?.objects === page.shapes.length + 1
        ? []
        : [`page ${page.name}: ${found?.objects ?? 0} objects, expected ${page.shapes.length + 1}`];
    }),
    ...(after.components.length >= records.length
      ? []
      : [`${after.components.length} components, expected ${records.length}`]),
    ...(after.tokenSets.length >= plan.tokenSets.length
      ? []
      : [`${after.tokenSets.length} token sets, expected ${plan.tokenSets.length}`]),
  ];
  if (problems.length) throw new Error(`the file did not take the sync: ${problems.join('; ')}`);
  log(
    `synced: ${records.length} components in ${sets.length} sets, ${plan.tokenSets.map((s) => s.tokens.length).reduce((a, b) => a + b, 0)} tokens`,
  );
  return { fileId, pageIds: plan.pages.map((p) => p.id) };
}
