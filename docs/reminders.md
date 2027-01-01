# Reminders

Mahtab reminds visitors before sehri ends, before iftar and before each prayer.

- A **soft** reminder is a small message that leaves by itself. It is on by default.
- A **hard** reminder is a dialog that must be answered. It is off by default.

```js demo:reminders
mahtab.previewReminder('soft', 'iftar');
mahtab.previewReminder('hard', 'sehri');
```

## Choose when they appear

`before` is in minutes.

```js
init({
  reminders: {
    soft: { before: [30, 10] },                          // two reminders
    hard: { enabled: true, before: { sehri: 5, iftar: 2 } }, // per event; events left out get none
  },
});
```

In Ramadan, sehri and iftar stand in for Fajr and Maghrib, so nobody is told twice. Outside Ramadan only prayers remind. Each reminder shows once, even after a reload.

## Sound and system notifications

Set `sound: true` for a chime. Browsers block sound until the visitor has used the page.

Set `notification: true` to also raise a system notification while the tab is hidden. Ask for permission from a click first:

```js
button.onclick = () => mahtab.requestNotificationPermission();
```

Reminders run while your page is open. A closed tab needs a push service, which this package does not include.

## Draw them yourself

```js
const mahtab = init({ reminders: { ui: false } });

mahtab.on('reminder', (reminder) => {
  const { title, detail } = mahtab.describeReminder(reminder);
  // "Iftar in 15 minutes", "at 5:58 pm, Dhaka"
});
```
