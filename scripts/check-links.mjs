// Checks that every local link, asset, and #fragment in the built site (_site/) resolves.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const siteDir = join(root, '_site');
const SITE_URL = new URL(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).homepage).origin;

const URL_ATTRIBUTES = /\s(href|src|srcset|poster|data-preview-src|content)\s*=\s*"([^"]*)"/gi;
const CSS_URL = /url\(\s*['"]?([^'")]+)['"]?\s*\)/gi;
const SITEMAP_LOC = /<loc>([^<]+)<\/loc>/g;
const ID_ATTRIBUTE = /\sid\s*=\s*"([^"]+)"/gi;

if (!existsSync(siteDir)) {
  console.error('_site/ does not exist. Run `npm run build` first.');
  process.exit(1);
}

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

const idCache = new Map();
function idsIn(file) {
  if (!idCache.has(file)) {
    idCache.set(file, new Set([...readFileSync(file, 'utf8').matchAll(ID_ATTRIBUTE)].map((match) => match[1])));
  }
  return idCache.get(file);
}

// Returns the local target for a reference, or null for external and non-file URLs.
function toLocalUrl(reference, fromFile) {
  if (!reference || /^(mailto:|tel:|data:|javascript:)/i.test(reference)) {
    return null;
  }
  // Resolve against the page's clean URL, as a visitor would see it (/about, not /about.html).
  const pagePath = relative(siteDir, fromFile).split(sep).join('/').replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
  const base = new URL(`${SITE_URL}/${pagePath}`);
  const url = new URL(reference, base);
  return url.origin === SITE_URL ? url : null;
}

function check(reference, fromFile) {
  const url = toLocalUrl(reference, fromFile);
  if (!url) {
    return null;
  }

  const pathname = decodeURIComponent(url.pathname);
  // Pages are linked by clean URL (/about), which GitHub Pages serves from about.html.
  if (pathname.endsWith('.html')) {
    return `use the clean URL without .html: ${reference}`;
  }

  let target = join(siteDir, ...pathname.split('/').filter(Boolean));
  // Same order as GitHub Pages: /writing serves writing.html before the writing/ folder.
  if (!pathname.endsWith('/') && !extname(target) && existsSync(`${target}.html`)) {
    target += '.html';
  } else if (pathname.endsWith('/') || (existsSync(target) && statSync(target).isDirectory())) {
    target = join(target, 'index.html');
  }
  if (!existsSync(target)) {
    return `missing file: ${reference}`;
  }

  const fragment = decodeURIComponent(url.hash.slice(1));
  if (fragment && extname(target) === '.html' && !idsIn(target).has(fragment)) {
    return `missing #${fragment} in ${relative(siteDir, target)}: ${reference}`;
  }
  return null;
}

function referencesIn(file) {
  const text = readFileSync(file, 'utf8');
  switch (extname(file)) {
    case '.html':
      return [...text.matchAll(URL_ATTRIBUTES)].flatMap(([, attribute, value]) => {
        if (attribute.toLowerCase() === 'srcset') {
          return value.split(',').map((candidate) => candidate.trim().split(/\s+/)[0]);
        }
        // `content` only holds a URL in metadata such as og:image; other values are never on this origin.
        if (attribute.toLowerCase() === 'content' && !value.startsWith(SITE_URL)) {
          return [];
        }
        return [value];
      });
    case '.css':
      return [...text.matchAll(CSS_URL)].map((match) => match[1]);
    case '.xml':
      return [...text.matchAll(SITEMAP_LOC)].map((match) => match[1]);
    default:
      return [];
  }
}

const problems = [];
let checked = 0;
for (const file of listFiles(siteDir)) {
  for (const reference of referencesIn(file)) {
    checked += 1;
    const problem = check(reference.trim(), file);
    if (problem) {
      problems.push(`${relative(siteDir, file)}: ${problem}`);
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} broken reference(s) out of ${checked} checked.`);
  process.exit(1);
}
console.log(`All ${checked} local references resolve.`);
