// Packs shadcn/components into one shadcn registry item that ships inside the npm package.
import { readdir, readFile, writeFile } from 'node:fs/promises';

const folder = new URL('../shadcn/', import.meta.url);
const names = (await readdir(new URL('components/', folder))).filter((name) => name.endsWith('.tsx')).sort();
const files = await Promise.all(names.map(async (name) => ({
  path: `components/${name}`,
  type: 'registry:component',
  content: await readFile(new URL(`components/${name}`, folder), 'utf8'),
})));

const item = {
  $schema: 'https://ui.shadcn.com/schema/registry-item.json',
  name: 'mahtab',
  type: 'registry:block',
  title: 'Mahtab Ramadan components',
  description: 'Ramadan calendar, sehri and iftar countdown, prayer times and reminders.',
  registryDependencies: ['alert-dialog', 'button', 'card', 'dialog', 'native-select', 'progress', 'skeleton', 'sonner'],
  dependencies: ['lucide-react'],
  cssVars: {
    theme: {
      'animate-mahtab-twinkle': 'mahtab-twinkle 4s ease-in-out infinite',
      'animate-mahtab-breathe': 'mahtab-breathe 5s ease-in-out infinite',
      'animate-mahtab-drift': 'mahtab-drift 90s linear infinite',
      'animate-mahtab-shimmer': 'mahtab-shimmer 6s ease-in-out infinite',
      'animate-mahtab-tick': 'mahtab-tick 0.35s ease-out',
    },
  },
  css: {
    '@keyframes mahtab-twinkle': { '50%': { opacity: '0.25' } },
    '@keyframes mahtab-breathe': { '50%': { transform: 'scale(1.14)', opacity: '0.7' } },
    '@keyframes mahtab-drift': { from: { transform: 'translateX(-30cqw)' }, to: { transform: 'translateX(110cqw)' } },
    '@keyframes mahtab-shimmer': { '50%': { transform: 'scaleX(1.5)', opacity: '0.35' } },
    '@keyframes mahtab-tick': { from: { transform: 'translateY(0.12em)', opacity: '0.35' } },
  },
  files,
};
await writeFile(new URL('mahtab.json', folder), `${JSON.stringify(item, null, 2)}\n`);
console.log(`shadcn/mahtab.json: ${names.length} files`);
