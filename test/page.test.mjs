import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { progressOf, workingDays } from "../src/progress.mjs";
import { render } from "../src/render.mjs";

const load = () => JSON.parse(readFileSync(new URL("../data/project.json", import.meta.url), "utf8"));
const css = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("progress is the average of the task stages", () => {
  const { stages } = load();
  const p = progressOf([{ status: "done" }, { status: "in_review" }, { status: "in_progress" }, { status: "todo" }], stages);
  assert.equal(p.pct, 50);
  assert.equal(p.counts.done, 1);
  assert.equal(progressOf([], stages).pct, 0);
});
test("a misspelt status stops the build", () => {
  assert.throws(() => progressOf([{ key: "NSM-1", status: "finished" }], load().stages), /NSM-1: unknown status/);
});
test("working days skip weekends and holidays", () => {
  assert.deepEqual(workingDays("2027-01-22", "2027-01-27", ["2027-01-26"]), ["2027-01-22", "2027-01-25", "2027-01-27"]);
});
test("task keys are unique, and all dates fall on working days", () => {
  const d = load();
  const keys = d.areas.flatMap((a) => a.tasks.map((t) => t.key));
  assert.equal(new Set(keys).size, keys.length);
  const days = workingDays(d.start, d.areas.at(-1).end, d.holidays);
  for (const x of [d.target, ...d.areas.flatMap((a) => [a.start, a.end, a.demo])]) assert.ok(days.includes(x), x);
});
test("changing a status changes the page, and text is escaped", () => {
  const d = load();
  d.areas[0].tasks.forEach((t) => (t.status = "done"));
  d.areas[0].tasks[0].title = "<script>x</script>";
  const html = render(d, css);
  assert.match(html, /6 of 6 done/);
  assert.match(html, /<strong>100%<\/strong>/);
  assert.ok(!html.includes("<script>x"));
});
