(() => {
  const $ = (selector, within = document) => within.querySelector(selector);
  const $$ = (selector, within = document) => [...within.querySelectorAll(selector)];
  const store = (key, value) => { try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch { /* blocked */ } return null; };
  const base = new URL('.', document.currentScript.src);

  // ---- Theme ----
  const device = matchMedia('(prefers-color-scheme: dark)');
  const mode = () => document.documentElement.dataset.theme || (device.matches ? 'dark' : 'light');

  // ---- Widgets: a simulated clock that keeps running from a moment in Dhaka ----
  const clock = (value) => {
    const shift = value === 'now' ? 0 : new Date(`${value}+06:00`) - Date.now();
    return () => new Date(Date.now() + shift);
  };
  const mahtab = Mahtab.init({ location: 'dhaka', persist: false, theme: mode(), now: clock('2027-02-20T17:30:00') });
  window.mahtab = mahtab;
  const applyTheme = () => mahtab.configure({ theme: mode() });
  device.addEventListener('change', applyTheme);
  $('#theme').onclick = () => {
    document.documentElement.dataset.theme = mode() === 'dark' ? 'light' : 'dark';
    store('site-theme', document.documentElement.dataset.theme);
    applyTheme();
  };
  document.addEventListener('click', (event) => {
    const level = event.target.closest('[data-preview]')?.dataset.preview;
    if (level) mahtab.previewReminder(level, level === 'soft' ? 'iftar' : 'sehri');
  });

  // ---- Tabs: arrow keys move, and groups with the same name stay in step ----
  function select(list, value) {
    for (const tab of $$('[role=tab]', list)) {
      const on = tab.dataset.value === value;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !on;
    }
  }
  function choose(tab) {
    const name = tab.closest('[data-tabs]').dataset.tabs;
    for (const list of $$(`[data-tabs="${name}"]`)) {
      if ($(`[data-value="${tab.dataset.value}"]`, list)) select(list, tab.dataset.value);
    }
    if (name === 'manager') store('site-manager', tab.dataset.value);
  }
  for (const list of $$('[data-tabs]')) {
    list.addEventListener('click', (event) => { const tab = event.target.closest('[role=tab]'); if (tab) choose(tab); });
    list.addEventListener('keydown', (event) => {
      const tabs = $$('[role=tab]', list);
      const at = tabs.indexOf(document.activeElement);
      const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      const tab = tabs[(to + tabs.length) % tabs.length];
      tab.focus();
      choose(tab);
    });
  }
  const manager = store('site-manager');
  const saved = manager && $$('[data-tabs=manager] [role=tab]').find((tab) => tab.dataset.value === manager);
  if (saved) choose(saved);

  // ---- Copy ----
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('.copy');
    if (!button) return;
    try {
      await navigator.clipboard.writeText($('pre', button.parentElement).textContent);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Press Ctrl C';
      getSelection().selectAllChildren($('pre', button.parentElement));
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 1800);
  });

  // ---- Live demo on the overview ----
  const moment = $('#moment');
  if (moment) {
    const palettes = /* palettes */ {};
    const show = (slot, value) => { for (const node of $$(`[data-slot=${slot}]`)) node.textContent = value; };
    const city = $('#city');
    const fillCities = () => {
      const bangla = mahtab.getConfig().locale === 'bn';
      const { cityId, label } = mahtab.getLocation();
      city.replaceChildren(...Mahtab.cities.map(({ id, label: name, labelBn }) => new Option(bangla ? labelBn : name, id)));
      if (!cityId) city.prepend(new Option(label, ''));
      city.value = cityId ?? '';
    };
    moment.onchange = () => mahtab.configure({ now: clock(moment.value) });
    $('#lang').onchange = (event) => { mahtab.configure({ locale: event.target.value }); show('lang', event.target.value); };
    city.onchange = () => mahtab.setLocation(city.value);
    // The calendar has its own city picker, so follow the client instead of this one.
    mahtab.on('locationchange', ({ cityId }) => { fillCities(); if (cityId) show('city', cityId); });
    $('#palette').onchange = ({ target }) => {
      const play = $('.play');
      play.removeAttribute('style');
      for (const [name, value] of Object.entries(palettes[target.value])) play.style.setProperty(name, value);
      for (const block of $$('[data-palette]')) block.hidden = block.dataset.palette !== target.value;
    };
    fillCities();
  }

  // ---- Contents: mark the section being read ----
  const links = new Map($$('.toc a').map((link) => [link.hash.slice(1), link]));
  if (links.size) {
    const mark = () => {
      const passed = [...links.keys()].filter((id) => document.getElementById(id).getBoundingClientRect().top < 120);
      const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const current = bottom ? [...links.keys()].pop() : passed.pop() ?? links.keys().next().value;
      for (const [id, link] of links) link.toggleAttribute('data-current', id === current);
    };
    addEventListener('scroll', mark, { passive: true });
    mark();
  }

  // ---- Search ----
  const dialog = $('#search');
  const input = $('input', dialog);
  const results = $('ul', dialog);
  let index;
  const search = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    const score = ({ page, heading, text = '' }) => {
      const title = (heading ?? page).toLowerCase();
      const all = `${title} ${page} ${text}`.toLowerCase();
      if (!words.every((word) => all.includes(word))) return 0;
      return 1 + words.filter((word) => title.includes(word)).length * 2 + (heading ? 0 : 1);
    };
    const found = index.map((entry) => [score(entry), entry]).filter(([points]) => points).sort(([a], [b]) => b - a).slice(0, 8);
    results.replaceChildren(...found.map(([, { page, heading, url }]) => {
      const link = Object.assign(document.createElement('a'), { href: new URL(url, base).href, textContent: heading ?? page });
      if (heading) link.append(Object.assign(document.createElement('small'), { textContent: page }));
      link.onclick = () => dialog.close();
      const item = document.createElement('li');
      item.append(link);
      return item;
    }));
    if (!found.length) results.append(Object.assign(document.createElement('li'), { className: 'none', textContent: 'Nothing found. Try another word.' }));
  };
  const openSearch = async () => {
    if (dialog.open) return;
    dialog.showModal();
    input.value = '';
    index ??= await fetch(new URL('search.json', base)).then((response) => response.json());
    search();
  };
  $('#search-open').onclick = openSearch;
  input.oninput = () => index && search();
  dialog.onclick = (event) => { if (event.target === dialog) dialog.close(); };
  dialog.onkeydown = (event) => {
    const list = $$('a', results);
    const at = list.indexOf(document.activeElement);
    if (event.key === 'Enter' && document.activeElement === input) list[0]?.click();
    else if (event.key === 'ArrowDown') list[Math.min(at + 1, list.length - 1)]?.focus();
    else if (event.key === 'ArrowUp') (at > 0 ? list[at - 1] : input).focus();
    else return;
    event.preventDefault();
  };
  addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openSearch(); }
  });
})();
