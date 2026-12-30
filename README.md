# Niine to SalesHub: migration overview

A one-page project overview. All content is in `data/project.json`; the percentages are calculated from the task statuses.

## Update the page

1. In `data/project.json`, change a task's `status`: `todo`, `in_progress`, `in_review`, `in_qa` or `done`.
2. Set `updated` to the current time.
3. Run `npm test && npm run build`, and check `dist/index.html`.
4. Commit and push to `main`. Vercel then redeploys the page.

The page does not read Flux by itself. The tasks were copied from Flux project NSM on 30 December 2026.

## Change the timeline

Sprint dates are under `sprints`, and each task's `sprint` number decides which sprint counts it. The tests check that the sprints fill the whole plan.

The dates on this page follow the three-week plan (4 to 22 January 2027). The Flux tasks have the same dates.

## How progress is calculated

Every task counts the same. The percentage for each stage is set under `stages` in `data/project.json`.

`dist/index.html` is a single file, so it can also be uploaded to Flux Pages.

## Hide a module

Set `"hidden": true` on a module in `data/project.json` to keep it off the page and out of the percentage. Reports is hidden; its five tasks are still in Flux.
