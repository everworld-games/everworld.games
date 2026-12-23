# Bilingual product figures

The README, website home and guides share these reviewed **GPT Image 2**
illustrations. Each starts with a user benefit, then its supporting mechanisms.

| Figure | English | 中文 | Reader takeaway |
| --- | --- | --- | --- |
| Product journey | [PNG](roadmap-en.png) | [PNG](roadmap-zh.png) | Interact → compose spaces → collaborate with autonomous roles |
| Product overview | [PNG](model-overview-en.png) | [PNG](model-overview-zh.png) | Three cumulative versions, one shared foundation, planning before execution |
| 1.0 | [PNG](v1-stream-en.png) | [PNG](v1-stream-zh.png) | Continuous interaction and persistent consequences |
| 2.0 | [PNG](v2-generative-objects-en.png) | [PNG](v2-generative-objects-zh.png) | Create, verify and run scenes; executed state differs from appearance |
| 3.0 | [PNG](v3-live-world-en.png) | [PNG](v3-live-world-zh.png) | Real-time dialogue, role memory, isolated rollouts and execution |

The Chinese overview defines the shared visual style. Both languages preserve the shared 1.0 foundation,
2.0 execution, 3.0 independent role context, bank-only recurrence and validated
state updates.

PNG files are reviewed originals. WebP editions serve the website with explicit
dimensions, localized alt text and full-image links. SVG filenames remain as
accessible raster containers for old links, not editable vectors. Mobile product
summaries remain real page text.

## Publishing

After generation and visual review:

```bash
python docs/assets/product-visuals/publish.py
npm --prefix website run diagrams
npm --prefix website run content:sync
npm --prefix website run graphics:sync
npm --prefix website run verify
npm --prefix website test
```

`diagrams:check` compares website editions to reviewed sources. The legacy vector
builder requires `--legacy` to prevent accidental overwrite. See the
[production catalog](../product-visuals/README.md) for prompts and hashes.
