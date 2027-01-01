# Calendar

`<mahtab-calendar>` shows all of Ramadan. Choose a day to see its prayer times, or a city for its own timetable.

```html demo wide
<mahtab-calendar></mahtab-calendar>
```

Each day is a small night sky lit by that night's moon. Below 672px the grid becomes a list. Day 30 has a dashed outline until the length of the month is known, because it depends on the moon.

## React to a choice

```js
document.querySelector('mahtab-calendar').addEventListener('mahtab-select', (event) => {
  const { date, ramadanDay, sehriEnd, iftar } = event.detail;
});
```

## First day of the week

```js
init({ weekStart: 6 }); // 0 is Sunday, 6 is Saturday
```

For less space, use the [mini calendar](/mini-calendar/) or a [popup](/popups/).
