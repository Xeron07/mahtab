# Mahtab · মাহতাব

[Website and live demo](https://xeron07.github.io/mahtab/) · [shadcn/ui demo](https://xeron07.github.io/mahtab/shadcn/)

*Moonlight.* A Ramadan calendar, sehri and iftar countdown, prayer times and reminders for any frontend.

- **Drop-in widgets.** Web components, so they work in React, Vue, Svelte, Angular or plain HTML.
- **Headless core.** Typed data and events with no DOM, for drawing your own design.
- **Works offline.** Times are calculated on the device, and coordinates are never sent anywhere. The only request is for a small file of announced dates, which you can [host yourself or switch off](#announced-dates).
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

## Configuration

Everything is optional. These are the defaults, unless noted.

```js
const mahtab = init({
  location: 'auto',            // 'dhaka', 'sylhet', … or { latitude, longitude, timeZone, label }
  fallbackLocation: 'dhaka',
  askForLocation: false,       // true prompts on load
  locale: 'en',                // or 'bn'
  labels: {},                  // replace any text: { sehri: 'Suhoor' }
  hour12: true,
  theme: 'auto',               // 'light' | 'dark'; also a theme="" attribute per element
  weekStart: 0,                // 0 = Sunday
  persist: true,               // remember location and shown reminders in localStorage
  ramadan: {},                 // see "Announced dates": { update: 'live' | 'manual', source, start, days }
  calculation: {},             // e.g. { method: 'Karachi', madhab: 'hanafi', fajrMargin: 3, iftarMargin: 2 }
  reminders: {
    ui: true,                  // false: events only, you draw them
    soft: { enabled: true,  before: 15, events: ['sehri', 'iftar', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha'], sound: false, notification: false },
    hard: { enabled: false, before: 5,  events: ['sehri', 'iftar'], sound: true, notification: false },
  },
});

mahtab.configure({ locale: 'bn' }); // change anything later
```

### Reminders

A **soft** reminder is a toast that leaves by itself. A **hard** one is a modal that must be answered, and is off by default. `before` is in minutes:

```js
before: 15                       // one reminder
before: [30, 10]                 // two reminders
before: { sehri: 45, iftar: 10 } // per event; events left out get none
```

In Ramadan, sehri and iftar stand in for Fajr and Maghrib, so nobody is told twice. Outside Ramadan only prayers remind. Each reminder shows once, even after a reload.

Reminders run while your page is open. A closed tab needs a push service, which this package does not include. Browsers block sound until the visitor has interacted with the page. `notification: true` also raises a system notification when the tab is hidden, after `mahtab.requestNotificationPermission()` has been called from a click.

Use `mahtab.previewReminder('hard', 'iftar')` to see one now.

### Location

With `'auto'`, the order is: the visitor's saved choice, the device location if already allowed, then `fallbackLocation`. Visitors are not prompted on load; the calendar has a "Use my location" button. The countdown labels the fallback, as in "Dhaka (default)", so nobody mistakes it for their own city.

## Your own design

`mahtab` has the same data with no UI, and also runs on a server.

```js
import { createMahtab } from 'mahtab';

const mahtab = createMahtab({ location: 'dhaka' });

mahtab.getDay('2027-02-20');  // { sehriEnd, iftar, times: { fajr, sunrise, … }, ramadanDay, tentative }
mahtab.getCalendar();         // { season, days: [30 × day], location, calculation }
mahtab.getSnapshot();         // { now, today, currentPrayer, nextPrayer, fasting, season, daysUntilRamadan, … }

mahtab.on('tick', ({ fasting }) => {}); // every second
mahtab.on('reminder', ({ level, event, remainingMs }) => {});
mahtab.on('phasechange', ({ fasting }) => {}); // sehri ended, iftar arrived
mahtab.on('locationchange', (location) => {});

mahtab.setLocation('sylhet');
await mahtab.useDeviceLocation(); // prompts; rejects if refused
mahtab.format.time(date);         // localised text, times and digits
mahtab.destroy();
```

`fasting.phase` is `'sehri'`, `'fasting'` or `'off'`; `fasting.next` is the moment being counted down to. `on()` returns an unsubscribe function.

For React, use the hooks in [`mahtab/react`](#react-and-shadcnui).

### Styling the widgets

Set CSS variables on the elements or any parent:

```css
:root {
  --mahtab-accent: #0b5d4b;   --mahtab-on-accent: #fff;
  --mahtab-sehri: #2f5fd0;    --mahtab-iftar: #c2410c;
  --mahtab-bg: #fff;          --mahtab-raised: #f4f4f4;
  --mahtab-ink: #111;         --mahtab-muted: #555;     --mahtab-line: #ddd;
  --mahtab-font: 'Hind Siliguri', sans-serif;  --mahtab-radius: 12px;
}
```

`--mahtab-night` and `--mahtab-dusk` take any CSS background and replace the calendar's night sky and the colours of today. `<mahtab-times>` is at most 420px wide; set `--mahtab-times-width: none` for the wide scene.

Fonts are inherited from your page. For anything else use the `card`, `sky`, `button`, `dialog`, `toast` and `alarm` parts with `::part()`.

The web components can also match a shadcn/ui (Tailwind v4) theme. Point the variables at its tokens:

```css
body {
  --mahtab-bg: var(--card);          --mahtab-ink: var(--card-foreground);
  --mahtab-raised: var(--muted);     --mahtab-muted: var(--muted-foreground);
  --mahtab-line: var(--border);      --mahtab-radius: var(--radius);
  --mahtab-accent: var(--primary);   --mahtab-on-accent: var(--primary-foreground);
}
```

Also call `mahtab.configure({ theme: isDark ? 'dark' : 'light' })` when your theme toggles, so the remaining colours follow.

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

`RamadanSky` fits any width from a sidebar to a full-page banner, and stays still for visitors who prefer reduced motion. In the calendar, each day's moon and moonlight follow the real phase. `RamadanTimes` (`@/components/ramadan-times`) is a plain card with the same countdown. For the plum look of the demo, copy the `.moonlight` tokens from `examples/shadcn/src/index.css`.

`options` takes everything under [Configuration](#configuration) except `theme` and `reminders.ui`, which belong to the web components. In the Next.js App Router, render the provider from a `"use client"` file.

| Hook | Gives you |
| --- | --- |
| `useMahtab()` | The client: `format`, `setLocation()`, `useDeviceLocation()`, `previewReminder()` … |
| `useMahtabSnapshot()` | Live data, every second |
| `useMahtabCalendar()` | The month; re-renders only when the day, location or settings change |
| `useMahtabReminders(fn)` | Each reminder with ready-made `title` and `detail` text |

The first three return `null` on the server and until mounted, so show a skeleton for that moment. A complete project is in `examples/shadcn`.

## Accuracy

The astronomy comes from [`adhan`](https://github.com/batoulapps/adhan-js). On top of it:

- **Safe rounding.** Sehri rounds down, iftar is never before sunset, and prayers never start early.
- **Regional conventions.** The method is chosen by time zone. Override it with `calculation` to match your local mosque.
- **Bangladesh** follows the Islamic Foundation timetable: 18° twilight, Fajr 3 minutes after sehri ends, iftar 2 minutes after sunset. The tests check this against published Dhaka rows from 2026 and 2027. District timetables can still differ by a minute or so.

### Announced dates

A calculation cannot know the moon-sighting decision. Until it is announced the calendar says "Expected dates, subject to moon sighting", and day 30 is marked as conditional.

Choose how the announced date arrives with `ramadan.update`:

| | `'live'` (default) | `'manual'` |
|---|---|---|
| Date comes from | A small JSON file, read while the page is open | `start` and `days` in your code |
| A new date needs | Nothing on your side | A new build, or a `configure()` call |
| Requests | Every 15 minutes from three days before Ramadan until it ends, else once a day | None |
| Good for | Most sites | Closed networks and strict policies |

```js
// Live: the file kept by this package.
Mahtab.init();

// Live behind a firewall: try GitHub, then a copy on your own domain, then the date in your build.
Mahtab.init({ ramadan: { source: ['https://xeron07.github.io/mahtab/ramadan.json', '/ramadan.json'], start: '2027-02-09' } });

// Manual: no requests at all.
Mahtab.init({ ramadan: { update: 'manual', start: '2027-02-09', days: 29 } });
```

In live mode the order is: the file, the last copy the visitor received, your `start`, then the calculated date.

The file lists dates by Hijri year and time zone, because countries can start on different days:

```json
{ "1448": { "Asia/Dhaka": { "start": "2027-02-09", "days": 29 } } }
```

Leave `days` out until the Eid moon is announced. An entry more than two days from the calculated date is ignored. `mahtab.refreshDates()` checks at once. The request carries no cookies or page address; with a Content Security Policy, allow the file's host in `connect-src`.

**For maintainers.** Edit [`dates/ramadan.json`](https://github.com/Xeron07/mahtab/edit/main/dates/ramadan.json) after the announcement and commit to `main`; GitHub Pages serves it at <https://xeron07.github.io/mahtab/ramadan.json>. `npm run check:dates` catches mistakes first. The address is `officialSource` in `src/core/feed.ts`. Renaming the repository or account would break it for every installed copy.

## Development

```bash
npm test
```

```bash
npm run demo
```

`npm run site` builds the website into `site/`: the demo, the shadcn example and the date file. A push to `main` puts it on GitHub Pages.

To release, raise the version and publish. The checks, tests and build run first.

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
