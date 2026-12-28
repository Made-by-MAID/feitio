/** A page of Feitio's docs as the docs app stores it (apps/docs/src/content/drafts*.json). */
export type DraftComponent = {
  readonly name: string;
  readonly slug: string;
  readonly group: string;
  readonly lede: Record<string, string>;
  readonly sections: readonly {
    readonly id: string;
    readonly title: Record<string, string>;
    readonly html: Record<string, string>;
  }[];
};

/** A rendered example of the docs: its HTML (Feitio's classes) and the words around it. */
export type Demo = { readonly html: string };

/** What the design notes of a component page say, in English, read from its docs page. */
export type ComponentDoc = {
  readonly name: string;
  readonly slug: string;
  readonly group: string;
  readonly lede: string;
  readonly when: readonly string[];
  readonly whenNot: readonly string[];
  readonly states: readonly string[];
  readonly writing: readonly string[];
  readonly accessibility: readonly string[];
  readonly anatomy?: { readonly demo: Demo; readonly parts: readonly string[] };
  readonly pairs: readonly {
    readonly good: Demo & { readonly why: string };
    readonly bad: Demo & { readonly why: string };
  }[];
  readonly attributes: readonly {
    readonly name: string;
    readonly values: string;
    readonly use: string;
  }[];
};
