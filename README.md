# Swapnadeep Sarkar — Personal Portfolio

A personal portfolio built with plain HTML, CSS, and vanilla JavaScript, with no runtime dependencies or framework.

The site presents my work at the intersection of customer data, personalization, and applied AI—turning complex enterprise use cases into scalable solutions. It covers customer-data platforms, journey orchestration, analytics, experimentation, recommendations, decisioning, and practical AI solutions built with MCP integrations and reusable skills.

**Live site:** [swapnadeep2k.github.io](https://swapnadeep2k.github.io/)

## Technology

- Semantic HTML5
- Custom CSS with responsive layouts and design tokens
- Vanilla JavaScript
- GitHub Pages, deployed by GitHub Actions
- No framework or bundler; development-only npm tools lint the source and build the published folder

## Site structure

```text
.
├── src/                              The published site (copied to _site/ by the build)
│   ├── index.html                    Home, featured work, profile summary, and contact CTA
│   ├── projects.html                 Selected work presented as case studies
│   ├── about.html                    Professional background, expertise, and education
│   ├── experience.html               Experience, education, certifications, and awards
│   ├── writing.html                  Articles and technical notes
│   ├── now.html                      Current areas of focus
│   ├── contact.html                  Contact details and professional profiles
│   ├── writing/                      One HTML page per article
│   ├── css/
│   │   └── styles.css                Design system, responsive styles, and themes
│   ├── js/
│   │   └── main.js                   Theme toggle, mobile navigation, image preview, and footer year
│   ├── assets/
│   │   ├── favicon.svg               Site icon
│   │   ├── og-image.png              Social preview image
│   │   ├── resume.pdf                Downloadable résumé
│   │   ├── profile/                  Profile photo (PNG and WebP)
│   │   ├── projects/<project-id>/    Case-study cover images (cover.png, cover.webp, cover-800.webp)
│   │   └── writing/<article-slug>/   Article figures and media
│   └── robots.txt
├── scripts/
│   ├── build.mjs                     Copies src/ to _site/ and generates sitemap.xml
│   ├── check-links.mjs               Verifies local links, assets, and #fragments in _site/
│   └── serve.mjs                     Serves _site/ locally for preview
├── package.json                      Development-only lint and build tools (not published)
├── .htmlvalidate.mjs                 HTML lint rules
├── stylelint.config.mjs              CSS lint rules
├── eslint.config.mjs                 JavaScript lint rules
└── .github/
    ├── copilot-instructions.md       Repository conventions, including commit and pull request style
    ├── pull_request_template.md      Default pull request description
    ├── dependabot.yml                Weekly updates for npm tools and GitHub Actions
    └── workflows/
        └── site.yml                  Lints, builds, checks links, and deploys to GitHub Pages
```

Everything outside `src/` is documentation or tooling and is never published.

## Key features

- Responsive layouts for desktop, tablet, and mobile
- Light and dark themes with saved visitor preference
- Mobile navigation with accessible expanded-state handling
- Semantic page structure and skip-to-content links
- Reduced-motion support
- Canonical URLs, metadata, structured data, robots file, and sitemap
- Case-study-oriented presentation for enterprise work that cannot be published as open source
- Linted, link-checked GitHub Pages deployment with no bundling

## Local development

The site itself has no runtime dependencies, but it links pages by clean URL (`/about`, not `/about.html`). GitHub Pages serves `about.html` for `/about`, and so does the preview server:

```bash
npm ci
npm run preview
```

Then open [http://localhost:8000](http://localhost:8000). Generic static servers, such as `python -m http.server`, don't resolve clean URLs, so links between pages return 404 there; stylesheets, scripts and images still load.

### Linting and building

The lint and build tools need [Node.js](https://nodejs.org/) 22, 24, or 26 or later; CI always uses the latest LTS release. Install the pinned tool versions once:

```bash
npm ci
```

| Command | What it does |
|---|---|
| `npm run lint` | Lints HTML (html-validate), CSS (Stylelint), and JavaScript (ESLint) |
| `npm run lint:html`, `lint:css`, `lint:js` | Runs one linter |
| `npm run build` | Copies `src/` into `_site/` and generates `sitemap.xml` |
| `npm run check:links` | Checks that every local link, asset, and `#fragment` in `_site/` resolves, and that pages are linked without `.html` |
| `npm run check` | Runs lint, build, and the link check, as CI does |
| `npm run preview` | Builds and serves `_site/` at [http://localhost:8000](http://localhost:8000) |

Only `src/` is published. This README and the tooling stay out of `_site/`.

Rules turned off for deliberate patterns, such as the inline spacing on page headers, are explained in `.htmlvalidate.mjs` and `stylelint.config.mjs`.

## Content areas

The portfolio is organized around four connected themes:

1. **Data-driven personalization** — creating relevant customer experiences using unified profiles, audiences, decisioning, and recommendations.
2. **Scalable solution design** — translating complex business and customer-experience requirements into reusable enterprise solutions.
3. **Journey orchestration and measurement** — connecting customer data, cross-channel journeys, experimentation, analytics, and optimization.
4. **Applied AI** — using MCP integrations, reusable AI skills, and agentic workflows to simplify MarTech operations and support strategic decision-making.

## Updating content

Most site content is maintained directly in the corresponding HTML page in `src/`:

| Content | File |
|---|---|
| Homepage introduction and selected work | `index.html` |
| Project case studies | `projects.html` |
| Professional profile | `about.html` |
| Experience and education | `experience.html` |
| Articles and notes | `writing.html` |
| Current focus | `now.html` |
| Contact information | `contact.html` |

To update the downloadable résumé, replace `src/assets/resume.pdf` while keeping the filename unchanged.

### Adding a project image

Use an informative alternative-text description and lazy loading for images below the initial viewport:

```html
<div class="work-visual">
  <img
    src="assets/projects/project-id/cover.png"
    alt="Description of the interface, workflow, or result shown"
    loading="lazy"
  >
</div>
```

Put each project's images in `src/assets/projects/<project-id>/`, where the folder name matches the project's `id` in `projects.html`. Use a consistent aspect ratio and compress images before committing them.

## Themes and accessibility

The site follows the visitor's operating-system theme by default. The header control allows the visitor to override that preference, which is saved in `localStorage` when available.

Accessibility considerations include:

- Skip-to-content links
- Semantic landmarks and heading structure
- Keyboard-accessible navigation and controls
- Visible focus indicators
- Text alternatives for meaningful images
- Decorative graphics hidden from assistive technology
- Support for `prefers-reduced-motion`

## Deployment

The `.github/workflows/site.yml` workflow runs `npm run lint`, `npm run build`, and `npm run check:links` on every pull request and push to `master`. On `master`, it then deploys `_site/` to GitHub Pages. Pull requests are checked but never deployed.

To set it up, open **Settings → Pages** and set **Source** to **GitHub Actions**. To stop pull requests with failing checks from being merged, add a branch protection rule for `master` that requires the **Lint, build, and check links** check.

### Sitemap

`sitemap.xml` is generated during the build and is not committed. It lists every top-level page and every committed article in `src/writing/`, using each page's last Git commit date as `lastmod`. A page with `<meta name="robots" content="noindex">` is left out. `PAGE_ORDER` in `scripts/build.mjs` controls the order.

Because internal links and assets use relative paths, the site can run from either a user site such as `username.github.io` or a project path such as `username.github.io/repository-name`.

### Clean URLs

Pages are linked as `about`, `projects#project-id`, `./` (home) or `../` (home, from `writing/`), never with `.html`. GitHub Pages serves `about.html` for `/about`. Canonical URLs, Open Graph URLs, structured data and the sitemap use the same clean form. Old `.html` addresses still work: their canonical tag points search engines to the clean URL, and `src/js/main.js` switches the address bar to it without reloading, since GitHub Pages can't redirect. Don't add a trailing slash (`/about/`): GitHub Pages returns 404 for it.

## Before publishing changes

- Remove placeholder copy and inactive links.
- Confirm project images and their alternative text.
- Verify that the favicon and profile image resolve correctly.
- Confirm canonical URLs in every page.
- Run `npm run check` and fix any lint or link errors.
- Commit new pages before building; the sitemap uses their Git commit dates.
- Test both themes and the mobile menu.
- Check the résumé download and all external links.

## Author

**Swapnadeep Sarkar**  
Technical Consultant at Adobe · Personalization, Customer Data, and Applied AI

- [LinkedIn](https://www.linkedin.com/in/swapnadeep-sarkar/)
- [GitHub](https://github.com/Swapnadeep2K)
