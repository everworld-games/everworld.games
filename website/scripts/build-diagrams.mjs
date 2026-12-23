import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const website = fileURLToPath(new URL("..", import.meta.url));
const repository = path.dirname(website);
const sources = { v1: "v1-stream", v2: "v2-generative-objects", v3: "v3-live-world" };

// Publish the same reviewed GPT Image 2 artwork as the README. SVG containers
// preserve old links; the site displays compact WebP editions.
export function publishRoadmapDiagrams(check = false) {
  const manifest = JSON.parse(fs.readFileSync(path.join(repository, "docs/assets/product-visuals/manifest.json"), "utf8"));
  for (const figure of manifest.figures) {
    const bytes = fs.readFileSync(path.join(repository, figure.path));
    if (crypto.createHash("sha256").update(bytes).digest("hex") !== figure.sha256)
      throw new Error(`Unpublished figure revision: ${figure.path}. Review it and run docs/assets/product-visuals/publish.py.`);
  }
  const pairs = [];
  for (const lang of ["en", "zh"]) {
    for (const extension of ["svg", "webp"]) {
      pairs.push([`model-overview-${lang}.${extension}`, `brand/world-engine-${lang}.${extension}`]);
      for (const [id, name] of Object.entries(sources))
        pairs.push([`${name}-${lang}.${extension}`, `diagrams/architecture-${id}-${lang}.${extension}`]);
    }
  }
  for (const [id, name] of Object.entries({system: "architecture", memory: "state-memory", stream: "streaming-runtime", loop: "looped-mot", ports: "model-ports"}))
    pairs.push([`../${name}.webp`, `diagrams/mechanism-${id}.webp`]);
  const errors = [];
  for (const [name, destination] of pairs) {
    const source = fs.readFileSync(path.join(repository, "docs/assets/roadmap", name));
    const target = path.join(website, "public", destination);
    if (check) {
      if (!fs.existsSync(target) || !source.equals(fs.readFileSync(target))) errors.push(destination);
    } else {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, source);
    }
  }
  if (errors.length) throw new Error(`Stale roadmap diagrams: ${errors.join(", ")}. Run npm run diagrams.`);
  return pairs.length;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  console.log(`${check ? "Checked" : "Published"} ${publishRoadmapDiagrams(check)} bilingual roadmap diagrams from the README figure sources.`);
}
