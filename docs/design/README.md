# Design reference

The redesign the owner approved in December 2026, captured from the prototype. **Build to match the screenshots.**
Read `../SPEC.md` for the rules behind them; when a screenshot and the spec disagree, the spec wins.

`screenshots/v3/` is the acceptance reference for **Home, Research, Experience, Education, Projects and Reading**.
Writing, article pages and the 404 page have no capture: they are only restyled for now (SPEC §5.5 and §5.7), and
Writing gets its own design later (#136). The earlier design (v1 and v2 captures, prototype sources) is in git history
before v0.9.0.

## Screenshot index (`screenshots/v3/`)

File names are `<page>-<theme>-<width>.jpg`. Every page has `-light-1440`, `-dark-1440` and `-light-390`: the whole
page at that width.

| File | What it shows |
|---|---|
| `home-*` | Intro (name, two role lines, portrait, four paragraphs, icon links), Publication, Current research, News beside Honours, Selected AI projects, footer |
| `home-light-1440-view.jpg`, `home-dark-1440-view.jpg` | Home as a visitor first sees it at 1440×900: the background and the dock exactly as in a browser |
| `home-light-1440-lists-open.jpg` | News and Honours with "Earlier news" and "More honours" opened: the buttons sit below the full lists |
| `research-*` | Publication with the method figure, links and BibTeX (closed), Current research, Other research, Interests, Advisor and collaborators |
| `experience-*` | Research and AI, Software engineering (two timelines), Skills and tools |
| `experience-light-1440-certificate.jpg` | The certificate pop-up, opened with "See the certificate" (1440×900) |
| `education-*` | Degrees (timeline), Honours and activities: Scholarships, Awards, Certificates, Hackathons and problem solving |
| `projects-*` | Top projects, More AI and machine learning, Software engineering, with "Show N more" closed |
| `reading-*` | Filters with their counts (sidebar, or rows above the list at 390) and the table with Book and My notes, "Show all N books" closed |

## How to read them

- Captured at 1440×900 and 390×844 with reduced motion, so nothing is mid-animation. The prototype's scroll effects
  are not part of the build (#134).
- In a browser the background stays still while the page scrolls over it. A whole-page capture cannot show that, so
  the background is stretched over the page height. The two `-view` captures show it as it really looks.
- The dock and the back-to-top button are fixed to the screen. Whole-page captures draw them once, where they sit
  when the page is scrolled to its end. On the site the button stays hidden until the page has been scrolled a little.
- The Reading captures were taken with 78 test books. The books on the site come from `src/content/books.xlsx`, which
  is empty until the owner's list is in, so compare the look, not the titles and counts.
- The CV icon is in every capture. The site shows it only when `public/cv.pdf` exists (SPEC §5).
- Widths between the two have no capture. The layout changes once, at 760px: wider screens follow the 1440
  captures, narrower ones the 390 captures.

## How to use them

1. Before building or changing a page, open its captures (Claude Code: use the Read tool on each `.jpg`; it renders images).
2. Build the page.
3. Run `npm run build && npm run preview`, then `npm run shots -- /<page>/` (writes `.shots/`).
4. Read each `.shots/<page>-<theme>-<width>.png` next to the v3 file of the same name and list every visible
   difference (text, wrapping, spacing, type size, colour, alignment, missing element). Fix them, re-shoot, repeat
   until there are none worth naming. Check the opened lists, the pop-up and the Reading filters by hand in the
   preview.
