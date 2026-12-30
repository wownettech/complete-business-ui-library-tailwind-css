// Reads components/**/*.html, writes assets/js/library-data.js and compiles the CSS.
// Run with: npm run build
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { writeDocs } from './docs.mjs';

const root = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const catalog = JSON.parse(read('tools/catalog.json'));

const js = read('assets/js/components.js');
const modules = Object.fromEntries([...js.matchAll(/\/\* @module (\w+) \*\/\n([\s\S]*?)\/\* @end \*\//g)].map((m) => [m[1], m[2].trim()]));
const triggers = {
  dropdown: /data-dropdown-toggle/, collapse: /data-collapse=/, dialog: /data-dialog-open/,
  scroll: /data-scroll[ =]/, tabs: /data-tabs/, search: /data-search[ >]/, dismiss: /data-dismiss[ >]/,
  slider: /data-slider[ =>]/, counter: /data-count=/, video: /data-video-toggle|<video controls/,
  filter: /data-filter-by/, lightbox: /data-lightbox[ >]/, compare: /data-compare[ >]/,
  progress: /data-progress=/, marquee: /data-marquee-pause/, paginate: /data-paginate=/, textfilter: /data-textfilter[ >]/,
  forms: /data-form[ >]/, steps: /data-steps[ >]/, map: /data-map[ >]/,
  backtop: /data-backtop[ >]/, share: /data-share[ >]/, cookie: /data-cookie[ >]/, popup: /data-popup=/,
  toast: /data-toast-show=|data-reload/, loader: /data-loader[ >]/, tooltip: /data-tooltip[ >]/,
};

const files = {};
for (const dir of fs.readdirSync(path.join(root, 'components'))) {
  for (const f of fs.readdirSync(path.join(root, 'components', dir))) {
    if (f.endsWith('.html')) files[f.slice(0, -5)] = `components/${dir}/${f}`;
  }
}

const types = catalog.types.map((t) => ({
  ...t,
  items: t.variants.map((label, i) => {
    const slug = `${t.prefix}-0${i + 1}`;
    const source = read(files[slug]);
    const [, rest] = source.split('<!-- component:start -->');
    const [html, after] = rest.split('<!-- component:end -->');
    const clean = (s) => s.replaceAll('../../assets/', 'assets/').trim();
    const used = Object.keys(triggers).filter((k) => triggers[k].test(html));
    return {
      slug, label, file: files[slug], html: clean(html),
      extra: clean(after.split('<script')[0]),
      modules: used, js: used.map((k) => modules[k]).join('\n\n'),
    };
  }),
}));

fs.writeFileSync(path.join(root, 'assets/js/library-data.js'),
  `window.LIBRARY = ${JSON.stringify({ categories: catalog.categories, types })};\n`);
writeDocs(root, catalog, js);
execSync('npx @tailwindcss/cli -i assets/css/input.css -o assets/css/output.css --minify', { cwd: root, stdio: 'inherit' });
console.log(`Built ${types.length * 3} components.`);
