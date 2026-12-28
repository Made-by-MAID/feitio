# tools/penpot

Builds Feitio as a set of Penpot libraries through Penpot's RPC API: **Feitio · Foundations** (tokens,
typography, colours, the icons, the spacing and shape scales) and one file per family of components,
each a shared library linked to Foundations and taking its tokens from it. Every file opens on a
**Cover** (its dashboard thumbnail), then has one page per component: the component's variant sets with
every state, and its design notes (when to use, anatomy, do and don't, behaviour and accessibility,
props) read from Feitio's English docs.

Not a published package: a tool for the people who design with Feitio in Penpot.

```sh
bun run penpot:sync                    # every file; or: bun run --filter feitio-penpot sync navigation
bun run penpot:compare                 # Penpot's drawing beside Feitio's CSS, per file (OUT=dir)
```

## What it needs

- Penpot on this machine at `http://127.0.0.1:9001`. The access token is read from
  `~/.config/penpot-claude-token` (`PENPOT_TOKEN_FILE`) at each call and only ever sent to 127.0.0.1:
  the RPC client refuses any other host, and the headless Chrome used by `compare` blocks every
  request that is not to it.
- Google Chrome for `compare` (`CHROME`).
- Team, project and public URL: `PENPOT_TEAM_ID`, `PENPOT_PROJECT_ID`, `PENPOT_PUBLIC_URL` (see `src/main.ts`).

## Fonts

`fonts/` holds Alegreya and Alegreya Sans complete (Latin Extended, Greek, Cyrillic, Vietnamese), in the
weights Feitio uses, from the Google Fonts repository (SIL Open Font License 1.1, `fonts/OFL-*.txt`).
They have the same metrics and kerning as the Latin subsets Feitio serves; Penpot takes one file per
weight and style, so the sync uploads these as team fonts (and replaces an older upload of a face).

## How it is built

- `modules/tokens`: Feitio's DTCG files mapped to Penpot token types (a dimension's type comes from its
  group: `space.*` spacing, `radius.*` borderRadius...), OKLCH turned into sRGB, Feitio's typography
  tokens as Penpot typography tokens (one without a line height keeps the font's own line, CSS
  `normal`), and the control sizes of `base.css` added. Durations and easings have no Penpot type.
- `modules/design`: a small design tree (boards with flex layout, texts, paths, pictures) where each value
  carries the token it comes from, and a layout that places it the way Penpot's flex layout does
  (checked against Penpot's own: heights match, text widths within 1–2px, which Penpot heals on open).
  Text is measured with fontkit on Feitio's font files.
- `components/<file>/`: one file per Feitio component (see below), registered in the file's `index.ts`.
- `modules/penpot`: the design tree as Penpot shapes, with `appliedTokens` for every bound value.
- `modules/library`: pages (cover, component pages, foundations), components and the `update-file`
  changes. Every id is a uuid v5 of the file and the object's path, so a sync deletes what it made and
  adds it back with the same ids (copies in other files stay linked); pages it did not make are kept.
- `modules/render`: Penpot's own render page (the one its exporter uses) and a page of Feitio's HTML with
  its CSS, both in headless Chrome, side by side.

Lines sit outside the boards (outer strokes), as a CSS border sits outside its padding: paddings are the
token values and a board plus its line is the size of Feitio's box. Penpot keeps a least height only on
boards that do not hug their content, so a board whose least height wins is fixed at it.

## Adding a component

1. Read the component's CSS (`packages/core/css/components.css`), its HTML (`packages/astro/src/<Name>.astro`)
   and its docs page (`apps/docs/src/content/drafts*.json`, English): every variant, size and state.
2. Write `components/<file>/<kebab-name>.ts`, modelled on `components/actions-inputs/button.ts`: a
   function per variant that returns a design (`frame`, `text`, `flex`, `corners`, `line` from
   `modules/feitio/calculations/build.ts`; icons with `iconDesign(kit.icon('name'), size, paint, { instance: true })`),
   every value taken from the theme (`theme.color('text')`, `theme.num('space.2')`, `theme.text('ui-small-bold', 'text')`)
   so it stays bound to its token, a `ComponentSet` with every combination as a variant, and the HTML
   Feitio renders for each variant (`reference`) so `compare` can draw it with Feitio's CSS. Sample words
   are English.
3. Export `<name>Component: ComponentDefinition` and add it to the file's `index.ts`.
4. Write its spec beside it: the calculations here are covered at 100%.
5. `sync <file>`, then `compare <file>`, and fix what differs.
