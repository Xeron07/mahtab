# Location

With `'auto'`, the order is: the visitor's saved choice, the device location if already allowed, then `fallbackLocation`. Visitors are not prompted on load; the calendar has a "Use my location" button. The countdown labels the fallback, as in "Dhaka (default)", so nobody mistakes it for their own city.

```js
init({ location: 'auto', askForLocation: true });   // ask on load
init({ location: 'sylhet' });                       // a built-in city
init({ location: { latitude: 23.46, longitude: 91.18, timeZone: 'Asia/Dhaka', label: 'Cumilla' } });
```

The list of built-in cities is exported as `cities`, for making your own picker.
