// Cuts the campaign map into small WebP tiles for the login background.
// Re-run after replacing public/maps/campaign-map.jpg:
//   npm install --no-save sharp && node scripts/build-login-map.mjs
import { mkdir, rm } from 'node:fs/promises'
import sharp from 'sharp'

const SRC = 'public/maps/campaign-map.jpg'
const OUT = 'public/maps/login'

// Keep in sync with src/components/login/mapGeometry.js
const WIDTH = 11520
const HEIGHT = 6480
const COLS = 16
const ROWS = 12

await rm(OUT, { recursive: true, force: true })
await mkdir(OUT, { recursive: true })
await sharp(SRC).resize(1440).webp({ quality: 60 }).toFile(`${OUT}/base.webp`)

const { data, info } = await sharp(SRC)
  .resize(WIDTH, HEIGHT)
  .raw()
  .toBuffer({ resolveWithObject: true })
const tileW = WIDTH / COLS
const tileH = HEIGHT / ROWS

for (let row = 0; row < ROWS; row++) {
  for (let col = 0; col < COLS; col++) {
    await sharp(data, { raw: info })
      .extract({ left: col * tileW, top: row * tileH, width: tileW, height: tileH })
      .webp({ quality: 62 })
      .toFile(`${OUT}/${row}-${col}.webp`)
  }
}
