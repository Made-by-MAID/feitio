---
"@feitio/core": minor
"@feitio/vanilla": minor
"@feitio/astro": minor
"@feitio/react": minor
---

Four components: PageHeader (the top of a page: the way back, the title and its one status, up to four facts and the actions, an unavailable action with its reason; Page now draws its header with it and takes `status`, `facts` and `actions`), TabList (the parts of one thing as links, the current one in ink with a 3px stroke on a hairline; on a phone the row scrolls with the current tab in view and soft edges), Toast and ToastStack (real-time alerts from away from the screen: info, ok and warn go after 8 s with a bar that pauses under the pointer or the focus, an error stays and is an alert; up to three, the newest on top; `toasts()` and `useToasts()`), and DataTable (built on Table: loading, empty, filtered and failed inside the table, a row menu, and a selection bar in place of the filters, with `dataTables()`, `feitio-selection` and `onSelectionChange`). Menu takes `icon`, for a button that shows only an icon (a row's "more").
