// Writes pages/documentation.html from the README, theme file, script comments and catalogue.
import fs from 'node:fs';
import path from 'node:path';

const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const inline = (s) => esc(s)
  .replace(/`([^`]+)`/g, '<code class="rounded bg-muted px-1 text-[0.9em] break-words text-ink">$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong class="text-ink">$1</strong>');

/* just enough Markdown for our README: headings, paragraphs, lists and fenced code */
function markdown(text) {
  const out = [];
  let list = null, fence = null, para = [], item = null;
  const endItem = () => { if (item !== null) out.push(`<li>${inline(item)}</li>`); item = null; };
  const flush = () => {
    if (para.length) out.push(`<p class="mt-3">${inline(para.join(' '))}</p>`);
    para = [];
    endItem();
    if (list) out.push(`</${list}>`);
    list = null;
  };
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (fence) {
      if (t.startsWith('```')) {
        out.push(`<pre tabindex="0" class="mt-3 overflow-x-auto rounded-brand bg-ink p-4 text-xs text-on-ink">${esc(fence.join('\n'))}</pre>`);
        fence = null;
      } else fence.push(line.replace(/^ {0,3}/, ''));
      continue;
    }
    const head = t.match(/^(#{1,3}) (.*)/);
    const bullet = t.match(/^(-|\d+\.) (.*)/);
    if (t.startsWith('```')) { flush(); fence = []; }
    else if (head) {
      flush();
      if (head[1] === '#') continue;
      const id = head[2].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      out.push(`<h2 id="${id}" class="mt-10 font-heading text-2xl font-extrabold text-ink">${inline(head[2])}</h2>`);
    } else if (bullet) {
      const tag = bullet[1] === '-' ? 'ul' : 'ol';
      endItem();
      if (list !== tag) {
        flush();
        list = tag;
        /* keep the number when a code block interrupts a numbered list */
        const start = tag === 'ol' ? ` start="${parseInt(bullet[1], 10)}"` : '';
        out.push(`<${tag}${start} class="mt-3 ${tag === 'ul' ? 'list-disc' : 'list-decimal'} space-y-2 pl-5">`);
      }
      item = bullet[2];
    } else if (!t) flush();
    else para.push(t);
  }
  flush();
  return out.join('\n');
}

export function writeDocs(root, catalog, js) {
  const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
  const tokens = [...read('config/theme.css').matchAll(/(--brand-[\w-]+):\s*([^;]+);(?:[ \t]*\/\*\s*(.*?)\s*\*\/)?/g)];
  const mods = [...js.matchAll(/\/\* @module (\w+) \*\/\n\/\*([\s\S]*?)\*\//g)];
  const h2 = (id, t) => `<h2 id="${id}" class="mt-10 font-heading text-2xl font-extrabold text-ink">${t}</h2>`;
  const cell = 'border-b border-line px-3 py-2 text-left align-top';
  const code = (s) => `<code class="text-ink">${esc(s)}</code>`;

  const theme = `${h2('theme-tokens', 'Theme tokens')}<p class="mt-3">All in ${code('config/theme.css')}.</p><div class="mt-3 overflow-x-auto" tabindex="0"><table class="w-full text-sm"><thead><tr><th class="${cell}">Token</th><th class="${cell}">Value</th><th class="${cell}">Note</th></tr></thead><tbody>${tokens.map(([, n, v, note]) => `<tr><td class="${cell}">${code(n)}</td><td class="${cell}">${esc(v)}</td><td class="${cell}">${esc(note || '')}</td></tr>`).join('')}</tbody></table></div>`;

  const scripts = `${h2('script-modules', 'Script modules')}<p class="mt-3">Each block in ${code('assets/js/components.js')} works on its own. The notes below come from the code.</p>${mods.map(([, name, note]) => `<details class="mt-2 rounded-brand border border-line px-4"><summary class="min-h-11 cursor-pointer py-3 font-bold text-ink">${name}</summary><p class="pb-4 text-sm break-words whitespace-pre-line">${esc(note.split('\n').map((l) => l.trim()).join('\n').trim())}</p></details>`).join('')}`;

  const index = `${h2('component-index', 'Component index')}${catalog.categories.map((c) => {
    const types = catalog.types.filter((t) => t.category === c.id);
    return `<h3 class="mt-6 font-heading text-lg font-extrabold text-ink">${esc(c.name)}</h3><ul class="mt-2 grid gap-x-6 sm:grid-cols-2">${types.map((t) => `<li class="border-b border-line py-2"><p class="font-semibold text-ink">${esc(t.name)}</p><p class="flex flex-wrap gap-x-3 text-sm">${t.variants.map((v, i) => `<a class="inline-flex min-h-8 items-center text-secondary underline" href="component-library.html#${t.prefix}-0${i + 1}">${t.prefix}-0${i + 1}<span class="sr-only">: ${esc(v)}</span></a>`).join('')}</p></li>`).join('')}</ul>`;
  }).join('')}`;

  const toc = [['theme-tokens', 'Theme tokens'], ['script-modules', 'Script modules'], ['component-index', 'Component index']];
  fs.writeFileSync(path.join(root, 'pages/documentation.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Documentation: Business UI Component Library</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@700;800&display=swap">
<link rel="stylesheet" href="../assets/css/output.css">
<link rel="stylesheet" href="../config/theme.css">
</head>
<body class="bg-surface font-body text-body">
<header class="border-b border-line"><div class="ui-container flex min-h-16 flex-wrap items-center justify-between gap-2"><p class="font-heading text-lg font-extrabold text-ink">Business UI Library</p><a class="ui-btn ui-btn-outline" href="component-library.html">Back to components</a></div></header>
<main class="ui-container max-w-3xl py-8">
<h1 class="font-heading text-3xl font-extrabold text-ink lg:text-4xl">Documentation</h1>
<nav aria-label="On this page" class="mt-3"><ul class="flex flex-wrap gap-x-5">${toc.map(([id, t]) => `<li><a class="ui-link underline" href="#${id}">${t}</a></li>`).join('')}</ul></nav>
${markdown(read('README.md'))}
${theme}
${scripts}
${index}
</main>
</body>
</html>
`);
}
