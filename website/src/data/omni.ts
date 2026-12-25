import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Lang, Localized } from "../lib/content";
import type { Milestone } from "./milestones";

interface Result {
  model: string;
  access: "closed" | "open" | "weights" | "preview";
  cases: string;
  place: number | null;
  rank13: number | null;
  rank4: number | null;
  mean9: number | null;
  shared_place?: number;
  shared_rank?: number;
  scores: Record<string, number | null>;
  ranks: Record<string, number | null>;
}

interface Board {
  rows: Result[];
  paired: Record<string, { VTQ: { common: number; wins: number; losses: number; ties: number } }>;
  metrics: Record<string, string>;
  shared_metrics: string[];
  paper: string;
  complete: number;
  place4: number;
}

interface Scene {
  id: string;
  title: Localized;
  cue: Localized;
  prompt: string;
  excerpt: Localized;
  rewrite: Localized;
}

// Only private previews may load the approved scores and scene text.
const source = process.env.EVERWORLD_OMNI_PREVIEW;
export const board: Board | undefined = source
  ? JSON.parse(readFileSync(join(source, "data/multiref.json"), "utf8"))
  : undefined;
export const scenes: Scene[] = source
  ? JSON.parse(readFileSync(join(source, "data/scenes.json"), "utf8"))
  : [];
if (source && (!scenes.length || scenes.some(s => !s.prompt?.trim() ||
    [s.title, s.cue, s.excerpt, s.rewrite].some(copy => !copy?.zh?.trim() || !copy?.en?.trim())))) {
  throw new Error("Incomplete bilingual Omni scene copy");
}
const modelId = "EverWorld-Omni-1.0";
export const modelTitle = "EverWorld Omni 1.0";
export const displayModel = (name: string) => name === modelId ? modelTitle : name;
export const repo = "https://github.com/everworld-games/EverWorld-Omni";
export const weights = "https://huggingface.co/EverWorld/EverWorld-Omni-1.0";
export const openRows = (board?.rows ?? []).filter(r => r.shared_place)
  .sort((a, b) => a.shared_place! - b.shared_place!);

export function omniResults(data: Board) {
  const omni = data.rows.find(row => row.access === "preview");
  const h3 = data.rows.find(row => row.model === "MiniMax-H3 Ref");
  const gemini = data.rows.find(row => row.model === "Gemini-Omni");
  if (!omni?.place || !omni.shared_place || omni.model !== modelId ||
      !h3?.place || !gemini?.rank13 || !omni.rank13) {
    throw new Error("Missing the approved Omni comparison");
  }
  const metrics = Object.keys(data.metrics);
  const wins = metrics.filter(m => omni.scores[m]! > h3.scores[m]!).length;
  const leaders = metrics.filter(m => omni.ranks[m] === 1);
  return { omni, h3, gemini, wins, leaders };
}

export function omniMilestone(data: Board): Milestone {
  const { omni, wins, leaders } = omniResults(data);
  const copy = (lang: Lang) => {
    const t = (zh: string, en: string) => lang === "zh" ? zh : en;
    return {
      title: modelTitle,
      vision: t("我们的目标是打造全球最强的开源多模态视频生成模型，让每个人都能创造并进入一个可以实时交互的世界。", "Our goal is to build the world’s most capable open model for multimodal video generation, so anyone can create a world and interact with it in real time."),
      subtitle: t("All-in-One 开源多模态视频生成基础模型", "An All-in-One Open Multimodal Video Foundation Model"),
      description: t(
        "从文本、首帧、首尾帧、多模态参考出发，或在单次请求中同时组合首尾帧与参考（Composed2VA，含首帧 + 纯音频音色参考），Omni 用同一个 33B 模型同步生成画面、对白、音效与配乐。",
        "Start with text, a first frame, a pair of keyframes, multimodal references, or combine keyframes and references together in one request (Composed2VA, including first-frame + standalone voice audio). One 33B model generates visuals, dialogue, sound effects and music together."
      ),
      source: { href: lang === "zh" ? repo + "/blob/main/README.zh-CN.md" : repo, label: t("GitHub · 私有预览", "GitHub · Private preview") },
      context: t("33B · 50 步 Base", "33B · 50-step Base"),
      scores: [
        { label: t("开放模型 · 7 项共有指标", "Open · 7 shared metrics"), value: `#${omni.shared_place}/${openRows.length}` },
        { label: t("开闭源综合 · 13 项", "Overall · 13 metrics"), value: `#${omni.place}/${data.complete}` },
        { label: t("指标高于 H3 Ref2VA", "Metrics above H3 Ref2VA"), value: `${wins}/${Object.keys(data.metrics).length}` },
        { label: t("开闭源总榜单项第一", "First across open and closed models"), value: `${leaders.length}×#1` },
      ],
    };
  };
  return { id: "omni", date: "2026-12-21", kind: "preview", copy: { en: copy("en"), zh: copy("zh") } };
}
