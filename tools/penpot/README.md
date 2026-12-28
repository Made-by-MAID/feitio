# feitio-penpot

Builds Feitio as a Penpot library through Penpot's RPC API: the design tokens (day and night as
themes), the colours and typographies, the team fonts, and the components as Penpot variant sets
with flex layout and token-bound styles. A pilot: the toolkit, the tokens and ten component sets.

```sh
bun install
bun run sync      # fonts, then the "Feitio" file: create or replace what the last sync made
bun run compare   # Penpot's drawing beside Feitio's CSS, one page per set (OUT=dir to choose where)
bun run check     # biome, tsc, tests with coverage
```

## What it needs

- Penpot on this machine at `http://127.0.0.1:9001` (`maid penpot on`). The token is read from
  `~/.config/penpot-claude-token` at each call and only ever sent to 127.0.0.1: the RPC client refuses
  any other host, and the headless Chrome used by `compare` blocks every request that is not to it.
- Feitio's core package (`FEITIO_CORE`, default `~/Documents/dev/agentes/feitio/packages/core`): the
  token files, `css/base.css` and `css/fonts.css`, the font files and the icons are read from there.
- Google Chrome, for `compare` (`CHROME` to point elsewhere).

Team, project, file name and public URL can be changed with `PENPOT_TEAM_ID`, `PENPOT_PROJECT_ID`,
`PENPOT_FILE_NAME` and `PENPOT_PUBLIC_URL` (see `src/main.ts`).

## How it works

- `tokens/`: Feitio's DTCG files flattened and mapped to Penpot token types (a dimension's type comes
  from its group: `space.*` spacing, `radius.*` borderRadius...), OKLCH turned into sRGB, the control
  sizes of `base.css` added, and the typography combinations the CSS uses as typography tokens.
  Durations and easings have no Penpot type and are left out.
- `design/`: a small design tree (boards with flex layout, texts, paths) where each value carries
  the token it comes from, and a layout that places it the way Penpot's flex layout does. Text is
  measured with fontkit on Feitio's own font files (within 0.01px of Chrome).
- `feitio/`: the component sets, written from `components.css` value by value.
- `penpot/`: the design tree as Penpot shapes (`add-obj`), with `appliedTokens` for every bound value.
- `library/`: the pages, components, assets and the `update-file` changes. Every id is a uuid v5 of
  the file and the object's path, so a sync deletes what it made and adds it back with the same ids
  (copies in other files stay linked); pages, assets, sets and themes it did not make are kept.
- `render/`: Penpot's own render page (the one its exporter uses) and a page of Feitio's HTML with its
  CSS, both in headless Chrome, side by side.

Lines sit outside the boards (outer strokes), as a CSS border sits outside its padding: paddings are
the token values and a board plus its line is the size of Feitio's box.
