# Perpetual Calendar

**An interactive recreation of a 16th-century silver calendar that you can turn, flip and read in English.**

### [Try the live demo →](https://peabody-perpetual-calendar.vercel.app)

![Turning the lunar plate and seasons disc, then flipping the calendar to its back](docs/demo.gif)

The original is a German *Calendarium Perpetuum* from around 1580, probably made in Nuremberg and now in the [Yale Peabody Museum](https://peabody.yale.edu/news/perpetual-calendar). It is engraved silver, 6 cm across, with four turning discs that track the moon, the sun, the seasons and the days of the week.

It only makes sense when you turn it, but it is kept in storage and seen on request. This web app lets anyone handle it, and translates the German and Latin along the way.

## What you can do

- **Turn the discs.** Drag them, press the curved arrows, or use the arrow keys. Each disc snaps into place, and the windows cut into it show new readings.
- **Flip it over.** The front follows the moon and the seasons. The back follows the sun, the months and the weekdays.
- **Read the engravings.** Click any inscription for its translation, an explanation and the sources behind it.
- **See everything at once.** A side panel gives the month, weekday, sun, moon and season readings in plain English.

| Front: moon and seasons | Back: sun and weekdays |
|---|---|
| ![Front of the calendar with the moon window selected and translated](docs/front.png) | ![Back of the calendar with the planet signs selected and explained](docs/back.png) |

## How it was made

**Reading the object.** I filmed the calendar at the Peabody and went through the videos to record what each disc shows at every position: 30 lunar days, 12 months and 4 seasons. Those readings, kept in [a spreadsheet](perpetual-calendar-transcription.xlsx), are the data behind the app. The app names the moon's phases by its age, which corrects the waxing and waning labels in the spreadsheet. The saints' days were checked letter by letter against the museum's photographs.

**Rebuilding the mechanism.** Each face is an SVG made from line engravings of the calendar. The discs are cut from the engraving and turn independently.

| Disc | Side | Positions | What it shows |
|---|---|---|---|
| Lunar plate | Front | 30 | Age of the moon, hours of moonlight, moon phase |
| Seasons disc | Front | 4 | The month each season begins |
| Sun disc | Back | 12 | Month, zodiac sign, sunrise, sunset, length of day and night |
| Day-of-week ring | Back | 31 | Which dates fall on which weekday |

A few details worth a look in the code:

- **Dragging** adds up small changes in angle, so a disc never jumps when the pointer crosses the ±180° line ([`RotatingDisc.tsx`](perpetual-calendar/src/components/RotatingDisc.tsx), [`geometry.ts`](perpetual-calendar/src/lib/geometry.ts)).
- **Clicking an engraving** takes the disc's rotation into account, so the right inscription opens however far it has been turned ([`notes.ts`](perpetual-calendar/src/lib/notes.ts)).
- **The moon window** is drawn as a hidden turning disc, like the original, rather than as 30 separate pictures ([`MoonWindow.tsx`](perpetual-calendar/src/components/MoonWindow.tsx)).

**Where it differs from the original:** the real discs turn freely and are lined up by eye, while the app's discs snap into place. On the real calendar, a window's reading also depends on the angle between two plates. In the app, each disc's readings depend only on its own position.

## Built with

Next.js 16, React 19, TypeScript, Tailwind CSS 4 and SVG. Tested with Vitest and hosted on Vercel.

## Run it locally

You need Node.js 20.9 or later.

```bash
git clone https://github.com/NotSoFriendlyGhost/peabody-perpetual-calendar.git
cd peabody-perpetual-calendar/perpetual-calendar
npm install
npm run dev
```

Then open <http://localhost:3000>. The [developer guide](perpetual-calendar/README.md) covers the code layout, the data format and the tests.

## Credits

Made by [Caspar Chen](https://github.com/NotSoFriendlyGhost) as a final project at Yale.

- **Object:** *Perpetual Calendar (Calendarium Perpetuum)*, probably Nuremberg, ca. 1580. Yale Peabody Museum, HST.400862.
- **Reference photographs:** provided by the Yale Peabody Museum. They are not included in this repository.
- **Line engravings and object description:** from the dealer's description, provided by the museum.
- **Historical notes:** full citations are in the app and in [`sources.ts`](perpetual-calendar/src/data/sources.ts).

This is a student project, not an official Yale Peabody Museum site. The engravings and dealer's description belong to their owners.
