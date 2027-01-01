// Gathers the website into site/: demo, shadcn example and the date file that installed copies read.
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const site = new URL('site/', root);
await mkdir(site, { recursive: true });

const page = await readFile(new URL('demo/index.html', root), 'utf8');
const script = '../dist/mahtab.global.js';
if (!page.includes(script)) throw new Error(`demo/index.html no longer loads ${script}`);
await writeFile(new URL('index.html', site), page.replace(script, 'mahtab.global.js'));
await cp(new URL('dist/mahtab.global.js', root), new URL('mahtab.global.js', site));
await cp(new URL('dates/ramadan.json', root), new URL('ramadan.json', site));
await cp(new URL('examples/shadcn/dist/', root), new URL('shadcn/', site), { recursive: true });
console.log('site/ is ready');
