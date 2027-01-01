# Popup buttons

When space is short, a button can open the calendar or the countdown.

```html demo
<mahtab-calendar-button></mahtab-calendar-button>
<mahtab-calendar-button mini>Mini calendar</mahtab-calendar-button>
<mahtab-times-button></mahtab-times-button>
```

`<mahtab-times-button>` shows the next sehri or iftar time on the button itself. Put your own text inside either tag to replace the label.

## Floating button

```html
<mahtab-times-button floating></mahtab-times-button>
<mahtab-calendar-button floating="bottom-left"></mahtab-calendar-button>
```

## From your own button

```js
import { openCalendar, openTimes } from 'mahtab/ui';

openCalendar();
openCalendar({ mini: true });
openTimes();
```
