// Turns character art in assets/portraits into brown ink drawings on parchment
// for the login screen. Add an entry below, then run:
//   npm install --no-save sharp && node scripts/build-portraits.mjs
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const OUT = 'public/portraits'
const WIDTH = 480
const HEIGHT = 600

// crop: the 4:5 area to use, as fractions of the source image. `cx` is its
// centre, `top` its upper edge and `height` its height.
// lift: below 1 brightens dark paintings before inking.
const PORTRAITS = [
  { file: 'aldric-thornvale.png', crop: { cx: 0.475, top: 0, height: 1 }, lift: 0.72 },
  { file: 'prince-akram.jpg', crop: { cx: 0.47, top: 0.16, height: 0.72 }, lift: 0.62 },
]

const INK = [58, 30, 14]
const PAPER = [226, 200, 150]

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

await mkdir(OUT, { recursive: true })

for (const { file, crop, lift } of PORTRAITS) {
  const src = sharp(`assets/portraits/${file}`)
  const meta = await src.metadata()
  const height = Math.round(meta.height * crop.height)
  const width = Math.min(meta.width, Math.round((height * WIDTH) / HEIGHT))
  const left = Math.round(Math.min(meta.width - width, Math.max(0, meta.width * crop.cx - width / 2)))
  const top = Math.min(meta.height - height, Math.round(meta.height * crop.top))

  const grey = await src
    .extract({ left, top, width, height })
    .resize(WIDTH, HEIGHT, { kernel: 'lanczos3' })
    .flatten({ background: '#000' })
    .greyscale()
    .normalise({ lower: 1, upper: 99 })
    .toColourspace('b-w')
    .png()
    .toBuffer()
  const raw = (img) => img.toColourspace('b-w').raw().toBuffer()
  const tone = await raw(sharp(grey).blur(1.2))
  const fine = await raw(sharp(grey).blur(0.6))
  const wide = await raw(sharp(grey).blur(9))

  const out = Buffer.alloc(WIDTH * HEIGHT * 3)
  for (let i = 0; i < WIDTH * HEIGHT; i++) {
    const x = ((i % WIDTH) / WIDTH - 0.5) * 2
    const y = (Math.floor(i / WIDTH) / HEIGHT - 0.5) * 2
    // Pen lines: where a pixel is darker than its surroundings
    const line = Math.min(1, (fine[i] + 14) / (wide[i] + 14)) ** 1.5
    // Wash: the painting's light and shade, kept off pure black
    const wash = 0.2 + 0.8 * (tone[i] / 255) ** lift
    // Fade to bare paper towards the edges, like an unfinished sketch
    const edge = smooth(0.62, 1.02, Math.hypot(x, y * 0.94))
    const grain = (Math.random() - 0.5) * 0.05
    const v = Math.min(1, Math.max(0, line * wash * (1 - edge) + edge + grain))
    for (let c = 0; c < 3; c++) out[i * 3 + c] = INK[c] + (PAPER[c] - INK[c]) * v
  }
  const name = file.replace(/\.\w+$/, '')
  await sharp(out, { raw: { width: WIDTH, height: HEIGHT, channels: 3 } })
    .webp({ quality: 82 })
    .toFile(`${OUT}/${name}.webp`)
}
