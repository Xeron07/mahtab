# Mahtab · মাহতাব

[![npm version](https://img.shields.io/npm/v/mahtab)](https://www.npmjs.com/package/mahtab) [![Tests](https://github.com/Xeron07/mahtab/actions/workflows/test.yml/badge.svg)](https://github.com/Xeron07/mahtab/actions/workflows/test.yml) [![MIT licence](https://img.shields.io/npm/l/mahtab)](https://github.com/Xeron07/mahtab/blob/main/LICENSE)

[![Mahtab's iftar countdown under an evening sky](https://xeron07.github.io/mahtab/preview.png)](https://xeron07.github.io/mahtab/)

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

## Contributing

Everyone is welcome, including first-time contributors. Good places to start:

- Pick a [good first issue](https://github.com/Xeron07/mahtab/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22).
- Compare the times for your city with your official timetable, and [report a difference](https://github.com/Xeron07/mahtab/issues/new/choose).
- Ask a question or show what you built in [Discussions](https://github.com/Xeron07/mahtab/discussions).

The [contributing guide](https://github.com/Xeron07/mahtab/blob/main/CONTRIBUTING.md) explains the setup and where things are. Maintainers have [their own notes](https://github.com/Xeron07/mahtab/blob/main/MAINTAINING.md).

## Licence

[MIT](https://github.com/Xeron07/mahtab/blob/main/LICENSE)
