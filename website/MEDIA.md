# Media production

The website combines product walkthroughs, bilingual architecture illustrations
and a shared cover. Final files are checked into `public/media/`, `public/diagrams/`
and `public/brand/`; ordinary website builds use those files directly.

## Current walkthroughs

The 102-second film **Shape what happens next / 下一幕，因你而变** follows a
journey from the harbor workshop to the lighthouse. The three version videos
use the same shop, guide, dock and destination.

| Chapter | Time | Interaction |
| --- | --- | --- |
| Player goal | 0–6.5 s | Choose the lighthouse and enter the shop |
| 1.0 | 6.5–31 s | Ring the bell, ask for a chart and return to its changed state |
| 2.0 | 31–57 s | Edit connected areas, inspect the layout and set the mooring rule |
| 3.0 | 57–95 s | Interrupt the guide, revise tasks and coordinate boat preparation |
| Closing | 95–102 s | Release the line, depart and hold the EverWorld identity |

Five explanation pauses total 21 seconds. Character dialogue plays continuously;
narration leaves time to read inputs and outcomes. The separate version films
are 24, 28 and 30 seconds long.

### Sources and editing

- **Scenes and reference images:** GPT Image 2.
- **Video, dialogue and narration:** Seedance 2.0; the current films use the standard variant.
- **Interface:** authored input cards, layout controls, coarse geometry, rule feedback and task progress.
- **Edit:** generated shots, interface animation, dialogue, harbor ambience and bilingual subtitles.
- **Delivery:** H.264/AAC, 1920 × 1080, 24 playback fps, fast start and one-second keyframe intervals.

Interface responses are animated as part of the walkthrough. Production methods,
asset hashes and encoding profiles are recorded in [the manifest](public/media/manifest.json).
The video player offers English and Chinese subtitles and starts muted.

## Earlier feature videos

| Video | Production method |
| --- | --- |
| State persistence | Generated cup-break footage, a camera excursion over its final frame, one impact sound and continuous ambience |
| Perception | Generated photographic and geometric views with illustrative detection boxes |
| Reconciliation | A background ghosting edit aligned to the broken-cup reference |
| Executable scenes | Generated coarse door motion followed by an appearance reveal |
| Physical behavior | Door footage with an animated controller diagram |
| Counterfactual planning | Two generated action outcomes, aligned to one starting scene and followed by the selected continuation |
| Local assets | A Gaussian-inspired still composited with a local action region |
| Games | A scripted lever-and-door sequence rendered from a fixed camera |
| Spatial exploration | Generated monocular camera travel through a garden |
| Reels | Edited sequences assembled from the corresponding source films |

The original version studies use a workshop with a red cup, a blue cup and a door.
The game and exploration videos use a cliff observatory and an orbital garden.
These earlier films use 1280 × 720 delivery and bilingual VTT subtitles.

## Illustrations and cover

The 17 product illustrations were generated with GPT Image 2. Prompts, file roles
and publishing instructions are in [the figure catalog](../docs/assets/product-visuals/README.md).
PNG files are the originals; WebP files serve the site. SVG containers preserve
existing image URLs and accessible descriptions. The logo remains a vector asset.
The shared cover appears above the README vision sections, below the homepage
introduction and in link previews.

## Updating assets

1. Produce and review the edited film or illustration.
2. Export the video, poster and both subtitle tracks under versioned filenames.
3. Update `src/data/showcase.json`, `src/data/captions.json` and the matching
   manifest entry, including production method, encoding profile and file hashes.
4. Run `npm run content:sync`, `npm run verify` and `npm test`.
5. Inspect the complete video, subtitles and mobile layout before publishing.

Keep generator credentials, raw responses and source recordings outside the site
bundle. Asset metadata records the source tool and production method; model
inference runs have their own checkpoint, configuration and evaluation records.

### Earlier export scripts

The legacy export scripts use Python media dependencies, FFmpeg and Playwright.
They expect source images and shots under a caller-provided directory:

```bash
node scripts/render-overlays.mjs --out "$EVERWORLD_MEDIA_DIR/overlays"
python scripts/export-media.py --sources "$EVERWORLD_MEDIA_DIR" \
  --overlays "$EVERWORLD_MEDIA_DIR/overlays"
```

Use the current catalog and manifest to preserve newer assets when working with
these earlier exporters. Check frame continuity, object identity, action timing,
audio onset, subtitle readability and image proportions.

## 中文说明

首页影片与三个版本短片共用海港、工坊、向导和灯塔，依次介绍场景互动、空间编排
与角色协作。场景、声音和配音由 GPT Image 2、Seedance 制作，界面反馈与任务进度
通过动画和剪辑编排。视频、字幕和配图的文件信息统一记录在素材清单中。

更新素材后同步内容与哈希，运行构建和浏览器检查，并完整观看视频、核对字幕与
手机布局。生成服务凭据和原始制作记录保存在网站发布目录之外。
