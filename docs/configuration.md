# Configuration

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
  ramadan: {},                 // see Announced dates: { update: 'live' | 'manual', source, start, days }
  calculation: {},             // e.g. { method: 'Karachi', madhab: 'hanafi', fajrMargin: 3, iftarMargin: 2 }
  reminders: {
    ui: true,                  // false: events only, you draw them
    soft: { enabled: true,  before: 15, events: ['sehri', 'iftar', 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha'], sound: false, notification: false },
    hard: { enabled: false, before: 5,  events: ['sehri', 'iftar'], sound: true, notification: false },
  },
});

mahtab.configure({ locale: 'bn' }); // change anything later
```

Mistakes such as an unknown city or a reminder outside 0 to 180 minutes throw a clear error straight away, instead of showing a wrong time later.

## More about each option

- [Reminders](/reminders/)
- [Location](/location/)
- [Announced dates](/announced-dates/)
- [Calculation methods](/accuracy/)
