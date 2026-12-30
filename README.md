# Niine to SalesHub: migration overview

A one-page project overview. All content is in `data/project.json`; the percentages are calculated from the task statuses.

## Update the page

1. In `data/project.json`, change a task's `status`: `todo`, `in_progress`, `in_review`, `in_qa` or `done`.
2. Set `updated` to the current time.
3. Run `npm test && npm run build`, and check `dist/index.html`.
4. Commit and push. If the repo is connected to Vercel, that redeploys the page.

The page does not read Flux by itself. The tasks were copied from Flux project NSM on 30 December 2026.

## How progress is calculated

Every task counts the same. The percentage for each stage is set under `stages` in `data/project.json`.

`dist/index.html` is a single file, so it can also be uploaded to Flux Pages.
