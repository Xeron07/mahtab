# Accessibility

The widgets use native elements wherever one exists, so keyboards and screen readers work without setup.

## Keyboard

- Every day in the calendars is a button. Press <kbd>Tab</kbd> to move between days and <kbd>Enter</kbd> or <kbd>Space</kbd> to choose one.
- Popups and hard reminders are native dialogs. Focus stays inside, and <kbd>Esc</kbd> closes them.
- Focus stays where it was when a widget updates.

## Screen readers

- Each day is read in full: the day of Ramadan, the date, sehri and iftar.
- Choosing a day announces its details.
- The current prayer is marked with `aria-current`.
- A soft reminder is announced politely. A hard one is an alert dialog.
- The moon, sky and city are decoration and are skipped.

## Motion and colour

- Clouds, stars and the moving sun stay still for visitors who prefer reduced motion.
- Sehri and iftar have an icon as well as a colour.
- Light and dark follow the device unless you set a theme.

If you change the [colours](/styling/), check the contrast of your own palette.
