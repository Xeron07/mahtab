# Your own design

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

For React, use the hooks in [`mahtab/react`](/react/).
