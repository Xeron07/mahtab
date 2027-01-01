// Builds site/ from docs/ and website/, and adds the shadcn example and the date file that installed copies read.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { Marked } from 'marked';
import { createHighlighter } from 'shiki';
import { groups, pages } from '../website/pages.mjs';
import { palettes, views } from '../website/playground.mjs';

const root = new URL('../', import.meta.url);
const site = new URL('site/', root);
const read = (path) => readFile(new URL(path, root), 'utf8');
const repository = 'https://github.com/Xeron07/mahtab';
const address = 'https://xeron07.github.io/mahtab/';
const theme = 'github-dark-default';
const highlighter = await createHighlighter({ themes: [theme], langs: ['bash', 'css', 'html', 'js', 'json', 'jsx'] });

const escape = (text) => text.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
const plain = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&(lt|gt|quot|amp|#39|#x3C|#x26);/g, (_, name) => ({ lt: '<', gt: '>', quot: '"', amp: '&', '#39': "'", '#x3C': '<', '#x26': '&' })[name]).replace(/\s+/g, ' ').trim();
const slugify = (text) => text.toLowerCase().replace(/<[^>]+>|&\w+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const line = (shapes) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${shapes}</svg>`;
/** From Lucide (ISC licence, lucide.dev/license). */
const icons = {
  moon: line('<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>'),
  clock: line('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
  bell: line('<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>'),
  palette: line('<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/>'),
  menu: line('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  search: line('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
  theme: line('<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>'),
};

const code = (text, lang) => `<div class="code">${highlighter.codeToHtml(text, { lang, theme })}<button class="copy" type="button">Copy</button></div>`;
let tabCount = 0;
/** Tabs with their panels. `name` keeps equal groups on a page in step. */
function tabbed(name, label, entries) {
  const id = `t${++tabCount}`;
  const tabs = entries.map(([title], index) => `<button role="tab" type="button" id="${id}-${index}" aria-controls="${id}-${index}-p" aria-selected="${index === 0}" tabindex="${index ? -1 : 0}" data-value="${title}">${title}</button>`);
  const panels = entries.map(([, content], index) => `<div role="tabpanel" id="${id}-${index}-p" aria-labelledby="${id}-${index}"${index ? ' hidden' : ''}>${content}</div>`);
  return `<div class="codetabs"><div class="tabs" role="tablist" aria-label="${label}" data-tabs="${name}">${tabs.join('')}</div>${panels.join('')}</div>`;
}
const install = (command) => {
  const names = command.replace('npm install ', '');
  return tabbed('manager', 'Package manager', [['npm', code(command, 'bash')], ['pnpm', code(`pnpm add ${names}`, 'bash')], ['yarn', code(`yarn add ${names}`, 'bash')]]);
};
const demos = { reminders: views.find(({ id }) => id === 'reminders').live };

function renderMarkdown(source) {
  const headings = [];
  const marked = new Marked({
    renderer: {
      code({ text, lang = '' }) {
        // ```bash install, ```html demo [wide], or ```js demo:name for a demo that is not the code itself.
        const [language, kind = '', size = ''] = lang.split(' ');
        if (kind === 'install') return install(text);
        if (!kind.startsWith('demo')) return code(text, language || 'bash');
        const content = demos[kind.split(':')[1]] ?? text;
        return `<figure class="demo${size && ` ${size}`}"><div class="stage"><div class="row">${content}</div></div><figcaption>Simulated for 20 February 2027, half an hour before iftar in Dhaka.</figcaption>${code(text, language)}</figure>`;
      },
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        if (depth === 1) return `<h1>${html}</h1>\n<p class="description">`;
        const id = slugify(html);
        headings.push({ id, html, depth });
        return `<h${depth} id="${id}"><a class="anchor" href="#${id}">${html}</a></h${depth}>\n`;
      },
      table(token) {
        const cell = (tag) => (item) => `<${tag}>${this.parser.parseInline(item.tokens)}</${tag}>`;
        return `<div class="table"><table><thead><tr>${token.header.map(cell('th')).join('')}</tr></thead><tbody>${token.rows.map((row) => `<tr>${row.map(cell('td')).join('')}</tr>`).join('')}</tbody></table></div>`;
      },
    },
  });
  // The first paragraph under the title is the page's description.
  const html = marked.parse(source).replace(/<p class="description"><p>/, '<p class="description">');
  return { html, headings };
}

function overview(source) {
  const fill = (html) => html.replaceAll('{city}', '<span data-slot="city">dhaka</span>').replaceAll('{lang}', '<span data-slot="lang">en</span>');
  const tabs = views.map(({ id, title }, index) => `<button role="tab" type="button" id="v-${id}" aria-controls="v-${id}-p" aria-selected="${index === 0}" tabindex="${index ? -1 : 0}" data-value="${id}">${title}</button>`);
  const stages = views.map((view, index) => {
    const entries = Object.entries(view.code).map(([title, text]) => [title, fill(code(text, { HTML: 'html', JavaScript: 'js', React: 'jsx' }[title]))]);
    entries.push(['CSS', Object.entries(palettes).map(([name, css]) => `<div data-palette="${name}"${name === 'moonlight' ? '' : ' hidden'}>${css ? code(css, 'css') : code('/* Moonlight is the default look, so no CSS is needed. */', 'css')}</div>`).join('')]);
    return `<div role="tabpanel" id="v-${view.id}-p" aria-labelledby="v-${view.id}"${index ? ' hidden' : ''}><div class="stage">${view.live}</div>
      <div class="example"><div class="examplebar"><strong>${view.title}</strong><a href="/${view.page}/">Open the guide</a></div>${tabbed('language', 'Example code', entries)}</div></div>`;
  });
  return source.replace('{{views}}', tabs.join('')).replace('{{stages}}', () => stages.join('')).replace('{{install}}', () => install('npm install mahtab'))
    .replace(/\{\{icon:(\w+)\}\}/g, (_, name) => icons[name]);
}

const navigation = (current) => groups.map(({ title, pages: list }) => `${title ? `<h2>${title}</h2>` : ''}<ul>${list.map(({ slug, title: name }) => `<li><a href="/${slug && `${slug}/`}"${slug === current ? ' aria-current="page"' : ''}>${name}</a></li>`).join('')}</ul>`).join('');

const fileOf = ({ slug, file }) => file ?? `docs/${slug}.md`;

function layout({ slug, title, file }, { html, headings }, description) {
  const index = pages.findIndex((page) => page.slug === slug);
  const [previous, next] = [pages[index - 1], pages[index + 1]];
  const link = (page, label, rel) => (page ? `<a rel="${rel}" href="/${page.slug && `${page.slug}/`}"><small>${label}</small>${page.title}</a>` : '<span></span>');
  const toc = headings.length > 1 ? `<nav class="toc" aria-label="On this page"><h2>On this page</h2><ul>${headings.map(({ id, html: text, depth }) => `<li class="d${depth}"><a href="#${id}">${text.replace(/<\/?a[^>]*>/g, '')}</a></li>`).join('')}</ul></nav>` : '';
  const pageTitle = slug ? `${title} - Mahtab` : 'Mahtab: Ramadan calendar, iftar countdown and prayer times for the web';
  const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${pageTitle}</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${address}${slug && `${slug}/`}">
<meta property="og:type" content="website">
<meta property="og:title" content="${pageTitle}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${address}${slug && `${slug}/`}">
<meta property="og:image" content="${address}preview.png">
<meta property="og:image:alt" content="Mahtab's iftar countdown under an evening sky">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&display=swap">
<link rel="stylesheet" href="/site.css">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('site-theme')||''}catch{}</script>
</head>
<body class="${slug ? 'guide' : 'overview'}">
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <button class="iconbutton menu" type="button" popovertarget="side" aria-label="Menu">${icons.menu}</button>
  <a class="brand" href="/"><img src="/icon.svg" alt="" width="28" height="28">Mahtab</a>
  <button class="search" type="button" id="search-open">${icons.search}<span>Search</span><kbd>Ctrl K</kbd></button>
  <a class="toplink" href="${repository}">GitHub</a>
  <button class="iconbutton" type="button" id="theme" aria-label="Switch between light and dark">${icons.theme}</button>
</header>
<dialog id="search" aria-label="Search the documentation"><input type="search" placeholder="Search the documentation" aria-label="Search the documentation" autocomplete="off"><ul></ul></dialog>
<div class="shell">
  <nav class="side" id="side" popover aria-label="Documentation">${navigation(slug)}</nav>
  <main id="main"><article>${html}</article>
    <footer>${slug ? `<a class="edit" href="${repository}/edit/main/${fileOf({ slug, file })}">Edit this page</a>` : ''}<nav class="pager" aria-label="Previous and next page">${link(previous, 'Previous', 'prev')}${link(next, 'Next', 'next')}</nav></footer>
  </main>
  ${slug ? toc || '<div class="toc"></div>' : ''}
</div>
<script src="/mahtab.global.js"></script>
<script src="/site.js"></script>
</body>
</html>
`;
  // Site-wide addresses become relative, so the site works under any path.
  return page.replace(/(href|src)="\/(?!\/)/g, `$1="${slug ? '../' : './'}`);
}

await rm(site, { recursive: true, force: true });
await mkdir(site, { recursive: true });
const index = [];
for (const page of pages) {
  const source = page.slug ? renderMarkdown(await read(fileOf(page))) : { html: overview(await read('website/overview.html')), headings: [] };
  const description = plain(/class="description">([\s\S]*?)<\/p>/.exec(source.html)?.[1] ?? '');
  const folder = new URL(page.slug ? `${page.slug}/` : './', site);
  await mkdir(folder, { recursive: true });
  await writeFile(new URL('index.html', folder), layout(page, source, description));
  // One search entry per section, with its full text.
  const [intro, ...sections] = source.html.split(/(?=<h[23] id=)/);
  index.push({ page: page.title, url: page.slug && `${page.slug}/`, text: page.slug ? plain(intro) : description });
  if (page.slug) source.headings.forEach(({ id, html }, at) => index.push({ page: page.title, heading: plain(html), url: `${page.slug}/#${id}`, text: plain(sections[at]) }));
}

// Every internal link has to lead somewhere.
const known = new Set([...index.map(({ url }) => url), 'shadcn/', '']);
for (const { slug } of pages) {
  const html = await readFile(new URL(`${slug && `${slug}/`}index.html`, site), 'utf8');
  for (const [, href] of html.matchAll(/<a[^>]* href="(?:\.\.\/|\.\/)([^"]*)"/g)) if (!known.has(href)) throw new Error(`/${slug}: broken link ${href}`);
}

await writeFile(new URL('search.json', site), JSON.stringify(index));
await cp(new URL('website/site.css', root), new URL('site.css', site));
const script = await read('website/site.js');
await writeFile(new URL('site.js', site), script.replace('/* palettes */ {}', JSON.stringify(Object.fromEntries(Object.entries(palettes).map(([name, css]) => [name, Object.fromEntries([...css.matchAll(/(--[\w-]+): ([^;]+);/g)].map(([, key, value]) => [key, value]))])))));
await cp(new URL('website/icon.svg', root), new URL('icon.svg', site));
await cp(new URL('website/preview.png', root), new URL('preview.png', site));
await writeFile(new URL('sitemap.xml', site), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...pages.map(({ slug }) => slug && `${slug}/`), 'shadcn/'].map((path) => `<url><loc>${address}${path}</loc></url>`).join('')}</urlset>\n`);
await cp(new URL('dist/mahtab.global.js', root), new URL('mahtab.global.js', site));
await cp(new URL('dates/ramadan.json', root), new URL('ramadan.json', site));
await cp(new URL('examples/shadcn/dist/', root), new URL('shadcn/', site), { recursive: true });
console.log(`site/ is ready: ${pages.length} pages`);
