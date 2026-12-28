import type { Change } from '../../penpot/data/shape.ts';
import type { FileSummary, LibraryPlan } from '../data/library.ts';

function owned(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(`${prefix}/`) || path.startsWith(`${prefix} /`);
}

/**
 * The `update-file` changes that make the file hold the plan, and nothing else the sync made before:
 * its pages and their components go and come back with the same ids (copies elsewhere stay linked), and so
 * do its typographies, colours, token sets and themes. Pages and assets the sync does not own are kept,
 * except the empty page a new file starts with.
 */
export function syncChanges(current: FileSummary, plan: LibraryPlan): Change[] {
  const ourPages = new Set(plan.pages.map((p) => p.id));
  const setNames = new Set(plan.tokenSets.map((s) => s.name));
  const setIds = new Set(plan.tokenSets.map((s) => s.id));
  const themeKeys = new Set(plan.tokenThemes.map((t) => `${t.group}/${t.name}`));
  const themeIds = new Set(plan.tokenThemes.map((t) => t.id));
  const strayEmpty = current.pages.filter((p) => !ourPages.has(p.id) && p.objects <= 1);
  const keepsAPage = current.pages.length - strayEmpty.length > 0 || plan.pages.length > 0;

  const removals: Change[] = [
    ...current.components
      .filter((c) => ourPages.has(c.page))
      .map((c) => ({ type: 'del-component', id: c.id, skipUndelete: true })),
    ...current.pages.filter((p) => ourPages.has(p.id)).map((p) => ({ type: 'del-page', id: p.id })),
    ...(keepsAPage ? strayEmpty.map((p) => ({ type: 'del-page', id: p.id })) : []),
    ...current.typographies
      .filter((t) => owned(t.path, plan.assetPath))
      .map((t) => ({ type: 'del-typography', id: t.id })),
    ...current.colors
      .filter((c) => owned(c.path, plan.assetPath))
      .map((c) => ({ type: 'del-color', id: c.id })),
    ...current.tokenThemes
      .filter((t) => themeIds.has(t.id) || themeKeys.has(`${t.group}/${t.name}`))
      .map((t) => ({ type: 'set-token-theme', id: t.id, attrs: null })),
    ...current.tokenSets
      .filter((s) => setIds.has(s.id) || setNames.has(s.name))
      .map((s) => ({ type: 'set-token-set', id: s.id, attrs: null })),
  ];

  const tokens: Change[] = plan.tokenSets.flatMap((set) => [
    { type: 'set-token-set', id: set.id, attrs: { id: set.id, name: set.name, description: '' } },
    ...set.tokens.map((token) => ({
      type: 'set-token',
      setId: set.id,
      tokenId: token.id,
      attrs: token,
    })),
  ]);
  const themes: Change[] = plan.tokenThemes.map((theme) => ({
    type: 'set-token-theme',
    id: theme.id,
    attrs: theme,
  }));
  const status: Change[] = plan.activeTheme
    ? [
        {
          type: 'set-tokens-status',
          themeIds: plan.activeTheme.themeIds,
          setIds: plan.activeTheme.setIds,
        },
      ]
    : [];
  const source: Change[] = plan.tokensSource
    ? [
        {
          type: 'set-tokens-source',
          fileId: plan.tokensSource.fileId,
          libraryId: plan.tokensSource.libraryId,
        },
      ]
    : [];

  const assets: Change[] = [
    ...plan.colors.map((color) => ({ type: 'add-color', color })),
    ...plan.typographies.map((typography) => ({ type: 'add-typography', typography })),
  ];

  const pages: Change[] = plan.pages.flatMap((page, index) => [
    { type: 'add-page', id: page.id, name: page.name },
    ...page.shapes.map((shape) => ({
      type: 'add-obj',
      id: shape.id,
      pageId: page.id,
      frameId: shape.frameId,
      parentId: shape.parentId,
      obj: shape,
    })),
    { type: 'mov-page', id: page.id, index },
  ]);

  const components: Change[] = plan.components.map((c) => ({ type: 'add-component', ...c }));

  return [
    ...removals,
    ...source,
    ...tokens,
    ...themes,
    ...status,
    ...assets,
    ...pages,
    ...components,
  ];
}
