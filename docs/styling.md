# Styling

Set CSS variables on the widgets or on any parent.

```css
:root {
  --mahtab-accent: #0b5d4b;   --mahtab-on-accent: #fff;
  --mahtab-sehri: #2f5fd0;    --mahtab-iftar: #c2410c;
  --mahtab-bg: #fff;          --mahtab-raised: #f4f4f4;
  --mahtab-ink: #111;         --mahtab-muted: #555;     --mahtab-line: #ddd;
  --mahtab-font: 'Hind Siliguri', sans-serif;  --mahtab-radius: 12px;
}
```

`--mahtab-night` and `--mahtab-dusk` take any CSS background and replace the calendar's night sky and the colours of today. `<mahtab-times>` is at most 420px wide; set `--mahtab-times-width: none` for the wide scene.

Fonts are inherited from your page. For anything else use the `card`, `sky`, `button`, `dialog`, `toast` and `alarm` parts with `::part()`.

The web components can also match a shadcn/ui (Tailwind v4) theme. Point the variables at its tokens:

```css
body {
  --mahtab-bg: var(--card);          --mahtab-ink: var(--card-foreground);
  --mahtab-raised: var(--muted);     --mahtab-muted: var(--muted-foreground);
  --mahtab-line: var(--border);      --mahtab-radius: var(--radius);
  --mahtab-accent: var(--primary);   --mahtab-on-accent: var(--primary-foreground);
}
```

Also call `mahtab.configure({ theme: isDark ? 'dark' : 'light' })` when your theme toggles, so the remaining colours follow.
