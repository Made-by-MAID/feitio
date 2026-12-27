---
"@feitio/core": minor
"@feitio/vanilla": minor
"@feitio/astro": minor
"@feitio/react": minor
---

ScheduleCalendar: what is set in time, by two weeks or by month, weeks always from Sunday. The items (`{ date, time?, title, kind?, note?, href? }`) and the slots (`{ time, date?, weekday? }`) are the page's data; the calendar only places them. In the weeks every day shows, the weekends narrower with their own words when empty (`emptyText`); a free slot is dashed and an item sits in it as lifted paper with a plain Tag for its kind. In the month an item is one line, its kind (`kinds`, with an `ok`, `warn` or `faded` tone) as the chip's ground and named in the legend; the other months' days are soft and today is ringed. Its toolbar switches the view and moves Earlier, Later and Back to today: `@feitio/vanilla/schedule` (`schedules(window)`) sends `feitio-schedule-navigate` with `{ view, date, go }` for the page to draw, and React moves itself, telling `onNavigate` first. Three new contrast pairs: text on the ok and warn grounds, soft text on lifted paper.
