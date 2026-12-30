// Every percentage on the page comes from here. Each task counts the same.
export function progressOf(tasks, stages) {
  const counts = Object.fromEntries(Object.keys(stages).map((s) => [s, 0]));
  let sum = 0;
  for (const t of tasks) {
    if (!Object.hasOwn(stages, t.status)) throw new Error(`${t.key}: unknown status "${t.status}". Use one of: ${Object.keys(stages).join(", ")}`);
    counts[t.status]++;
    sum += stages[t.status].pct;
  }
  return { pct: tasks.length ? Math.round(sum / tasks.length) : 0, counts, total: tasks.length };
}

export function workingDays(from, to, holidays = []) {
  const out = [];
  for (let d = new Date(`${from}T00:00:00Z`), end = new Date(`${to}T00:00:00Z`); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    if (d.getUTCDay() % 6 !== 0 && !holidays.includes(iso)) out.push(iso);
  }
  return out;
}

// The date ranges an area is worked on. Sprints that follow each other become one range.
export function sprintRuns(tasks, sprints) {
  const runs = [];
  let prev = -2;
  sprints.forEach((s, i) => {
    if (!tasks.some((t) => t.sprint === s.id)) return;
    if (i === prev + 1) runs.at(-1).end = s.end;
    else runs.push({ start: s.start, end: s.end });
    prev = i;
  });
  return runs;
}
