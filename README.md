# Dawid Chryc QA Portfolio

The bilingual homepage includes the professional profile, highlights, About, experience timeline, Skills v3 grid, projects, approach, certifications, contact and footer. The VELA AI case study is implemented in both languages and remains a local review preview with noindex pending publication approval. Publication remains pending owner approval and final acceptance verification.

Use Node.js 24.18.0 and npm 11.16.0. Install the committed dependency graph with `npm ci`.

- `npm run dev` starts Vite at `/qa-portfolio/`.
- `npm run build` emits the default review artifact in `dist/`: four prerendered pages, custom 404, noindex directives and review robots.txt.
- `npm run build:release` explicitly generates a local release artifact with indexable content, the four-route sitemap and release robots.txt. Required approved assets are checked before the release HTML is emitted. Use it for local verification or an authorized release only.
- `npm run preview` serves the production output locally at http://127.0.0.1:4182/qa-portfolio/ and returns HTTP 404 for missing pages.
- `npm run lint`, `npm run typecheck`, and `npm test` verify the foundations.
- `npx playwright install chromium` prepares the E2E browser. Run `npm run test:e2e` after the build.
- Set `VITE_BASE=/` consistently for build, preview, and E2E to verify root hosting. `SITE_URL` is the full HTTPS site root matching the Vite base; the default production URL is `https://shongini.github.io/qa-portfolio/`. For root hosting the default is `https://shongini.github.io/`.
- Set `PORTFOLIO_TEST_MODE=release` and run `npm run test:e2e -- --grep SEO` against a release artifact to verify its indexing and sitemap.
- Set `PORTFOLIO_EVIDENCE_DIR` to an external directory if screenshots are needed.

The route catalog drives both server rendering and client hydration. Page language follows the route. The not-found page uses the saved language when available and always links to both homepages. Vite injects the theme bootstrap before the stylesheet and application code.

## GitHub Pages preparation

The Pages workflow is manual only. Its `publish` input defaults to false. Deployment requires an explicit publish request from `main`, the configured GitHub Pages environment, and a matching production URL. The workflow never enables Pages. Publishing remains subject to explicit owner authorization and the final acceptance audit.

## Returning visitors

Before the first static release, verify whether the former service worker is active on each old origin.
Where a worker is still installed, serve a reviewed retirement worker at its exact previous script URL
and scope. It should unregister its own registration and remove only caches confirmed to belong to the
portfolio. Verify the migration with a browser profile that previously loaded the old deployment.
The former custom domain, if active, needs its own migration because workers are scoped to their origin.
