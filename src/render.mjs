import { progressOf, sprintRuns, workingDays } from "./progress.mjs";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmt = (iso, o) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o }).format(new Date(`${iso}T00:00:00Z`));
const short = (iso) => fmt(iso, { day: "numeric", month: "short" });
const ICONS = {
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/>',
  tag: '<path d="M3 3h8l10 10-8 8L3 11z"/><path d="M7.5 7.5h.01"/>',
  ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M14 7v10"/>',
  database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  truck: '<path d="M2 5h12v12H2zM14 9h4l4 4v4h-8"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  flag: '<path d="M5 22V3h14l-3 5 3 5H5"/>',
  chart: '<path d="M3 3v18h18"/><path d="M8 17v-4M13 17V7M18 17v-7"/>',
};

export function render(d, css) {
  const all = d.areas.flatMap((a) => a.tasks);
  const total = progressOf(all, d.stages);
  const last = d.after.end;
  const days = workingDays(d.start, last, d.holidays);
  const n = days.length;
  const at = (iso) => days.indexOf(iso);
  const planDays = workingDays(d.start, d.target, d.holidays);
  const updated = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata", hour12: true }).format(new Date(d.updated));
  const summary = (p) =>
    [`${p.counts.done} of ${p.total} done`, ...["in_qa", "in_review", "in_progress"].filter((s) => p.counts[s]).map((s) => `${p.counts[s]} ${d.stages[s].label.toLowerCase()}`)].join(" · ");
  const bar = (pct) => `<span class="bar"><i style="width:${pct}%"></i></span>`;

  const areas = d.areas
    .map((a) => {
      const p = progressOf(a.tasks, d.stages);
      return `<details class="card area"><summary><span class="icon"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[a.icon]}</svg></span>
<span class="grow"><b>${esc(a.name)}</b><small>${summary(p)} · counts for ${Math.round((p.total / total.total) * 100)}% of the total</small></span>${bar(p.pct)}<strong>${p.pct}%</strong><span class="chev" aria-hidden="true"></span></summary>
<ul>${a.tasks.map((t) => `<li><code>${esc(t.key)}</code><span>${esc(t.title)}</span><small>Sprint ${t.sprint} · Owner: ${esc(t.owner)}</small><em class="s-${t.status}">${esc(d.stages[t.status].label)}</em></li>`).join("")}</ul></details>`;
    })
    .join("\n");

  const weeks = days.map((x, i) => ({ x, i })).filter(({ x, i }) => i === 0 || fmt(x, { weekday: "short" }) === "Mon");
  const place = (from, to) => `left:${(at(from) / n) * 100}%;width:${((at(to) + 1 - at(from)) / n) * 100}%`;
  const row = (name, note, track) => `<div class="row"><div><b>${esc(name)}</b><small>${esc(note)}</small></div><div class="track">${track}</div></div>`;
  const dots = d.sprints.map((s) => `<span class="dot" style="left:${((at(s.end) + 0.5) / n) * 100}%"></span>`).join("");
  const rows =
    d.areas
      .map((a, i) => {
        const bars = sprintRuns(a.tasks, d.sprints).map((r) => `<span class="span" style="${place(r.start, r.end)}"></span>`).join("");
        return row(a.name, a.note, bars + (i === d.areas.length - 1 ? dots : ""));
      })
      .join("") + row(d.after.name, d.after.note, `<span class="span after" style="${place(d.after.start, d.after.end)}"></span>`);
  const next = d.sprints.find((s) => all.some((t) => t.sprint === s.id && t.status !== "done")) ?? d.sprints.at(-1);

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Niine to SalesHub: migration overview</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono&display=swap">
<style>${css}</style></head><body>
<header><span class="brand"><i></i>Niine → SalesHub</span><span class="mono upd">Updated ${esc(updated)}</span>
<nav><a href="#overview" class="on">Overview</a><a href="#progress">Progress</a><a href="#timeline">Timeline</a><a href="#open">To confirm</a><button id="theme" type="button">Light</button></nav></header>
<main>
<section id="overview"><div class="hero card"><div><p class="mono eyebrow">Niine · SFA and DMS</p><h1>Moving Niine<br>from ChannelKart<br>to <em>SalesHub</em></h1>
<p class="lead">Niine's field sales app, masters, ordering, invoicing, schemes, claims and reports run on our older <b>ChannelKart</b> platform today. This plan moves them to <b>SalesHub</b> in three weeks. The apps stay the same: a <b>proxy</b> sends their ChannelKart calls to SalesHub.</p>
<p class="mono people">Owner: ${esc(d.owner)} · Team: ${esc(d.team)}</p></div>
<div class="score"><div class="big">${total.pct}<sup>%</sup></div><p class="mono">Complete</p>${bar(total.pct)}<span class="pill" id="day">Starts ${short(d.start)} · target ${short(d.target)}</span></div></div>
<div class="tiles"><div class="card"><b>${total.counts.done}</b><p>tasks done</p></div><div class="card"><b>${total.counts.in_review + total.counts.in_qa}</b><p>tasks built, waiting for review or testing</p></div><div class="card hot"><b>${short(next.end)}</b><p>next demo: ${esc(next.name)}</p></div><div class="card"><b>${total.total}</b><p>tasks in the plan</p></div></div></section>
<section id="progress"><h2>Progress</h2><p class="sub">Each task counts the same. ${Object.values(d.stages).map((s) => `${s.label} is ${s.pct}%`).join(", ")}.</p>
<div class="tools"><span>Open an area to see its tasks.</span><button id="all" type="button">Open all</button></div>
${areas}</section>
<section id="timeline"><h2>${planDays.length} working days, four demos</h2><p class="sub">Monday to Friday from ${fmt(d.start, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}. The build is done by ${fmt(d.target, { day: "numeric", month: "long" })}; the side-by-side run follows.</p>
<div class="card scroll"><div class="chart"><div class="row head"><div></div><div class="track">${weeks.map(({ x, i }) => `<span class="mono" style="left:${(i / n) * 100}%">${short(x)}</span>`).join("")}</div></div>${rows}
<div class="overlay"><span class="target" style="left:${((at(d.target) + 1) / n) * 100}%"></span></div></div>
<p class="legend"><span><i class="l-work"></i>Planned work</span><span><i class="l-after"></i>After the build</span><span><i class="l-demo"></i>Demo</span><span><i class="l-target"></i>Target, ${short(d.target)}</span></p></div>
<div class="tiles demos">${d.sprints.map((s) => `<div class="card"><b>${short(s.end)}</b><p><span class="mono">Sprint ${s.id} · ${short(s.start)} to ${short(s.end)}</span><br>${esc(s.name)}</p></div>`).join("")}</div></section>
<section id="open"><h2>Still to confirm</h2><div class="opens">${d.open.map((o) => `<div class="card"><h3>${esc(o.title)}</h3><p>${esc(o.text)}</p></div>`).join("")}</div></section>
</main>
<script>
const $=(q)=>[...document.querySelectorAll(q)],root=document.documentElement;
theme.onclick=()=>{const l=root.dataset.theme==="dark";root.dataset.theme=l?"light":"dark";theme.textContent=l?"Dark":"Light"};
all.onclick=()=>{const o=all.textContent==="Open all";$("details").forEach(x=>x.open=o);all.textContent=o?"Close all":"Open all"};
const plan=${JSON.stringify(planDays)},now=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date());
if(now>=plan[0])day.textContent=now>plan.at(-1)?"Target ${short(d.target)} has passed":"Day "+plan.filter(x=>x<=now).length+" of "+plan.length+" · target ${short(d.target)}";
const mark=()=>{let c="overview";for(const s of $("section"))if(s.getBoundingClientRect().top<innerHeight*.4)c=s.id;if(scrollY+innerHeight>=root.scrollHeight-4)c="open";$("nav a").forEach(a=>a.classList.toggle("on",a.hash==="#"+c))};
addEventListener("scroll",mark,{passive:true});mark();
</script></body></html>
`;
}
