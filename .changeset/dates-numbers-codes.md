---
"@feitio/core": minor
"@feitio/vanilla": minor
"@feitio/astro": minor
"@feitio/react": minor
---

Dates, numbers, codes and choices to read:

- **DateInput**: one date typed as dd/mm/yyyy (the slashes come in as you type) or picked in the
  Calendar under the field; the value kept is YYYY-MM-DD, and the weekday is said back.
- **Calendar**: a month to pick a day from, moved through with the keys (arrows, Page Up and Down,
  Home and End, Enter); today is a ring, the pick is ink, days out of range are soft.
- **DateRangeInput**: two DateInputs sharing one Calendar; it counts the days, and "To" before
  "From" is an error on "To" with both dates.
- **NumberInput**: a number the Brazilian way ("1.250,00"), digits on the right, the unit outside,
  no arrows; written back in shape when left, invalid when it is not one it takes.
- **OtpField**: a one-time code, one box per character over one real field (one label for a screen
  reader); pasting fills every box, and the last one sends the form.
- **Radios** `appearance="card"`: options to read before picking, as cards (stacked, side by side,
  or rows with the follow-up question on the right); the picked card is lifted paper.
- **Button** `copy` / `copyFrom`: copies a value and says "Copiado" for two seconds, or selects the
  text when the browser refuses the clipboard.
- `@feitio/vanilla`: the new `dates` and `copy` entry points; `forms` wires NumberInput, OtpField
  and the Radios cards' row button.
