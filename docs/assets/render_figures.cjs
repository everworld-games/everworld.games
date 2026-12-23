#!/usr/bin/env node
// Rasterize the checked-in vector sources at 2x for consistent GitHub typography.
// Optional documentation tool; @napi-rs/canvas is not a model dependency.
const fs = require('node:fs');
const path = require('node:path');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');

const fontRoots = [
  process.env.EVERWORLD_FONTS,
  '/usr/share/fonts/dejavu',
  '/usr/share/fonts/truetype/dejavu',
].filter(Boolean);
const fontRoot = fontRoots.find(root => fs.existsSync(path.join(root, 'DejaVuSans.ttf')));
if (!fontRoot) throw new Error('Install DejaVu fonts or set EVERWORLD_FONTS to their directory.');
for (const [file, family] of [
  ['DejaVuSans.ttf', 'DejaVu Sans'],
  ['DejaVuSans-Bold.ttf', 'DejaVu Sans'],
  ['DejaVuSansMono.ttf', 'DejaVu Sans Mono'],
  ['DejaVuSansMono-Bold.ttf', 'DejaVu Sans Mono'],
]) {
  if (!GlobalFonts.registerFromPath(path.join(fontRoot, file), family)) {
    throw new Error(`Unable to register ${file}`);
  }
}

(async () => {
  for (const name of ['everworld', 'architecture', 'model-ports', 'looped-mot', 'state-memory', 'streaming-runtime']) {
    const source = fs.readFileSync(path.join(__dirname, `${name}.svg`));
    const header = source.toString().match(/width="(\d+)" height="(\d+)"/);
    if (!header) throw new Error(`Missing dimensions: ${name}`);
    const width = Number(header[1]), height = Number(header[2]);
    const canvas = createCanvas(width * 2, height * 2);
    const context = canvas.getContext('2d');
    // Rasterize the SVG itself at 2x; scaling an already-rasterized image blurs text.
    const highResolution = source.toString().replace(
      /width="\d+" height="\d+"/,
      `width="${width * 2}" height="${height * 2}"`,
    )
      // The browser keeps fallbacks; Skia gets the explicitly registered family.
      .replaceAll('font-family="DejaVu Sans,Arial,sans-serif"', 'font-family="DejaVu Sans"')
      .replaceAll('font-family="DejaVu Sans Mono,Consolas,monospace"', 'font-family="DejaVu Sans Mono"');
    const image = await loadImage(Buffer.from(highResolution));
    context.drawImage(image, 0, 0);
    fs.writeFileSync(path.join(__dirname, `${name}.png`), await canvas.encode('png'));
    console.log(`${name}: ${width * 2} × ${height * 2}`);
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
