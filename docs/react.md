# React and shadcn/ui

See the [live shadcn/ui demo](/shadcn/).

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

`options` takes everything under [Configuration](/configuration/) except `theme` and `reminders.ui`, which belong to the web components. In the Next.js App Router, render the provider from a `"use client"` file.

## Hooks

| Hook | Gives you |
| --- | --- |
| `useMahtab()` | The client: `format`, `setLocation()`, `useDeviceLocation()`, `previewReminder()` … |
| `useMahtabSnapshot()` | Live data, every second |
| `useMahtabCalendar()` | The month; re-renders only when the day, location or settings change |
| `useMahtabReminders(fn)` | Each reminder with ready-made `title` and `detail` text |

The first three return `null` on the server and until mounted, so show a skeleton for that moment. A complete project is in `examples/shadcn`.
