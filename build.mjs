import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { render } from "./src/render.mjs";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
mkdirSync(new URL("dist/", import.meta.url), { recursive: true });
writeFileSync(new URL("dist/index.html", import.meta.url), render(JSON.parse(read("data/project.json")), read("src/style.css")));
console.log("Built dist/index.html");
