// Builds the GitHub Pages artifact in _site/: copies src/ and generates sitemap.xml.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = new URL(JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).homepage).origin;
const srcDir = join(root, 'src');
const outDir = join(root, '_site');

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

function isIndexable(page) {
  return !/<meta\s+name="robots"\s+content="[^"]*noindex/i.test(readFileSync(join(srcDir, page), 'utf8'));
}

// The date of the last commit that changed the page, ignoring commits that only moved it.
function lastModified(page) {
  const date = git('log', '-1', '--follow', '--diff-filter=r', '--format=%ad', '--date=short', '--', `src/${page}`);
  if (!date) {
    throw new Error(`No commit date found for src/${page}. Commit the page before building.`);
  }
  return date;
}

function sitemapPages() {
  const rootPages = readdirSync(srcDir)
    .filter((name) => name.endsWith('.html') && isIndexable(name))
    .sort((a, b) => {
      const rank = (name) => (PAGE_ORDER.includes(name) ? PAGE_ORDER.indexOf(name) : PAGE_ORDER.length);
      return rank(a) - rank(b) || a.localeCompare(b);
    });
  // Committed articles in writing/ are listed right after writing.html.
  const articles = git('ls-files', '--', 'src/writing/*.html')
    .split('\n')
    .map((file) => file.replace(/^src\//, ''))
    .filter((page) => /^writing\/[^/]+\.html$/.test(page) && existsSync(join(srcDir, page)) && isIndexable(page))
    .sort();

  return rootPages.flatMap((page) => (page === 'writing.html' ? [page, ...articles] : [page]));
}

function buildSitemap() {
  if (git('rev-parse', '--is-shallow-repository') === 'true') {
    throw new Error('Sitemap dates need full Git history. Fetch it with `git fetch --unshallow` (or fetch-depth: 0 in CI).');
  }

  const entries = sitemapPages().map((page) => {
    // Clean URLs: GitHub Pages serves /about from about.html.
    const path = page === 'index.html' ? '/' : `/${page.replace(/\.html$/, '')}`;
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
  cpSync(srcDir, outDir, { recursive: true, filter: isPublicFile });

  const sitemap = buildSitemap();
  writeFileSync(join(outDir, 'sitemap.xml'), sitemap);

  const pageCount = sitemap.split('<url>').length - 1;
  console.log(`Built _site/ from src/ with ${pageCount} sitemap entries.`);
}

build();
