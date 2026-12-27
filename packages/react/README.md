# @feitio/react

Feitio's components for React. They render the same HTML as the Astro components
(`@feitio/astro`), and a test in the repository holds them to it.

```sh
npm install @feitio/core @feitio/react
```

```tsx
import '@feitio/core/css/fonts.css';
import '@feitio/core/css/feitio.css';
import { Button, Notice, Stack } from '@feitio/react';

export function Saved() {
  return (
    <Stack gap={3}>
      <Notice status="ok" title="Salvo" timeout={5000} />
      <Button variant="primary">Continuar</Button>
    </Stack>
  );
}
```

- **Behaviors wire themselves.** Menu, Notice, Dialog, Switch, SegmentedControl, TimeInput,
  FilterField, FileInput, ScrollFade, BackToTop, AppShell, Kanban, ScheduleCalendar, TabList, Toast, DataTable,
  Combobox, MultiSelector, CheckboxTree, ReorderableChecklist, ReorderableTiles, Calendar, DateInput,
  DateRangeInput, NumberInput, OtpField, the Radios cards, the copy Button, Tree and InfoTip bring their JavaScript (from
  `@feitio/vanilla`) when they mount. Nothing to call.
- **Dates, numbers and codes say what changed.** DateInput's `onChange` gets `YYYY-MM-DD` (empty
  while what is typed is not a date it takes), DateRangeInput's `{ from, to }`, Calendar's `onPick`
  the day, NumberInput's the number (or `null`) when the person leaves it, and OtpField's
  `onComplete` the whole code.
- **Kanban from state.** Pass each column's `KanbanCard`s in `cards`; `onMove` gets
  `{ id, from, to, index }` (move the card in your state) and `onCreate` gets the column and the text.
- **ScheduleCalendar moves itself.** Earlier, Later, Back to today and the view switch move it;
  `onNavigate` gets `{ view, date, go }` first (load that range's items; `false` keeps it in place).
- **Notices from code.** `const { show, close } = useNotices()`, then `show(element)` with the
  element a Notice's `ref` points to.
- **Toasts from state.** Render each `Toast` inside the page's one `ToastStack` as it arrives (the
  newest goes on top, a fourth pushes the oldest out) and drop it in `onClose`; or keep one hidden and
  `useToasts().show(element)`.
- **Selection from a DataTable.** `onSelectionChange` gets `{ keys, all }` on every change, `all`
  meaning every row of the list, not only the page.
- **A Tree from state.** It draws a closed folder's items only when it opens; `onToggle` gets the
  folder's id and whether it opened, `onSelect` an item that is not a link. A new `filter` or `current`
  starts the folders over.
- **Feedback from state.** A StatusOverlay follows its `state` and `label` props.
- **Files from the input.** A FileInput's `onSelect` gets the files that passed its checks; an
  AttachmentList's `onRemove`, `onStop` and `onRetry` get the file's id.
- **Icons** come from `/feitio/icons/sprite.svg` (copy `@feitio/core/icons/sprite.svg` there), or
  from wherever `<FeitioProvider sprite="...">` says.
- **Controls are uncontrolled**: `value`, `checked` and `on` are where they start; `onChange` tells
  what changed.

The guidelines, every component and when not to use it: https://feitio.bymaid.com/
