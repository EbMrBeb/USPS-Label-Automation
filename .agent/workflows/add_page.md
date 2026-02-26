---
description: How to add a new page to the application
---
1.  Create a new directory in `app/` with the desired route name (e.g., `app/inventory`).
2.  Create a `page.tsx` file inside that directory using `write_to_file`.
3.  Implement the React component for the page, ensuring it uses `'use client'` if it has interactivity.
4.  Add a link to the new page in the main navigation or dashboard (e.g., in `app/page.tsx`).
