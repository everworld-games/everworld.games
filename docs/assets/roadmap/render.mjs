import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const require = createRequire(path.join(
  process.env.EVERWORLD_FIGURE_TOOLS || path.join(root, "website"),
  "package.json",
));
const { chromium } = require("@playwright/test");
const checkOnly = process.argv.includes("--check-layout");
const browser = await chromium.launch({ args: ["--no-sandbox"] });
let count = 0;
const layoutErrors = [];
try {
  for (const name of fs.readdirSync(here).filter((name) => name.endsWith(".svg")).sort()) {
    const svg = fs.readFileSync(path.join(here, name), "utf8");
    const height = Number(svg.match(/height="(\d+)"/)[1]);
    const width = Number(svg.match(/width="(\d+)"/)[1]);
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
    await page.setContent(`<html lang="${name.endsWith("-zh.svg") ? "zh-CN" : "en"}"><head><meta charset="utf-8"><style>html,body{margin:0;background:#0b141c}svg{display:block}</style></head><body>${svg}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    const problems = await page.evaluate(() => {
      const svg = document.querySelector("svg");
      const { width, height } = svg.viewBox.baseVal;
      return [...svg.querySelectorAll("text")].flatMap((node) => {
        const b = node.getBBox();
        const limit = Number(node.dataset.maxWidth || width);
        if (b.x < -1 || b.y < -1 || b.x + b.width > width + 1 || b.y + b.height > height + 1 || b.width > limit + 1)
          return [`${node.textContent}: width ${b.width.toFixed(1)} / limit ${limit}`];
        return [];
      });
    });
    if (problems.length) layoutErrors.push(`${name}\n${problems.join("\n")}`);
    if (!checkOnly && !problems.length)
      await page.screenshot({ path: path.join(here, name.replace(/\.svg$/, ".png")), animations: "disabled" });
    await page.close();
    count++;
  }
} finally {
  await browser.close();
}
if (layoutErrors.length) throw new Error(layoutErrors.join("\n\n"));
console.log(`${checkOnly ? "Checked" : "Rendered"} ${count} bilingual figures; no clipped or overwide labels.`);
