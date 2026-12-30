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
test("the plan is 15 working days, and the sprints fill it with no gap or overlap", () => {
  const d = load();
  const plan = workingDays(d.start, d.target, d.holidays);
  assert.equal(plan.length, 15);
  assert.deepEqual(d.sprints.flatMap((s) => workingDays(s.start, s.end, d.holidays)), plan);
});
test("task keys are unique, and every task is in a sprint", () => {
  const d = load();
  const tasks = d.areas.flatMap((a) => a.tasks);
  assert.equal(tasks.length, 51);
  assert.equal(new Set(tasks.map((t) => t.key)).size, 51);
  for (const t of tasks) assert.ok(d.sprints.some((s) => s.id === t.sprint), t.key);
  for (const a of d.areas.filter((a) => a.sprint)) assert.ok(a.tasks.length && a.tasks.every((t) => t.sprint === a.sprint), a.name);
  assert.equal(d.areas.find((a) => a.name === "Master data (MDM)").sprint, 1);
});
test("changing a status changes the page, and text is escaped", () => {
  const d = load();
  d.areas[0].tasks.forEach((t) => (t.status = "done"));
  d.areas[0].tasks[0].title = "<script>x</script>";
  const html = render(d, css);
  assert.match(html, /4 of 4 done/);
  assert.match(html, /<strong>100%<\/strong>/);
  assert.equal(html.match(/<i class="c-/g).length, 46);
  assert.ok(!html.includes("<script>x"));
});
test("hidden modules and the app names stay off the page", () => {
  const html = render(load(), css);
  assert.doesNotMatch(html, /SFAI|Supervisor app|distributor portal|reports?\b|Redshift/i);
  assert.match(html, /0 of 46/);
});
