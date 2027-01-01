# Announced dates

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
init();

// Manual: no requests at all.
init({ ramadan: { update: 'manual', start: '2027-02-09', days: 29 } });
```

## Behind a firewall

If a network blocks GitHub, list more addresses. They are tried in order, and `start` is used when none can be reached.

```js
init({
  ramadan: {
    source: [
      'https://xeron07.github.io/mahtab/ramadan.json',
      '/ramadan.json', // a copy on your own domain, which you keep up to date
    ],
    start: '2027-02-09',
  },
});
```

In live mode the order is: the file, the last copy the visitor received, your `start`, then the calculated date.

## The date file

The file lists dates by Hijri year and time zone, because countries can start on different days:

```json
{ "1448": { "Asia/Dhaka": { "start": "2027-02-09", "days": 29 } } }
```

Leave `days` out until the Eid moon is announced. An entry more than two days from the calculated date is ignored. `mahtab.refreshDates()` checks at once. The request carries no cookies or page address; with a Content Security Policy, allow the file's host in `connect-src`.
