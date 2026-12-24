# ummekulsumtumpa.github.io

Personal website of **Umme Kulsum Tumpa**, software engineer and LLM researcher.
Live at https://ummekulsumtumpa.github.io

Built with [Astro](https://astro.build) + React islands, content in Markdown/YAML and one Excel file (books), deployed to GitHub Pages by GitHub Actions on every push to `main`.

## Run locally

```sh
nvm use            # Node 24 (see .nvmrc)
npm ci
npm run dev        # http://localhost:4321
```

## Add content (no code needed)

| To add | Do this |
|---|---|
| Blog post | copy `src/content/writing/_template.md` to a new `.md` file |
| Book | add a row to the sheet "Books" in `src/content/reading/books.xlsx`, where the book should show on the page; only Title and Status (Read / In progress / Wish list) are required |
| Cover of a book | put the picture (JPG, PNG or WebP) in `src/assets/covers/` and its file name in the column Cover; without one the page shows the first letter of the title |
| Job or role | add a step to `src/content/experience/experience.yaml` (newest first within its section) |
| Degree | add a step to `src/content/education/education.yaml` (newest first) |
| Paper | edit `src/content/research/publications.yaml` |
| Current or other research, interest, collaborator | edit `research.yaml`, `other-research.yaml`, `interests.yaml`, `people.yaml` in `src/content/research/` |
| Project | edit `src/content/projects/projects.yaml` (`home:` also shows it on Home) |
| News line | add it at the top of `src/content/home/news.yaml` |
| Honour, award, hackathon | edit `src/content/education/honours.yaml` (`home:` also lists it on Home) |
| Certificate | put the image in `src/assets/certificates/`, add it to `src/content/education/certifications.yaml`, then name its id with `certificate:` in `honours.yaml` or `experience.yaml` |
| Skill | edit `src/content/experience/skills.yaml` |
| Introduction on Home, links | edit `src/data/site.ts` |
| CV | add `public/cv.pdf`; the CV icon then appears by itself |

Each page has its own folder in `src/content/`: `home`, `research`, `experience`, `education`, `projects`, `reading`, `writing`.
Each YAML file starts with a comment that explains its fields. A list is shown in the order it is written.
In `books.xlsx` keep the column headers (Title, Author, Status, Type, Genre, Translated, Translator, My notes, Link, Cover): they are how the site finds
the columns. A book with several genres has them in one cell,
separated by commas. Reading shows the books in the order of the rows. A mistake stops the build and names the row.

Open a PR into `develop`; the site updates when `develop` is released to `main`.
