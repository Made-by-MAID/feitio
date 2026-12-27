/** What the checked rows of a DataTable's page add up to. */
export type TableSelection = {
  count: number;
  /** none, some (the header box half checked) or all of the page's rows. */
  page: 'none' | 'some' | 'all';
  /** The whole page is checked and there are more rows on other pages: offer them all. */
  offerAll: boolean;
};

/** Reads the page's row boxes (checked or not) against how many rows the list has in all its pages. */
export function tableSelection(checked: boolean[], total: number | undefined): TableSelection {
  const count = checked.filter(Boolean).length;
  const page = count === 0 ? 'none' : count === checked.length ? 'all' : 'some';
  return { count, page, offerAll: page === 'all' && total !== undefined && total > count };
}

/** Puts a number in the words, where they say {n}: "{n} posts selected". */
export function fillCount(template: string, n: number): string {
  return template.replaceAll('{n}', String(n));
}
