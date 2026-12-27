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
  comboboxes,
  dialogs,
  forms,
  kanbans,
  menus,
  notices,
  reorders,
  schedules,
  scrolls,
  settle,
  trees,
} from '@feitio/vanilla';

const notice = notices(window); // close buttons, and timed notices that pause under the pointer
notice.show(document.getElementById('saved'));
menus(window); // Menu: position, focus, arrow keys
forms(window); // Switch, SegmentedControl, TimeInput, FilterField
dialogs(window); // openers, typed confirmation, reset on close
scrolls(window); // ScrollFade and BackToTop
kanbans(window); // Kanban: tabs, dragging, the move button, the new card; feitio-kanban-move and -create
schedules(window); // ScheduleCalendar: Earlier, Later, Back to today and the view send feitio-schedule-navigate
anchors(window); // Anchor: smooth scroll to a section, the hash, the focus; marks the section in view
comboboxes(window); // Combobox and MultiSelector: typing filters, arrows, tags; feitio-combobox-change and -search
trees(window); // CheckboxTree: a group checks all of it, mixed in between; feitio-tree-change
reorders(window); // ReorderableChecklist and -Tiles: by keyboard (each move said) and dragging; feitio-reorder-change
settle(window); // with <html data-feitio-arriving>: no transitions until the page has loaded and painted
```

Each behavior also has its own entry point (`@feitio/vanilla/notice`, `/menu`, `/forms`,
`/schedule`, `/status`, `/scroll`, `/dialog`, `/kanban`, `/anchor`, `/arrival`, `/combobox`, `/tree`, `/reorder`). The markup comes from Feitio's components
([`@feitio/astro`](https://www.npmjs.com/package/@feitio/astro), or the HTML in the docs), and the
styles from [`@feitio/core`](https://www.npmjs.com/package/@feitio/core).

Docs: https://feitio.bymaid.com/

MIT.
