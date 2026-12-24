# Build plan

Execute one phase at a time, in order. A phase is done only when every check under it passes.
Git: each phase is a GitHub milestone whose issues are worked one at a time with the **feature loop** in
`docs/GIT-WORKFLOW.md` (issue → `feature/` branch off `develop` → commits → PR → CI → merge). A phase ends with the
**release loop** (`release/v0.N.0` → `main`, which deploys; the owner approves that merge). Phase 0 is the exception:
its first commit goes straight to `main` to create the repo, then it sets up `develop`, CI, labels, milestones, the
issue backlog and branch protection.

```mermaid
flowchart LR
  P0[0 Repo + deploy] --> P1[1 Shell] --> P2[2 Home] --> P3[3 Education + Experience]
  P3 --> P4[4 Research] --> P5[5 Writing + Reading] --> P6[6 SEO, a11y, QA] --> P7[7 Content fill]
  P6 --> P8[8 Design refresh] --> P9[9 Redesign]
  P9 -.-> P7
```

Phase 7 (content fill) can run alongside any later phase. Phases 0 to 6 and 8 are finished and stay here as a record:
the screenshots, components and content files they name were replaced in Phase 9 (git history has them).

## Visual check (used by every phase from 1 on)

1. `npm run build && npm run preview` (serves http://localhost:4321).
2. In a second terminal: `npm run shots -- /<page>/` → `.shots/*.png`.
   First run only: `npx playwright install chromium` (or set `CHROMIUM_PATH` to an installed Chrome).
3. Read each `.shots/<page>-<theme>-<width>.png` and the file of the same name in `docs/design/screenshots/v3/`
   (index and reading notes: `docs/design/README.md`). Write down every difference in text, wrapping, spacing, type
   size, colour, alignment or missing element. Fix, re-shoot, repeat until nothing worth naming is left.
4. Cover light and dark at 1440 and light at 390. Open the expandable lists and the certificate pop-up, and try the
   Reading filters, by hand.
5. Put the before/after list in the PR description.

The Reading captures show 78 test books: compare the look, not the titles and counts. Writing, article pages and the
404 have no v3 capture (SPEC §5.5 and §5.7): check them against the type, colour and link rules of SPEC §3.1.

---

## Phase 0: repository and deploy (on the owner's Mac)

Prerequisites (check, install only what is missing, ask before installing):

| Tool | Check | Install |
|---|---|---|
| Node ≥ 22.23.4 (24 recommended) | `node -v` | `brew install node@24` or `nvm install 24` |
| GitHub CLI, logged in as UmmeKulsumTumpa | `gh auth status` | `brew install gh` then `gh auth login` (the owner runs the login herself) |

Steps:

1. `git init -b main` (skip if `.git` exists).
2. `npm ci && npm run build` must pass.
3. `git add -A && git commit -m "chore: scaffold site, spec, design reference"`.
4. `gh repo create UmmeKulsumTumpa.github.io --public --source=. --remote=origin --push`
   (the repo name must be exactly `<username>.github.io` for the site to live at the root URL).
5. Enable Pages with GitHub Actions as the source:
   `gh api -X POST repos/UmmeKulsumTumpa/UmmeKulsumTumpa.github.io/pages -f build_type=workflow`
   (if it answers that Pages already exists, use `-X PUT` with the same field).
6. `gh run watch` until the "Deploy to GitHub Pages" run is green.
7. Run the one-time setup in `docs/GIT-WORKFLOW.md`: `develop` as default branch, merge settings, CI (the first feature PR),
   labels, milestones, the issue backlog, branch protection, tag `v0.0.1`. Show the owner the backlog and wait for her OK.

Checks: the Actions run is green; https://ummekulsumtumpa.github.io shows the placeholder line; `develop` is the default branch;
`main` and `develop` reject direct pushes and require the CI check; every backlog issue exists with its labels and milestone;
release `v0.0.1` exists.

## Phase 1: shell (layout, background, dock, theme, motion, page head, 404)

Move from the design-time drafts (formerly `docs/reference/`, removed after Phase 6): `Base.astro`, `Dock.astro`, `PageHead.astro`, `ThemeToggle.tsx`,
`LocalTime.tsx`, all `styles/`. Write `src/components/Footer.astro`, `src/pages/404.astro`, `public/favicon.svg`.
Create empty-but-valid stubs for the other routes (`education`, `experience`, `research`, `writing`, `reading`)
using `Base` + `PageHead` only, so the dock links work.

Checks:
- Background matches `home-desktop-01.jpg` and `home-light-01.jpg` (image + grain, no CSS blur glows).
- Dock: order, hover magnification, tooltip, active dot, Email hidden < 520px; matches the dock in every screenshot.
- Theme toggle persists across reloads with no flash of the wrong theme.
- Page heads on all stub pages match `*-desktop-01.jpg` (path line, § label, serif title, ghost word, lead).
- `prefers-reduced-motion` (DevTools → Rendering) turns off entrances and drift.
- No inline `style=""`, no `<style>` in pages, no hex colour outside `tokens.css`: `grep -rnE "#[0-9a-fA-F]{3,8}\b" src --include='*.css' | grep -v tokens.css` prints nothing.

## Phase 2: Home

Replace the placeholder `src/pages/index.astro`. Components in `src/components/home/`: Hero, About (both drafted in
reference), Glimpse, TokenStrip, Contact. Styles: `src/styles/pages/home.css`.

Checks: visual check against `home-desktop-01…07`, `home-light-01`, `mobile-home-01…04`. In particular:
- Name on one line at 1375px; two lines on phones.
- About layout exactly as approved: facts aside + text, then off-the-clock 2×2 + portrait (equal height), then full-width quote.
- Glimpse is a bento on desktop and a numbered list under 640px.
- Glimpse numbers come from collections (course-project count, latest post, current book), not hard-coded.

## Phase 3: Education + Experience

`Timeline.astro` (reference) fed by `src/content/education.yaml` / `experience.yaml`, newest first.
Course-project archive as a React island (`src/islands/ProjectArchive.tsx`) fed by `course-projects.yaml`.
Experience selected projects + toolbox. Hackathons and awards on Education.

Checks: visual check against `education-desktop-01…05` and `experience-desktop-01…05`
(do **not** copy the glitch in `experience-desktop-04-projects-GLITCH.jpg`; see SPEC §5.3).
Filter pill counts equal the YAML counts. Adding a role to the YAML adds it to the page with no code change.

## Phase 4: Research

Interests, publications from `publications.yaml`, in progress, talks, collaborators.

Checks: visual check against `research-desktop-01…04`; "U. K. Tumpa" is bold in the author list.

## Phase 5: Writing + Reading

Writing list with featured card and tag filter island, post page `src/pages/writing/[...slug].astro`, `/rss.xml`.
Reading library with tabs + status island, book covers, paper/article rows, optional `/reading/<slug>/` notes pages.
Add one sample post and one sample reading entry marked `draft: true` to prove the pipeline, then delete them.

Checks: visual check against `writing-desktop-01…03`, `reading-desktop-01…04`, `reading-light-01-papers`,
`mobile-reading-light-01…02`. Drafts do not appear in `npm run build` output. `/rss.xml` validates.

## Phase 6: SEO, accessibility, performance, QA

Sitemap (`@astrojs/sitemap`), `robots.txt`, Open Graph image, per-page titles/descriptions.
Run Lighthouse (Chrome DevTools, mobile) on every page; keyboard-only pass; both themes at 1440 / 1024 / 390.

Checks: Lighthouse ≥ 95 in all four categories on Home; no console errors; every page passes the visual check at all three widths.

## Phase 7: content fill (with the owner)

Walk through SPEC §9 with the owner and replace every `[placeholder]`. Add `public/cv.pdf` when she provides it
(the CV icon then appears by itself; the portrait is already in `src/assets/`).

## Phase 8: design refresh (single batch)

Goal: redesign Home, Education, Experience and Research per the owner-approved design review: shorter page heads
without ghost words, the Home hero + News + site index, the timeline date rail, featured course projects,
placeholders hidden in production, motion that plays once (SPEC §3.4, §4, §5, §6). Writing, Reading and 404 only get the new page head.

Issue #119 (milestone `Phase 8: design refresh`, label `phase:8`). Release `v0.8.0`.

One-PR exception: the owner asked for a single batch, so this phase does not use one issue per row. The work runs in
parallel tracks on local worktree branches, merged into `feature/119-design-refresh`; one PR into `develop`, squash-merged
(see `docs/GIT-WORKFLOW.md` → Batch exception).

Checks (UI check instead of per-PR review):
- `npm run build` passes.
- Each refreshed page matches its `docs/design/screenshots/v2/` capture at 1440×900 (dark); the visual check lists every difference until none is worth naming.
- No console errors, no horizontal overflow and no visible `[placeholder]` text on Home, Education, Experience and Research in the production build.
- Light theme and phone width checked for anything broken; Writing, Reading and 404 look as before except the page head.

## Phase 9: redesign

Goal: rebuild the site to the redesign the owner approved in December 2026 (SPEC §1 to §6): new type and colours,
one narrow column, light on a first visit, no entrance motion, the content model in YAML, a Projects page.
Home, Research, Experience, Education and Projects are rebuilt; Writing, Reading, article pages and the 404 are only
brought into the new look.

Milestone `Phase 9: redesign`, label `phase:9`. Release `v0.9.0`. Normal feature loop: one issue, one branch, one PR.
The foundation merges first; the other issues then run in parallel worktrees, since each owns its own files.

| # | Issue | Builds |
|---|---|---|
| #128 | Foundation | fonts, tokens, still background, dock with Projects, footer, back-to-top, shared components, content model |
| #129 | Home | intro, publication, current research, news and honours (expandable), selected AI projects |
| #130 | Research | publication with method figure and BibTeX, current and other research, interests, people |
| #131 | Experience and Education | step timelines, skills table, honours and activities, certificate pop-up |
| #132 | Projects | new page: top projects, more AI and machine learning, software engineering |
| #138 | Writing, Reading, article pages, 404 | same type scale, hairlines and link rule; structure and features unchanged |
| #133 | Docs | SPEC, PLAN, design reference (`screenshots/v3/`), CLAUDE.md, README, commands, `public/og.png` |

Checks:
- `npm run check` and `npm run build` pass.
- Home, Research, Experience, Education and Projects pass the visual check against `docs/design/screenshots/v3/`
  at 1440 (light and dark) and 390, lists closed and opened, certificate pop-up opened.
- Each of those pages gets its text from `src/content/` (or `src/data/site.ts`): adding an entry needs no code change.
- No console errors, no horizontal overflow, no visible `[placeholder]` text and no dead links in the production build.
- Keyboard pass: tab order, visible focus, expand buttons, pop-up opens and closes.
- Old components, styles and content files of the rebuilt pages are gone.

To do after v0.9.0 (the owner asked to leave these for later):

| # | Work |
|---|---|
| #134 | One or two small parallax touches: subtle, off under reduced motion, text never fades while it can be read |
| #136 | Writing section: design and first posts |
| #135 | Reading section: built, one page from `src/content/books.xlsx` (SPEC §5.6). Left: the owner's books in that file |
