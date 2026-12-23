# GPT Image 2 product visuals

This set has 18 reviewed images: ten bilingual roadmap/version figures, six
English cover/technical figures, and two localized social covers. The Chinese
product overview is the shared style reference. Sixteen new originals were generated with
**gpt-image-2**, high quality, at 1536 × 1024, with that overview as style reference
and each previous figure as factual context.

The narrative is: **interact with a scene, compose executable spaces, collaborate
with autonomous characters**. Technical figures start with the experience they
explain, followed by its mechanism. They preserve execution authority, isolated
planning, the native U→G path, bank-only recurrence and validated history updates.

- [Catalog](catalog.json): roles, paths, language and text alternatives.
- [Prompts](prompts/): exact generation briefs and visible copy.
- [Manifest](manifest.json): reviewed hashes, dimensions and model.
- [Publisher](publish.py): local WebP exports and accessible SVG containers.

Production metadata records the source model and file hashes. Keep service
credentials and raw generation responses outside the repository.

## Editing and review

Update a prompt, generate with GPT Image 2 and inspect the output at full resolution
before replacing its PNG. Review text, arrows, state transitions, model boundaries
and counterpart-language consistency. Run `python docs/assets/product-visuals/publish.py`
to refresh WebP, SVG containers and manifest. This command does not generate artwork.

SVG files embed the reviewed WebP with an accessible title and description, preserving
legacy links. They are not editable vectors. The website uses external WebP to keep
HTML small and enable caching. The social image is center-cropped to 1200 × 630;
review that crop as well as the original. The full prompt keeps copy within its safe area.

The Chinese social cover edits the approved English original with GPT Image 2.
`social` publishes `media/og.webp`; `social-zh` publishes `media/og-zh.webp`.
The home cover, image lightbox and Open Graph preview select the page language.
