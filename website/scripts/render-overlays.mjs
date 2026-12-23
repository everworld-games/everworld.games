import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = fileURLToPath(new URL("..", import.meta.url));
const arg = (key) => process.argv[process.argv.indexOf(key) + 1];
if (!process.argv.includes("--out")) {
  throw new Error(
    "Usage: node scripts/render-overlays.mjs --out OUTPUT_DIR",
  );
}
const output = path.resolve(arg("--out"));
fs.mkdirSync(output, { recursive: true });
const data = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/showcase.json"), "utf8"),
);
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1280, height: 720 },
  deviceScaleFactor: 1,
});
const text = (x, y, value, size = 18, color = "#eff5ed") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}">${escape(value)}</text>`;
const shell = (body, width = 1280, height = 720) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><g font-family="Noto Sans CJK SC,Arial,sans-serif">${body}</g></svg>`;
async function render(name, svg, width = 1280, height = 720) {
  fs.writeFileSync(path.join(output, `${name}.svg`), svg);
  await page.setViewportSize({ width, height });
  await page.setContent(
    `<html><head><meta charset="utf-8"/><style>html,body{margin:0;background:transparent}svg{display:block}</style></head><body>${svg}</body></html>`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: path.join(output, `${name}.png`),
    omitBackground: true,
  });
}

for (const demo of data.demos) {
  const applicationLabels = { "app-games": "GAMES", "app-vr": "SPATIAL / VR" };
  const version = applicationLabels[demo.id] ?? (demo.stage === "all" ? "VISION" : `${demo.stage.slice(1)}.0`);
  const labelWidth = demo.role === "application" ? 345 : 246;
  let body =
    `<rect x="20" y="18" width="${labelWidth}" height="43" rx="5" fill="#081216" fill-opacity=".82"/>` +
    text(34, 47, `EverWorld / ${version}`, 20, "#b3ead7") +
    '<rect x="999" y="18" width="261" height="43" rx="5" fill="#081216" fill-opacity=".86"/>' +
    text(1013, 46, "PRODUCT FILM / 产品短片", 16);
  if (demo.id === "v2-physics") {
    body +=
      '<rect x="28" y="99" width="325" height="184" rx="6" fill="#081216" fill-opacity=".9" stroke="#6597aa"/>' +
      text(47, 130, "Illustrated controller / 控制器示意", 15, "#a0c8f5") +
      '<g font-family="monospace">' +
      text(48, 172, "door.target = OPEN", 18) +
      text(48, 207, "world.step(dt)", 18) +
      text(48, 242, "render(world.state)", 18) +
      "</g>";
  }
  if (demo.id === "v3-counterfactual") {
    body +=
      text(32, 132, "A / Push outward · 向外推动", 24, "#efb2a1") +
      text(672, 132, "B / Push inward · 向内推动", 24, "#a5e0c8") +
      text(32, 597, "Compare isolated futures / 比较隔离分支中的未来", 21) +
      text(
        32,
        637,
        "Same starting scene · Only the selected action is executed / 共同初态，仅执行选中动作",
        16,
        "#b3c3bc",
      );
  }
  if (demo.id === "v3-assets") {
    body +=
      '<rect x="350" y="300" width="400" height="205" rx="5" stroke="#acedd5" stroke-width="2" fill="none"/>' +
      '<rect x="348" y="261" width="401" height="33" rx="3" fill="#071712" fill-opacity=".9"/>' +
      text(360, 284, "Local state update / 局部状态更新", 17, "#b3ead7") +
      '<rect x="28" y="626" width="625" height="46" rx="4" fill="#071216" fill-opacity=".92"/>' +
      text(
        42,
        656,
        "Local asset updates / 资产局部更新",
        18,
      );
  }
  await render(demo.id, shell(body));
}

const cover = fs.readFileSync(path.join(root, "public/brand/everworld-social.svg"), "utf8");
await render("cover", cover, 1200, 630);
await browser.close();
console.log(
  "Rendered SVG overlays and cover in the output directory.",
);
