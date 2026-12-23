import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const data = JSON.parse(
  fs.readFileSync(path.join(root, "website/src/data/showcase.json"), "utf8"),
);
// Technical goals evolve independently of the already-produced concept films.
// Keep README goals in the shared roadmap catalog; keep media provenance intact.
const roadmap = JSON.parse(
  fs.readFileSync(path.join(root, "docs/roadmap.json"), "utf8"),
);
const write = process.argv.includes("--write");
const errors = [];
const media = (file, docs = false) =>
  `${docs ? "../" : ""}website/public/${file}`;

function update(file, next) {
  const absolute = path.join(root, file);
  const current = fs.existsSync(absolute)
    ? fs.readFileSync(absolute, "utf8")
    : "";
  if (current === next) return;
  if (write) fs.writeFileSync(absolute, next);
  else errors.push(`${file} is out of date; run npm run content:sync.`);
}

// Keep the site's cached summary aligned with the same roadmap used at render time.
data.designRevision = roadmap.revision;
data.brand.tagline = roadmap.positioning;
data.ui.footerTag = roadmap.positioning;
data.ui.pageTitle = Object.fromEntries(data.languages.map((lang) => [lang, `EverWorld — ${roadmap.positioning[lang]}`]));
data.stages = data.stages.map((stage) => {
  const plan = roadmap.stages.find((item) => item.id === stage.id);
  if (!plan) throw new Error(`Missing roadmap stage ${stage.id}`);
  return {
    ...stage, subtitle: plan.name, status: plan.status, roadmap: plan.milestones,
    focus: plan.focus, gate: plan.gate, headline: plan.headline,
    description: plan.summary, heroSummary: plan.summary,
    useCaseDescription: plan.landingSummary,
  };
});
data.coreIdeas = roadmap.principles.map((idea, index) => ({ ...data.coreIdeas[index], ...idea }));
update("website/src/data/showcase.json", JSON.stringify(data, null, 2) + "\n");

for (const lang of data.languages) {
  const zh = lang === "zh";
  const readme = zh ? "README.zh-CN.md" : "README.md";
  const site = (anchor) => `${data.projectSite}${lang}/#${anchor}`;
  const blocks = [
    `| ${zh ? "版本" : "Version"} | ${zh ? "核心能力" : "Core capabilities"} | ${zh ? "状态" : "Status"} |`,
    "| --- | --- | --- |",
    ...roadmap.stages.map((stage) =>
      `| [**${stage.version} · ${stage.name[lang]}**](#${stage.id}) | ${stage.focus[lang]} | ${stage.status[lang]} |`,
    ),
  ].join("\n");
  const milestones = [
    `| ${zh ? "版本" : "Version"} | ${zh ? "推进顺序" : "Progression"} | ${zh ? "完成关口" : "Acceptance gate"} |`,
    "| --- | --- | --- |",
    ...roadmap.stages.map((stage) =>
      `| **${stage.version}** | ${stage.milestones[lang]} | ${stage.gate[lang]} |`,
    ),
  ].join("\n");
  const gallery = [
    `| ${zh ? "应用" : "Application"} | ${zh ? "体验" : "Experience"} |`,
    "| --- | --- |",
    ...data.landingApplications.map((app) => `| **${app.title[lang]}** | ${app.description[lang]} |`),
    "",
    `[${zh ? "观看 EverWorld 影片" : "Watch the EverWorld film"}](${site("applications")})`,
  ].join("\n");
  const ideas = roadmap.principles.map((idea) => `- **${idea.title[lang]}** ${idea.description[lang]}`).join("\n");
  const features = Object.fromEntries(roadmap.stages.map((stage) => [
    `features-${stage.id}`,
    [
      `| ${zh ? "核心能力" : "Core feature"} | ${zh ? "对应技术优化点" : "Technical optimization"} |`,
      "| --- | --- |",
      ...stage.features.map((feature) => `| **${feature.title[lang]}** | ${feature.optimization[lang]} |`),
      "",
      `**${zh ? "模型重点。" : "Model focus."}** ${stage.modelFocus[lang]}`,
    ].join("\n"),
  ]));
  let next = fs.readFileSync(path.join(root, readme), "utf8");
  for (const [section, body] of Object.entries({ applications: gallery, ideas, showcase: blocks, milestones, progression: roadmap.progression[lang], ...features })) {
    const marker = new RegExp(`<!-- ${section}:start -->[\\s\\S]*?<!-- ${section}:end -->`);
    if (!marker.test(next)) throw new Error(`Missing ${section} markers in ${readme}`);
    next = next.replace(marker, `<!-- ${section}:start -->\n${body}\n<!-- ${section}:end -->`);
  }
  update(readme, next);

  const vision = zh ? "docs/vision.zh-CN.md" : "docs/vision.md";
  const currentVision = fs.readFileSync(path.join(root, vision), "utf8");
  const progressionMarker = /<!-- progression:start -->[\s\S]*?<!-- progression:end -->/;
  if (!progressionMarker.test(currentVision)) throw new Error(`Missing progression markers in ${vision}`);
  update(vision, currentVision.replace(progressionMarker, `<!-- progression:start -->\n${roadmap.progression[lang]}\n<!-- progression:end -->`));

  const introduction = zh
    ? "# 视频与配图\n\n首页影片《下一幕，因你而变》从海港工坊出发，串起场景互动、空间编排和角色协作。下表提供完整视频、封面和中英文字幕。\n\n场景与声音使用 GPT Image 2 和 Seedance 制作，结合界面动画、对白与剪辑展示产品体验。\n"
    : "# Videos and illustrations\n\nThe homepage film, Shape what happens next, follows a journey from the harbor workshop through scene interaction, spatial composition and character collaboration. The table below provides videos, posters and bilingual subtitles.\n\nScenes and sound use GPT Image 2 and Seedance, combined with interface animation, dialogue and editing for the product walkthroughs.\n";
  const rows = data.demos.map(
    (demo) =>
      `| ${demo.title[lang]} | ${demo.duration}s | [MP4](${media(demo.video, true)}) | [WebP](${media(demo.poster, true)}) | [EN](${media(demo.captions.en, true)}) / [中文](${media(demo.captions.zh, true)}) |`,
  );
  const figures = data.stages.map(
    (stage) =>
      `| ${stage.version} | [English image](../website/public/diagrams/architecture-${stage.id}-en.webp) | [中文配图](../website/public/diagrams/architecture-${stage.id}-zh.webp) |`,
  );
  const text =
    introduction +
    `\n[${zh ? "素材清单" : "Asset and provenance manifest"}](../website/public/media/manifest.json) · [${zh ? "制作说明" : "Production notes"}](../website/MEDIA.md)\n\n` +
    `| ${zh ? "影片" : "Film"} | ${zh ? "时长" : "Duration"} | ${zh ? "视频" : "Video"} | ${zh ? "海报" : "Poster"} | ${zh ? "字幕" : "Captions"} |\n| --- | --- | --- | --- | --- |\n${rows.join("\n")}\n\n` +
    `## ${zh ? "产品与架构配图" : "Product and architecture illustrations"}\n\n| ${zh ? "版本" : "Version"} | English | 中文 |\n| --- | --- | --- |\n${figures.join("\n")}\n\n` +
    (zh
      ? "播放器按需加载视频，支持声音控制和中英文字幕。\n"
      : "The player loads videos on demand and provides sound controls and English/Chinese subtitles.\n") +
    `\n[${zh ? "整体技术架构" : "Architecture overview"}](../website/public/brand/world-engine-${lang}.webp) · [${zh ? "矢量 Logo" : "Vector logo"}](../website/public/brand/everworld-logo-dark.svg)\n` +
    "\n<!-- Generated from website/src/data/showcase.json. Run npm run content:sync in website. -->\n";
  update(zh ? "docs/media.zh-CN.md" : "docs/media.md", text);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(
  write
    ? "Synchronized README feature/technology mappings, roadmap and website summaries; retained media provenance."
    : "README feature/technology mappings and website summaries match docs/roadmap.json; media matches showcase.json.",
);
