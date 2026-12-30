/* Dashboard logic for pages/component-library.html */
(() => {
  const { categories, types } = window.LIBRARY;
  const $ = (s, el = document) => el.querySelector(s);
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const state = { category: 'header', query: '', style: -1 };
  const STYLES = ['A: Corporate', 'B: Premium', 'C: Creative'];
  const DESKTOP = 1280, MOBILE = 375, MOBILE_H = 620;

  const previewDoc = (item) => `<!doctype html><html lang="en" data-preview><head><base href="${new URL('../', location.href).href}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@700;800&display=swap">
<link rel="stylesheet" href="assets/css/output.css"><link rel="stylesheet" href="config/theme.css"></head>
<body class="bg-surface font-body text-body">${item.html}${item.extra}
<script src="assets/js/components.js"><\/script>
<script>document.addEventListener('click',(e)=>{if(e.target.closest('a[href^="#"]'))e.preventDefault();});<\/script></body></html>`;

  async function copy(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = make('textarea');
      area.value = text;
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      if (!ok) { announce('Copy was blocked by the browser. Use "View code" and copy manually.'); return; }
    }
    const old = btn.textContent;
    btn.textContent = 'Copied';
    announce('Copied to clipboard');
    setTimeout(() => { btn.textContent = old; }, 1500);
  }
  const announce = (msg) => { $('#live').textContent = msg; };

  function button(label, onClick, cls = 'ui-btn ui-btn-outline !px-3') {
    const b = make('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', () => onClick(b));
    return b;
  }

  /* each preview loads only when it gets close to the screen */
  const lazy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    lazy.unobserve(en.target);
    en.target.load();
  }), { rootMargin: '600px 0px' });

  const classList = (html) => [...new Set([...html.matchAll(/\sclass=(?:"([^"]*)"|'([^']*)')/g)].flatMap((m) => (m[1] || m[2] || '').split(/\s+/)).filter(Boolean))].sort().join('\n');

  const fullPage = (item) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${item.slug}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@700;800&display=swap">
<link rel="stylesheet" href="assets/css/output.css">
<link rel="stylesheet" href="config/theme.css">
</head>
<body class="bg-surface font-body text-body">
${item.html}
${item.js ? `<script>\n${item.js}\n<\/script>\n` : ''}</body>
</html>
`;

  function codePanel(item) {
    const panel = make('div', 'border-t border-line bg-ink text-on-ink');
    panel.hidden = true;
    const views = {
      HTML: item.html,
      JavaScript: item.js || 'This variation needs no JavaScript.',
      'Tailwind classes': classList(item.html),
      Dependencies: [
        'assets/css/output.css (compiled Tailwind)',
        'config/theme.css (colours, fonts, radius, shadow)',
        'Google Fonts: Inter and Manrope',
        `Script modules: ${item.modules.join(', ') || 'none'}`,
        ...(item.html.includes('assets/') ? ['Files from the assets folder (replace the placeholders)'] : []),
      ].join('\n'),
    };
    const bar = make('div', 'flex flex-wrap items-center gap-2 p-3');
    const pre = make('pre', 'max-h-96 overflow-auto border-t border-on-ink/20 p-4 text-xs leading-relaxed whitespace-pre-wrap break-words');
    pre.tabIndex = 0;
    const tabs = Object.keys(views).map((name) => {
      const b = button(name, () => show(name), 'min-h-11 cursor-pointer rounded-brand px-3 text-sm font-semibold aria-pressed:bg-surface aria-pressed:text-ink');
      bar.append(b);
      return b;
    });
    const show = (name) => {
      pre.textContent = views[name];
      tabs.forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === name)));
    };
    const extra = 'min-h-11 cursor-pointer rounded-brand border border-on-ink/40 px-3 text-sm font-semibold';
    bar.append(
      button('Copy this', (b) => copy(pre.textContent, b), `ml-auto ${extra}`),
      button('Copy full page', (b) => copy(fullPage(item), b), extra),
    );
    show('HTML');
    panel.append(bar, pre);
    return panel;
  }

  function preview(item, type, index) {
    const card = make('article', 'min-w-0 overflow-hidden rounded-xl border border-line bg-surface');
    card.id = item.slug;
    card.dataset.style = index;
    card.style.scrollMarginTop = '5rem';
    const head = make('div', 'flex flex-wrap items-center gap-2 border-b border-line p-3');
    const title = make('div', 'mr-auto');
    const h3 = make('h3', 'font-heading text-base font-extrabold text-ink');
    const link = make('a', 'hover:underline', item.slug);
    link.href = `#${item.slug}`;
    h3.append(link);
    title.append(h3, make('p', 'text-sm', `${STYLES[index]} · ${item.label}`));

    const stage = make('div', 'relative overflow-hidden bg-muted');
    const frame = make('iframe', 'absolute top-0 origin-top-left border-0 bg-surface');
    frame.title = `${item.slug} preview`;
    frame.loading = 'lazy';
    let view = window.innerWidth < 768 ? 'mobile' : type.view;

    const fit = () => {
      const space = stage.clientWidth;
      if (!space) return;
      const width = view === 'mobile' ? MOBILE : DESKTOP;
      const height = view === 'mobile' ? MOBILE_H : type.height;
      const scale = Math.min(1, space / width);
      frame.style.width = `${width}px`;
      frame.style.height = `${height}px`;
      frame.style.transform = `scale(${scale})`;
      frame.style.left = `${Math.max(0, (space - width * scale) / 2)}px`;
      stage.style.height = `${height * scale}px`;
    };
    new ResizeObserver(fit).observe(stage);

    const toggle = make('div', 'flex gap-1 rounded-brand bg-muted p-1');
    toggle.setAttribute('role', 'group');
    toggle.setAttribute('aria-label', 'Preview size');
    const sizes = ['desktop', 'mobile'].map((v) => {
      const b = button(v === 'desktop' ? 'Desktop' : 'Mobile', () => { view = v; paint(); fit(); },
        'min-h-9 cursor-pointer rounded-brand px-3 text-sm font-semibold text-ink aria-pressed:bg-surface aria-pressed:shadow-brand');
      b.dataset.view = v;
      toggle.append(b);
      return b;
    });
    const paint = () => sizes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    paint();

    let code;
    const full = make('a', 'ui-btn ui-btn-outline !px-3', 'Full screen');
    full.href = `../${item.file}`;
    full.target = '_blank';
    full.rel = 'noopener';

    head.append(title, toggle,
      button('Copy HTML', (b) => copy(item.html, b), 'ui-btn ui-btn-primary !px-3'));
    if (item.js) head.append(button('Copy JS', (b) => copy(item.js, b), 'ui-btn ui-btn-secondary !px-3'));
    head.append(
      /* the panel is built on first use to keep the page light */
      button('View code', (b) => {
        if (!code) { code = codePanel(item); card.append(code); }
        code.hidden = !code.hidden;
        b.textContent = code.hidden ? 'View code' : 'Hide code';
      }),
      full,
      button('Reset', () => { frame.srcdoc = previewDoc(item); }),
    );
    stage.append(frame);
    card.append(head, stage);
    card.load = () => { frame.srcdoc = previewDoc(item); };
    lazy.observe(card);
    return card;
  }

  function docs(type) {
    const box = make('dl', 'grid gap-4 rounded-xl bg-muted p-4 text-sm md:grid-cols-3');
    const hasJs = type.items.some((i) => i.js);
    [
      ['Responsive behaviour', type.responsive],
      ['Customisation', type.custom],
      ['Dependencies', `Tailwind CSS (assets/css/output.css) and config/theme.css. Google Fonts Inter and Manrope. Icons are inline SVG. ${hasJs ? 'Use "Copy JS" for the script each variation needs.' : 'No JavaScript needed.'}`],
    ].forEach(([k, v]) => {
      const d = make('div');
      d.append(make('dt', 'font-bold text-ink', k), make('dd', 'mt-1', v));
      box.append(d);
    });
    return box;
  }

  const sections = types.map((type, n) => {
    const el = make('section', 'space-y-4');
    el.append(make('h2', 'font-heading text-2xl font-extrabold text-ink', `${n + 1}. ${type.name}`), docs(type));
    type.items.forEach((item, i) => el.append(preview(item, type, i)));
    return { type, el };
  });
  $('#previews').append(...sections.map((s) => s.el));

  function render() {
    const q = state.query;
    let shown = 0;
    sections.forEach(({ type, el }) => {
      const hay = `${type.name} ${type.items.map((i) => `${i.slug} ${i.label}`).join(' ')}`.toLowerCase();
      const ok = (q ? true : state.category === 'all' || type.category === state.category) && hay.includes(q);
      el.hidden = !ok;
      if (ok) shown++;
      el.querySelectorAll('article[data-style]').forEach((card) => {
        card.hidden = state.style >= 0 && Number(card.dataset.style) !== state.style;
      });
    });
    const variations = shown * (state.style >= 0 ? 1 : 3);
    $('#count').textContent = `${shown} component type${shown === 1 ? '' : 's'}, ${variations} variation${variations === 1 ? '' : 's'}`;
    $('#empty').hidden = shown > 0;
    document.querySelectorAll('[data-cat]').forEach((b) => {
      if (!q && b.dataset.cat === state.category) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-style-filter]').forEach((b) =>
      b.setAttribute('aria-pressed', String(Number(b.dataset.styleFilter) === state.style)));
  }

  /* #header-sticky-01 opens that component, #footer opens a category */
  function fromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const hit = sections.find((s) => s.type.items.some((i) => i.slug === id));
    if (hit) { state.category = hit.type.category; state.style = -1; }
    else if (id === 'all' || categories.some((c) => c.id === id)) state.category = id;
    else return;
    state.query = '';
    $('#search').value = '';
    render();
    /* wait until the previews above have their height */
    if (hit) setTimeout(() => document.getElementById(id).scrollIntoView(), 200);
    else window.scrollTo(0, 0);
  }

  ['All styles', ...STYLES].forEach((label, i) => {
    const b = button(label, () => { state.style = i - 1; render(); }, 'min-h-11 cursor-pointer rounded-brand border border-line px-3 text-sm font-semibold text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-on-ink');
    b.dataset.styleFilter = i - 1;
    $('#styles').append(b);
  });

  const nav = $('#categories');
  const closeSidebar = () => { if (window.innerWidth < 1024) { $('#sidebar').classList.add('max-lg:hidden'); $('#menu').setAttribute('aria-expanded', 'false'); } };
  const total = categories.reduce((a, c) => a + c.count, 0);
  [{ id: 'all', name: 'All ready components', count: types.length }, ...categories].forEach((c) => {
    const ready = c.id === 'all' || types.some((t) => t.category === c.id);
    const li = make('li');
    const b = button('', () => {
      state.category = c.id; state.query = ''; $('#search').value = '';
      history.replaceState(null, '', `#${c.id}`);
      render(); closeSidebar(); window.scrollTo(0, 0);
    }, 'flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-brand px-3 text-left text-sm font-semibold text-ink hover:bg-muted disabled:cursor-default disabled:font-normal disabled:text-body/60 disabled:hover:bg-transparent aria-[current]:bg-ink aria-[current]:text-on-ink');
    b.dataset.cat = c.id;
    b.disabled = !ready;
    b.append(make('span', '', c.name), make('span', 'text-xs whitespace-nowrap', ready ? String(c.count) : `Batch ${c.batch}`));
    li.append(b);
    nav.append(li);
  });
  $('#progress').textContent = `${types.length} of ${total} component types ready`;

  $('#search').addEventListener('input', (e) => { state.query = e.target.value.trim().toLowerCase(); render(); });
  $('#menu').addEventListener('click', () => {
    const hidden = $('#sidebar').classList.toggle('max-lg:hidden');
    $('#menu').setAttribute('aria-expanded', String(!hidden));
  });
  window.addEventListener('hashchange', fromHash);
  render();
  fromHash();
})();
