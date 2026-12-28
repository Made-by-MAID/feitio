import type { Shape } from '../../penpot/data/shape.ts';

/** A component of the library as `add-component` takes it. */
export type ComponentRecord = {
  readonly id: string;
  readonly name: string;
  readonly path: string;
  readonly mainInstanceId: string;
  readonly mainInstancePage: string;
  readonly variantId: string;
  readonly variantProperties: readonly { readonly name: string; readonly value: string }[];
};

/** A page of the library: its id, its name and its shapes, parents first. */
export type PagePlan = {
  readonly id: string;
  readonly name: string;
  readonly shapes: readonly Shape[];
};

/** What a sync needs to know about the file as it is now. */
export type FileSummary = {
  readonly pages: readonly {
    readonly id: string;
    readonly name: string;
    readonly objects: number;
  }[];
  /** Components and the page their main instance is on. */
  readonly components: readonly { readonly id: string; readonly page: string }[];
  readonly typographies: readonly { readonly id: string; readonly path: string }[];
  readonly colors: readonly { readonly id: string; readonly path: string }[];
  readonly tokenSets: readonly { readonly id: string; readonly name: string }[];
  readonly tokenThemes: readonly {
    readonly id: string;
    readonly group: string;
    readonly name: string;
  }[];
};

/** Everything the library should hold after a sync. */
export type LibraryPlan = {
  readonly pages: readonly PagePlan[];
  readonly components: readonly ComponentRecord[];
  readonly tokenSets: readonly {
    readonly id: string;
    readonly name: string;
    readonly tokens: readonly Record<string, unknown>[];
  }[];
  readonly tokenThemes: readonly {
    readonly id: string;
    readonly group: string;
    readonly name: string;
    readonly sets: readonly string[];
  }[];
  /** The theme and sets to turn on, in the file that holds the tokens. */
  readonly activeTheme?: {
    readonly themeIds: readonly string[];
    readonly setIds: readonly string[];
  };
  /** A file that takes its tokens from a library (Foundations) instead of holding its own. */
  readonly tokensSource?: { readonly fileId: string; readonly libraryId: string };
  readonly typographies: readonly Record<string, unknown>[];
  readonly colors: readonly Record<string, unknown>[];
  /** Typographies and colours whose path starts with this are the sync's own. */
  readonly assetPath: string;
};
