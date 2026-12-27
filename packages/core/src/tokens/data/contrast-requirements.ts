/**
 * The pairs of color roles that must stay readable in every theme, by day and at night, with the
 * WCAG 2.2 AA minimum for each: 4.5 for text, 3 for shapes that carry meaning.
 */
export type ContrastRequirement = {
  readonly foreground: string;
  readonly background: string;
  readonly minimum: number;
  readonly why: string;
};

export const CONTRAST_REQUIREMENTS: readonly ContrastRequirement[] = [
  { foreground: 'text', background: 'surface', minimum: 4.5, why: 'main text on the page' },
  { foreground: 'text', background: 'surface-raised', minimum: 4.5, why: 'main text in a block' },
  { foreground: 'text', background: 'surface-top', minimum: 4.5, why: 'text on lifted paper' },
  {
    foreground: 'text-soft',
    background: 'surface',
    minimum: 4.5,
    why: 'supporting text on the page',
  },
  {
    foreground: 'text-soft',
    background: 'surface-raised',
    minimum: 4.5,
    why: 'supporting text in a block',
  },
  {
    foreground: 'accent-strong',
    background: 'surface',
    minimum: 4.5,
    why: 'links and notes on the page',
  },
  {
    foreground: 'accent-strong',
    background: 'surface-raised',
    minimum: 4.5,
    why: 'links and notes in a block',
  },
  {
    foreground: 'on-accent',
    background: 'accent',
    minimum: 4.5,
    why: 'the label of the main button',
  },
  {
    foreground: 'accent',
    background: 'surface',
    minimum: 3,
    why: 'the main button and the focus ring',
  },
  { foreground: 'ok', background: 'ok-surface', minimum: 4.5, why: 'a success notice' },
  {
    foreground: 'text',
    background: 'ok-surface',
    minimum: 4.5,
    why: 'a kind on the ok ground, in a ScheduleCalendar',
  },
  {
    foreground: 'text',
    background: 'warn-surface',
    minimum: 4.5,
    why: 'a kind on the warn ground, in a ScheduleCalendar',
  },
  {
    foreground: 'text-soft',
    background: 'surface-top',
    minimum: 4.5,
    why: 'a time, a note or a done item on lifted paper',
  },
  { foreground: 'warn', background: 'warn-surface', minimum: 4.5, why: 'a warning notice' },
  { foreground: 'error', background: 'error-surface', minimum: 4.5, why: 'an error notice' },
  {
    foreground: 'error',
    background: 'surface',
    minimum: 4.5,
    why: 'a field error under its field',
  },
  {
    foreground: 'error',
    background: 'surface-top',
    minimum: 4.5,
    why: 'a danger item in a menu, on lifted paper',
  },
  { foreground: 'text', background: 'ok-surface', minimum: 4.5, why: 'the words of an ok toast' },
  {
    foreground: 'text',
    background: 'warn-surface',
    minimum: 4.5,
    why: 'the words of a warn toast',
  },
  {
    foreground: 'text',
    background: 'error-surface',
    minimum: 4.5,
    why: 'the words of an error toast',
  },
  {
    foreground: 'accent-strong',
    background: 'surface-top',
    minimum: 4.5,
    why: 'the link of an info toast, on lifted paper',
  },
  {
    foreground: 'accent-strong',
    background: 'ok-surface',
    minimum: 4.5,
    why: 'the link of an ok toast',
  },
  {
    foreground: 'accent-strong',
    background: 'warn-surface',
    minimum: 4.5,
    why: 'the link of a warn toast',
  },
  {
    foreground: 'accent-strong',
    background: 'error-surface',
    minimum: 4.5,
    why: 'the link of an error toast',
  },
  {
    foreground: 'text-soft',
    background: 'surface-top',
    minimum: 4.5,
    why: "a DataTable's message and the facts, on lifted paper",
  },
  {
    foreground: 'surface',
    background: 'text',
    minimum: 4.5,
    why: "the words of a DataTable's selection bar, on ink",
  },
  {
    foreground: 'text',
    background: 'error-surface',
    minimum: 4.5,
    why: 'a removed line in a DiffView',
  },
  {
    foreground: 'text-soft',
    background: 'error-surface',
    minimum: 4.5,
    why: 'a removed line’s number in a DiffView',
  },
  {
    foreground: 'text',
    background: 'ok-surface',
    minimum: 4.5,
    why: 'an added line in a DiffView',
  },
  {
    foreground: 'text-soft',
    background: 'ok-surface',
    minimum: 4.5,
    why: 'an added line’s number in a DiffView',
  },
  {
    foreground: 'text-soft',
    background: 'surface-top',
    minimum: 4.5,
    why: 'a hint or a record on lifted paper (ChatComposer, ProposalCard)',
  },
  {
    foreground: 'accent-strong',
    background: 'surface-top',
    minimum: 4.5,
    why: 'a link on lifted paper (RichTextEditor, ProposalCard)',
  },
  {
    foreground: 'text-soft',
    background: 'surface-top',
    minimum: 4.5,
    why: 'a StatCard label and the size of an attachment, on the top paper',
  },
  {
    foreground: 'ok',
    background: 'surface-top',
    minimum: 4.5,
    why: 'a StatCard change for the better, on the top paper',
  },
  {
    foreground: 'group-1',
    background: 'surface-top',
    minimum: 3,
    why: 'a group’s dot in a Tag, on its ground',
  },
  {
    foreground: 'group-1',
    background: 'surface',
    minimum: 3,
    why: 'a group’s colour on the page',
  },
  {
    foreground: 'group-2',
    background: 'surface-top',
    minimum: 3,
    why: 'a group’s dot in a Tag, on its ground',
  },
  {
    foreground: 'group-2',
    background: 'surface',
    minimum: 3,
    why: 'a group’s colour on the page',
  },
  {
    foreground: 'group-3',
    background: 'surface-top',
    minimum: 3,
    why: 'a group’s dot in a Tag, on its ground',
  },
  {
    foreground: 'group-3',
    background: 'surface',
    minimum: 3,
    why: 'a group’s colour on the page',
  },
  {
    foreground: 'group-4',
    background: 'surface-top',
    minimum: 3,
    why: 'a group’s dot in a Tag, on its ground',
  },
  {
    foreground: 'group-4',
    background: 'surface',
    minimum: 3,
    why: 'a group’s colour on the page',
  },
  {
    foreground: 'group-5',
    background: 'surface-top',
    minimum: 3,
    why: 'a group’s dot in a Tag, on its ground',
  },
  {
    foreground: 'group-5',
    background: 'surface',
    minimum: 3,
    why: 'a group’s colour on the page',
  },
  {
    foreground: 'group-6',
    background: 'surface-top',
    minimum: 3,
    why: 'a group’s dot in a Tag, on its ground',
  },
  {
    foreground: 'group-6',
    background: 'surface',
    minimum: 3,
    why: 'a group’s colour on the page',
  },
];
