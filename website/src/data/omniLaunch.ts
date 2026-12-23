import type { Milestone } from "./milestones";

function copy(lang: "en" | "zh") {
  const zh = lang === "zh";
  return {
    title: "EverWorld Omni 1.0",
    titleHref: "/" + lang + "/omni/",
    source: { label: zh ? "进入 Omni 项目页" : "Explore Omni", href: "/" + lang + "/omni/" },
    context: "33B · MultiRef-Compass",
    description: zh
      ? "在 1.5B 上验证交互控制与空间记忆后，我们基于开源 MiniMax-H3 构建了 EverWorld 首个 All-in-One 多模态视频生成基础模型。Omni 的 33B 主干完整覆盖 H3 的生成任务。在本项目的多参考评测中，Omni 在 13 项指标中的 9 项领先原版 H3。推理代码与 50 步 Base 权重已公开。"
      : "After validating interactive control and spatial memory at 1.5B, we built EverWorld’s first All-in-One multimodal video foundation model on open-weight MiniMax-H3. Omni’s 33B backbone covers the full H3 task set and leads the original H3 on 9 of 13 metrics in our multi-reference evaluation. The inference code and the 50-step Base weights are now public.",
    scores: [{label: zh ? "开放模型" : "Open models",value:"#1/4"}, {label: zh ? "综合" : "Overall",value:"#3/8"}]
  };
}
export const omniLaunch: Milestone = {
  id: "omni", date: "2026-12-21", kind: "benchmark",
  copy: { en: copy("en"), zh: copy("zh") }
};
