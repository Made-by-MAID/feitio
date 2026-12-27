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
  dataTables,
  dialogs,
  forms,
  kanbans,
  menus,
  notices,
  richTexts,
  schedules,
  scrolls,
  settle,
  tabLists,
  toasts,
} from '@feitio/vanilla';

const notice = notices(window); // close buttons, and timed notices that pause under the pointer
notice.show(document.getElementById('saved'));
menus(window); // Menu: position, focus, arrow keys
forms(window); // Switch, SegmentedControl, TimeInput, FilterField
dialogs(window); // openers, typed confirmation, reset on close
scrolls(window); // ScrollFade and BackToTop
kanbans(window); // Kanban: tabs, dragging, the move button, the new card; feitio-kanban-move and -create
schedules(window); // ScheduleCalendar: Earlier, Later, Back to today and the view send feitio-schedule-navigate
richTexts(window); // RichTextEditor: tools, shortcuts, known forms on paste; feitio-rich-text-change
chats(window); // ChatThread, ChatComposer, ProposalCard; feitio-chat-send, -retry, feitio-proposal-decide
anchors(window); // Anchor: smooth scroll to a section, the hash, the focus; marks the section in view
settle(window); // with <html data-feitio-arriving>: no transitions until the page has loaded and painted
tabLists(window); // TabList: the current tab in view on a phone, the soft edges while there is more
const toast = toasts(window); // Toast: close, the 8 s that pause under the pointer, at most 3 in a stack
toast.show(document.getElementById('drafts-ready'));
dataTables(window); // DataTable: the row boxes and the selection bar; feitio-selection
```

Each behavior also has its own entry point (`@feitio/vanilla/notice`, `/menu`, `/forms`,
`/schedule`, `/status`, `/scroll`, `/dialog`, `/kanban`, `/anchor`, `/arrival`, `/tabs`, `/toast`,
`/data-table`, `/chat`, `/text`). The markup comes from Feitio's components
([`@feitio/astro`](https://www.npmjs.com/package/@feitio/astro), or the HTML in the docs), and the
styles from [`@feitio/core`](https://www.npmjs.com/package/@feitio/core).

Docs: https://feitio.bymaid.com/

MIT.
