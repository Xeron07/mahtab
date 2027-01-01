# Contributing

You can help with code, prayer times for your country, translations, design or documentation. First-time contributors are welcome.

## Find something to do

- Pick a [good first issue](https://github.com/Xeron07/mahtab/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) and leave a comment so that nobody does the same work.
- Report a [bug or a wrong time](https://github.com/Xeron07/mahtab/issues/new/choose).
- Ask a question or share an idea in [Discussions](https://github.com/Xeron07/mahtab/discussions).

Small fixes can go straight to a pull request. For a new feature or a large change, open an issue first so that we can agree on it before you spend time.

## Set up the project

You need Node.js 22. [Fork the repository](https://github.com/Xeron07/mahtab/fork), then:

```bash
git clone https://github.com/YOUR-NAME/mahtab
cd mahtab
npm ci
npm test
```

To see the widgets while you work, build and open the demo, then go to `/demo/` at the address it prints:

```bash
npm run demo
```

To build the whole website, including these guides:

```bash
npm ci --prefix examples/shadcn
npm run site
```

## Common changes

### Add a city

Add one line to [`src/core/location.ts`](https://github.com/Xeron07/mahtab/blob/main/src/core/location.ts) with its English and Bangla names, coordinates and time zone.

### Correct the times for a country

Edit its entry in [`src/core/regions.ts`](https://github.com/Xeron07/mahtab/blob/main/src/core/regions.ts). Add at least two days from the official timetable to [`test/accuracy.test.ts`](https://github.com/Xeron07/mahtab/blob/main/test/accuracy.test.ts), and link to the timetable in the pull request.

### Add an announced Ramadan date

Edit [`dates/ramadan.json`](https://github.com/Xeron07/mahtab/blob/main/dates/ramadan.json) and run `npm run check:dates`. Link to the announcement from the moon-sighting committee or government. This file reaches every site that uses live dates, so a pull request without an official source cannot be merged.

### Improve a guide

Each page of the website is a file in [`docs/`](https://github.com/Xeron07/mahtab/tree/main/docs). Use **Edit this page** at the bottom of any page.

## Where things are

| Folder | What it holds |
|---|---|
| `src/core/` | Times, dates, location and reminders, with no DOM |
| `src/core/client.ts` | The one object developers use |
| `src/core/regions.ts` | Calculation method for each time zone |
| `src/core/ramadan.ts`, `feed.ts` | Expected, announced and live dates |
| `src/core/i18n.ts` | English and Bangla text |
| `src/ui/` | Web components; `base.ts` is shared by all of them |
| `src/react/` | Provider and hooks |
| `shadcn/components/` | Source of the shadcn/ui components |
| `docs/`, `website/` | Guides and website |
| `test/` | Tests |

## Before you open a pull request

- Run `npm run typecheck` and `npm test`.
- Add a test when you fix a bug or change a time.
- For a visual change, attach screenshots in light and dark, and at phone width.
- Keep the widgets usable with a keyboard and free of inline styles, so that they work under a strict Content Security Policy.
- Change one thing per pull request.

GitHub runs the same checks on your pull request. By contributing, you agree that your work is released under the [MIT licence](https://github.com/Xeron07/mahtab/blob/main/LICENSE) and to follow the [code of conduct](https://github.com/Xeron07/mahtab/blob/main/CODE_OF_CONDUCT.md).
