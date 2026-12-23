import raw from "../data/showcase.json";
import roadmap from "../../../docs/roadmap.json";

export type Lang = "en" | "zh";
export type Localized = Record<Lang, string>;
export type StageId = "v1" | "v2" | "v3";
export interface Demo {
  id: string;
  stage: StageId | "all";
  role: "overview" | "primary" | "capability" | "application" | "showreel" | "story" | "trailer" | "experience";
  title: Localized;
  description: Localized;
  watch: Localized;
  mechanism: Localized;
  duration: number;
  kind: "concept";
  archived?: boolean;
  poster: string;
  video: string;
  captions: Record<Lang, string>;
}
export interface Stage {
  id: StageId;
  version: string;
  accent: "mint" | "blue" | "amber";
  status: Localized;
  title: Localized;
  subtitle: Localized;
  description: Localized;
  promise: Localized;
  primary: string;
  capabilities: string[];
  principles: Localized[];
  roadmap: Localized;
  boundary: Localized;
  architecture: Localized[];
  navLabel: Localized;
  heroLabel: Localized;
  story: string;
  headline: Localized;
  useCaseDescription: Localized;
  userRole: Localized;
  experiencePromise: Localized;
  keywords: Localized[];
  heroSummary: Localized;
  focus: Localized;
  gate: Localized;
  technical: Array<{ title: Localized; description: Localized }>;
  features: Array<{ title: Localized; optimization: Localized }>;
  modelFocus: Localized;
  learning: Localized;
  acceptance: Localized;
  mediaScope: Localized;
  figureHeight: number;
}
export interface Application {
  id: string;
  label: Localized;
  domain: "entertainment";
  category: Localized;
  title: Localized;
  description: Localized;
  uses: Localized[];
  connection: Localized;
  architecture: StageId;
  demo?: string;
  schematic?: "conversation";
}
export const stages: Stage[] = raw.stages.map((stage) => {
  const plan = roadmap.stages.find((item) => item.id === stage.id);
  if (!plan) throw new Error(`Missing roadmap definition: ${stage.id}`);
  return {
    ...stage,
    subtitle: plan.name,
    status: plan.status,
    roadmap: plan.milestones,
    focus: plan.focus,
    gate: plan.gate,
    headline: plan.headline,
    description: plan.summary,
    heroSummary: plan.summary,
    useCaseDescription: plan.landingSummary,
    features: plan.features,
    modelFocus: plan.modelFocus,
  } as Stage;
});
export const content = {
  ...raw,
  brand: { ...raw.brand, tagline: roadmap.positioning },
  designRevision: roadmap.revision,
  stages,
};
export const demos = raw.demos as Demo[];
export const applications = raw.applications as Application[];
export const coreIdeas = roadmap.principles.map((idea, index) => ({
  ...raw.coreIdeas[index],
  ...idea,
}));
export const localize = (value: Localized, lang: Lang) => value[lang];
export const ui = (key: keyof typeof raw.ui, lang: Lang): string =>
  raw.ui[key][lang];
export const asset = (path: string): string =>
  `${import.meta.env.BASE_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
export const graphic = (path: string): string =>
  `${asset(path)}?v=${encodeURIComponent(raw.revision)}`;
export const page = (lang: Lang, suffix = ""): string =>
  asset(`${lang}/${suffix}`);
export const github = (path = ""): string =>
  path ? `${raw.repository}/blob/main/${path}` : raw.repository;
export function getDemo(id: string): Demo {
  const item = demos.find((demo) => demo.id === id);
  if (!item) throw new Error(`Unknown demo: ${id}`);
  return item;
}
