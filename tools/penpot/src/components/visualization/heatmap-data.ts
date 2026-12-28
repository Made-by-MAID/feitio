/** The small, representative heatmaps drawn for Penpot, and the HTML Heatmap.astro renders for them. */

export type Tone = 'ok' | 'warn' | 'error' | 'empty' | 'low' | 'mid' | 'high';
export type Level = { readonly id: string; readonly label: string; readonly tone: Tone };

export type HeatmapSample = {
  readonly caption: string;
  readonly rows: readonly string[];
  readonly columns: readonly string[];
  /** One level id per cell, row by row; in a matrix, the number written in it too. */
  readonly cells: readonly (readonly string[])[];
  readonly levels: readonly Level[];
  readonly values?: readonly (readonly string[])[];
};

const intensity: readonly Level[] = [
  { id: '0', label: 'No posts', tone: 'empty' },
  { id: '1', label: '1 post', tone: 'low' },
  { id: '2', label: '2 posts', tone: 'mid' },
  { id: '3', label: '3 or more', tone: 'high' },
];

export const heatmaps: Record<string, HeatmapSample> = {
  // Eight weeks by five weekdays, GitHub's way: every other day named, a month over its weeks.
  intensity: {
    caption: 'Posts per day',
    rows: ['Mon', '', 'Wed', '', 'Fri'],
    columns: ['Oct', '', '', '', 'Nov', '', '', ''],
    cells: [
      ['0', '1', '2', '0', '3', '1', '0', '2'],
      ['1', '0', '0', '2', '1', '3', '2', '0'],
      ['3', '2', '1', '0', '0', '1', '3', '1'],
      ['0', '1', '3', '2', '1', '0', '1', '2'],
      ['2', '0', '1', '1', '2', '2', '0', '3'],
    ],
    levels: intensity,
  },
  // States: the nightly jobs of two weeks.
  states: {
    caption: 'Nightly jobs',
    rows: ['Build', 'Backup', 'Report'],
    columns: ['Dec', '', '', '', '', '', ''],
    cells: [
      ['ok', 'ok', 'warn', 'ok', 'ok', 'error', 'ok'],
      ['ok', 'none', 'ok', 'ok', 'warn', 'ok', 'ok'],
      ['error', 'ok', 'ok', 'none', 'ok', 'ok', 'warn'],
    ],
    levels: [
      { id: 'ok', label: 'Ran', tone: 'ok' },
      { id: 'warn', label: 'Late', tone: 'warn' },
      { id: 'error', label: 'Failed', tone: 'error' },
      { id: 'none', label: 'Did not run', tone: 'empty' },
    ],
  },
  // A matrix read and not only seen: the links between three folders.
  values: {
    caption: 'Links between folders',
    rows: ['Notes', 'Posts', 'Ideas'],
    columns: ['Notes', 'Posts', 'Ideas'],
    cells: [
      ['0', '2', '3'],
      ['2', '0', '1'],
      ['3', '1', '0'],
    ],
    values: [
      ['', '14', '31'],
      ['14', '', '6'],
      ['31', '6', ''],
    ],
    levels: intensity.map((l) =>
      l.id === '0'
        ? { ...l, label: 'None' }
        : { ...l, label: `${l.label.replace(/posts?|or more/, '').trim()}+ links` },
    ),
  },
};

/** A column label runs over the unlabelled columns after it. */
export function columnSpans(columns: readonly string[]): { label: string; span: number }[] {
  const spans: { label: string; span: number }[] = [];
  for (const label of columns) {
    const last = spans.at(-1);
    if (label || !last) spans.push({ label, span: 1 });
    else last.span += 1;
  }
  return spans;
}

export function levelOf(sample: HeatmapSample, id: string): Level {
  return sample.levels.find((l) => l.id === id) as Level;
}

function cellMarkup(sample: HeatmapSample, r: number, c: number): string {
  const level = levelOf(sample, sample.cells[r]?.[c] as string);
  const title = `${sample.rows[r] || 'Row'} ${c + 1}, ${level.label}`;
  const value = sample.values?.[r]?.[c];
  if (value !== undefined) {
    if (value === '') return `<td data-tone="${level.tone}"></td>`;
    return `<td data-tone="${level.tone}" title="${title}">${value}<span class="feitio-visually-hidden">, ${level.label}</span></td>`;
  }
  return `<td data-tone="${level.tone}" title="${title}"><span class="feitio-visually-hidden">${title}</span></td>`;
}

export function heatmapMarkup(sample: HeatmapSample): string {
  const head = columnSpans(sample.columns)
    .map((s) => {
      const span = s.span > 1 ? ` colspan="${s.span}"` : '';
      return s.label ? `<th scope="col"${span}><span>${s.label}</span></th>` : `<td${span}></td>`;
    })
    .join('');
  const body = sample.rows
    .map(
      (label, r) =>
        `<tr>${label ? `<th scope="row">${label}</th>` : '<td></td>'}${sample.columns.map((_, c) => cellMarkup(sample, r, c)).join('')}</tr>`,
    )
    .join('');
  const legend = sample.levels
    .map((l) => `<li><span class="swatch" data-tone="${l.tone}"></span>${l.label}</li>`)
    .join('');
  return `<div class="feitio-heatmap" data-ref${sample.values ? ' data-values' : ''}><table><caption>${sample.caption}</caption><thead><tr><td></td>${head}</tr></thead><tbody>${body}</tbody></table><ul class="legend">${legend}</ul></div>`;
}
