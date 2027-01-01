# Quickstart

Install Mahtab and put a Ramadan countdown and calendar on your page.

## Installation

```bash install
npm install mahtab
```

## Turn it on

Call `init()` once. It registers the widgets and turns on soft reminders.

```js
import { init } from 'mahtab/ui';

init();
```

Then place widgets anywhere in your markup. They are web components, so they work the same in React, Vue, Svelte, Angular and plain HTML.

```html demo
<mahtab-times></mahtab-times>
```

## Without a bundler

One script registers the widgets itself and exposes `window.Mahtab`.

```html
<script src="https://unpkg.com/mahtab"></script>

<mahtab-times></mahtab-times>
<mahtab-calendar></mahtab-calendar>
```

## Set a city and language

```js
init({
  location: 'dhaka',
  locale: 'bn',
});
```

Without a location, Mahtab uses the visitor's saved or already permitted location, then Dhaka. See [Location](/location/).

## Next steps

- Browse [all widgets](/widgets/).
- Use the [React hooks and shadcn/ui components](/react/).
- Learn how the [announced Ramadan date](/announced-dates/) reaches your visitors.
