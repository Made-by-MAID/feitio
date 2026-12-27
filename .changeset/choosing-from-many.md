---
"@feitio/core": minor
"@feitio/vanilla": minor
"@feitio/astro": minor
"@feitio/react": minor
---

Choosing from many: five new components and a filter look.

- **Combobox**: one pick from a long list, found by typing. The matching part in heavy type, at most `max` (8) at a time with how many more match, "nothing called…" when none does; arrows, Enter, Esc that keeps what was there (typed text never becomes the value). `look="filter"` puts the filter's name and value in one button, "All" a value of its own. `async` (React: `onSearch`) hands the search to the page through `feitio-combobox-search`.
- **MultiSelector**: several picks as tags inside the field, each with its remove button; Backspace in the empty field removes the last, the list stays open between picks, and `limit` says when it is full.
- **CheckboxTree**: grouped checkboxes; a group checks or clears all of it, shows the dash when partly on and says its count; groups open and close.
- **ReorderableChecklist** and **ReorderableTiles**: check (or hide) and put in order, by dragging the handle (the item follows the pointer directly, a dashed gap shows where it lands) or by keyboard (Space, the arrows, Space or Esc), every move said ("Words, 2 of 3").
- **Select** takes the filter look too (`filter`, the filter's name), with `counts` for how many each option has.
- `@feitio/vanilla` gets `comboboxes`, `trees` and `reorders`, with their entry points (`/combobox`, `/tree`, `/reorder`).
