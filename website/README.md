# EverWorld project site

A bilingual Astro/TypeScript static site, independent of the Python model
package. English is the default entry; Chinese has the same films, explanations,
architecture guide and navigation. Node **22.12+** is required; CI uses Node 22
and `npm ci` with the committed lock file.

The home has five sections: positioning, interactive livestreams/playable stories,
three versions with product walkthroughs, one product capability overview, and a joining contact.
The technical guide pairs four core features with their technical optimizations
for each version, alongside the model architecture and five shared-foundation figures. These mappings, model-focus
notes and home-page summaries come from `docs/roadmap.json`; `content:sync` writes
the same feature tables into both READMEs and `content:check` detects drift.
Four current films (three user scenarios plus one preview) use native 1080p
Seedance standard scenery and audio, authored product interfaces, and bilingual
captions. Production notes are available below the player.

The site builds from checked-in videos, illustrations and subtitles.
See [media production](MEDIA.md) for source tools and editing details.

## Local development

```bash
cd website
npm ci
npm run dev
```

Use the printed local origin with these paths:

| Path | Page |
| --- | --- |
| `/` | Redirect to English |
| `/en/` | English project site |
| `/zh/` | 中文项目站 |
| `/en/guide/` | Vision and architecture guide |
| `/zh/guide/` | 中文愿景与架构指南 |

Development, preview, links, captions and deployed assets use the root path of
`everworld.games`. GitHub Pages continues to host the built site. See
[CUSTOM_DOMAIN.md](CUSTOM_DOMAIN.md) for DNSPod records and the coordinated cutover.

## Content and assets

- `src/data/showcase.json` is the website and video catalog: stage studies,
  applications, English/Chinese site copy, relative asset paths and media classifications.
- `docs/roadmap.json` at the repository root is the current technical roadmap:
  version definitions, principles and acceptance gates. It supplies the root
  README summary/milestones and the website's positioning, stage names, statuses,
  principles and gates. `src/lib/content.ts` reads it directly; content validation
  rejects stale cached summaries. Film metadata remains tied to what the
  already-produced footage actually illustrates.
- `brand.cover` in `showcase.json` selects the English or Chinese cover for the
  homepage, image lightbox and Open Graph preview. Chinese artwork is exported
  from `docs/assets/product-visuals/everworld-social-zh.png`; keep its crop readable.
- `src/data/captions.json` is the bilingual timed caption source. Final VTT files
  are published alongside the films.
- `docs/vision.md` and `docs/vision.zh-CN.md` at the repository root supply the two
  guide pages. Model algorithms remain in `docs/architecture.md`.
- `public/media/manifest.json` records every selected asset hash, media profile,
  provenance and review scope. Generation task/account receipts stay private.
- `scripts/build-diagrams.mjs` publishes eight reviewed README images as WebP editions and SVG containers, plus five technical WebP figures at the
  existing site URLs: the overview and three architectures, in both languages.
  Run `npm run diagrams` after publishing reviewed images with `python docs/assets/product-visuals/publish.py`.
  `npm run diagrams:check` prevents the site from diverging from those sources.
- `scripts/build-brand.mjs` creates the vector logo and favicon, retains the GPT Image 2 social cover,
  and publishes the bilingual product overview. Run `npm run brand` after editing it.
- `npm run content:sync` updates README principles, version summaries and milestones
  from `docs/roadmap.json`, and application films/media indexes from `showcase.json`.
  `npm run content:check` detects stale copies. The detailed README prose is authored
  directly in English and Chinese.
- Current GPT Image 2 illustrations and their source live in `docs/assets/roadmap/`;
  [figure instructions](../docs/assets/roadmap/README.md) cover generation prompts,
  visual review and WebP publishing independently of site media.
- Stage-specific technical questions, learning focus, acceptance examples and
  film scopes live in `showcase.json`. `ObjectRecipe.astro` explains coarse
  generative objects; `LiveInteraction.astro` presents a labeled target sequence
  and the three coordinated loops. The sequence illustrates dialogue, planning and execution timing.
- `npm run graphics:sync` refreshes only reviewed diagram/brand/social-cover
  hashes after visual review. It retains all film hashes, review flags and
  provenance. No private media-production receipts are needed for a graphics-only
  update. Changed graphics use a site-revision query to avoid stale browser caches.

Videos load only when opened, start muted and share one dialog/player. Closing
the dialog pauses playback, removes the source and restores focus. Both subtitle
tracks are available, with the current page language selected initially. Navigation and video controls support keyboards. Reduced-motion preferences
disable transitions and smooth scrolling; no video plays on page load.

## Reading layout and figures

The home and guide use self-hosted Inter Variable and Noto Sans SC Variable,
with standard sans-serif body text, a consistent heading scale and 16–18px
reading copy. Font packages are pinned in the lockfile and bundled locally;
readers do not depend on a third-party font service.

The guide separates a comfortable prose width from wider, uncropped 3:2 figures.
A chapter index stays alongside desktop content and wraps above mobile content.
Each version presents its image before a responsive feature/implementation list.
Five shared-foundation figures (system, memory, streaming, Looped MoT, ports)
are reachable in the core-mechanism section with stable deep links.

`DiagramFigure.astro` provides localized text alternatives and ordinary image
links. JavaScript enhances them with an accessible dialog, native-resolution
zoom, Escape-to-close and focus restoration. The fallback link remains usable
without JavaScript. `img { height: auto }` and explicit figure styles preserve
intrinsic dimensions when container widths change; film previews keep their
existing intentional crop.

Browser checks cover image ratios and overflow at 320, 390, 768, 1024 and 1440px,
minimum body-copy sizes, sans-serif chapter text, diagram zoom/focus and all five
mechanism assets, alongside existing navigation and film tests.

## Validation

```bash
npm run verify
npx playwright install --with-deps chromium
npm test
npm run preview
```

`verify` runs Astro/TypeScript checks, bilingual content and manifest validation,
README synchronization checks, the production build, and checks of built links,
fragments, base paths and publication contents. Playwright exercises both
languages on desktop/mobile, all seventeen film URLs and subtitle tracks, lazy loading,
audio control, close/focus behavior, language/deep-link switching, keyboard
reduced motion, and widths from 320 to 1440 pixels.

Visual review remains necessary: inspect fixed game mechanisms, spatial continuity, the studio layout, mug/shard identity,
subtitles, overlays and narrow-screen reading order.

The current delivery's inventory, checks and publication boundary are recorded
in [REVIEW.md](REVIEW.md).

## Deployment

After the coordinated domain cutover, the project site is served at
<https://everworld.games/>, with `/en/` and `/zh/` entrances.
See [CUSTOM_DOMAIN.md](CUSTOM_DOMAIN.md) for DNSPod and GitHub Pages settings.
GitHub Pages uses the workflow source and `EVERWORLD_PAGES_ENABLED=true`.

The workflow [`.github/workflows/website.yml`](../.github/workflows/website.yml)
builds and tests branch/PR changes, then uploads
the `everworld-site-preview` artifact. Only `website/dist/` is in that artifact. It contains the selected
finished media and static pages, without Python code, generation clients,
credentials, raw responses, task ledgers or private production inputs.

After content and media review, merge or push the update to `main`. The workflow
builds, tests and deploys through the `github-pages` environment. Verify the live
English/Chinese homes and guides, application and architecture deep links, video
playback and subtitle loading. README links point to the live site.

For a fork, enable GitHub Pages, select **GitHub Actions** as its source and set
`EVERWORLD_PAGES_ENABLED=true`. Without the variable, CI builds a preview artifact
and skips deployment.

## 中文维护说明

网站与 Python 模型工程独立，使用 Node 22 和锁定依赖。英文是默认入口，中文页面位于
`/zh/`，包含相同的应用场景、核心理念、版本介绍、能力影片、架构和研究入口。

修改统一内容清单后运行 `npm run content:sync`；修改架构内容后运行
`npm run diagrams`；修改品牌矢量后运行 `npm run brand`。字幕源在 `src/data/captions.json`，成品与来源在
`public/media/manifest.json`。模型评测记录包括 checkpoint、配置与输入来源。

README 的当前技术路线、理念和验收关口来自仓库根目录 `docs/roadmap.json`，
独立于视频的阶段文案，避免素材同步覆盖最新路线。详细双语正文直接维护；
新配图由 GPT Image 2 生成，中英文 PNG／WebP 位于 `docs/assets/roadmap/`。

网站直接读取同一技术路线，阶段技术说明和已有影片的适用范围在 `showcase.json` 中维护。
2.0 对象配方和 3.0 全双工时序在指南中单独展开。
`npm run diagrams` 发布 README 的同源架构图；人工检查后运行 `npm run graphics:sync`
更新图形哈希，不改写影片来源与审核记录。

提交前运行 `npm run verify` 和 `npm test`，并人工检查画面、字幕与手机布局。
工作流位于 `.github/workflows/website.yml`，负责构建、测试和生成预览产物。
当前项目的 Pages 已启用，README 已连接正式站点。审核后推送 `main`，工作流自动构建、测试和部署。
新 fork 需要启用 GitHub Pages，选择 GitHub Actions 来源并设置 `EVERWORLD_PAGES_ENABLED=true`。
