// Builds the static, clickable PREVIEW of Abadis Academy from the app's public/ folder.
// Usage: node tools/build-preview.mjs <path-to-abadis-academy-app> <out-dir>
// Everything server-side (login, roles, hiring, PDF gate) is simulated in the browser by src/preview-shim.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3]);
const BASE = '/abadis-academy-preview';
const ROUTES = 'hr|login|register|apply|account|my-job|experiences|admin|data|api|assets|files';

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(SRC, 'public'), OUT, { recursive: true });

function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]); }
const files = walk(OUT);

// 1) rewrite root-absolute paths so the site works under /abadis-academy-preview/
const jsRoute = new RegExp('([\'"])/(' + ROUTES + ')\\b', 'g');
for (const f of files) {
  let s = fs.readFileSync(f, 'utf8');
  if (f.endsWith('.js')) {
    s = s.replace(jsRoute, '$1' + BASE + '/$2');
    s = s.replace(": '/';", ": '" + BASE + "/';").replace("next !== '/'", "next !== '" + BASE + "/'").replace("location.replace('/')", "location.replace('" + BASE + "/')").replace("'/apply/'", "'" + BASE + "/apply/'");
    s = s.replace("location.href = '" + BASE + "/api/experiences/' + encodeURIComponent(id) + '/pdf';", 'AA.downloadPdf(id);');
    s = s.replace("n.charAt(0) === '/'", "n.charAt(0) === '/'");
    fs.writeFileSync(f, s);
  } else if (f.endsWith('.html')) {
    s = s.replace(/(href|src|content)="\/(?!\/)/g, '$1="' + BASE + '/');
    s = s.replace('<link rel="stylesheet" href="' + BASE + '/assets/css/academy.css', '<link rel="stylesheet" href="' + BASE + '/assets/css/preview.css?v=1">\n<link rel="stylesheet" href="' + BASE + '/assets/css/academy.css');
    s = s.replace(/<script src="(\S+)\/assets\/js\/common\.js\?v=(\d+)"><\/script>/, '<script>window.AA_BASE="' + BASE + '";<\/script>\n<script src="$1/assets/js/common.js?v=$2"><\/script>\n<script src="$1/assets/js/preview-shim.js?v=1"><\/script>');
    fs.writeFileSync(f, s);
  } else if (f.endsWith('.css')) {
    s = s.replace(/url\("\/assets/g, 'url("' + BASE + '/assets');
    fs.writeFileSync(f, s);
  }
}
if (!fs.readFileSync(path.join(OUT, 'assets/js/common.js'), 'utf8').includes(BASE)) throw new Error('rewrite failed');

// 2) shim + css
fs.copyFileSync(path.join(here, '../src/preview-shim.js'), path.join(OUT, 'assets/js/preview-shim.js'));
fs.copyFileSync(path.join(here, '../src/preview.css'), path.join(OUT, 'assets/css/preview.css'));

// 3) demo guides (sample content) and PDFs (two real texts from the old academy page + marked placeholders)
fs.mkdirSync(path.join(OUT, 'data/guides'), { recursive: true });
for (const f of fs.readdirSync(path.join(SRC, 'private/guides'))) fs.copyFileSync(path.join(SRC, 'private/guides', f), path.join(OUT, 'data/guides', f));
fs.mkdirSync(path.join(OUT, 'files'), { recursive: true });
for (const f of fs.readdirSync(path.join(SRC, 'private/pdfs'))) fs.copyFileSync(path.join(SRC, 'private/pdfs', f), path.join(OUT, 'files', f));

// 4) robots + Pages
fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
// gh-pages serves 404.html from the site root
console.log('built', files.length, 'files ->', OUT);
