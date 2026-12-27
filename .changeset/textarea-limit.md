---
"@feitio/vanilla": minor
"@feitio/astro": minor
"@feitio/react": minor
"@feitio/core": minor
---

Textarea `limit`: a counter under the field says "N / limit" as the person writes (`aria-live="polite"`, tied by `aria-describedby`). Past the limit it never cuts the text: it says how many are too many ("7 a mais", `overLabel` for other languages) in the error color and marks the field invalid. `forms(window)` updates it; `limitCount` is exported from `@feitio/vanilla/forms`.
