import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import config from "../astro.config.mjs";

const root = fileURLToPath(new URL("../dist", import.meta.url));
const origin = new URL(config.site).origin;
const base = `${config.base.replace(/\/$/, "")}/`;
const errors = [];
const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((entry) =>
      entry.isDirectory()
        ? walk(path.join(dir, entry.name))
        : [path.join(dir, entry.name)],
    );
if (!fs.existsSync(root))
  throw new Error("Build the site before checking dist.");
const files = walk(root);
const htmlFiles = files.filter((file) => file.endsWith(".html"));
let checked = 0;

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const relative = path.relative(root, file).split(path.sep).join("/");
  const pageUrl = new URL(base + relative.replace(/index\.html$/, ""), origin);
  for (const match of html.matchAll(/\b(?:href|src|poster)="([^"<>]+)"/g)) {
    const value = match[1].replaceAll("&amp;", "&");
    if (/^(?:data:|mailto:|tel:)/.test(value)) continue;
    const url = new URL(value, pageUrl);
    if (url.origin !== origin) continue;
    if (!url.pathname.startsWith(base)) {
      errors.push(`${relative}: URL escapes the configured base: ${value}`);
      continue;
    }
    let target = path.join(
      root,
      decodeURIComponent(url.pathname.slice(base.length)),
    );
    if (url.pathname.endsWith("/")) target = path.join(target, "index.html");
    if (!fs.existsSync(target)) {
      errors.push(`${relative}: missing ${value}`);
      continue;
    }
    if (url.hash && target.endsWith(".html")) {
      const targetHtml = fs.readFileSync(target, "utf8");
      const ids = [...targetHtml.matchAll(/\bid="([^"<>]+)"/g)].map(
        (item) => item[1],
      );
      if (!ids.includes(decodeURIComponent(url.hash.slice(1))))
        errors.push(`${relative}: missing fragment ${value}`);
    }
    checked++;
  }
}

for (const route of [
  "index.html",
  "en/index.html",
  "zh/index.html",
  "en/guide/index.html",
  "zh/guide/index.html",
  "404.html",
]) {
  if (!fs.existsSync(path.join(root, route)))
    errors.push(`Missing route ${route}`);
}

const privatePattern =
  /apdcephfs|trpc-gpt-eval|\.polaris:8080|"account_id"|"task_id"|POLARIS_[A-Z_]*KEY|https?:\/\/(?:localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+)(?=[:/])/;
for (const file of files) {
  if (
    /\.(?:html|js|css|json|svg|vtt|txt)$/.test(file) &&
    privatePattern.test(fs.readFileSync(file, "utf8"))
  ) {
    errors.push(
      `Private production information in ${path.relative(root, file)}`,
    );
  }
  if (fs.statSync(file).size > 95 * 1024 * 1024)
    errors.push(`Oversized repository asset: ${path.relative(root, file)}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `Checked ${htmlFiles.length} HTML routes, ${checked} internal links/assets, and publication contents.`,
);
