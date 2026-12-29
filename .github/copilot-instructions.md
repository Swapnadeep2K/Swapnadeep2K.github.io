# Copilot instructions

## Project shape

This is a multi-page portfolio built with plain HTML, CSS, and vanilla JavaScript, with no runtime dependencies, framework, or bundling. A development-only npm toolchain lints the source and `scripts/build.mjs` copies the site source in `src/` into `_site/` and generates `sitemap.xml`; the `.github/workflows/site.yml` workflow deploys `_site/` to GitHub Pages.

Everything published lives in `src/`; the repository root holds only docs and tooling. Each HTML file in `src/` is a complete page. The pages share `src/css/styles.css` for the design system and responsive layout, and `src/js/main.js` for optional site-wide behaviors. The script applies the visitor's theme preference and wires up controls using `data-*` attributes; page-specific behavior such as the project image preview activates only where its markup exists.

Most content is authored directly in its HTML page. `projects.html` contains the case studies, while `index.html` features selected projects that link to their matching project anchors. Keep the repeated desktop/mobile navigation and shared page shell consistent when editing pages.

## Commands and checks

- Install the pinned tools once with `npm ci` (Node.js 22, 24, or 26 or later; CI always uses the latest LTS release).
- `npm run lint` runs html-validate, Stylelint, and ESLint; run one with `npm run lint:html`, `npm run lint:css`, or `npm run lint:js`. Lint a single file with, for example, `npx html-validate src/about.html`.
- `npm run build` writes `_site/` and its sitemap; `npm run check:links` then verifies every local link, asset, and `#fragment` in `_site/`. `npm run check` runs lint, build, and the link check, matching CI.
- `npm run preview` builds and serves `_site/` at `http://localhost:8000`, resolving clean URLs like GitHub Pages. Generic static servers such as `python -m http.server` don't resolve clean URLs, so links between pages 404 there.
- There is no automated test suite. Check affected pages in a browser, including both themes and mobile navigation when shared styles or scripts change.

## Repository conventions

- Keep internal page and asset URLs relative so the site works both at a user-site root and under a project path. Each page's canonical URL and page metadata should still match its deployed URL.
- Link pages by clean URL, without `.html`: `about`, `projects#project-id`, `./` or `../` for home. Canonical, Open Graph, structured-data and sitemap URLs use the same form. Never add a trailing slash (`/about/`); GitHub Pages returns 404. `npm run check:links` fails on `.html` page links. Visits to old `.html` addresses are shown as the clean URL by `history.replaceState` in `src/js/main.js`.
- Project articles and links use descriptive, kebab-case IDs independent of display order.
- The sitemap is generated at build time and is not committed. Every page in `src/` and committed article in `src/writing/` is listed with the date of its last commit that changed it (moves are ignored) unless it has a `robots` `noindex` meta tag; `PAGE_ORDER` in `scripts/build.mjs` sets the order. A page must be committed before it can be built. Update the shared navigation when a new page belongs there.
- Everything in `src/` is published, except dotfiles and OS or temporary files; keep docs, tooling, and source-only files outside `src/`. The site origin comes from `homepage` in `package.json`.
- Theme colors and other shared visual values belong in CSS custom properties in `src/css/styles.css`; dark mode overrides the same tokens under `[data-theme="dark"]`. Preserve reduced-motion and visible-focus behavior.
- Keep JavaScript behaviors attached to their existing `data-*` hooks and guarded for pages where the corresponding elements are absent. Theme preference is stored under the `site-theme` local-storage key.
- Use semantic HTML and accessible names/alternatives for meaningful controls and images. Project imagery below the initial viewport uses `loading="lazy"` and descriptive `alt` text.
- Fix lint findings rather than disabling rules. Rules turned off for deliberate site patterns are documented in `.htmlvalidate.mjs` and `stylelint.config.mjs`; when a one-off exception is needed, use an inline disable directive with a reason.
- `.github/workflows/site.yml` runs `npm run lint`, `npm run build`, and `npm run check:links` on pull requests and pushes to `master`, and deploys `_site/` to GitHub Pages only from `master` (Pages source: GitHub Actions). Actions are pinned to commit SHAs and Dependabot updates them and the npm tools weekly.

## Commits and pull requests

`master` is protected: every change goes through a pull request, and the **Lint, build, and check links** check must pass. Keep one topic per branch and pull request, and name branches `type/short-description` (for example `fix/case-study-links`).

### Commit messages

- Use Conventional Commits: `type: summary`, with `feat`, `fix`, `perf`, `refactor`, `docs`, `style`, `ci`, or `chore`.
- Write the summary in the imperative mood, lowercase after the colon, with no trailing period, in 72 characters or fewer. Describe the outcome (`fix: show old .html addresses as clean URLs`), not the activity (`fix: update main.js`).
- After a blank line, add a body wrapped at 72 characters that explains why the change was needed and what changed. Use a short bullet list when there are several distinct changes.
- Keep each commit to one logical change. Before opening or updating a pull request, squash fix-ups and superseded attempts, so history doesn't contain an approach that was later replaced.
- Write the message to a UTF-8 file with LF line endings and commit with `git commit -F <file>`. Passing it inline through a shell can mangle backticks, quotes, and non-ASCII characters such as `→`.

### Pull requests

- Title: sentence case, imperative, no type prefix, 70 characters or fewer, describing the final result (`Use clean URLs without .html`). Update the title if the scope changes.
- Body: follow `.github/pull_request_template.md`, with **Summary** (one or two sentences on what and why), **Changes** (bullets), **Verification** (commands run and what was checked, with results), and **Notes** (deployment steps or follow-ups; delete if empty).
- Use Markdown carefully: put paths, commands, and code in backticks, keep bullets parallel and short, and don't leave escape characters or placeholder text behind. Create or edit the body with `gh pr create --body-file` or `gh pr edit --body-file`, then read it back with `gh pr view` to check that it renders correctly.
- For visual changes, describe the before and after, check light and dark themes and mobile, and attach screenshots when they help.
- When new commits change what a pull request does, update its title and body to match.
