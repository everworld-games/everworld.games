import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const catalog = JSON.parse(fs.readFileSync(path.join(root, "src/data/showcase.json"), "utf8"));
const file = path.join(root, "public/media/manifest.json");
const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
const graphics = new Set([
  ...catalog.brand.assets,
  ...Object.values(catalog.brand.cover),
  ...["system", "memory", "stream", "loop", "ports"].map(id => `diagrams/mechanism-${id}.webp`),
  ...catalog.stages.flatMap((stage) => catalog.languages.flatMap((lang) => ["svg", "webp"].map((ext) => `diagrams/architecture-${stage.id}-${lang}.${ext}`))),
]);
// Only reviewed graphics change here. Movie bytes, review flags, provenance and
// production receipts are not regenerated or reclassified by this command.
const published = new Set(manifest.supportingAssets.map((asset) => asset.path));
for (const name of graphics)
  if (!published.has(name)) throw new Error(`Unregistered supporting graphic: ${name}`);
const updated = {
  ...manifest,
  revision: catalog.revision,
  designRevision: catalog.designRevision,
  supportingAssets: manifest.supportingAssets.map((asset) => {
    if (!graphics.has(asset.path)) return asset;
    const bytes = fs.readFileSync(path.join(root, "public", asset.path));
    return { ...asset, sha256: crypto.createHash("sha256").update(bytes).digest("hex"), bytes: bytes.length };
  }),
};
const next = JSON.stringify(updated, null, 2) + "\n";
if (process.argv.includes("--write")) {
  fs.writeFileSync(file, next);
  console.log(`Updated ${graphics.size} graphic records; retained all film provenance.`);
} else {
  if (fs.readFileSync(file, "utf8") !== next)
    throw new Error("Supporting graphic metadata is stale. Review graphics, then run npm run graphics:sync.");
  console.log("Supporting graphic metadata is current.");
}
