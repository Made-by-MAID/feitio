# Typography

One family, two voices: **Alegreya**, born from calligraphy, by Juan Pablo del Peral.

- **Alegreya Sans** for headings and everything you act on: buttons, tables, forms, labels.
- **Alegreya** (the serif) for text to read.
- **Alegreya italic** for process notes.

## Scale

| Token               | Size    | Use                           |
| ------------------- | ------- | ----------------------------- |
| `font-size-display` | 4rem    | A cover title                 |
| `font-size-h1`      | 2.75rem | Page title                    |
| `font-size-h2`      | 2rem    | Section                       |
| `font-size-h3`      | 1.5rem  | Block                         |
| `font-size-body`    | 1.25rem | Text                          |
| `font-size-small`   | 1rem    | Captions, field help, footers |

Text sits at line height 1.6, headings at 1.08. Reading columns stay within `measure-reading`.

## Text styles

A text style is one composite token (`typography.*`, DTCG `typography`) that combines the family,
size, weight and line height a piece of text sets together. Design and code share the names: the
typography tokens in Penpot are these.

| Token                       | Combines                         | Use                                      |
| --------------------------- | -------------------------------- | ---------------------------------------- |
| `typography.body`           | 400 1.25rem / 1.6 Alegreya       | Reading text                             |
| `typography.h1`             | 800 2.75rem / 1.08 Alegreya Sans | Page title (letter spacing -0.055rem)    |
| `typography.h2`             | 700 2rem / 1.08 Alegreya Sans    | Section title                            |
| `typography.h3`             | 700 1.5rem / 1.08 Alegreya Sans  | Block title, Dialog and Drawer titles    |
| `typography.ui-h3-bold`     | 700 1.5rem Alegreya Sans         | A one-line title: LinkCard, Empty, brand |
| `typography.ui-body`        | 500 1.25rem Alegreya Sans        | What you type or pick                    |
| `typography.ui-body-bold`   | 700 1.25rem Alegreya Sans        | Tabs, a filter Select                    |
| `typography.ui-small`       | 500 1rem Alegreya Sans           | Hints, Table, Nav, Breadcrumbs, Footer   |
| `typography.ui-small-bold`  | 700 1rem Alegreya Sans           | Buttons, labels, Status                  |
| `typography.ui-small-heavy` | 800 1rem Alegreya Sans           | Who wrote a message, Avatar initials     |
| `typography.caption`        | 500 1rem / 1.6 Alegreya Sans     | A small sentence: LinkCard, Details      |
| `typography.tag`            | 700 1rem / 1.08 Alegreya Sans    | Tag, the terms of a SummaryList          |
| `typography.tag-medium`     | 500 1rem / 1.08 Alegreya Sans    | Notice, Toast, Heatmap                   |
| `typography.segmented`      | 700 0.85rem Alegreya Sans        | SegmentedControl options                 |

With no line height, a style keeps the font's own line (CSS `normal`). In CSS each one is a `font`
shorthand, `font: var(--feitio-typography-ui-small-bold)`, or the class
`feitio-typography-ui-small-bold` on any element. A component that sets one of these combinations
uses the style, not the separate tokens.

## Avoid

- All caps for labels, or tracked-out eyebrows above headings.
- One word of a heading in another color or weight.
- Monospace for anything but code.
