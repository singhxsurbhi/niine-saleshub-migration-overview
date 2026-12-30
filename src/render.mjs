import { progressOf, workingDays } from "./progress.mjs";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmt = (iso, o) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o }).format(new Date(`${iso}T00:00:00Z`));
const short = (iso) => fmt(iso, { day: "numeric", month: "short" });
const each = (list, fn) => list.map(fn).join("");
const NAV = [["overview", "Overview"], ["how", "How it works"], ["day", "A rep's day"], ["plan", "Plan and demos"], ["progress", "Progress"], ["confirm", "To confirm"]];

export function render(d, css) {
  const all = d.areas.flatMap((a) => a.tasks);
  const total = progressOf(all, d.stages);
  const planDays = workingDays(d.start, d.target, d.holidays);
  const updated = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata", hour12: true }).format(new Date(d.updated));
  const next = d.sprints.find((s) => all.some((t) => t.sprint === s.id && t.status !== "done")) ?? d.sprints.at(-1);
  const cells = (tasks) => `<span class="cells" aria-hidden="true">${each(tasks, (t) => `<i class="c-${t.status}"></i>`)}</span>`;

  const sprints = each(d.sprints, (s) => {
    const p = progressOf(all.filter((t) => t.sprint === s.id), d.stages);
    const len = workingDays(s.start, s.end, d.holidays).length;
    return `<article style="--days:${len}"><p class="when">${short(s.start)} – ${short(s.end)}</p><div class="ticks" aria-hidden="true">${"<i></i>".repeat(len)}</div>
<h3>${esc(s.name)}</h3><p class="meta">Sprint ${s.id} · ${len} days · ${p.counts.done} of ${p.total} done</p>
<ol class="mods">${each(d.areas.filter((a) => a.sprint === s.id), (a) => `<li>${esc(a.name)}</li>`)}</ol>
<p class="demo">Demo ${short(s.end)}</p><ul>${each(s.proves, (x) => `<li>${esc(x)}</li>`)}</ul></article>`;
  });

  const area = (a) => {
    const p = progressOf(a.tasks, d.stages);
    return `<details><summary><span class="name"><b>${esc(a.name)}</b><small>${esc(a.note)}</small></span>${cells(a.tasks)}<small class="count">${p.counts.done} of ${p.total} done</small><strong>${p.pct}%</strong></summary>
<ul>${each(a.tasks, (t) => `<li><code>${esc(t.key)}</code><span>${esc(t.title)}</span><small>Sprint ${t.sprint} · Owner: ${esc(t.owner)}</small><em class="s-${t.status}">${esc(d.stages[t.status].label)}</em></li>`)}</ul></details>`;
  };
  const areas = each([...d.sprints, { id: 0 }], (s) => `<h3 class="group">${s.id ? `Sprint ${s.id} <span>${esc(s.name)}</span>` : "Every sprint"}</h3><div class="areas">${each(d.areas.filter((a) => a.sprint === s.id), area)}</div>`);

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Niine on SalesHub: migration overview</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Instrument+Sans:wght@400;500;600&display=swap">
<style>${css}</style></head><body>
<aside><a class="brand" href="#overview">Niine <span>on SalesHub</span></a>
<nav>${each(NAV, ([id, label], i) => `<a href="#${id}"${i ? "" : ' class="on"'}>${label}</a>`)}</nav>
<div class="foot"><button id="theme" type="button">Light theme</button><p>Updated ${esc(updated)}</p></div></aside>
<main>
<section id="overview" class="hero"><div><h1>Niine's reps keep their app. The platform behind it <em>changes</em>.</h1>
<p class="lead">In three weeks, everything the SFAI app, Supervisor app and distributor portal do on ChannelKart moves to SalesHub. The test at every demo is the same: the numbers must match ChannelKart.</p></div>
<div class="ring" style="--p:${total.pct}" role="img" aria-label="${total.pct}% complete"><div><b>${total.pct}%</b><span>complete</span></div></div>
<dl><div><dt>Tasks done</dt><dd>${total.counts.done} of ${total.total}</dd></div><div><dt>Next demo</dt><dd>${short(next.end)}</dd></div><div><dt id="dayname">Starts</dt><dd id="dayvalue">${short(d.start)}</dd></div><div><dt>Build done by</dt><dd>${short(d.target)}</dd></div><div><dt>Owner</dt><dd>${esc(d.owner)}</dd></div><div><dt>Team</dt><dd>${esc(d.team)}</dd></div></dl></section>

<section id="how"><h2>The apps don't change. A proxy redirects them.</h2><p class="sub">Today the apps call ChannelKart. The proxy takes those same calls, sends them to SalesHub, and returns answers in the shape the apps already expect.</p>
<div class="flow"><div class="stack"><div class="node"><b>SFAI app</b><small>Sales reps</small></div><div class="node"><b>Supervisor app</b><small>Approvals and KPIs</small></div></div><span class="arrow"></span>
<div class="node dashed"><b>Proxy</b><small>Translates each call</small></div><span class="arrow"></span>
<div class="node solid"><b>SalesHub</b><small>With the DMS and admin portals</small></div><span class="arrow"></span>
<div class="stack"><div class="node"><b>Niine's ERP</b><small>Primary orders, invoices, GRN</small></div><div class="node"><b>S3 and Redshift</b><small>Scheduled reports</small></div></div></div>
<div class="price"><div><h3>One MRP row becomes five price lists</h3><p>Niine uploads one MRP row per product. SalesHub has to work out every channel's price for each region, and match ChannelKart to the paisa.</p></div>
<div class="fan"><span class="mrp">1 MRP row</span><ul>${each(d.priceLists, (x) => `<li>${esc(x)}</li>`)}</ul></div></div></section>

<section id="day"><h2>A rep's day, moved step by step</h2><p class="sub">What a Niine sales rep does in the SFAI app, and the sprint that brings each step to SalesHub.</p>
<ol class="day">${each(d.repDay, (r) => `<li><b>${esc(r.step)}</b><span>${esc(r.text)}</span><small>Sprint ${r.sprint}</small></li>`)}</ol></section>

<section id="plan"><h2>${planDays.length} working days, four demos</h2><p class="sub">Each sprint ends by showing Niine that these things work.</p>
<div class="sprints">${sprints}</div><p class="after"><b>${esc(d.after.name)}</b> ${esc(d.after.note)}</p></section>

<section id="progress"><div class="head"><h2>Progress by module</h2><button id="all" type="button">Open all</button></div>
<p class="sub">One block is one task, and every task counts the same.</p>
<p class="key">${each(Object.entries(d.stages), ([k, s]) => `<span><i class="c-${k}"></i>${esc(s.label)} ${s.pct}%</span>`).replaceAll('<i class="c-', '<i class="k c-')}</p>
${areas}</section>

<section id="confirm"><h2>Still to confirm</h2><dl class="open">${each(d.open, (o) => `<div><dt>${esc(o.title)}</dt><dd>${esc(o.text)}</dd></div>`)}</dl></section>
</main>
<script>
const $=(q)=>[...document.querySelectorAll(q)],root=document.documentElement,byId=(x)=>document.getElementById(x);
byId("theme").onclick=(e)=>{const light=root.dataset.theme==="dark";root.dataset.theme=light?"light":"dark";e.target.textContent=light?"Dark theme":"Light theme"};
byId("all").onclick=(e)=>{const o=e.target.textContent==="Open all";$("details").forEach(x=>x.open=o);e.target.textContent=o?"Close all":"Open all"};
const days=${JSON.stringify(planDays)},now=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata"}).format(new Date());
if(now>=days[0]&&now<=days.at(-1)){byId("dayname").textContent="Working day";byId("dayvalue").textContent=days.filter(x=>x<=now).length+" of "+days.length}
else if(now>days.at(-1))byId("dayname").textContent="Started";
const mark=()=>{let c="overview";for(const s of $("section"))if(s.getBoundingClientRect().top<innerHeight*.4)c=s.id;if(scrollY+innerHeight>=root.scrollHeight-4)c="confirm";$("nav a").forEach(a=>a.classList.toggle("on",a.hash==="#"+c));const n=$("nav")[0],o=$("nav a.on")[0];n.scrollLeft=o.offsetLeft-n.offsetLeft-18};
addEventListener("scroll",mark,{passive:true});mark();
</script></body></html>
`;
}
