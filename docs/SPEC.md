# Personal website: product & design spec

Owner: Umme Kulsum Tumpa · Repo: `UmmeKulsumTumpa.github.io` · Live URL: https://ummekulsumtumpa.github.io

This is the source of truth for what to build. `docs/PLAN.md` says in what order.
The approved visual design (the December 2026 redesign, Phase 9) lives in two places:

- **Screenshots (in repo, open these first):** `docs/design/screenshots/v3/*.jpg`, captures of the approved prototype
  at 1440 and 390 wide, light and dark. Index and notes: `docs/design/README.md`. **Home, Research, Experience,
  Education, Projects and Reading must match these screenshots** (text, wrapping, spacing, type scale, colour); they
  are the visual acceptance test for those pages. The list on Reading changes, so its books may differ.
- **Interactive prototype:** a Design artifact on claude.ai, private to the owner. The repo does not hold its source.

If this spec and the screenshots disagree, **this spec wins**; ask the owner when unsure.

---

## 1. Goals

| Goal | Measure |
|---|---|
| A professor reading a PhD application sees who she is and what she studies in one screen | Home at 1440×900 shows name, role, the research line and the paper without scrolling |
| A lifetime CV she keeps adding to | New post / job / paper / project / book = one Markdown file, YAML entry or Excel row, no layout edits |
| Plain and professional, like the homepages of PhD students | One narrow column, small headings, one accent colour, hairlines between sections, no entrance motion |
| Free hosting | GitHub Pages via Actions |
| Fast & accessible | Lighthouse ≥ 95 (perf, a11y, best practices, SEO) on Home |

Non-goals: CMS, comments, analytics (can be added later), server code.

## 2. Stack & architecture

| Layer | Choice | Notes |
|---|---|---|
| Framework | **Astro 7** (static output) | Node ≥ 22.23.4 (CI uses 24) |
| Interactivity | **React 19 islands** via `@astrojs/react` | Only for the Writing tag filter. Other pages load no React |
| Language | TypeScript (strict) | |
| Content | Astro content collections (`src/content.config.ts`) | Markdown for prose, YAML for lists, one Excel file for the books (read at build time with `read-excel-file`) |
| Script | `src/scripts/motion.ts` | The only script outside the islands; today it runs the theme button (§3.5) and keeps an expand button in place when its list closes (§5) |
| Hosting | GitHub Pages, `.github/workflows/deploy.yml` | Pages source must be "GitHub Actions" |

```mermaid
flowchart LR
  MD["src/content/*.md · *.yaml · books.xlsx"] --> CC["content collections (zod schemas)"]
  CC --> P["src/pages/*.astro"]
  C["src/components/*.astro"] --> P
  I["src/islands/*.tsx (React)"] --> P
  S["src/styles/*.css"] --> L["src/layouts/Base.astro"]
  L --> P
  P --> B["astro build → dist/ (static HTML)"]
  B --> GA["GitHub Actions"] --> GP["GitHub Pages"]
```

### 2.1 Folder structure and separation of concerns (mandatory)

```
src/
  pages/        routes only; compose components; no <style>, no inline style=""
  layouts/      Base.astro: <head>, background, footer, back-to-top, dock, script
  components/   *.astro, markup only (props in, HTML out); no inline styles/scripts
                shared: Section, PageHead, Timeline, Expand, BadgeItem, Points, ActionLinks, Certificate, Figure,
                Inline, Icon, IconLinks, Dock, ThemeButton, Footer, BackToTop, ProseArticle
    figures/    the line drawings (inline SVG) that Figure.astro picks by name
    <page>/     parts used by one page only (research/, projects/, education/, …)
  islands/      *.tsx React components that need client JS; nothing else
  scripts/      motion.ts: browser behaviour; no DOM building
  lib/          helpers: inline.ts (text markup), ordered.ts (YAML order), placeholder.ts, authors.ts (the owner's
                name in author lists), icons.ts, figures.ts, posts.ts, books-file.ts (loads books.xlsx), genres.ts
                (genre order of Reading), reading.ts (its filters and rows)
  styles/
    tokens.css         colours, fonts, widths, section gaps (only place colour values live)
    base.css           reset + element defaults, the link rule
    utilities.css      .container .section .grid-2 .grid-3 .page-title .section-title .item-title .lead .small …
    components/*.css   one file per component (dock.css, expand.css, timeline.css, card.css, …)
    pages/*.css        one file per page (home.css, education.css, …)
    global.css         @import manifest only
  content/      all text & data (see §4)
  data/site.ts  name, role lines, Home introduction, links, dock order
  assets/       portrait.jpg, certificates/ (through Astro <Image>)
public/         bg/ (background images), grain.webp, favicon.svg, og.png, robots.txt, cv.pdf (when the owner adds it)
docs/           SPEC.md, PLAN.md, GIT-WORKFLOW.md, design/
```

Rules: class names are kebab-case and scoped by component prefix (`.dock-*`, `.expand-*`, `.badge-*`).
No colour literals outside `tokens.css`.
No `!important`. No CSS-in-JS. Islands use the same global classes.
Page text lives in `src/content/` and `src/data/site.ts`; a page holds its one-line lead, components only section titles and button labels.

## 3. Design system

### 3.1 Tokens (`src/styles/tokens.css`)

| Token | Light (first visit) | Dark | Use |
|---|---|---|---|
| `--bg` | `#f7f7f8` | `#0b0c0f` | page colour under the background image |
| `--text` | `#131418` | `#ececef` | headings, bold, the lead |
| `--body` | `#393b44` | `#c9cbd3` | running text, a step softer so bold stands out |
| `--muted` | `#4b4d56` | `#b1b4be` | small lines, dates, icons, neutral links |
| `--border` | `rgba(20, 20, 40, 0.15)` | `rgba(255, 255, 255, 0.13)` | hairlines, card and figure borders |
| `--accent` | `#5b32d6` | `#b9a6ff` | the one accent (see the rule below) |
| `--glass` | `rgba(255, 255, 255, 0.55)` | `rgba(255, 255, 255, 0.035)` | cards and figure frames |
| `--field` | `rgba(40, 30, 90, 0.07)` | `rgba(255, 255, 255, 0.07)` | badges, chips, avatars, code |
| `--panel` | `#ffffff` | `#14161c` | pop-ups, paper shapes in figures |

The `--fig-*` tokens colour the drawings, `--dock-*` the dock, tooltips and the back-to-top button.

**One colour and link rule, everywhere:**

| Looks like | Means |
|---|---|
| **Bold** (`<strong>`, weight 600, `--text`) | important |
| Accent with underline | a link inside a sentence |
| Accent alone | happening now (years and dot of a current timeline step), the "First author" tag, figures |
| Neutral, accent on hover | everything else: titles, action links, organisations, names. A small arrow marks an outside link with no other sign that it can be clicked |

Fonts (self-hosted with Astro's Fonts API, Google Fonts files): **Anek Latin** (`--sans`: headings, labels, interface)
and **Source Serif 4** (`--serif`: running text). No monospace, no capital labels.
Text in Bangla uses **Anek Bangla** (sans) and **Noto Serif Bengali** (serif), loaded only on `/reading/`. The
interface stays English: Bangla is for book titles, authors and notes, marked `lang="bn"`.

| Text | Size / line | Font |
|---|---|---|
| Page title (`.page-title`) | 30/36, weight 600 (26/31 at ≤ 760px) | sans |
| Section title (`.section-title`) | 18.5/25, weight 600, hairline under it | sans |
| Item title (`.item-title`) | 16/23, weight 600 (17/23 in timelines, 17.5/25 for the paper on Research) | sans |
| Lead (`.lead`) | 17.5/25, weight 500 (18.5/27 at ≤ 760px) | serif |
| Running text, list points | 15/23.5 | serif |
| Small lines (`.small`), badges, action links | 14 to 14.5 / 20 to 22, `--muted` | sans |
| Reading: book title, author, link, filters | 14.5/19 weight 600, 14/18, 13/17, 14/20 | sans |
| Reading: notes | 14/21 | serif |

Reading is smaller on purpose, so many books fit on a screen.

One column: `.container` is 948px wide at most with a gutter of `clamp(20px, 4vw, 24px)`, so text runs 900px.
Space above a section: 30px under a page head, 44px on Home and Research, 48px on Experience, Education and Projects.
Cards and figure frames: 1px `--border`, radius 14px and 10px, `--glass` fill.

### 3.2 Background (same on every page)

The owner explicitly approved this background: keep it identical across pages.

Fixed layer behind all content, built from pre-rendered high-resolution images (already in the repo):

| File | Size | Use |
|---|---|---|
| `public/bg/background-dark.avif` / `.webp` | 3840×2400 | dark theme, ≥1101px |
| `public/bg/background-dark-1920.webp` | 1920×1200 | dark theme, ≤1100px |
| `public/bg/background-light.avif` / `.webp` | 3840×2400 | light theme, ≥1101px |
| `public/bg/background-light-1920.webp` | 1920×1200 | light theme, ≤1100px |
| `public/grain.webp` | 128px tile, lossless | film grain overlay, opacity 0.6, both themes |

The images bake in three glows (violet top-left, slate right, deep violet bottom) on the page colour, so no CSS blur is needed.
Layers back to front: `body` background `var(--bg)` → `.bg-image` (`background-size: cover`, `image-set()` AVIF→WebP) → `.grain`.
**It stays completely still**: no drift, the content scrolls over it. Portrait screens show the lower-left part of
the image (`auto 200%`), so the violet glow sits top-left.
Implementation: `src/styles/components/background.css` + `src/layouts/Base.astro`.

Printing (`src/styles/print.css`): always light, without the dock, footer and buttons, and with every list open.
Compare against `docs/design/screenshots/v3/home-light-1440-view.jpg` and `home-dark-1440-view.jpg`.

### 3.3 Dock (navigation)

Floating glass pill, bottom-centre, fixed. Order: **Home, Education, Experience, Research, Projects, Writing, Reading** | Email, Theme.
macOS-style hover magnification (hovered 1.22×, neighbours 1.08×), tooltip label above, active page gets a dot + tint, `aria-current="page"`.
Hover effects apply only on devices that hover (`@media (hover: hover)`), so one tap navigates on touch screens; keyboard focus keeps them.
Under 520px: 42px items, no tooltips, Email hidden. On touch screens an item shrinks to 0.92× while pressed (off under reduced motion). No top nav bar anywhere.

**Back to top:** a round button in the same glass, fixed bottom right (above the dock at ≤ 760px), a link to `#top`.
It fades in between 260px and 420px of scrolling; browsers without scroll timelines always show it.

### 3.4 Motion

**No entrance, scroll or parallax motion.** The prototype's rising sections and the line that draws down a timeline
are left out on purpose; one or two small parallax touches are planned (#134) and will go in `src/scripts/motion.ts`.

What moves today: hover and focus transitions (dock, cards lift 3px, icon links, back-to-top), smooth scrolling
to anchors, and the certificate pop-up fading in over 0.18s. Reduced motion: §6.
Content is fully visible with JavaScript disabled.

### 3.5 Theme

**Light on a first visit** (`<html data-theme="light">` in the markup). The dock button (`ThemeButton.astro`, plain HTML; click in `motion.ts`) sets
`html[data-theme]` and saves to `localStorage`; an inline head script applies the saved theme before paint (no flash)
and again when Back restores a page from the browser's memory. Without JavaScript the site stays light and the button is hidden.

## 4. Content model (`src/content.config.ts`)

| Collection | Source | Shape |
|---|---|---|
| `writing` | `src/content/writing/*.md` | title, date, summary, tags[llm/engineering/notes/essays], featured, draft |
| `reading` | `src/content/books.xlsx` | one row per book: title, author?, status[read/in-progress/wish-list], type?, genre?, translated, translator?, link?, notes?, order (its place in the sheet) |
| `experience` | `src/content/experience.yaml` | one **step** per job or role: id, section[research/engineering], years, when[], current, title, org { name, url?, icon, place }, summary?, points[], links[], certificate? |
| `education` | `src/content/education.yaml` | the same step shape without `section`; one step per degree |
| `skills` | `src/content/skills.yaml` | Experience "Skills and tools" rows: id, area, text |
| `honours` | `src/content/honours.yaml` | id, group?[scholarship/award/certificate/activity] (its place on Education), icon, title, lines[], href?, certificate?, photo?, home? { position, title?, line } (lists it on Home) |
| `certifications` | `src/content/certifications.yaml` | certificate images and photos for the pop-up: id, title, issuer, date (as shown), image (in `src/assets/certificates/`), alt, source? { label, href } |
| `projects` | `src/content/projects.yaml` | id, section[top/ai/software], title, href, meta?, figure?, text?, points[], tags[], tools[], links[], more (behind "Show N more"), small (a name in "Smaller ones"), home? (text of the Home card) |
| `publications` | `src/content/publications.yaml` | id, title, href, authors[], venue, note? (e.g. "First author"), home (finding on Home), text (finding on Research), thumb?, figure?, links[], bibtex? |
| `research` | `src/content/research.yaml` | current research: id, title, figure?, homeMeta, home (Home), meta, text (Research) |
| `otherResearch` | `src/content/other-research.yaml` | id, title, meta, text |
| `interests` | `src/content/interests.yaml` | id, icon, title, text |
| `people` | `src/content/people.yaml` | advisor and collaborators: id, name, initials, href, role, affiliation, advisor |
| `news` | `src/content/news.yaml` | Home "News": id, date (as shown, e.g. "Jul 2026"), text |

- Files starting with `_` are templates and are ignored.
- **A YAML file is shown in the order it is written** (`getOrdered()` in `src/lib/ordered.ts`). Timelines, news and
  publications are newest first; a timeline is newest first within each section. Each step names its own
  organisation, so two roles at one company are two entries.
- Text fields may use the small markup of `src/lib/inline.ts`: `**bold**`, `[words](/research/)`, `{keep together}`.
  A bold link has the bold outside: `**[words](/research/)**`.
- `icon` and `figure` take names from `src/lib/icons.ts` and `src/lib/figures.ts`; an unknown name fails the build.
  So do an `id` used twice in one file, an entry without an `id` and a YAML mistake.
- A YAML file with nothing to list must contain `[]`. With only comments left in it, the build stops.
- **All books come from one Excel file**, `src/content/books.xlsx`, sheet "Books", read at build time by
  `src/lib/books-file.ts`; there is no conversion step. Columns are found by their header: Title, Author, Status
  (Read / In progress / Wish list), Type, Genre, Translated (yes or empty), Translator, My notes, Link. All nine must be there; only Title and Status must be
  filled in, and other columns are ignored. A mistake (no title, an unknown status, a link that is not http(s), a cell
  Excel turned into a date, the same title and author twice) stops the build and names the row. Text is shown as typed:
  [square brackets] are not placeholders here. Notes may use the small markup of `src/lib/inline.ts` and line breaks.
- A book can have several genres, separated by commas ("Science fiction, Novel"); it is listed under each of them.
- The genre order is in `src/lib/genres.ts`. A genre that is not in it needs no code change (up to 30 genres in all):
  it appears by itself at the end of Fiction or Non-fiction, by the book's Type, which must then be one of the two.
  "Other" counts as no genre: the book shows under Read, and under its group when the Type names one.
- `[Bracketed text]` is placeholder content the owner will fill in. Keep it in the content files and never invent
  replacements. **Production builds hide placeholders; `npm run dev` shows them** (`src/lib/placeholder.ts`; no ad-hoc
  regexes): an item with no words left without its placeholders is not rendered, a placeholder inside a string is removed
  with one neighbouring separator (", ", " · " or " → "), a link whose words or address are a placeholder is not a
  link, and a section whose items are all placeholders is not rendered.

## 5. Pages

All pages: `Base` layout, shared background, dock, back-to-top button and footer. The footer is one line under a
hairline: "© year name" on the left, the icon links on the right, with 118px below it so the dock never covers it.
On pages shorter than the viewport (the 404) the footer sits at the bottom of the viewport.

Page heads (every page but Home): the title as `h1` and a one-sentence lead, which is also the meta description.
Nothing else: no breadcrumb, label or large word.

Shared pieces:

- **Icon links** (`IconLinks.astro`): Email, CV, Google Scholar, GitHub, LinkedIn, each with an `aria-label` and a
  tooltip. Under the portrait on Home and in every footer. **The CV icon appears only when `public/cv.pdf` exists.**
- **Expandable lists** (`Expand.astro`): the first items, then the rest, then the button. **The button sits below
  the full list**, so opening adds items above it and closing brings it back up; `motion.ts` keeps it where the
  reader clicked. It is a `<details>`, so it works without JavaScript. With `scroll`, the extra items open in a box
  at most 340px tall that scrolls by itself (News and Honours), so a long list does not make the page longer.
- **Certificates** (`Certificate.astro`) open in a pop-up over the page ("See the certificate"): the image from
  `src/assets/certificates/`, a caption (title, issuer, date) and Close. Esc or a click outside closes it too.
  Nothing links to an outside site for a certificate. A photo of an honour opens the same way ("See the photo", on
  Education and Home), with its source linked in the caption.
- **Figures** (`Figure.astro`): line drawings in theme colours; some have a simpler version for phones.

### 5.1 Home `/` (screenshots `v3/home-*`)

1. **Intro:** name (`h1`), the two role lines (`site.tagline`), the introduction (`site.intro`, one paragraph per
   entry, the `lead` one larger) and, on the right, the portrait (190×237, `src/assets/portrait.jpg` through Astro
   `<Image>`) with the icon links under it. Phones: a 96×120 portrait left of the name, then the text, then the icons.
2. **Publication:** from `publications.yaml`: thumbnail drawing on the left; title (links to the paper), authors with
   "U. K. Tumpa" bold, venue in italics, the `home` finding, action links (its `links`, then "Method and BibTeX" to Research,
   naming only what the paper has there).
3. **Current research:** `research.yaml` in two columns: drawing, title, `homeMeta`, `home`.
4. **News** (wider) beside **Honours:** News shows the first six lines of `news.yaml` (date, text), the rest under
   "Earlier news". Honours shows the `honours.yaml` entries that have `home`, by `position`: the first five, the rest
   under "More honours". Both use the scroll box.
5. **Selected AI projects:** the projects that have `home`, three columns: drawing, title (links to the code), text.
   Phones leave out these drawings.

### 5.2 Education `/education/` (screenshots `v3/education-*`)

**Degrees:** a timeline of `education.yaml`, newest first. A step has the years in bold (accent when `current`) with
the `when` lines under them in a right-aligned column, a dot on a vertical line (filled accent with a ring when
current, hollow otherwise), then the title, the organisation line (icon, name, place), summary and points.
On phones the line moves to the left edge and years and `when` share one line above the title.

**Honours and activities:** `honours.yaml` by `group`: Scholarships and Awards side by side, then Certificates, then
Hackathons and problem solving, each as badge items (icon, title, lines) in two columns. An entry with `certificate`
ends with "See the certificate", one with `photo` with "See the photo".

### 5.3 Experience `/experience/` (screenshots `v3/experience-*`, `v3/experience-light-1440-certificate`)

Two timelines in the same style as Education, from `experience.yaml` by `section`: **Research and AI**, then
**Software engineering**. A step may also have action links and a certificate link after its summary.
Then **Skills and tools:** `skills.yaml` as rows of area (bold, 200px column) and text, with hairlines between.

### 5.4 Research `/research/` (screenshots `v3/research-*`)

**Publication** ("Publications" once there are two): title (links to the paper), authors with "U. K. Tumpa" bold, venue in italics with the `note` tag
("First author"), the `text` finding, the method figure at full width (a thumbnail on phones), action links (its
`links`, then Google Scholar) and the BibTeX entry in a closed `<details>`.
**Current research:** two columns: drawing, title, `meta`, `text`. **Other research:** `other-research.yaml`, two
columns. **Interests:** three columns: icon badge, title, one line. **Advisor and collaborators:** `people.yaml` in two
columns: round avatar with initials (darker for the advisor), name (links out), role, affiliation.

### 5.5 Writing `/writing/` and `/writing/<slug>/`

Only restyled for now (shared type, colours and link rule; #138); its own design comes with #136.
Page head with an RSS link. Featured post card (the newest `featured: true` post; none without one), then "All posts"
with tag filter pills (React island) over rows of date, title, summary, tags and reading time (words / 220, rounded
up). Drafts are hidden in production builds. "First post coming soon." when there are no posts. Post page: back link,
date, tags, reading time, `.prose` styles, previous/next. `/rss.xml` (`@astrojs/rss`).

### 5.6 Reading `/reading/` (screenshots `v3/reading-*`)

One page, books only: the page head with a quotation instead of a lead (Bertrand Russell, from a book on the list), then a 200px sidebar with the filters on the left and a table on the right.

- **Filters:** one group of radio buttons: Read, In progress, Wish list, then "Read, by genre" with Non-fiction and
  Fiction and their genres in the owner's order, and last "Translations": books from another language, which also stay
  in their own genre. These show only books that are read. Every line has its count. A genre without a book is
  not shown; an empty status says "Nothing here yet."
- **Table:** two columns, the same for every filter: "Book" (title, author, then in small type the translator and the
  link to the book's page) and "My notes". The page has the order of the sheet; the owner puts non-fiction first, then
  foreign classics, then Bangla. A translation has its title and author in English and the translator in Bangla. Every
  filter shows its whole list, without a "Show all" button. "The list is on its way." when there are no books.
- **Sidebar and short lists** stay in view while the page scrolls. A sidebar longer than the window scrolls by itself,
  and in windows lower than 680px it moves with the page. In print the sidebar is left out.
- **Phones (≤ 760px):** the filters sit above the list as wrapped rows and each book is one block.
- **No JavaScript:** filtering is CSS only (`:has()` on the radio buttons). Browsers without `:has()` get the whole
  list without the sidebar.

### 5.7 404

A page head: "Lost in context." and a link to the home page. Restyled with Writing and Reading (#138).

### 5.8 Projects `/projects/` (screenshots `v3/projects-*`)

Its own page and dock item, from `projects.yaml` by `section`, three cards per row (one per row on phones).

- **Top projects:** cards with an accent-tinted border: drawing, title, `meta`, points, chips (`tags` stronger than
  `tools`), action links with the GitHub mark on GitHub links.
- **More AI and machine learning** and **Software engineering:** plain cards: title, `meta`, text, action links.
  Entries with `more` open under a centred "Show N more" button (N is counted). Entries with `small` are only names
  in a "Smaller ones:" row at the end of the opened part.

A card lifts 3px on hover. A card without action links carries the outside-link arrow on its title.

## 6. Responsive & accessibility

- One layout breakpoint for the redesigned pages: **760px**. Below it every grid is one column, timelines move
  their line to the left edge, figures switch to their phone version and the Reading filters move above the list.
  Also: 520px (dock), 1100px (smaller background file). Writing and article pages also use 640px until they are
  redesigned.
- Semantic landmarks (`header`, `main`, `nav`, `section` with `aria-labelledby`, `footer`), one `h1` per page.
- Contrast AA in both themes; a link inside a sentence is underlined, so colour is never the only sign (WCAG 1.4.1).
- Visible focus ring (3px accent); all interactive controls are real `<a>`/`<button>`/`<summary>`/`<input>`.
- Touch targets on phones: 44px or more for controls that stand alone (`.tap-target`, the filters of Writing and
  Reading, icon links at 48px); as in the prototype, dock items and action links are 42px and expand buttons 40px.
- Only the theme button and the Writing filter need JavaScript. Lists open with `<details>`, the certificate pop-up
  is the native Popover API, the Reading filters are CSS (§5.6), and without scripts Writing shows every post.
- `prefers-reduced-motion`: no smooth scrolling, no dock or back-to-top transition, no card lift, no pop-up animation.

## 7. Performance & SEO

- Ship zero JS except islands + `motion.ts`; islands use `client:visible` / `client:idle`. React loads only on Writing.
- Fonts: self-hosted with Astro's Fonts API (Google Fonts files), `display: swap`, preloaded (the Bangla fonts are not, and load only on `/reading/`). Images: Astro `<Image>` for the portrait and the certificates.
- `<title>`, meta description, canonical, Open Graph per page; one shared preview card, `public/og.png` (1200×630, the Home intro in the light theme); `@astrojs/sitemap`; `robots.txt`; favicon.svg.

## 8. Acceptance (whole site)

- `npm run check` and `npm run build` pass with no type or content-schema errors.
- Home, Research, Experience, Education, Projects and Reading match `docs/design/screenshots/v3/` at 1440 (light and
  dark) and 390 (light): same text, wrapping, spacing, type and colour (on Reading the books themselves differ). Check
  with `npm run shots`, which writes files with the same names (see `docs/PLAN.md` → Visual check), and open the
  expandable lists and the certificate pop-up and try the Reading filters by hand.
- No console errors, no horizontal overflow and no visible `[placeholder]` text in the production build.
- Adding an entry to a YAML file, a row to `src/content/books.xlsx`, or `src/content/writing/my-post.md`, and
  releasing it publishes it with no code changes.
- Lighthouse ≥ 95 on Home (mobile).

## 9. Open (owner to fill or decide)

`public/cv.pdf` (the CV icon appears once it is there), first posts and the Writing design (#136), the owner's notes on her books, a small parallax effect (#134).
