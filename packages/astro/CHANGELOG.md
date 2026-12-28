# @feitio/astro

## 0.12.0

### Patch Changes

- Updated dependencies [9bdf8ba]
  - @feitio/core@0.12.0
  - @feitio/vanilla@0.12.0

## 0.11.0

### Minor Changes

- 6a855f6: NetworkGraph moves: the zoom buttons, + − 0, Fit, the wheel and a node brought into sight ease to the new view (about 200 ms), with the wheel and a trackpad gliding as one continuous zoom around the pointer, while panning and pinching follow the fingers exactly. On the first paint the nodes settle into their places, and a new local view moves them to their new ones. Dragging a node moves it, its links stretch and its neighbours follow through a light simulation of their neighbourhood that cools down after release; the node stays where it is dropped until Fit, which brings every node home. A hover or a pick crosses over in 150 ms. Frames are drawn only while something moves, and with reduced motion every change lands at once. The table switch now says "Show as a drawing" while the tables are shown (`words.drawing`, and the switch no longer carries `aria-pressed`, since its label says what it does).

### Patch Changes

- Updated dependencies [6a855f6]
  - @feitio/vanilla@0.11.0
  - @feitio/core@0.11.0

## 0.10.0

### Minor Changes

- 4d8d799: MarkdownEditor and NetworkGraph, for the Memory pages. MarkdownEditor writes a note as the file it is: the source in monospace, saved byte for byte (the file's own line ends kept), with Write, Preview, or both side by side from 1100px. Typing "[[" lists the notes the page gives; Enter writes a relative Markdown link `[name](path.md)`, Esc keeps what was typed. A link to no note gets a wavy wine line and is counted under the editor, never blocking; Tab writes two spaces and Esc then Tab leaves. NetworkGraph draws things and their links on a canvas (two thousand dots stay smooth), laid out by a small seeded force layout that gives the same places on the server and in every browser, or at given positions with soft group areas; dots coloured by group with a legend and sized by links, names only for the hubs, the picked one and its neighbours. Pan, wheel, pinch, + and −, Fit; hover names a node; a click or Enter picks it (feitio-graph-pick), Esc unpicks; the arrows go to the nearest neighbour; a local view (1 to 3 links away); and the same nodes and links as tables for screen readers and behind "Show as a table". Dots take the six group colour roles (`group-1` to `group-6`, shared with the Tag's dot), each at 3:1 on the paper by day and at night. New entry points `@feitio/vanilla/markdown` (`markdownEditors`, `previewHtml`, `brokenLinks`) and `@feitio/vanilla/graph` (`networkGraphs`, `graphModel`, `forceLayout`).
- 966e377: For MAID's Memory pages: InfoTip (a plain 18px "i" beside a heading whose bubble explains how that part works; the one thing that opens on hover, by WCAG 1.4.13: after the pointer rests 300 ms, at once on the keyboard's focus, a tap on touch; hoverable, it stays while the pointer is on the "i" or the bubble and 1 s after, Esc closes it, one open at a time; `infoTips()`), Tree (folders and files as a real tree with one Tab stop, the arrows, Enter and type-ahead; counts, the current item with its folders open, an empty folder's words, and a filter that keeps the folders leading to the matches and marks them; a closed folder's items stay out of the page until it opens; `treeViews()`, `feitio-treeview-toggle` and `-activate`, `onToggle` and `onSelect`). Tag takes `dot` (a group's colour from six new roles, `group-1` to `group-6`, readable on its ground by day and at night) and `href` (the whole tag is the link). Heatmap takes `values` (each cell writes its number, light on the dark shades, an empty cell a dot) and cells that are links (`href`) or buttons (`action`, `onCell` in React).

### Patch Changes

- Updated dependencies [4d8d799]
- Updated dependencies [966e377]
  - @feitio/core@0.10.0
  - @feitio/vanilla@0.10.0

## 0.9.0

### Minor Changes

- 76b88ba: Choosing from many: five new components and a filter look.
  
  - **Combobox**: one pick from a long list, found by typing. The matching part in heavy type, at most `max` (8) at a time with how many more match, "nothing called…" when none does; arrows, Enter, Esc that keeps what was there (typed text never becomes the value). `look="filter"` puts the filter's name and value in one button, "All" a value of its own. `async` (React: `onSearch`) hands the search to the page through `feitio-combobox-search`.
  - **MultiSelector**: several picks as tags inside the field, each with its remove button; Backspace in the empty field removes the last, the list stays open between picks, and `limit` says when it is full.
  - **CheckboxTree**: grouped checkboxes; a group checks or clears all of it, shows the dash when partly on and says its count; groups open and close.
  - **ReorderableChecklist** and **ReorderableTiles**: check (or hide) and put in order, by dragging the handle (the item follows the pointer directly, a dashed gap shows where it lands) or by keyboard (Space, the arrows, Space or Esc), every move said ("Words, 2 of 3").
  - **Select** takes the filter look too (`filter`, the filter's name), with `counts` for how many each option has.
  - `@feitio/vanilla` gets `comboboxes`, `trees` and `reorders`, with their entry points (`/combobox`, `/tree`, `/reorder`).
- f315d6d: Dates, numbers, codes and choices to read:
  
  - **DateInput**: one date typed as dd/mm/yyyy (the slashes come in as you type) or picked in the
    Calendar under the field; the value kept is YYYY-MM-DD, and the weekday is said back.
  - **Calendar**: a month to pick a day from, moved through with the keys (arrows, Page Up and Down,
    Home and End, Enter); today is a ring, the pick is ink, days out of range are soft.
  - **DateRangeInput**: two DateInputs sharing one Calendar; it counts the days, and "To" before
    "From" is an error on "To" with both dates.
  - **NumberInput**: a number the Brazilian way ("1.250,00"), digits on the right, the unit outside,
    no arrows; written back in shape when left, invalid when it is not one it takes.
  - **OtpField**: a one-time code, one box per character over one real field (one label for a screen
    reader); pasting fills every box, and the last one sends the form.
  - **Radios** `appearance="card"`: options to read before picking, as cards (stacked, side by side,
    or rows with the follow-up question on the right); the picked card is lifted paper.
  - **Button** `copy` / `copyFrom`: copies a value and says "Copiado" for two seconds, or selects the
    text when the browser refuses the clipboard.
  - `@feitio/vanilla`: the new `dates` and `copy` entry points; `forms` wires NumberInput, OtpField
    and the Radios cards' row button.
- b475fa8: Files, and status and numbers: twelve new components.
  
  - **FileInput**: choose files with the button (a label for the real input, so it works with no script) or drop them on the area. `files(window)` from the new `@feitio/vanilla/files` checks type and size one by one: the good ones reach the page in a `feitio-files` event (`onSelect` in React), and each refused one says its name and why in an ErrorMessage.
  - **AttachmentList**: the files attached to something, uploading (a small ProgressBar and Stop), failed (the reason and Try again) or done (Remove); each button carries `data-action` and the file's id.
  - **Thumbnail**: the picture cropped to its box (small, medium, large in 4:5) or the file's type; a link or a button that opens a Dialog.
  - **FilePreview**: a picture or a PDF in the page; anything else says it cannot be shown and offers the download.
  - **StatCard**: one number with its change in words (moss or wine only when better or worse is clear), a goal bar, a link when a page is behind it, and a loading state.
  - **ProgressBar**: how much is done, always with words, in ink or a status; unknown, a piece that goes back and forth (still with less motion). `variant="value"` draws a number (a similarity, a count against the largest) with the number beside it, as a `meter`, for a list of bars that line up.
  - **SegmentedBar**: one whole in up to five parts (more become "Outros"), the legend with each name, number and share adding up to 100%.
  - **Stepper**: fixed steps across, or down as a timeline; each step's state in words, the current one with the orange ring and `aria-current="step"`.
  - **StatusDot**, **Avatar** and **Timestamp**: a live state with its word (pulsing slowly, not with less motion); a photo or initials, decorative beside a name; a moment as a person reads it (relative up to a day, then the date, the year only when it is not this one, São Paulo's time), the exact one on hover and for screen readers (`timestampText` in the new `@feitio/vanilla/time`).
  - **ActivityList**: who did what and when, newest first, long ones in a Details, and the words for nothing yet.
  
  The bars are SVG rects sized by their attributes, so a strict CSP (no inline styles) draws them. Two new contrast pairs: soft text and moss on the top paper.
- 851a27b: Four components: PageHeader (the top of a page: the way back, the title and its one status, up to four facts and the actions, an unavailable action with its reason; Page now draws its header with it and takes `status`, `facts` and `actions`), TabList (the parts of one thing as links, the current one in ink with a 3px stroke on a hairline; on a phone the row scrolls with the current tab in view and soft edges), Toast and ToastStack (real-time alerts from away from the screen: info, ok and warn go after 8 s with a bar that pauses under the pointer or the focus, an error stays and is an alert; up to three, the newest on top; `toasts()` and `useToasts()`), and DataTable (built on Table: loading, empty, filtered and failed inside the table, a row menu, and a selection bar in place of the filters, with `dataTables()`, `feitio-selection` and `onSelectionChange`). Menu takes `icon`, for a button that shows only an icon (a row's "more").
- 774e2d9: ScheduleCalendar: what is set in time, by two weeks or by month, weeks always from Sunday. The items (`{ date, time?, title, kind?, note?, href? }`) and the slots (`{ time, date?, weekday? }`) are the page's data; the calendar only places them. In the weeks every day shows, the weekends narrower with their own words when empty (`emptyText`); a free slot is dashed and an item sits in it as lifted paper with a plain Tag for its kind. In the month an item is one line, its kind (`kinds`, with an `ok`, `warn` or `faded` tone) as the chip's ground and named in the legend; the other months' days are soft and today is ringed. Its toolbar switches the view and moves Earlier, Later and Back to today: `@feitio/vanilla/schedule` (`schedules(window)`) sends `feitio-schedule-navigate` with `{ view, date, go }` for the page to draw, and React moves itself, telling `onNavigate` first. Three new contrast pairs: text on the ok and warn grounds, soft text on lifted paper.
- 7b90126: Six new components for writing and talking with an agent. RichTextEditor writes with a little form (bold, italic, lists, links) and keeps it as Markdown: the browser's own editable text with a small, tested Markdown model, no editor library; its tools are words, Ctrl or Cmd with B, I and K work, and pasting keeps only the forms it knows. RichTextView shows that Markdown for reading and nothing more. DiffView shows what changed between two versions line by line, with signs, hidden words for screen readers and folds that need no script. ChatThread is a log region that never pulls down someone reading above ("New messages" instead), keeps a failed message with Send again and says "Writing…" in words; ChatComposer sends with Enter, keeps the text until the page says it went, and keeps an unsent text across reloads; ProposalCard, only inside a chat, is accepted or refused right there and stays as a record. New entry points `@feitio/vanilla/text` (`richTexts`, `markdownHtml`, `diffLines`) and `@feitio/vanilla/chat` (`chats`).

### Patch Changes

- Updated dependencies [76b88ba]
- Updated dependencies [f315d6d]
- Updated dependencies [b475fa8]
- Updated dependencies [851a27b]
- Updated dependencies [774e2d9]
- Updated dependencies [7b90126]
  - @feitio/core@0.9.0
  - @feitio/vanilla@0.9.0

## 0.8.0

### Minor Changes

- 3739951: Menu: an action item (no href) keeps its words on one line, as a link item does, and the list grows to fit them; it used to wrap one word per line. An item may carry an `icon` before its text, and be `danger` (delete, sign out): in the error color, last, set apart by a line.
- 69af27c: Nav: an item may carry a `count`, a small ink badge at its end, read with its words (`countLabel`, "4 a revisar"). `collapsed` makes the Nav a rail of icons only: each link keeps its text as its name, shown beside it on hover and focus, the count sits on the icon's corner, and in a wide AppShell the column shrinks to the rail. Each item's text is now in a `span.text`.
- 288999d: Page `back`: `{ href, label }` renders one link back above the title ("← Posts", with the new arrow-left icon), for a page one step deep; it takes the trail's place.
- beecca6: Tag `variant="plain"`: a kind, not a status ("New", "Scheduled", "Published"). A word on a ground, no icon, no line and a lighter weight, so it is never read as a status tag.
- 2cef48e: Textarea `limit`: a counter under the field says "N / limit" as the person writes (`aria-live="polite"`, tied by `aria-describedby`). Past the limit it never cuts the text: it says how many are too many ("7 a mais", `overLabel` for other languages) in the error color and marks the field invalid. `forms(window)` updates it; `limitCount` is exported from `@feitio/vanilla/forms`.

### Patch Changes

- Updated dependencies [3739951]
- Updated dependencies [69af27c]
- Updated dependencies [aa9194f]
- Updated dependencies [288999d]
- Updated dependencies [beecca6]
- Updated dependencies [2cef48e]
  - @feitio/core@0.8.0
  - @feitio/vanilla@0.8.0

## 0.7.1

### Patch Changes

- Updated dependencies [876a872]
  - @feitio/core@0.7.1
  - @feitio/vanilla@0.7.1

## 0.7.0

### Minor Changes

- 51b2a87: New Skeleton (a loading placeholder: text lines, a block or a circle) and Page (a page's frame inside the AppShell: header and content in the dashboard, sections, detail or board layout); new `settle(window)` in `@feitio/vanilla/arrival`, which holds every transition while a page marked `data-feitio-arriving` settles, so it no longer animates into place on load; on a wide screen the AppShell is at least the window's height (`--feitio-app-min`, `100dvh` by default: a page with a banner beside the shell sets the window less the banner), so its page fills the window without passing it and the wheel over a sticky Anchor or the navigation scrolls the page (#34, #35); a filterable item's clip leaves room for a lifted card's shadow.

### Patch Changes

- Updated dependencies [51b2a87]
  - @feitio/core@0.7.0
  - @feitio/vanilla@0.7.0

## 0.6.0

### Minor Changes

- 7794262: Anchor gets its behavior: `anchors(window, root?)` in `@feitio/vanilla` (also `@feitio/vanilla/anchor`). A click scrolls smoothly to the section (at once with reduced motion or inside `data-motion="direct"`), writes the hash without a jump and moves the focus to the section; while the page (or the box that scrolls, such as an AppShell's main area) scrolls, the link of the section in view gets `aria-current="location"`, watched with IntersectionObserver. In React the Anchor wires itself. A new `sticky` prop (`data-sticky`) keeps the Anchor in view in a side column, with its own scroll when it is taller than the screen.
  
  AppShell on a wide screen: the navigation column stays put while the page scrolls, sticky at the top of the viewport, as tall as it, with its own scroll when it is longer. The phone Drawer is unchanged.

### Patch Changes

- Updated dependencies [7794262]
  - @feitio/core@0.6.0
  - @feitio/vanilla@0.6.0

## 0.5.0

### Minor Changes

- cb6150a: Masonry takes `max` (2 to 6), the most columns it may make, rendered as `data-max`: on a very wide screen a few blocks stay together instead of leaving the right half empty. Without it, as many columns as fit, as before. CSS columns get the count as their maximum; with native masonry (`grid-lanes`), the tracks are capped the same way.
  
  No component renders an inline `style` attribute any more, so every one works under a strict CSP (`style-src 'self'`): Table's frame is now the `feitio-table-frame` class, Swatch takes its role as `data-role`, and Grid's `min` takes the steps `narrow`, `regular` and `wide` as `data-min`, like Masonry. Grid still accepts any length for compatibility, as an inline custom property, which a strict CSP blocks.

### Patch Changes

- Updated dependencies [cb6150a]
  - @feitio/core@0.5.0
  - @feitio/vanilla@0.5.0

## 0.4.0

### Minor Changes

- 88dc6f8: Masonry and Heatmap, and no letter cut by a border. Masonry puts blocks in columns that fit the width, each right under the one before (CSS columns today, native `grid-lanes` masonry where the browser has it), with `gap`, `min` (`narrow`, `regular`, `wide`) and `as`. Heatmap is a grid of fixed positions for a value over time (13 weeks by 7 days, 7 days by 24 hours), a real table with a caption, labelled rows and columns, a title and a level for every square, and a legend in words; tones for states (`ok`, `warn`, `error`, `empty`) and an ink scale (`low`, `mid`, `high`). Neither needs an inline style, so both work under a strict CSP. New tokens `inset-word` and `inset-word-block` give every bordered short word (Tag at both sizes, the small Button, SegmentedControl, Kbd, KanbanCard's move button) room for a letter that reaches past its width or below the line, like the f of "Off" or a j. New tokens `measure-column` (Grid's default column, now a token), `measure-column-narrow`, `measure-column-wide` and `size-square`.

### Patch Changes

- Updated dependencies [88dc6f8]
  - @feitio/core@0.4.0
  - @feitio/vanilla@0.4.0

## 0.3.2

### Patch Changes

- Updated dependencies [48f2c95]
  - @feitio/core@0.3.2
  - @feitio/vanilla@0.3.2

## 0.3.1

### Patch Changes

- Updated dependencies [c3c7a3b]
  - @feitio/vanilla@0.3.1
  - @feitio/core@0.3.1

## 0.3.0

### Minor Changes

- 41ea4d4: Kanban and KanbanCard: work in columns, one per stage. Wide, a file of folders with tabs and cards held by tape; on a phone, stage tabs. Cards move by dragging (they follow the hand on a spring) or with their button (phone and keyboard), only to the columns they list; every move sends the cancelable `feitio-kanban-move` first. Columns may offer a new-card button (`feitio-kanban-create`). The sides fade while there is more to scroll, and a map of the board shows when the columns do not fit. The card's content is free.

### Patch Changes

- Updated dependencies [41ea4d4]
  - @feitio/core@0.3.0
  - @feitio/vanilla@0.3.0

## 0.2.1

### Patch Changes

- c8b7b9d: The docs moved to their own domain, https://feitio.bymaid.com: every package's homepage and README point there.
- Updated dependencies [c8b7b9d]
  - @feitio/core@0.2.1
  - @feitio/vanilla@0.2.1

## 0.2.0

### Patch Changes

- Updated dependencies [ac96dc2]
  - @feitio/core@0.2.0
  - @feitio/vanilla@0.2.0

## 0.1.0

### Minor Changes

- 8e911b8: `@feitio/core` gains `css/components.css` (layer `feitio.components`, loaded by `feitio.css`): Stack, Inline and Grid, Link, VisuallyHidden, Button, Tag and Notice, with small and large control sizes in the base. New `@feitio/astro`: the components as the single source of their HTML (Icon, Button, Link, Tag, Notice).
- ddc6d37: Text, LinkCard, SkipLink, Divider and Kbd styles move into `components.css`. New Astro components: LinkCard, Heading, Text, Block, VisuallyHidden, SkipLink, Divider and Kbd.
- 4a3087f: Button: pressed feedback (the lifted paper presses flat). Divider: `orientation="vertical"`, between pieces side by side.
- 9417360: Data: Table (cards on a phone, compact density), SummaryList, TaskList and Pagination in Astro; their styles move into core.
- 0a44a42: Feedback: ErrorMessage, ErrorSummary, EmptyState and StatusOverlay in Astro; their styles in core; `status()` in vanilla sets a StatusOverlay's state and words.
- 2c34205: FilterField: filtered items slide shut and open again; optional `debounce` (a line fills under the field while it waits) and `async` search (a `feitio-filter` event with the query and `done()`, with a turning stroke and a busy label). Both off by default.
- 4cce61b: Forms: Field, TextInput, Textarea, Select, Checkbox, Radios, Switch, TimeInput, Fieldset, SegmentedControl and FilterField. Styles move into core; behaviors in vanilla (`forms`: Switch state in words, AM/PM, segmented choice, filter by delegation); HTML in astro.
- a624c9a: Layout in Astro: Stack (gap, align), Inline (gap, justify, wrapping) and Grid (gap, narrowest column).
- 125f025: New Menu: a button that opens a short list of links or actions as lifted paper, with the popover API, focus on the current item, arrows, Home, End and Esc. Styles in core, behavior in vanilla (`menus`), HTML in astro (`Menu.astro`).
- 46cbe71: Navigation: AppShell, Nav, Breadcrumbs, Anchor, Details, ScrollFade, BackToTop, Search, Header and Footer in Astro; their styles in core; `scrolls()` in vanilla wires ScrollFade and BackToTop to the box around them (or the window).
- e685900: On top of the screen and documentation: Dialog (with typed confirmation), Drawer (any edge, optional footer), CodeBlock, Example, DoDont and Swatch in Astro, with their styles in core; `dialogs()` in vanilla opens Dialogs and handles the typed confirmation.
- 83a1c51: `@feitio/react`: every component for React, rendering the same HTML as the Astro ones, with the behaviors wired by hooks when they mount, `useNotices()` and `FeitioProvider`. Astro gets Label and Hint; the vanilla Notice controller gets `wire(root)` for notices added later.

### Patch Changes

- 78a795e: Every package has its README on npm, keywords, homepage and issue links. `@feitio/vanilla` ships type declarations for each entry point.
- Updated dependencies [8e911b8]
- Updated dependencies [ddc6d37]
- Updated dependencies [4a3087f]
- Updated dependencies [9417360]
- Updated dependencies [00308ce]
- Updated dependencies [0a1821e]
- Updated dependencies [0a44a42]
- Updated dependencies [2c34205]
- Updated dependencies [501d247]
- Updated dependencies [4cce61b]
- Updated dependencies [125f025]
- Updated dependencies [46cbe71]
- Updated dependencies [78a795e]
- Updated dependencies [e685900]
- Updated dependencies [83a1c51]
  - @feitio/core@0.1.0
  - @feitio/vanilla@0.1.0
