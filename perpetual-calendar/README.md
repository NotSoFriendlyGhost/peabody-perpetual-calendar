# Developer guide

This folder holds the Perpetual Calendar web app. For what it is and a demo, see the [main README](../README.md).

## Commands

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # rotation maths, state and data checks
npm run lint
npm run build    # production build
```

The app is one static page with no server code, database or API keys.

## Code layout

```
src/
  app/                     page, layout, fonts, global styles
  components/
    CalendarApp.tsx        state and page layout
    CalendarStage.tsx      the two faces and the flip animation
    CalendarFace.tsx       one side of the calendar (SVG)
    RotatingDisc.tsx       a disc you can drag, click or turn by keyboard
    RotateArrows.tsx       the curved arrow buttons
    WindowOverlay.tsx      what shows through each window
    MoonWindow.tsx         the round moon window
    NoteOutline.tsx        outline around the selected inscription
    InfoPanel.tsx          left panel: current readings
    InscriptionsPanel.tsx  right panel: translations and sources
  data/
    calendar.ts            discs, windows and the reading at every position
    inscriptions.ts        translations of the engravings
    holidays.ts            saints' days for each month
    sources.ts             citations for every note
  lib/
    geometry.ts            angles, snapping and SVG paths
    calendarState.ts       reducer: turn a disc, flip the calendar
    notes.ts               which inscription is under a click
    readings.ts            formats values for display
public/calendar/           engravings of the front and back
```

## How the data works

Every disc in [`calendar.ts`](src/data/calendar.ts) has a fixed number of slots. Slot 0 is the position shown in the engraving, and each clockwise turn moves to the next slot:

```ts
slots: fillSlots(30, {
  0: { lunarDay: "15", hours: "12", minutes: "0", phase: "full" },
  1: { lunarDay: "14", hours: "11", minutes: "12", phase: "waxing-gibbous" },
  // …
}),
```

A field left out shows as "?" in its window. The day-of-week ring is the exception: its 31 slots are calculated, not typed in.

Positions use normalized units, where the rim has radius 1, and angles are in degrees clockwise from 12 o'clock.

## Lining up the windows

Add `?debug=1` to the URL (<http://localhost:3000/?debug=1>) to outline each disc and window over the engraving.

## Deployment

Vercel hosts the live site. The project's **Root Directory** must be set to `perpetual-calendar`, since the app is in a subfolder of the repository.
