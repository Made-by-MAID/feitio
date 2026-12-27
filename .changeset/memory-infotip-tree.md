---
"@feitio/core": minor
"@feitio/vanilla": minor
"@feitio/astro": minor
"@feitio/react": minor
---

For MAID's Memory pages: InfoTip (a plain 18px "i" beside a heading whose bubble explains how that part works; the one thing that opens on hover, by WCAG 1.4.13: after the pointer rests 300 ms, at once on the keyboard's focus, a tap on touch; hoverable, it stays while the pointer is on the "i" or the bubble and 1 s after, Esc closes it, one open at a time; `infoTips()`), Tree (folders and files as a real tree with one Tab stop, the arrows, Enter and type-ahead; counts, the current item with its folders open, an empty folder's words, and a filter that keeps the folders leading to the matches and marks them; a closed folder's items stay out of the page until it opens; `treeViews()`, `feitio-treeview-toggle` and `-activate`, `onToggle` and `onSelect`). Tag takes `dot` (a group's colour from six new roles, `group-1` to `group-6`, readable on its ground by day and at night) and `href` (the whole tag is the link). Heatmap takes `values` (each cell writes its number, light on the dark shades, an empty cell a dot) and cells that are links (`href`) or buttons (`action`, `onCell` in React).
