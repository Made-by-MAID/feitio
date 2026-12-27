# @feitio/vanilla

The little JavaScript some Feitio components need, for any HTML: no framework, no build step
required. Each behavior takes the page (`window`) as a parameter and works by delegation, so HTML
added later is covered too.

```sh
npm install @feitio/core @feitio/vanilla
```

```js
import {
  anchors,
  chats,
  comboboxes,
  copies,
  dataTables,
  dates,
  dialogs,
  files,
  forms,
  infoTips,
  kanbans,
  markdownEditors,
  menus,
  networkGraphs,
  notices,
  reorders,
  richTexts,
  schedules,
  scrolls,
  settle,
  tabLists,
  toasts,
  trees,
  treeViews,
} from '@feitio/vanilla';

const notice = notices(window); // close buttons, and timed notices that pause under the pointer
notice.show(document.getElementById('saved'));
menus(window); // Menu: position, focus, arrow keys
forms(window); // Switch, SegmentedControl, TimeInput, FilterField, NumberInput, OtpField, Radios cards
files(window); // FileInput: drop on the area, type and size checked one by one; feitio-files
dialogs(window); // openers, typed confirmation, reset on close
scrolls(window); // ScrollFade and BackToTop
kanbans(window); // Kanban: tabs, dragging, the move button, the new card; feitio-kanban-move and -create
schedules(window); // ScheduleCalendar: Earlier, Later, Back to today and the view send feitio-schedule-navigate
richTexts(window); // RichTextEditor: tools, shortcuts, known forms on paste; feitio-rich-text-change
chats(window); // ChatThread, ChatComposer, ProposalCard; feitio-chat-send, -retry, feitio-proposal-decide
anchors(window); // Anchor: smooth scroll to a section, the hash, the focus; marks the section in view
comboboxes(window); // Combobox and MultiSelector: typing filters, arrows, tags; feitio-combobox-change and -search
trees(window); // CheckboxTree: a group checks all of it, mixed in between; feitio-tree-change
treeViews(window); // Tree: one Tab stop, the arrows, type-ahead; feitio-treeview-toggle and -activate
infoTips(window); // InfoTip: opens on the pointer resting or the focus, stays, Esc; one at a time
reorders(window); // ReorderableChecklist and -Tiles: by keyboard (each move said) and dragging; feitio-reorder-change
dates(window); // DateInput, Calendar, DateRangeInput: typing, the popover, the keys; feitio-change
copies(window); // copy Buttons: copy, say "Copied" for two seconds, or select the text
settle(window); // with <html data-feitio-arriving>: no transitions until the page has loaded and painted
tabLists(window); // TabList: the current tab in view on a phone, the soft edges while there is more
const toast = toasts(window); // Toast: close, the 8 s that pause under the pointer, at most 3 in a stack
toast.show(document.getElementById('drafts-ready'));
dataTables(window); // DataTable: the row boxes and the selection bar; feitio-selection
markdownEditors(window); // MarkdownEditor: views, Tab, "[[" links to notes, broken links counted; feitio-markdown-change
networkGraphs(window); // NetworkGraph: the canvas, pan, zoom, pick, the keyboard, the table; feitio-graph-pick
```

Each behavior also has its own entry point (`@feitio/vanilla/notice`, `/menu`, `/forms`,
`/schedule`, `/status`, `/scroll`, `/dialog`, `/kanban`, `/anchor`, `/arrival`, `/tabs`, `/toast`,
`/data-table`, `/chat`, `/text`, `/combobox`, `/tree`, `/treeview`, `/infotip`, `/reorder`, `/dates`, `/copy`, `/files`, `/time`, `/markdown`, `/graph`). The markup comes from Feitio's components
([`@feitio/astro`](https://www.npmjs.com/package/@feitio/astro), or the HTML in the docs), and the
styles from [`@feitio/core`](https://www.npmjs.com/package/@feitio/core).

Docs: https://feitio.bymaid.com/

MIT.
