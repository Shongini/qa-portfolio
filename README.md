# Dawid Chryc QA Portfolio

Phase 1 retains a development homepage while the bilingual static documents are prepared.

Use Node.js 24.18.0 and npm 11.16.0. Install the committed dependency graph with `npm ci`.

- `npm run dev` starts Vite at `/qa-portfolio/`.
- `npm run build` writes to `dist/`.
- `npm run preview` serves the production output locally.
- `npm run lint`, `npm run typecheck`, and `npm test` verify the foundations.

Vite defaults to the GitHub Pages project base. Set `VITE_BASE=/` to validate a root build.
The route catalog defines four future documents. The current build emits the retained homepage.
Future work adds React prerendering, localized metadata, a genuine 404 and the Pages deployment workflow.
Playwright will verify direct HTTP routes and interaction flows, axe will scan the pages in both
themes and languages, and Lighthouse CI will report mobile results from the built site.

ESLint uses the recommended JavaScript rules, type-aware TypeScript strict rules, and React Hooks checks.

## Returning visitors

Before the first static release, verify whether the former service worker is active on each old origin.
Where a worker is still installed, serve a reviewed retirement worker at its exact previous script URL
and scope. It should unregister its own registration and remove only caches confirmed to belong to the
portfolio. Verify the migration with a browser profile that previously loaded the old deployment.
The former custom domain, if active, needs its own migration because workers are scoped to their origin.
