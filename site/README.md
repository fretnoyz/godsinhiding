# Reading site

The chapter files in `part-one/` are the source. This folder turns them into a static reading site in `dist/`.

```bash
python3 site/build.py      # rebuild dist/ after any revision
node site/serve.js         # preview at http://localhost:8765
```

`dist/` is plain HTML, CSS, and JS. It can be uploaded to any static host, such as GitHub Pages or Netlify, as is.

## What the reader gets
- **A look for each strand.** Olympus is dark stone with a gold meander frieze. The Gospel chapters are plain and lamplit. Athens is marble with an olive leaf, and Alexandria is linen with a sea-blue weave. When Hermes interrupts a human chapter (chapters 6–8), his section appears as a dark stone band.
- **Damage.** The stone ceiling gains cracks as chapters are reached, and newly added cracks draw themselves in. When the reader reaches "The halls fell." in chapter 14, the ceiling falls and the Olympus pages turn into a night sky. They stay that way afterward, including the cover.
- **No spoilers in the contents.** Titles appear only for chapters the reader has opened. The next chapter shows as `· · ·`, and the rest are locked.
- **Saved place.** The site saves the exact paragraph in `localStorage` (this browser, this device; no accounts, nothing sent). On return, the reader lands on that paragraph with a soft highlight and an option to start the chapter over. The cover's button reads "Continue" and names the chapter.
- **The ending.** "Jesus" fades in alone, then "End of Part One." There is no next-chapter button, only a quiet link back to the contents.
- **Settings.** Three text sizes and Auto, Day, or Lamp light. Reduced-motion preferences are respected.

## Markers you can use in chapters (invisible in plain markdown)
- `*Hermes*` on its own line at the start of a section marks a Hermes section and shows his label.
- `<!-- hermes -->` marks a Hermes section without a label.
- `<!-- break -->` marks the next paragraph as the collapse point.
- `<!-- door -->` as the first line of a section starts a new Advent door there. The build insists on exactly 24 doors.

The strand for each chapter is set in `STRANDS` at the top of `build.py`.

## Read aloud

Chapter pages have a **Listen** button that reads the text with the voice built
into the reader's browser (nothing is sent anywhere). It highlights and follows
each paragraph, glides the page so the spoken line stays at a steady height
(scroll away and it stops following until you tap "Follow the voice" or scroll back),
moves the saved place along, and offers to carry on into the
next chapter. Readers can choose speed, and a voice under **Aa**.

If a voice mispronounces a name, add a sound-alike spelling to the `SAY` list
at the top of `site/listen.js`.

## Advent: Twenty-Four Nights
`advent.html` is an Advent calendar. Each door is one evening's reading, about ten minutes, and the doors are pages under `advent/`. The split points are listed in `ADVENT-PLAN.md`, and the `<!-- door -->` markers in the chapters set them.

- One door opens each night from December 1 to 24, by the reader's own device clock.
- Doors that haven't opened yet are fogged. Clicking one says when it opens, and offers "Read ahead anyway".
- Every door that has opened stays open, so latecomers can catch up.
- Doors stay open through Epiphany, January 6. After that the calendar rests until December 1.
- In December, Advent, and through Christmas, the cover shows a link to the calendar.
- The four candles light on the real Advent Sundays. The white candle lights on Christmas Eve, once door 24 is read.
- Door 24 holds back the name until December 24, even for someone reading ahead.
- Reading a door also moves the reader's place in the book. Paragraph numbers are shared, so the two stay in step.
- To try any date, add `?today=2027-12-14` to any page. It applies to that browser tab only, and `?today=` returns to the real date.

## The Twelve Nights
After Christmas Eve the calendar keeps going. It offers one short reading a night from Christmas Day, the first day of Christmas, through January 5, Twelfth Night, and finishes with an Epiphany reading on January 6.

- **Where the texts live:** `twelve-nights/NN-*.md`, using the same markers as the chapters.
- **Where they're published:** `dist/nights/`.
- **Strands:** each night's strand is set in `NIGHT_STRANDS` in `build.py`.
- **The book is untouched:** the nights keep their own saved place, so reading them doesn't move your place in the book.
- **The map:** reading the Epiphany night adds the strangers' road to the map, drawn in a different ink.
- **The plan:** see `TWELVE-NIGHTS-PLAN.md`.
