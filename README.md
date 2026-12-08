# Ahmad Ozair Yousufi | Developer portfolio

**Live:** https://ahmadyousufi.dev/  
**GitHub:** https://github.com/AOYousufi  
**LinkedIn:** https://www.linkedin.com/in/ahmad-ozair-yousufi-08b469326

A responsive React portfolio presenting my work in software development and commercial QA testing. I'm studying BSc (Hons) Software Development with a placement year at the University of Staffordshire and seeking a **2027 UK software engineering placement**.

## What you'll find

- **Home:** introduction, placement goal, selected projects and a note about volleyball.
- **Projects:** three featured applications with consistent project cards and case studies.
- **Education:** degree study and technical training.
- **Work Experience:** commercial QA and other roles.
- **Contact:** an enquiry form that sends through Netlify Forms, plus direct email and profile links.
- **Follow one request:** an interactive walkthrough in the NC News case study. Visitors pick what the client sends and see which layer handles it, the response, the code excerpt and the related test. Data lives in `src/components/RequestTrace/traceData.js`.

### Projects

| Project | Description | Code | Demo |
| --- | --- | --- | --- |
| NC News | React + Express + PostgreSQL publishing and discussion app, with accounts, moderation, notifications and automated QA | [Frontend](https://github.com/AOYousufi/NC-news-FE) / [Backend](https://github.com/AOYousufi/NC-News-BE) | [Live app](https://nc-news-sultan.netlify.app/) |
| Virtual Exhibition | Collaborative museum discovery app integrating Harvard and V&A collection APIs | [Frontend](https://github.com/AOYousufi/Virtual-Exhibition) / [Backend](https://github.com/AOYousufi/SE-Exhibiton-BE) | [Live app](https://mueseumexhibition.netlify.app/) |
| My Plants | Collaborative React Native plant care app backed by Express and MongoDB | [Mobile](https://github.com/AOYousufi/my-plants-FE) / [Backend](https://github.com/AOYousufi/my-plants-BE) | Mobile repository |

Each project has a case study under `/projects/:projectId`. The cards and detail pages share the same data file, `src/data/projects.js`, so URLs and descriptions stay consistent.

## Stack

React 19, React Router 7, Vite 6, JavaScript and plain CSS (no animation or UI libraries), self-hosted Archivo and Fragment Mono fonts, and Node.js for build and QA scripts. This portfolio is a **static frontend** and does not require a database or server API.

## Design system

Two themes: Photocopy + Vermilion (warm paper, near-black ink, vermilion accent) and Chocolate + Ice Blue (dark chocolate, cream headings, ice-blue accent). The site follows the visitor's system setting until they choose a theme, and then remembers the choice. The AY monogram (`src/assets/ay-mark.svg`, also `public/favicon.svg`) stays a vermilion square in both themes. Colour, type, spacing and motion tokens live at the top of `src/index.css`; text colours meet WCAG AA in both themes. Motion is limited to responses to the visitor's actions and is removed under `prefers-reduced-motion`.

## Develop locally

Requires Node.js 22 or a compatible current release.

```bash
git clone https://github.com/AOYousufi/My-Portfolio.git
cd My-Portfolio
npm ci
npm run dev
```

### Quality checks

```bash
npm run verify
```

The `verify` command runs linting, a production build, asset budget checks, fast smoke tests and release-artifact tests against `dist/`. You can run `npm run test:smoke` without building; `npm run test:release` requires a fresh build.

GitHub Actions gates browser testing on a successful quality job on pushes to `main` and pull requests. The Chromium browser suite also tests direct route loading, mobile navigation and overflow, contact validation, theme persistence, keyboard focus, skip links, case-study metadata, and automated axe-core accessibility rules. The asset budget limits compressed JavaScript + CSS to 200 KiB and each image asset to 600 KiB.

Smoke tests check route coverage, project metadata consistency, project source URL structure, sitemap coverage and contact form attributes. Release tests verify the compiled bundle, public route fallback, sitemap, robots and deployed security/caching headers. Browser tests exercise actual navigation and apply WCAG A/AA axe rules, failing for serious or critical violations. CI checks Chromium only; Safari/Firefox and the exact live deployment still require separate verification.

To run the same browser suite locally after `npm run build`:

```bash
npm install --no-save --no-package-lock --ignore-scripts @playwright/test@1.56.1 @axe-core/playwright@4.11.0
npx playwright install chromium
npx playwright test
```

## Deployment

The Vite output goes into `dist/`. The `public/_redirects` file ensures direct links to React routes work when served by Netlify. `public/_headers` adds browser security headers and immutable caching for hashed assets.

The contact form sends messages through [Netlify Forms](https://docs.netlify.com/forms/setup/). A hidden form named `contact` in `index.html` lets Netlify register it at deploy time; `src/pages/Contact.jsx` posts the same fields to it, with a `bot-field` honeypot against spam. Submissions only work on the deployed site. Locally, the form shows its error message and offers the direct email address. To get submissions by email, enable form detection in the Netlify site settings and add an email notification for the `contact` form.

## Updating the portfolio

- Change project information in `src/data/projects.js`, experience in `src/data/experience.js` and education in `src/data/education.js`.
- If you edit the inline theme script in `index.html`, update its `sha256-…` hash in the Content-Security-Policy in `public/_headers` (the release tests fail until you do).
- Regenerate the link-preview image with `node scripts/gen-og-image.mjs` (needs the browser test tools below).
- Add or change routes and page titles in `src/App.jsx`.
- Keep `public/sitemap.xml` in sync with canonical routes.
- Run `npm run verify` and the Chromium browser suite before opening a release PR.
- Follow [the release checklist](docs/RELEASE_CHECKLIST.md) for PR review, deploy verification and rollback.

---
Contact: [ozairyousufi1400@gmail.com](mailto:ozairyousufi1400@gmail.com)
