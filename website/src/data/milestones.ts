import type { Lang } from "../lib/content";
import { board, omniMilestone } from "./omni";
import { omniLaunch } from "./omniLaunch";
import wbench from "./wbench-navi.json" with { type: "json" };

interface SourceLink {
  href: string;
  label: string;
}

export interface Comparison {
  label: string;
  checked: { date: string; label: string };
  setting: string;
  columns: string[];
  groups: { label: string; rows: (string | number)[][] }[];
  note: string;
  links: SourceLink[];
}

interface MilestoneCopy {
  title: string;
  /** Set only when the heading itself should lead somewhere, such as a project page. */
  titleHref?: string;
  subtitle?: string;
  vision?: string;
  description: string;
  source?: SourceLink;
  context?: string;
  scores?: { label: string; value: string | number }[];
  comparison?: Comparison;
}

export interface Milestone {
  id: string;
  date: string;
  kind: "release" | "benchmark" | "preview";
  copy: Record<Lang, MilestoneCopy>;
}

function wbenchCopy(lang: Lang): MilestoneCopy {
  const t = wbench.copy[lang];
  const model = wbench.everworld;
  const name = lang === "zh" ? `${model.name}（${model.size}）` : `${model.name} (${model.size}) `;
  const rows = (models: typeof wbench.peers) =>
    models.map(({ name, size, overall, interaction }) => [name, size, overall, interaction]);

  return {
    title: name + t.result,
    description: t.explainer,
    source: { href: wbench.leaderboard, label: t.source },
    context: t.scope,
    scores: [
      { label: t.overall, value: model.overall },
      { label: t.interaction, value: model.interaction },
    ],
    comparison: {
      label: t.details,
      checked: { date: wbench.snapshot, label: t.snapshot },
      setting: `${wbench.task} · VLM ${wbench.judge}`,
      columns: [t.model, t.size, t.overall, t.interaction],
      groups: [
        { label: t.peerGroup, rows: rows([model, ...wbench.peers]) },
        { label: t.largerGroup, rows: rows(wbench.largerModels) },
      ],
      note: t.peerSource,
      links: [
        { href: wbench.paperTable, label: t.table },
        { href: wbench.matrixGameRelease, label: t.release },
      ],
    },
  };
}

export const milestones: Milestone[] = [
  board ? omniMilestone(board) : omniLaunch,
  {
    id: "wbench",
    date: wbench.leaderboardUpdated,
    kind: "benchmark",
    copy: { en: wbenchCopy("en"), zh: wbenchCopy("zh") },
  },
];
