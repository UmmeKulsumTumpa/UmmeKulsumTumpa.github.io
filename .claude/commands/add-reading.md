---
description: Add a book to the reading list
argument-hint: <title>
---
Add "$ARGUMENTS" to the reading list, `src/content/reading/books.xlsx`.

1. Ask me for the author, the status (Read, In progress or Wish list), the genre, whether it is a translation, and optionally a link, a cover picture and my notes. Never write notes for me.
2. For a translation write the title and author in English and the translator in Bangla. Ask me where in the list it belongs, then add one row there in the "Books" sheet with Python and openpyxl (`python3 -m venv` in a temporary folder when openpyxl is missing). Several genres go in one cell, separated by commas. Each must be one from the "Lists" sheet; for a new one, add it there
   and fill in the Type too (Fiction or Non-fiction). Leave the other rows, sheets and dropdowns as they are.
3. A cover goes to `src/assets/covers/` (WebP, 180px wide), its file name in the column Cover.
4. Run `npm run build` (it names the row when something is wrong) and show me the book on `/reading/`.
