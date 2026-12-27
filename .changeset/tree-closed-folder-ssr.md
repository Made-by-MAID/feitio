---
"@feitio/react": patch
---

Tree: a closed folder rendered on the server now keeps its rows in the template, the same HTML as the Astro tree, so a server-rendered page that is never hydrated opens its folders (nested ones included) with the vanilla behavior instead of showing an empty group. Once hydrated, React's state still draws the rows, and the template is left alone.
