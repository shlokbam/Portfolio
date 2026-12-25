# Articles and Flagship Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Host the 12 journal articles, a Mukhauta page and a rewritten DailyDiff page on shlokbam.in, with the new résumé's facts everywhere.

**Architecture:** Articles are Markdown files in the content folder, turned into HTML by a build script and prerendered like every other page. Each article is its own route and chunk. The two project pages are React pages in the existing design system. The assistant and MCP server keep reading `/portfolio.json`.

**Tech Stack:** React 18, Vite 5, `marked` (build only), Node's built-in test runner, FastAPI backend (text changes only).

**Spec:** `docs/superpowers/specs/2026-12-25-articles-and-flagship-pages-design.md`

## Global Constraints

- Paths below are relative to `v2/frontend` unless they start with `v2/` or `~`.
- CGPA is 9.11. `9.01` appears nowhere.
- Article slugs are the journal's slugs, unchanged. URL: `/writing/<slug>`.
- Mukhauta scores always say "first run" or "after fixes". Sources: its `README.md` and `eval/RESULTS.md` only. Never `FIXES.md`.
- DailyDiff: the team runs scheduled editions **from 28 December 2026**; edition counts come from `DAILYDIFF`; eval scores say "October 2026, before the team".
- No new runtime dependency. Colours, type and spacing come from `src/styles/global.css` variables; light and dark both work.
- Work on `feat/articles-and-flagship-pages`. No push, deploy or deletion without Shlok's yes.

## Change agreed 2026-12-25: one format for all 14

- The 12 articles, Mukhauta and DailyDiff share one page design: `src/pages/Article.jsx` + `Article.css`, fed by Markdown.
- Mukhauta and DailyDiff are therefore `src/content/articles/{mukhauta,dailydiff}.md` at `/work/mukhauta` and `/work/dailydiff`,
  not separate React pages. `Mukhauta.jsx`/`Mukhauta.css` are not created and `CaseStudy.jsx`/`CaseStudy.css` are removed in Task 4.
  Where Tasks 3 and 4 say otherwise, this wins. Both are also listed first on the Writing page.
- Demo video, result tables and diagrams are article parts any article can use.
- **Checkpoint in Task 2:** build the format on one article, show Shlok, and convert the rest after his yes.
- More résumé changes are coming; `/resume` and the PDF are updated now and again when he sends them.

## Review Focus

1. An old journal link with a trailing slash, query or unknown slug: lands on the article or on `/writing`, never an error. (Task 7)
2. A long code line, wide table or ASCII diagram on a 375px phone: scrolls inside its box; the page never scrolls sideways. (Task 2)
3. Opening an article directly, or by link before its chunk has loaded: full text, no blank page, no hydration error. (Task 2)
4. Repeated headings in one article: each contents link goes to its own heading. (Task 2)
5. Old `/work#enterprise-workforce-training-platform` links after the LMS stops being a flagship: still open that project. (Task 5)

---

### Task 1: Résumé facts and the test harness

**Files:**
- Create: `tests/content.test.mjs`, `tests/site.test.mjs`
- Modify: `package.json`, `public/static/Resume/Shlok_Bam_Resume.pdf`, `src/pages/{Resume,About,Home}.jsx`, `src/components/{Glance,WakeBoot}.jsx`, `src/content/{profile,journey}.js`, `src/lib/qa.js`, `scripts/prerender.mjs`

**Interfaces:**
- Produces: `npm test` (runs `node --test tests/content.test.mjs`) and `npm run test:site` (runs `node --test tests/site.test.mjs` against an existing `dist/`).

- [ ] **Step 1: Write failing tests.** `content.test.mjs`: no file under `src`, `scripts` or `v2/backend/*.py` contains `9.01`; `PROFILE.stats.cgpa === '9.11 / 10'`. `site.test.mjs`: every internal `href`/`src` in every `dist/**/*.html` resolves to a file or prerendered page; every `#id` link has that id on its target page; `dist/resume/index.html` contains `Mukhauta: Privacy Guardrail for AI Agents` and `9.11/10` and not `Project Completion Letter`.
- [ ] **Step 2:** `npm test` fails on `9.01`; `npm run test:site` fails on the résumé.
- [ ] **Step 3:** Copy `~/Resume/With Photo/Shlok_Bam_Resume.pdf` over the site's PDF. In `Resume.jsx` replace the LMS project with Mukhauta, word for word from the PDF (GitHub `https://github.com/shlokbam/mukhauta`; Blog has no link until Task 3), and match the two small wording changes in Experience and Leadership. Keep the January 2027 role. Change the CGPA everywhere; the `qa.js` answer drops "through the sixth semester".
- [ ] **Step 4:** `npm run build`, then both test commands pass.
- [ ] **Step 5:** Commit: `feat: new résumé, CGPA 9.11, first tests`.

### Task 2: Articles on the site

**Files:**
- Create: `src/content/articles/<slug>.md` (12), `scripts/articles.mjs`, `src/pages/Article.jsx`, `src/pages/Article.css`, `src/components/ArticleArt.jsx`
- Modify: `package.json`, `.gitignore`, `src/content/{writing,index,profile,projects}.js`, `src/routes.jsx`, `src/seo.js`, `src/pages/{Writing,Resume}.jsx`, `public/links/index.html`, `scripts/prerender.mjs`, tests

**Interfaces:**
- Consumes: the test commands from Task 1.
- Produces:
  - `scripts/articles.mjs` exports `renderArticle(md: string) => { parts: ({html: string} | {art: string, alt: string})[], headings: {id, text, level}[], minutes: number }` and, when run, writes `src/generated/articles/<slug>.json` (git-ignored). It runs first in `dev` and `build`.
  - Each `POSTS` item gains `slug` and `published` (`YYYY-MM-DD`), optional `repo`; `href` is `'/writing/' + slug`.
  - `PROFILE.links.journal` stays as a key (the backend reads it) with value `/writing`.

- [ ] **Step 1: Write failing tests.** `renderArticle('# A\n\n## B\n\n## B')` gives levels 2, 3, 3 and ids `a`, `b`, `b-2`; `![x](devops-hero)` becomes an `art` part; an unknown image name throws; a table is wrapped in `<div class="scroll">`; `<script>` inside inline code stays escaped. `POSTS.length === 12`, each with a `.md` file. Site test: 12 pages exist, each with its own `<title>`, one `<h1>`, a canonical URL, `BlogPosting` data with its date, and a sitemap entry; `journal-murex` appears nowhere in `dist` except inside the PDF.
- [ ] **Step 2:** Both commands fail.
- [ ] **Step 3:** Export the 12 articles from `~/Documents/Code/Journal/frontend/src/services/journalData.js`, taking the live version for the two that differ. Text unchanged.
- [ ] **Step 4:** Add `marked` as a dev dependency and write `renderArticle`. Body headings move down one level because the title is the `h1`.
- [ ] **Step 5:** `ArticleArt({ name, alt })` redraws the 13 drawings the articles use in this site's style: `devops-hero datalens-hero datalens-flow mockvue-hero mockvue-architecture eagle-lms-hero dailydiff-hero multiagent-hero inventory-hero agentic-hero mcp-hero langsmith-hero genai-hero`. Same words and numbers as the originals, no icon library.
- [ ] **Step 6:** `Article.jsx`: title, date, minutes, tag, contents list, body, GitHub link when `repo` is set, previous and next article, back to Writing. `routes.jsx` registers one route per post; its loader fetches the page and that article's JSON together, so hydration has the text.
- [ ] **Step 7:** Point every journal link at the new pages; remove "Open the journal"; `index.js` makes `writing[].url` and `links.blog` absolute.
- [ ] **Step 8:** Build; both test commands pass. In the browser at 1280px and 375px, light and dark: open the longest article (MockVue) directly and by link; no sideways page scroll, no console errors.
- [ ] **Step 9:** Commit: `feat: the 12 journal articles live on the site`.

### Task 3: Mukhauta page

**Files:**
- Create: `src/pages/Mukhauta.jsx`, `src/pages/Mukhauta.css`, `public/static/mukhauta/{demo.mp4,demo.webp,ask.webp,dashboard.webp}`, `public/og/mukhauta.jpg`
- Modify: `src/routes.jsx`, `src/seo.js`, `src/pages/Resume.jsx`, `scripts/prerender.mjs` (priority 0.8), `tests/site.test.mjs`

**Interfaces:**
- Produces: route `/work/mukhauta`.

- [ ] **Step 1: Write failing site tests.** The page contains `90.3%`, `77.9%`, `84.8%`, `67.2%`, `first run`, `after fixes`, `36 of 155`, `16 of 155`, `pip install`, and a link to `https://github.com/shlokbam/mukhauta`; it has one `<h1>`, and the video has a poster, controls and a text description.
- [ ] **Step 2:** `npm run test:site` fails.
- [ ] **Step 3:** Convert the README's images from `~/Documents/Code/mukhauta/assets` (`demo.gif` to a silent mp4 under 1 MB, plus its first frame). Crop `mukhauta-cover.png` to 1200×630 for the share card.
- [ ] **Step 4:** Build the page in this order: the problem; what you type against what the AI sees; the demo video; how it works; four stories of what went wrong (a fooled AI, our own score of 99% against 83.3% held out, ordinary words hidden as names, labels the AI took for a blank form), each supported by the README or RESULTS.md; results tables; limits; install and links. The video never autoplays under reduced motion.
- [ ] **Step 5:** Link the résumé page's Mukhauta "Blog" here. Build; tests pass; check both widths and both themes in the browser.
- [ ] **Step 6:** Commit: `feat: Mukhauta project page`.

### Task 4: DailyDiff page

**Files:**
- Modify: `src/pages/CaseStudy.jsx`, `src/pages/CaseStudy.css`, `src/seo.js`, `src/pages/Resume.jsx`, `src/pages/Article.jsx`, `src/content/writing.js`, `tests/site.test.mjs`

**Interfaces:**
- Consumes: `POSTS` items from Task 2. Produces: optional `POSTS[].update = { text, href }`, shown as a note above an article.

- [ ] **Step 1: Write failing site tests.** The page contains `Checker`, `Boss`, `Writer`, `28 December 2026`, `October 2026` and the live edition count; it does not contain `Gemini`, `Four agents` or `Curator`. The June article contains a link to `/work/dailydiff`.
- [ ] **Step 2:** `npm run test:site` fails.
- [ ] **Step 3:** Rewrite from DailyDiff's `docs/superpowers/specs/2026-12-23-multi-agent-team-design.md`, `README.md` and `docs/DETAILS.md`: the problem; the real 53 to 5 run of 21 December (labelled as the earlier pipeline); the new team and where work is sent back; proof by exact quote; what went wrong (the "penv" story, sources that never got a story in, the retired model of 19 October); the gate; October scores including the weak ones (2 of 5 injections got through, usefulness 0.49); limits. "22 to 4 calls" is described as the earlier pipeline; the team's limit is 20 calls a run.
- [ ] **Step 4:** Add the note to the June article and link the résumé page's DailyDiff "Blog" here.
- [ ] **Step 5:** Build; tests pass; browser check as in Task 3. Commit: `feat: DailyDiff page for the multi-agent team`.

### Task 5: Home, Work, assistant and MCP

**Files:**
- Modify: `src/content/{projects,index,now,skills}.js`, `src/pages/Work.jsx`, `src/components/{Flagships,WakeBoot}.jsx`, `src/lib/qa.js`, `scripts/prerender.mjs`, `v2/backend/{knowledge,main,mcp_server}.py`, `v2/backend/portfolio.snapshot.json`, `README.md`, `v2/README.md`, tests

**Interfaces:**
- Produces: optional `page` on a `PROJECTS` item (`/work/mukhauta`, `/work/dailydiff`), replacing the three hard-coded DailyDiff checks (`Flagships.jsx`, `index.js`, `mcp_server.py`).

- [ ] **Step 1: Write failing tests.** `PROJECTS` starts Mukhauta, DailyDiff, ResearchOS, PaisaWise, PromptVault; `portfolio()` gives Mukhauta `flagship: true` and page `https://shlokbam.in/work/mukhauta`; the LMS is present with `flagship: false`; Home links to both pages; `/work` still has id `enterprise-workforce-training-platform`.
- [ ] **Step 2:** Tests fail.
- [ ] **Step 3:** Add Mukhauta to the content, reorder, swap the LMS flagship card on Work for Mukhauta, and move the LMS into the project list. Update the December focus text and the prepared answers.
- [ ] **Step 4:** Backend: both case studies in the rules, sources and tool descriptions; "journal posts" become "articles on the site"; add `work/mukhauta` and article paths to `V2_PAGES` handling.
- [ ] **Step 5:** Build; all tests pass. Start the backend against the new snapshot; `get_project("mukhauta")`, `get_writing` and `/api/chat`'s knowledge text return the new links.
- [ ] **Step 6:** Commit: `feat: Mukhauta and DailyDiff lead the site, assistant and MCP server`.

### Task 6: Full check, then live

- [ ] **Step 1:** Clean build; `npm test`; `npm run test:site`; every external link answers; all pages at 1280px and 375px in both themes; Lighthouse on Home, one article and both project pages, compared with the live site.
- [ ] **Step 2:** Show Shlok the local site and list anything found. **Ask before pushing.** After a yes: push, open a PR, check the Vercel preview, merge when Shlok says so, and re-run the site tests' checks against `https://shlokbam.in`.
- [ ] **Step 3:** Give Shlok the two addresses for the résumé's "Blog" links and the current DailyDiff numbers to correct. When the new PDF is exported, copy it in, match `Resume.jsx`, test, commit.

### Task 7: The journal forwards, then goes

**Files:**
- Modify: `~/Documents/Code/Journal/frontend/vercel.json`, `~/Documents/Code/shlokbam/README.md` and `tools/data/*.json`, `tools/spec/content.json`

- [ ] **Step 1:** Only once Task 6 is live. `vercel.json` gets permanent redirects: `/journal/:slug` to `https://shlokbam.in/writing/:slug` for the 12 known slugs, everything else to `https://shlokbam.in/writing`.
- [ ] **Step 2:** **Ask before deploying.** Then check all 12 old addresses, one with a trailing slash, one with `?utm_source=x`, and one unknown slug.
- [ ] **Step 3:** Point the GitHub profile's links and résumé copy at the new site. Ask before pushing.
- [ ] **Step 4:** List what remains (Render backend, Neon database, repository) with what each holds. Shlok decides each deletion. The Vercel project stays, because it does the forwarding.
