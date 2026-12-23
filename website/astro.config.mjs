import { defineConfig } from 'astro/config';
import { omniAssets } from "./scripts/omni-assets.mjs";
import { copyFile, mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const preview = process.env.EVERWORLD_OMNI_PREVIEW;
// Only copy reviewed assets into the private build. Keep public/ unchanged.
async function copyPreview({ dir }) {
  const files = ['data/multiref.csv'];
  const scenes = JSON.parse(await readFile(join(preview, 'data/scenes.json'), 'utf8'));
  if (scenes.map(({ id }) => id).join(',') !== 'velvet,laces,reef') {
    throw new Error('Unexpected Omni preview scenes');
  }
  const cards = new URL('media/omni/comparison/', dir);
  await mkdir(cards, { recursive: true });
  for (const { id } of scenes) {
    // The website and the model repository use different display names on the same stills.
    for (const ext of ['.jpg', '-omni.mp4', '-h3.mp4']) {
      const src = join(preview, '../../preview_assets/side_by_side', id + '-site' + ext);
      await copyFile(src, new URL(id + ext, cards));
    }
  }
  for (const file of files) {
    const target = new URL('media/omni/' + file.replace(/^assets\//, ''), dir);
    await mkdir(new URL('.', target), { recursive: true });
    await copyFile(join(preview, file), target);
  }
}

export default defineConfig({
  site: 'https://everworld.games',
  base: '/',
  output: 'static',
  integrations: [omniAssets, ...(preview ? [{ name: 'omni-preview', hooks: { 'astro:build:done': copyPreview } }] : [])],
  trailingSlash: 'always',
  build: { format: 'directory' },
});
