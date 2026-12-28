import type { FileSummary } from '../data/library.ts';

type Json = Record<string, unknown>;

function values(map: unknown): Json[] {
  return map && typeof map === 'object' ? (Object.values(map) as Json[]) : [];
}

/** How the sync names its token sets and themes: Penpot's JSON shows their names, not their ids. */
export type TokenIds = {
  readonly set: (name: string) => string;
  readonly theme: (group: string, name: string) => string;
};

/**
 * What a sync needs from `get-file`'s JSON: pages, components, assets, token sets and themes. The tokens
 * come in DTCG form (sets by name, `$themes`), without their ids: a set or theme is given the id the sync
 * would give its name.
 */
export function summarizeFile(file: Json, ids: TokenIds): FileSummary {
  const data = (file.data ?? {}) as Json;
  const index = (data.pagesIndex ?? {}) as Record<string, Json>;
  const lib = (data.tokensLib ?? {}) as Json;
  return {
    pages: ((data.pages ?? []) as string[]).map((id) => ({
      id,
      name: String(index[id]?.name ?? ''),
      objects: Object.keys((index[id]?.objects ?? {}) as Json).length,
    })),
    components: values(data.components).map((c) => ({
      id: String(c.id),
      page: String(c.mainInstancePage),
    })),
    typographies: values(data.typographies).map((t) => ({
      id: String(t.id),
      path: String(t.path ?? ''),
    })),
    colors: values(data.colors).map((c) => ({ id: String(c.id), path: String(c.path ?? '') })),
    tokenSets: Object.keys(lib)
      .filter((name) => !name.startsWith('$'))
      .map((name) => ({ id: ids.set(name), name })),
    tokenThemes: ((lib.$themes ?? []) as Json[]).map((t) => {
      const group = String(t.group ?? '');
      const name = String(t.name);
      return { id: ids.theme(group, name), group, name };
    }),
  };
}
