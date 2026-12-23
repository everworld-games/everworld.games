import fs from "node:fs";
import { publishRoadmapDiagrams } from "./build-diagrams.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const directory = path.join(root, "public/brand");
fs.mkdirSync(directory, { recursive: true });
const escape = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const font = "Inter,Arial,Noto Sans CJK SC,Microsoft YaHei,sans-serif";
const write = (name, value) => fs.writeFileSync(path.join(directory, name), value + "\n");
const text = (x, y, value, size = 16, fill = "#eaf4ef", weight = 400, extra = "") =>
  `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" ${extra}>${escape(value)}</text>`;
const svg = (width, height, title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title"><title id="title">${escape(title)}</title><g font-family="${font}">${body}</g></svg>`;

// An open orbital horizon surrounds a stable spatial cell. The small amber
// point marks an action; the cube gives the world an explicit internal state.
const mark = (color = "#a5ebd2", secondary = "#84bde9", action = "#edc38d") =>
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M109 45A48 48 0 1 1 86 21" stroke="${color}" stroke-width="5"/><path d="m64 31 29 17v33L64 98 35 81V48Z" stroke="${color}" stroke-width="3.5"/><path d="m35 48 29 17 29-17M64 65v33" stroke="${secondary}" stroke-width="3.5"/><path d="m35 81 29-16" stroke="${color}" stroke-width="3.5" opacity=".4"/></g><circle cx="104" cy="30" r="6" fill="${action}"/>`;

write("everworld-mark.svg", svg(128, 128, "EverWorld", mark()));
for (const theme of ["dark", "light"]) {
  const color = theme === "dark" ? "#eaf4ef" : "#173e35";
  const icon = theme === "dark" ? mark() : mark("#257b67", "#387eb4", "#b47328");
  write(`everworld-logo-${theme}.svg`, svg(650, 148, "EverWorld", `<g transform="translate(8 10)">${icon}</g>${text(164, 105, "EverWorld", 82, color, 600, 'letter-spacing="-3.5"')}`));
}

// Reuse the reviewed README figures at stable site URLs.
publishRoadmapDiagrams();
// The social cover is reviewed GPT Image 2 artwork published by
// docs/assets/product-visuals/publish.py; brand regeneration preserves it.
fs.writeFileSync(path.join(root, "public/favicon.svg"), svg(128, 128, "EverWorld", mark()));
console.log("Built EverWorld identity and published reviewed product diagrams; retained the GPT Image 2 social cover.");
