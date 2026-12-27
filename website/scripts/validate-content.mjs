import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const content = JSON.parse(
  fs.readFileSync(path.join(root, "src/data/showcase.json"), "utf8"),
);
const roadmap = JSON.parse(fs.readFileSync(path.join(root, "../docs/roadmap.json"), "utf8"));
const allowMissing = process.argv.includes("--allow-missing-media");
const errors = [];
const ids = new Set();
const need = (condition, message) => {
  if (!condition) errors.push(message);
};
const safePath = (value) =>
  typeof value === "string" &&
  /^(?:media|diagrams|brand)\/[a-zA-Z0-9./-]+$/.test(value) &&
  !value.includes("..");
const expectedFiles = new Set([
  "favicon.svg",
  "media/manifest.json",
  ...Object.values(content.brand.cover),
  "media/comparison-preview.webp",
  "media/comparison-appearance.webp",
  ...["system", "memory", "stream", "loop", "ports"].map(id => `diagrams/mechanism-${id}.webp`),
  ...content.brand.assets,
]);
for (const [key, value] of Object.entries(content.ui))
  for (const lang of ["en", "zh"])
    need(
      typeof value[lang] === "string" && value[lang].trim().length > 0,
      `Missing UI copy ${key}.${lang}`,
    );
need(content.demos.filter(x => x.role === "experience" && !x.archived).length === 3, "Three current product-use films are required.");
need(content.landingApplications.length === 2, "Two compact entertainment application descriptions are required.");
need(content.stages.length === 3, "Exactly three versions are required.");
need(content.designRevision === roadmap.revision, "Website and README roadmap revisions differ.");
for (const lang of ["en", "zh"])
  need(content.brand.tagline[lang] === roadmap.positioning[lang], `Outdated positioning: ${lang}`);
need(
  content.demos.filter((x) => x.role === "primary").length === 3,
  "Three version films are required.",
);
need(
  content.demos.filter((x) => x.role === "capability").length === 6,
  "Six capability films are required.",
);
need(
  content.demos.filter((x) => x.role === "overview").length === 1,
  "One overview film is required.",
);
need(content.demos.filter((x) => x.role === "application").length === 2, "Game and VR concept films are required.");
need(content.demos.filter((x) => x.role === "showreel").length === 1, "One application reel is required.");
need(content.demos.some((x) => x.id === content.brand.heroDemo && x.role === "trailer"), "The hero must link to the experience reel.");
for (const demo of content.demos) {
  need(!ids.has(demo.id), `Duplicate demo ${demo.id}`);
  ids.add(demo.id);
  need(/^[a-z0-9-]+$/.test(demo.id), `Invalid id ${demo.id}`);
  need(demo.kind === "concept", `Unverified result classification: ${demo.id}`);
  need(
    demo.duration === { primary: 16, capability: 6, overview: 24, application: 12, showreel: 24, experience: { v1: 24, v2: 28, v3: 30 }[demo.stage], trailer: 102 }[demo.role],
    `Wrong duration for ${demo.id}`,
  );
  for (const key of ["title", "description", "watch", "mechanism"])
    for (const lang of ["en", "zh"])
      need(
        typeof demo[key]?.[lang] === "string" &&
          demo[key][lang].trim().length > 2,
        `${demo.id}: missing ${key}.${lang}`,
      );
  for (const relative of [
    demo.poster,
    demo.video,
    demo.captions.en,
    demo.captions.zh,
  ]) {
    need(
      safePath(relative) && relative.startsWith("media/"),
      `Unsafe media path ${relative}`,
    );
    if (!safePath(relative)) continue;
    expectedFiles.add(relative);
    const file = path.join(root, "public", relative);
    if (!allowMissing)
      need(
        fs.existsSync(file) && fs.statSync(file).size > 0,
        `Missing media ${relative}`,
      );
    if (fs.existsSync(file) && relative.endsWith(".vtt")) {
      const value = fs.readFileSync(file, "utf8");
      need(value.startsWith("WEBVTT\n"), `Invalid VTT ${relative}`);
      const cues = [
        ...value.matchAll(
          /(\d{2}):(\d{2}):(\d{2})\.(\d{3}) --> (\d{2}):(\d{2}):(\d{2})\.(\d{3})/g,
        ),
      ];
      need(cues.length > 0, `Empty VTT ${relative}`);
      let previous = 0;
      for (const cue of cues) {
        const start = +cue[1] * 3600 + +cue[2] * 60 + +cue[3] + +cue[4] / 1000;
        const end = +cue[5] * 3600 + +cue[6] * 60 + +cue[7] + +cue[8] / 1000;
        need(
          start >= previous && end > start && end <= demo.duration + 0.1,
          `Invalid cue timing in ${relative}`,
        );
        previous = end;
      }
    }
  }
}
need(content.applications.length === 3, "Three application scenarios are required.");
need(content.applications.every((app) => app.domain === "entertainment"), "Applications must focus on interactive entertainment.");
for (const application of content.applications) {
  need(Boolean(application.demo) !== Boolean(application.schematic), `Choose a film or schematic for ${application.id}`);
  if (application.demo) need(content.demos.some((x) => x.id === application.demo && x.role === "application"), `Missing application film ${application.id}`);
  if (application.schematic) need(application.schematic === "conversation", `Unknown schematic ${application.id}`);
  need(content.stages.some((x) => x.id === application.architecture), `Invalid architecture link ${application.id}`);
  need(application.domain === "entertainment", `Unknown application domain ${application.id}`);
  for (const value of [application.label, application.category, application.title, application.description, application.connection, ...application.uses])
    for (const lang of ["en", "zh"])
      need(typeof value?.[lang] === "string" && value[lang].trim().length > 0, `Missing application copy ${application.id}.${lang}`);
}
for (const idea of content.coreIdeas)
  for (const value of [idea.title, idea.description])
    for (const lang of ["en", "zh"])
      need(typeof value?.[lang] === "string" && value[lang].trim().length > 0, `Missing core idea ${idea.id}.${lang}`);
for (const file of content.brand.assets)
  need(safePath(file) && fs.existsSync(path.join(root, "public", file)), `Missing brand asset ${file}`);
for (const stage of content.stages) {
  const plan = roadmap.stages.find((item) => item.id === stage.id);
  need(Boolean(plan), `No canonical roadmap for ${stage.id}`);
  for (const [siteKey, planKey] of Object.entries({ subtitle: "name", status: "status", roadmap: "milestones", focus: "focus", gate: "gate", headline: "headline", description: "summary", heroSummary: "summary", useCaseDescription: "landingSummary" }))
    for (const lang of ["en", "zh"])
      need(stage[siteKey]?.[lang] === plan?.[planKey]?.[lang], `${stage.id}: stale ${siteKey}.${lang}`);
  need(plan?.features?.length === 4, `${stage.id}: four core feature/technology mappings are required`);
  for (const value of [plan?.modelFocus, plan?.landingSummary, roadmap.progression, ...(plan?.features ?? []).flatMap((feature) => [feature.title, feature.optimization])])
    for (const lang of ["en", "zh"])
      need(typeof value?.[lang] === "string" && value[lang].trim().length > 0, `${stage.id}: missing localized feature/technology copy.${lang}`);
  need(stage.technical?.length >= 5, `${stage.id}: missing technical focus`);
  for (const value of [stage.navLabel, stage.heroLabel, stage.heroSummary, stage.learning, stage.acceptance, stage.mediaScope, stage.useCaseDescription, stage.userRole, stage.experiencePromise, stage.headline, ...(stage.technical ?? []).flatMap((point) => [point.title, point.description])])
    for (const lang of ["en", "zh"])
      need(typeof value?.[lang] === "string" && value[lang].trim().length > 0, `${stage.id}: missing localized technical copy`);
  need(content.demos.some(x => x.id === stage.story && x.stage === stage.id && x.role === "experience"), `Missing current story ${stage.id}`);
  need(stage.keywords.length === (stage.id === "v1" ? 4 : 3), `Unexpected technical-focus count for ${stage.id}`);
  need(ids.has(stage.primary), `Missing primary ${stage.id}`);
  need(
    content.demos.some(
      (x) =>
        x.id === stage.primary && x.stage === stage.id && x.role === "primary",
    ),
    `Wrong primary for ${stage.id}`,
  );
  for (const key of [
    "title",
    "subtitle",
    "description",
    "promise",
    "status",
    "roadmap",
    "boundary",
  ])
    for (const lang of ["en", "zh"])
      need(
        typeof stage[key]?.[lang] === "string" && stage[key][lang].length > 0,
        `Missing stage copy ${stage.id}.${key}.${lang}`,
      );
  need(
    stage.capabilities.length === 2,
    `Expected two capabilities for ${stage.id}`,
  );
  stage.capabilities.forEach((id) =>
    need(
      content.demos.some((x) => x.id === id && x.stage === stage.id),
      `Wrong stage for ${id}`,
    ),
  );
  for (const lang of ["en", "zh"]) {
    for (const extension of ["svg", "webp"]) {
      const relative = `diagrams/architecture-${stage.id}-${lang}.${extension}`;
      expectedFiles.add(relative);
      need(
        fs.existsSync(path.join(root, "public", relative)),
        `Missing diagram ${stage.id}/${lang}/${extension}`,
      );
    }
  }
}
for (const value of [
  content.objectRecipe.title, content.objectRecipe.description, content.objectRecipe.creation, content.objectRecipe.runtime, content.objectRecipe.note,
  ...content.objectRecipe.parts.flatMap((part) => [part.title, part.description]),
  content.liveInteraction.title, content.liveInteraction.description, content.liveInteraction.exampleLabel, content.liveInteraction.note,
  ...content.liveInteraction.loops.flatMap((loop) => [loop.title, loop.description]),
  ...content.liveInteraction.example.flatMap((turn) => [turn.label, turn.text]),
])
  for (const lang of ["en", "zh"])
    need(typeof value?.[lang] === "string" && value[lang].trim().length > 0, `Missing localized object/interaction explanation: ${lang}`);
const manifestPath = path.join(root, "public/media/manifest.json");
if (!allowMissing) {
  need(fs.existsSync(manifestPath), "Missing media provenance manifest.");
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    need(
      manifest.items?.length === content.demos.length,
      "Manifest film inventory mismatch.",
    );
    const verifyAsset = (asset) => {
      need(safePath(asset.path), `Invalid manifest path ${asset.path}`);
      if (!safePath(asset.path)) return;
      const file = path.join(root, "public", asset.path);
      need(fs.existsSync(file), `Missing manifest asset ${asset.path}`);
      if (fs.existsSync(file)) {
        need(
          crypto
            .createHash("sha256")
            .update(fs.readFileSync(file))
            .digest("hex") === asset.sha256,
          `Hash mismatch ${asset.path}`,
        );
        need(
          fs.statSync(file).size === asset.bytes,
          `Size mismatch ${asset.path}`,
        );
      }
    };
    for (const demo of content.demos) {
      const item = manifest.items?.find((x) => x.id === demo.id);
      need(
        item?.reviewed === true && item?.kind === "concept",
        `Unreviewed media ${demo.id}`,
      );
      need(
        item?.modelResult === false && Boolean(item?.method),
        `Missing concept provenance for ${demo.id}`,
      );
      const required = [
        demo.poster,
        demo.video,
        demo.captions.en,
        demo.captions.zh,
      ].sort();
      need(
        JSON.stringify((item?.assets ?? []).map((x) => x.path).sort()) ===
          JSON.stringify(required),
        `Incomplete asset inventory for ${demo.id}`,
      );
      (item?.assets ?? []).forEach(verifyAsset);
      const video = item?.assets?.find((x) => x.path === demo.video);
      need(
        video?.codec === "h264" &&
          video?.width === (demo.archived ? 1280 : 1920) &&
          video?.height === (demo.archived ? 720 : 1080) &&
          video?.fps === 24 &&
          video?.audioStreams === 1 &&
          Math.abs(video?.duration - demo.duration) < 0.2,
        `Wrong media profile for ${demo.id}`,
      );
    }
    const supporting = [...expectedFiles]
      .filter(
        (x) =>
          !["favicon.svg", "media/manifest.json"].includes(x) &&
          !content.demos.some((d) =>
            [d.poster, d.video, d.captions.en, d.captions.zh].includes(x),
          ),
      )
      .sort();
    need(
      JSON.stringify(
        (manifest.supportingAssets ?? []).map((x) => x.path).sort(),
      ) === JSON.stringify(supporting),
      "Supporting asset inventory mismatch.",
    );
    (manifest.supportingAssets ?? []).forEach(verifyAsset);
  }
}
// The Omni launch film ships separately from the home-page concept film manifest.
for (const name of [
  "credits.txt",
  ...["en", "zh"].flatMap(lang => [`omni.${lang}.mp4`, `poster.${lang}.jpg`, `omni.${lang}.vtt`]),
]) {
  const relative = `media/omni-film-v3/${name}`;
  const file = path.join(root, "public", relative);
  expectedFiles.add(relative);
  if (!allowMissing)
    need(fs.existsSync(file) && fs.statSync(file).size > 0, `Missing media ${relative}`);
}
// Compose2VA stills and prompt; the 90-second release film stays unchanged.
for (const [name, hash] of Object.entries({
  "portraits.webp": "805b7d6d64650e87dc847f087946e5fae7e4e38bc7cd2e6faec2f4a1f8aa0d06",
  "cover.jpg": "7cab60d2a5f3cd82a5af921cc173a04bc3abe4ff75018d6e25da4dab2fe36550",
  "portraits.txt": "9b466cdb819463714ea8e0552434ee8bc4392d4411e6daf25cefd555e02f247a"
})) {
  const relative = `media/omni-compose2va/${name}`;
  expectedFiles.add(relative);
  const file = path.join(root, "public", relative);
  if (!allowMissing)
    need(fs.existsSync(file) && crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex") === hash, `Unexpected media ${relative}`);
}
// Compose2VA unlock showcases & 8-model visual comparison grids for /en/omni/ and /zh/omni/.
for (const name of [
  "miata_dual_midframe.mp4", "miata_dual_midframe.jpg",
  "cloche_dual_midframe.mp4", "cloche_dual_midframe.jpg",
  "park_cat_cutout_clean.mp4", "park_cat_cutout_clean.jpg",
  "park_5cond_stress.mp4", "park_5cond_stress.jpg",
  "ruins_3modality_coach.mp4", "ruins_3modality_coach.jpg",
  "grid_midshift_miata.jpg", "grid_midshift_cloche.jpg",
  "grid_cutout_neutralization.jpg", "grid_compare8_5cond.jpg",
  "grid_compare8_scene_voice.jpg",
]) {
  const relative = `media/omni-compose2va/${name}`;
  const file = path.join(root, "public", relative);
  expectedFiles.add(relative);
  if (!allowMissing)
    need(fs.existsSync(file) && fs.statSync(file).size > 0, `Missing media ${relative}`);
}
function walk(folder) {
  return fs.existsSync(folder)
    ? fs
        .readdirSync(folder, { withFileTypes: true })
        .flatMap((x) =>
          x.isDirectory()
            ? walk(path.join(folder, x.name))
            : [path.join(folder, x.name)],
        )
    : [];
}
for (const file of walk(path.join(root, "public"))) {
  need(
    expectedFiles.has(
      path.relative(path.join(root, "public"), file).split(path.sep).join("/"),
    ),
    `Unselected file in public assets: ${file}`,
  );
  need(
    !/(?:\.secrets|credentials\.py|\.env|raw-response|task-ledger)/i.test(file),
    `Private artifact in public assets: ${file}`,
  );
  if (/\.(?:json|svg|txt|vtt|html)$/.test(file)) {
    const value = fs.readFileSync(file, "utf8");
    need(
      !/apdcephfs|trpc-gpt-eval|\.polaris:8080|"account_id"|"task_id"|POLARIS_[A-Z_]*KEY/.test(
        value,
      ),
      `Private production metadata in ${file}`,
    );
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  `Validated ${content.stages.length} versions, ${content.demos.length} films, bilingual copy and ${allowMissing ? "draft" : "complete"} media.`,
);
