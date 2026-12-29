// Builds the GitHub Pages artifact in _site/: copies the public files and generates sitemap.xml.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = new URL(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).homepage).origin;
const outDir = join(root, '_site');

// Everything else in the repository (README, tooling, configs) stays out of the published site.
const PUBLIC_DIRS = ['assets', 'css', 'js', 'writing'];
const PUBLIC_ROOT_FILES = ['robots.txt'];
const IGNORED_FILES = new Set(['desktop.ini', 'thumbs.db', '.ds_store']);

// Sitemap order for top-level pages; any other top-level page follows alphabetically.
const PAGE_ORDER = ['index.html', 'projects.html', 'about.html', 'experience.html', 'writing.html', 'now.html', 'contact.html'];

function git(...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
}

function isPublicFile(source) {
  const name = basename(source);
  return !name.startsWith('.') && !IGNORED_FILES.has(name.toLowerCase()) && !/\.(log|tmp)$/i.test(name);
}

function isIndexable(file) {
  return !/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(readFileSync(join(root, file), 'utf8'));
}

function lastModified(file) {
  const date = git('log', '-1', '--format=%ad', '--date=short', '--', file);
  if (!date) {
    throw new Error(`No commit date found for ${file}. Commit the page before building.`);
  }
  return date;
}

function sitemapPages() {
  const rootPages = readdirSync(root)
    .filter((name) => name.endsWith('.html') && isIndexable(name))
    .sort((a, b) => {
      const rank = (name) => (PAGE_ORDER.includes(name) ? PAGE_ORDER.indexOf(name) : PAGE_ORDER.length);
      return rank(a) - rank(b) || a.localeCompare(b);
    });
  // Committed articles in writing/ are listed right after writing.html.
  const articles = git('ls-files', '--', 'writing/*.html')
    .split('\n')
    .filter((file) => /^writing\/[^/]+\.html$/.test(file) && existsSync(join(root, file)) && isIndexable(file))
    .sort();

  return rootPages.flatMap((page) => (page === 'writing.html' ? [page, ...articles] : [page]));
}

function buildSitemap() {
  if (git('rev-parse', '--is-shallow-repository') === 'true') {
    throw new Error('Sitemap dates need full Git history. Fetch it with `git fetch --unshallow` (or fetch-depth: 0 in CI).');
  }

  const entries = sitemapPages().map((page) => {
    const path = page === 'index.html' ? '/' : `/${page}`;
    return `  <url><loc>${SITE_URL}${path}</loc><lastmod>${lastModified(page)}</lastmod></url>`;
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}

function build() {
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir);

  const rootFiles = [...readdirSync(root).filter((name) => name.endsWith('.html')), ...PUBLIC_ROOT_FILES];
  for (const file of rootFiles) {
    cpSync(join(root, file), join(outDir, file));
  }
  for (const dir of PUBLIC_DIRS) {
    cpSync(join(root, dir), join(outDir, dir), { recursive: true, filter: isPublicFile });
  }

  const sitemap = buildSitemap();
  writeFileSync(join(outDir, 'sitemap.xml'), sitemap);

  const pageCount = sitemap.split('<url>').length - 1;
  console.log(`Built _site/ with ${pageCount} sitemap entries.`);
}

build();
