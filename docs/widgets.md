# All widgets

Every widget is an HTML element. All of them share one client, so changing the city or language in one place updates the rest.

| Element | What it shows |
|---|---|
| [`<mahtab-times>`](/countdown/) | Countdown to iftar or the end of sehri, under a moving sky |
| [`<mahtab-calendar>`](/calendar/) | All of Ramadan, with every prayer for the chosen day |
| [`<mahtab-mini-calendar>`](/mini-calendar/) | The month at a glance, 320px wide |
| [`<mahtab-prayers>`](/prayer-times/) | Today's prayer times |
| [`<mahtab-calendar-button>`](/popups/) | Button that opens the calendar |
| [`<mahtab-times-button>`](/popups/) | Button that opens the countdown |
| [`<mahtab-reminders>`](/reminders/) | Soft and hard reminders; `init()` adds it for you |

## Attributes

| Attribute | On | Effect |
|---|---|---|
| `theme="light"` or `"dark"` | Every widget | Overrides the configured theme for that element |
| `mini` | `mahtab-calendar-button` | Opens the mini calendar |
| `floating` | Both buttons | Fixes the button to the corner of the window; `floating="bottom-left"` changes sides |

## Two cities side by side

Give an element its own client and it stops following the shared one.

```js
import { createMahtab } from 'mahtab';

document.querySelector('#sylhet').client = createMahtab({ location: 'sylhet', persist: false });
```
