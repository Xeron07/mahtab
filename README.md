# Mahtab · মাহতাব

**[Documentation and live demos](https://xeron07.github.io/mahtab/)**

*Moonlight.* A Ramadan calendar, sehri and iftar countdown, prayer times and reminders for any frontend.

- **Drop-in widgets.** Web components, so they work in React, Vue, Svelte, Angular or plain HTML.
- **Headless core.** Typed data and events with no DOM, for drawing your own design.
- **Works offline.** Times are calculated on the device, and coordinates are never sent anywhere. The only request is for a small file of announced dates, which you can [host yourself or switch off](https://xeron07.github.io/mahtab/announced-dates/).
- **Honest dates.** Ramadan is marked "expected" until the moon sighting is announced. Then every site updates by itself.
- English and বাংলা, light and dark, keyboard and screen-reader friendly.

## Quick start

```bash
npm install mahtab
```

```js
import { init } from 'mahtab/ui';

init(); // registers the elements and turns on soft reminders
```

```html
<mahtab-calendar></mahtab-calendar>                <!-- calendar in the page -->
<mahtab-mini-calendar></mahtab-mini-calendar>      <!-- compact, 320px wide, for sidebars -->
<mahtab-calendar-button></mahtab-calendar-button>  <!-- button that opens it; add `mini` for the compact one -->
<mahtab-times></mahtab-times>                      <!-- sehri / iftar countdown -->
<mahtab-times-button floating></mahtab-times-button> <!-- floating button that opens it -->
<mahtab-prayers></mahtab-prayers>                  <!-- today's prayer times -->
```

Without a bundler, one script registers the elements itself and exposes `window.Mahtab`:

```html
<script src="https://unpkg.com/mahtab"></script>
<mahtab-calendar></mahtab-calendar>
```

Open the popups from your own button with `openCalendar()`, `openCalendar({ mini: true })` and `openTimes()`, or put your own text inside the tag: `<mahtab-calendar-button>See timetable</mahtab-calendar-button>`.

## Settings in short

```js
init({
  location: 'dhaka',                                         // or 'auto', or coordinates
  locale: 'bn',                                              // or 'en'
  reminders: { soft: { before: 15 }, hard: { enabled: true, before: 5 } },
  ramadan: { update: 'live' },                               // or 'manual' with start and days
});
```

## React and shadcn/ui

`mahtab/react` has the hooks. The components are copied into your project by the shadcn CLI, so you own and edit them like any other shadcn component. They need Tailwind v4.

```bash
npx shadcn@latest add ./node_modules/mahtab/shadcn/mahtab.json
```

```jsx
import { MahtabProvider } from 'mahtab/react';
import { RamadanCalendar, RamadanMiniCalendar } from '@/components/ramadan-calendar';
import { RamadanCalendarButton, RamadanTimesButton } from '@/components/ramadan-dialogs';
import { RamadanReminders } from '@/components/ramadan-reminders';
import { RamadanSky } from '@/components/ramadan-sky';
import { PrayerTimes } from '@/components/prayer-times';
import { Toaster } from '@/components/ui/sonner';

<MahtabProvider options={{ location: 'auto', reminders: { soft: { before: 15 } } }}>
  <RamadanSky />                               {/* animated sky, countdown and times on the water */}
  <PrayerTimes />
  <RamadanCalendar onDaySelect={(day) => {}} />
  <RamadanMiniCalendar />
  <RamadanCalendarButton variant="outline" />  {/* opens a dialog; `mini` for the compact one */}
  <RamadanTimesButton />
  <RamadanReminders />                         {/* once per app */}
  <Toaster />                                  {/* skip if your app already has one */}
</MahtabProvider>
```


## Documentation

- [Quickstart](https://xeron07.github.io/mahtab/quickstart/)
- [All widgets](https://xeron07.github.io/mahtab/widgets/)
- [Configuration](https://xeron07.github.io/mahtab/configuration/), [reminders](https://xeron07.github.io/mahtab/reminders/) and [location](https://xeron07.github.io/mahtab/location/)
- [Styling](https://xeron07.github.io/mahtab/styling/) and [your own design](https://xeron07.github.io/mahtab/your-own-design/)
- [React and shadcn/ui](https://xeron07.github.io/mahtab/react/)
- [Announced dates](https://xeron07.github.io/mahtab/announced-dates/) and [accuracy](https://xeron07.github.io/mahtab/accuracy/)

## Development

```bash
npm test
```

```bash
npm run demo
```

`npm run site` builds the website into `site/` from `docs/`, `website/`, the shadcn example and the date file. A push to `main` puts it on GitHub Pages.

### After the moon sighting

Edit [`dates/ramadan.json`](https://github.com/Xeron07/mahtab/edit/main/dates/ramadan.json) after the announcement and commit to `main`; GitHub Pages serves it at <https://xeron07.github.io/mahtab/ramadan.json>. `npm run check:dates` catches mistakes first. The address is `officialSource` in `src/core/feed.ts`. Renaming the repository or account would break it for every installed copy.

### Releasing

Raise the version and publish. The checks, tests and build run first.

```bash
npm version minor
```

```bash
npm publish
```

| Folder | Role |
| --- | --- |
| `src/core/client.ts` | Facade: the one object developers use |
| `src/core/prayer-engine.ts` | Adapter over `adhan`, and rounding |
| `src/core/regions.ts` | Strategy table: method per time zone |
| `src/core/ramadan.ts` | Expected and confirmed seasons |
| `src/core/reminders.ts` | Pure reminder planner, and the "already shown" log |
| `src/core/emitter.ts` | Typed observer |
| `src/react/` | Provider and hooks |
| `shadcn/components/` | Source of the shadcn/ui components |
| `src/ui/base.ts` | Template method shared by every element |

MIT
