/**
 * The Penpot files Feitio is split into: Foundations (tokens, type, colours, icons), then one file per
 * family of components, each a shared library linked to Foundations. Every one of Feitio's components is
 * in exactly one file, in the order of Feitio's docs; `colour` is the file's colour token on its cover.
 */
export type LibraryFile = {
  readonly slug: string;
  readonly name: string;
  readonly colour: string;
  readonly tagline: string;
  readonly components: readonly string[];
  /**
   * The pieces the cover lays on its colour field, in order: a set and, optionally, words its variant's
   * properties contain (`primary-medium`). Without it, the file's first sets.
   */
  readonly hero?: readonly { readonly set: string; readonly match?: string }[];
};

export const foundations: LibraryFile = {
  slug: 'foundations',
  name: 'Feitio · Foundations',
  colour: 'accent',
  tagline: 'Tokens, type, colour and the hand-drawn icons',
  components: ['Icon'],
};

export const libraryFiles: readonly LibraryFile[] = [
  foundations,
  {
    slug: 'actions-inputs',
    name: 'Feitio · Actions & Inputs',
    hero: [
      { set: 'button', match: 'primary-medium-yes-default' },
      { set: 'calendar' },
      { set: 'combobox', match: 'open' },
      { set: 'segmented-control' },
    ],
    colour: 'group-4',
    tagline: 'Buttons, links and every way to type, pick and choose',
    components: [
      'Button',
      'Link',
      'LinkCard',
      'Menu',
      'ProposalCard',
      'Field',
      'TextInput',
      'TimeInput',
      'DateInput',
      'Calendar',
      'DateRangeInput',
      'NumberInput',
      'OtpField',
      'Textarea',
      'Select',
      'Checkbox',
      'Radios',
      'Switch',
      'SegmentedControl',
      'Fieldset',
      'FilterField',
      'Combobox',
      'MultiSelector',
      'CheckboxTree',
      'ReorderableChecklist',
      'ReorderableTiles',
      'RichTextEditor',
      'ChatComposer',
      'FileInput',
      'MarkdownEditor',
    ],
  },
  {
    slug: 'navigation',
    name: 'Feitio · Navigation',
    hero: [
      { set: 'tab-list', match: 'yes' },
      { set: 'breadcrumbs' },
      { set: 'tree' },
      { set: 'nav' },
    ],
    colour: 'group-1',
    tagline: 'Where you are, where you can go',
    components: [
      'Header',
      'Footer',
      'AppShell',
      'Nav',
      'TabList',
      'Breadcrumbs',
      'Anchor',
      'Details',
      'ScrollFade',
      'BackToTop',
      'Search',
      'Tree',
    ],
  },
  {
    slug: 'feedback-status',
    name: 'Feitio · Feedback & Status',
    hero: [
      { set: 'toast' },
      { set: 'notice', match: 'ok' },
      { set: 'tag', match: 'warn-medium' },
      { set: 'empty-state' },
    ],
    colour: 'group-3',
    tagline: 'What happened, what is wrong, what is next',
    components: [
      'ErrorMessage',
      'ErrorSummary',
      'Notice',
      'Toast',
      'Tag',
      'EmptyState',
      'StatusOverlay',
      'Skeleton',
    ],
  },
  {
    slug: 'data-display',
    name: 'Feitio · Data Display',
    hero: [
      { set: 'chat-thread' },
      { set: 'pagination', match: 'middle' },
      { set: 'task-list' },
      { set: 'stepper' },
    ],
    colour: 'group-6',
    tagline: 'Tables, lists, files and conversations',
    components: [
      'Table',
      'DataTable',
      'SummaryList',
      'TaskList',
      'Pagination',
      'Kanban',
      'ScheduleCalendar',
      'DiffView',
      'ChatThread',
      'AttachmentList',
      'Thumbnail',
      'FilePreview',
      'Stepper',
      'StatusDot',
      'Avatar',
      'Timestamp',
      'ActivityList',
    ],
  },
  {
    slug: 'content-text',
    name: 'Feitio · Content & Text',
    hero: [{ set: 'heading' }, { set: 'block' }, { set: 'code-block' }, { set: 'kbd' }],
    colour: 'group-5',
    tagline: 'Headings, reading text and the page around it',
    components: [
      'Heading',
      'Text',
      'Block',
      'VisuallyHidden',
      'SkipLink',
      'Divider',
      'Kbd',
      'RichTextView',
      'Stack',
      'Inline',
      'Grid',
      'Masonry',
      'Page',
      'PageHeader',
      'CodeBlock',
      'Example',
      'DoDont',
      'Swatch',
    ],
  },
  {
    slug: 'overlays',
    name: 'Feitio · Overlays',
    hero: [{ set: 'dialog' }, { set: 'drawer' }, { set: 'infotip-bubble' }],
    colour: 'text-soft',
    tagline: 'Paper laid on top of the screen',
    components: ['Dialog', 'Drawer', 'InfoTip'],
  },
  {
    slug: 'visualization',
    name: 'Feitio · Visualization',
    hero: [
      { set: 'stat-card' },
      { set: 'heatmap' },
      { set: 'progress-bar' },
      { set: 'segmented-bar' },
    ],
    colour: 'text',
    tagline: 'Numbers and how they change, drawn by hand',
    components: ['StatCard', 'ProgressBar', 'SegmentedBar', 'Heatmap', 'NetworkGraph'],
  },
];
