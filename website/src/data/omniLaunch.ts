import type { Milestone } from "./milestones";

function copy(lang: "en" | "zh") {
  const zh = lang === "zh";
  return {
    title: "EverWorld Omni 1.0",
    titleHref: "/" + lang + "/omni/",
    source: { label: zh ? "进入 Omni 项目页" : "Explore Omni", href: "/" + lang + "/omni/" },
    context: "33B · Compose2VA",
    description: zh
      ? "用一张照片开场，让另一张照片里的人走进镜头。Compose2VA 支持把关键帧与图片、视频或音频参考一起输入，同步生成画面和声音。"
      : "Open on one portrait and bring in the person from another. Compose2VA combines keyframes with image, video or audio references to generate a shot and its soundtrack together.",
    scores: [{label: "Turbo",value:zh ? "6 步" : "6 steps"}, {label: "Base",value:zh ? "50 步" : "50 steps"}]
  };
}
export const omniLaunch: Milestone = {
  id: "omni", date: "2026-12-25", kind: "release",
  copy: { en: copy("en"), zh: copy("zh") }
};
