---
"@feitio/core": minor
"@feitio/vanilla": minor
"@feitio/astro": minor
"@feitio/react": minor
---

Files, and status and numbers: twelve new components.

- **FileInput**: choose files with the button (a label for the real input, so it works with no script) or drop them on the area. `files(window)` from the new `@feitio/vanilla/files` checks type and size one by one: the good ones reach the page in a `feitio-files` event (`onSelect` in React), and each refused one says its name and why in an ErrorMessage.
- **AttachmentList**: the files attached to something, uploading (a small ProgressBar and Stop), failed (the reason and Try again) or done (Remove); each button carries `data-action` and the file's id.
- **Thumbnail**: the picture cropped to its box (small, medium, large in 4:5) or the file's type; a link or a button that opens a Dialog.
- **FilePreview**: a picture or a PDF in the page; anything else says it cannot be shown and offers the download.
- **StatCard**: one number with its change in words (moss or wine only when better or worse is clear), a goal bar, a link when a page is behind it, and a loading state.
- **ProgressBar**: how much is done, always with words, in ink or a status; unknown, a piece that goes back and forth (still with less motion). `variant="value"` draws a number (a similarity, a count against the largest) with the number beside it, as a `meter`, for a list of bars that line up.
- **SegmentedBar**: one whole in up to five parts (more become "Outros"), the legend with each name, number and share adding up to 100%.
- **Stepper**: fixed steps across, or down as a timeline; each step's state in words, the current one with the orange ring and `aria-current="step"`.
- **StatusDot**, **Avatar** and **Timestamp**: a live state with its word (pulsing slowly, not with less motion); a photo or initials, decorative beside a name; a moment as a person reads it (relative up to a day, then the date, the year only when it is not this one, São Paulo's time), the exact one on hover and for screen readers (`timestampText` in the new `@feitio/vanilla/time`).
- **ActivityList**: who did what and when, newest first, long ones in a Details, and the words for nothing yet.

The bars are SVG rects sized by their attributes, so a strict CSP (no inline styles) draws them. Two new contrast pairs: soft text and moss on the top paper.
