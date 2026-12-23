import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join, resolve } from "node:path";

const blockSize = 288 * 1024;
const digest = bytes => createHash("sha256").update(bytes).digest("hex");
export const sourceDir = resolve(process.env.OMNI_RELEASE_ASSETS || "omni-media");
export const sceneIds = ["velvet", "reef", "laces"];
export const refScenes = ["bridge", "orbit", "library", "bow", "laces", "reef", "velvet", "luggage"];
export const firstScenes = ["kiln", "court", "heron"];
export const textScenes = ["ink", "storm", "whales"];
export const showcaseIds = [...refScenes, ...firstScenes, ...textScenes];
const assets = ["han.woff2", "labels.woff2", "OFL.txt", "multiref.csv", "multiref.json", "scenes.json",
  "VABench-LICENSE.txt", "vabench.csv", "additional.json",
  ...showcaseIds.flatMap(id =>
  [
    "tiny.webp",
    ...(textScenes.includes(id) ? [] : ["1.webp","1-thumb.webp"]),
    ...(refScenes.includes(id) ? ["2.webp","3.webp","2-thumb.webp","3-thumb.webp"] : []),
    ...(sceneIds.includes(id) ? ["cover.webp","omni.webp","h3.webp","mobile.webp","wide.webp"] : []),
    "omni-poster.webp","h3-poster.webp","omni.mp4","h3.mp4"
  ].map(ext => id + "-" + ext)
)];

async function publish({ dir }) {
  const hashes = JSON.parse(await readFile(join(sourceDir, "manifest.json"), "utf8"));
  if (new Set(assets).size !== Object.keys(hashes).length) throw Error("Check Omni media manifest");
  const target = new URL("media/omni-1/", dir);
  const blocks = new URL("blocks/", target);
  await mkdir(blocks, {recursive: true});
  const clips = {};
  for (const name of assets) {
    const bytes = await readFile(join(sourceDir, name));
    if (digest(bytes) !== hashes[name]) throw Error("Unexpected Omni asset " + name);
    if (name.endsWith(".mp4")) {
      const parts = [];
      for (let i=0; i<bytes.length; i+=blockSize) {
        const part = bytes.subarray(i, i+blockSize);
        const hash = digest(part);
        parts.push(hash);
        await writeFile(new URL(hash+".bin", blocks), part);
      }
      clips[name] = {size:bytes.length, version:hashes[name].slice(0,16), parts};
    }
    if (!name.endsWith(".json") && !sceneIds.some(id=>name===id+"-tiny.webp") && name!=="labels.woff2") await writeFile(new URL(name, target), bytes);
  }
  // Scope the media worker to the two project pages, never the whole domain.
  const worker = await readFile(new URL("omni-stream.js", import.meta.url),"utf8");
  const header = `const blockSize=${blockSize}, clips=${JSON.stringify(clips)};\n`;
  for (const lang of ["zh","en"]) {
    await writeFile(new URL(lang+"/omni/hd.js",dir),header+worker);
  }
}

export const omniAssets = { name: "omni-assets", hooks: { "astro:build:done": publish } };
