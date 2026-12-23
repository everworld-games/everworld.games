# Website verification

## Pages and media

- English and Chinese homepages and architecture guides.
- Original EverWorld logo and wordmark, product cover and three version introductions.
- Seventeen videos with posters and bilingual subtitles.
- Eight localized overview/version images and five shared-mechanism figures.
- Responsive navigation, image viewer, video controls and keyboard focus handling.

The homepage cover follows the introduction. In both READMEs it appears immediately
above the vision/application section, after the original branding and project introduction.

## Checks

```bash
npm ci
npm run verify
npx playwright install --with-deps chromium
npm test
```

`verify` checks Astro/TypeScript, bilingual content, figure hashes, README sync,
production routes and internal links. The browser suite covers desktop/mobile
navigation, video playback and subtitles, image loading, natural aspect ratios,
reading sizes, zoom/focus and mechanism deep links.

## Visual review

Inspect both languages at desktop and phone widths. Check heading hierarchy,
line breaks, paragraph spacing, diagram proportions, full-image viewing and
subtitle readability. Review complete videos for continuity and sound timing.

## Deployment

Changes to `main` run the [website workflow](../.github/workflows/website.yml).
After deployment, check the live homepages, guides, images and video controls.
