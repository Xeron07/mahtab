# Maintaining

## After the moon sighting

Edit [`dates/ramadan.json`](https://github.com/Xeron07/mahtab/edit/main/dates/ramadan.json) after the announcement and commit to `main`. GitHub Pages serves it at <https://xeron07.github.io/mahtab/ramadan.json>. `npm run check:dates` catches mistakes first.

The address is `officialSource` in `src/core/feed.ts`. Renaming the repository or account would break it for every installed copy.

## Releasing

Raise the version, publish and push the tag. The checks, tests and build run first.

```bash
npm version minor
```

```bash
npm publish
```

```bash
git push --follow-tags
```

Then [write a release](https://github.com/Xeron07/mahtab/releases/new) for the tag. **Generate release notes** lists the merged pull requests and their authors.
