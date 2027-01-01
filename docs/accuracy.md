# Accuracy

The astronomy comes from [`adhan`](https://github.com/batoulapps/adhan-js). On top of it:

- **Safe rounding.** Sehri rounds down, iftar is never before sunset, and prayers never start early.
- **Regional conventions.** The method is chosen by time zone. Override it with `calculation` to match your local mosque.
- **Bangladesh** follows the Islamic Foundation timetable: 18° twilight, Fajr 3 minutes after sehri ends, iftar 2 minutes after sunset. The tests check this against published Dhaka rows from 2026 and 2027. District timetables can still differ by a minute or so.

## Match your local mosque

```js
init({
  calculation: { method: 'Karachi', madhab: 'hanafi', fajrMargin: 3, iftarMargin: 2 },
});
```

The first day of Ramadan is a separate question, because it depends on the moon. See [Announced dates](/announced-dates/).
