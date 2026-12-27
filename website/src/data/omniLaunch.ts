import type { Milestone } from "./milestones";

function copy(lang: "en" | "zh") {
  const zh = lang === "zh";
  return {
    title: "EverWorld Omni 1.0",
    titleHref: "/" + lang + "/omni/",
    source: { label: zh ? "进入 Omni 项目页" : "Explore Omni", href: "/" + lang + "/omni/" },
    context: "33B · Compose2VA",
    description: zh
      ? "现已基于同一套已发布的 33B 权重全面解锁 Compose2VA（无需重下模型）：支持首尾帧 + 任意中间锚帧（0 帧误差，8 模型横评保真度包揽前二）+ 纯色抠图自动去背（贴屏率 1/6→0/6）+ 多模态参考，同时在 MultiRef-Compass 9/13 项领先原版 H3。欢迎试用并反馈！"
      : "Full Compose2VA is now unlocked directly on the released 33B weights (zero weight update needed): combine first/last keyframes, arbitrary interior mid-frame anchors (0-frame error, #1/#2 across 8 open models), automatic solid-cutout neutralization (0/6 blackout), and multimodal references in one checkpoint. Try it and share feedback!",
    scores: [{label: "Turbo",value:zh ? "6 步" : "6 steps"}, {label: "Base",value:zh ? "50 步" : "50 steps"}]
  };
}
export const omniLaunch: Milestone = {
  id: "omni", date: "2026-12-25", kind: "release",
  copy: { en: copy("en"), zh: copy("zh") }
};
