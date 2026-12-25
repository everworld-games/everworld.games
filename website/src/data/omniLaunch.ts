import type { Milestone } from "./milestones";

function copy(lang: "en" | "zh") {
  const zh = lang === "zh";
  return {
    title: "EverWorld Omni 1.0",
    titleHref: "/" + lang + "/omni/",
    source: { label: zh ? "进入 Omni 项目页" : "Explore Omni", href: "/" + lang + "/omni/" },
    context: "33B · MultiRef-Compass",
    description: zh
      ? "在 1.5B 上验证交互控制与空间记忆后，我们基于开源 MiniMax-H3 构建了 EverWorld 首个 All-in-One 多模态视频生成基础模型。单一 33B 主干统一覆盖 T2VA / I2VA / FL2VA / Ref2VA，并零样本解锁 Composed2VA（同一请求同时组合首尾帧与图像/视频/纯音频参考）。在 MultiRef-Compass 上 9/13 项领先原版 H3，推理 SDK 与 50 步 Base / 6 步 Turbo 权重均已开源。"
      : "After validating interactive control and spatial memory at 1.5B, we built EverWorld’s first All-in-One multimodal video foundation model on open-weight MiniMax-H3. One unified 33B backbone covers T2VA, I2VA, FL2VA and Ref2VA — and unlocks zero-shot Composed2VA combining keyframes with image, video or standalone voice audio references in one request. It leads original H3 on 9 of 13 MultiRef-Compass metrics; SDK, 50-step Base and 6-step Turbo weights are public.",
    scores: [{label: zh ? "开放模型" : "Open models",value:"#1/4"}, {label: zh ? "综合" : "Overall",value:"#3/8"}]
  };
}
export const omniLaunch: Milestone = {
  id: "omni", date: "2026-12-21", kind: "benchmark",
  copy: { en: copy("en"), zh: copy("zh") }
};
