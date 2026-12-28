---
"@feitio/core": minor
---

Composite typography tokens: 14 text styles (`typography.body`, `h1`, `h2`, `h3`, `ui-h3-bold`, `ui-body`, `ui-body-bold`, `ui-small`, `ui-small-bold`, `ui-small-heavy`, `caption`, `tag`, `tag-medium`, `segmented`) in `tokens/base.tokens.json` as DTCG `typography` tokens, each combining a family, size, weight and line height from the existing tokens, with the same names as Penpot's typography tokens. They are exported as `font` shorthands (`--feitio-typography-ui-small-bold`, plus `--feitio-typography-h1-letter-spacing`), as `feitio-typography-*` classes in `base.css`, and in `js/tokens.ts`. A style with no line height keeps the font's own line (`normal`). The components' CSS now uses the styles wherever it set one of these combinations; nothing renders differently.
