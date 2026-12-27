---
"@feitio/core": minor
"@feitio/vanilla": minor
"@feitio/astro": minor
"@feitio/react": minor
---

MarkdownEditor and NetworkGraph, for the Memory pages. MarkdownEditor writes a note as the file it is: the source in monospace, saved byte for byte (the file's own line ends kept), with Write, Preview, or both side by side from 1100px. Typing "[[" lists the notes the page gives; Enter writes a relative Markdown link `[name](path.md)`, Esc keeps what was typed. A link to no note gets a wavy wine line and is counted under the editor, never blocking; Tab writes two spaces and Esc then Tab leaves. NetworkGraph draws things and their links on a canvas (two thousand dots stay smooth), laid out by a small seeded force layout that gives the same places on the server and in every browser, or at given positions with soft group areas; dots coloured by group with a legend and sized by links, names only for the hubs, the picked one and its neighbours. Pan, wheel, pinch, + and −, Fit; hover names a node; a click or Enter picks it (feitio-graph-pick), Esc unpicks; the arrows go to the nearest neighbour; a local view (1 to 3 links away); and the same nodes and links as tables for screen readers and behind "Show as a table". Dots take the six group colour roles (`group-1` to `group-6`, shared with the Tag's dot), each at 3:1 on the paper by day and at night. New entry points `@feitio/vanilla/markdown` (`markdownEditors`, `previewHtml`, `brokenLinks`) and `@feitio/vanilla/graph` (`networkGraphs`, `graphModel`, `forceLayout`).
