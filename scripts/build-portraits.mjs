// Turns character art in assets/portraits into brown ink drawings on parchment
// for the login screen. Add an entry below, then run:
//   npm install --no-save sharp && node scripts/build-portraits.mjs
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const OUT = 'public/portraits'
const PORTRAIT = [480, 600]
const LANDSCAPE = [960, 540]

// crop: the area to use (4:5, or 16:9 with `landscape`), as fractions of the source image. `cx` is its
// centre, `top` its upper edge and `height` its height.
// lift: below 1 brightens dark paintings before inking.
const PORTRAITS = [
  { file: 'aldric-thornvale.jpg', crop: { cx: 0.505, top: 0.01, height: 0.95 }, lift: 0.72 },
  { file: 'brecca-nyvrlight.jpg', crop: { cx: 0.5, top: 0.005, height: 0.75 }, lift: 0.7 },
  { file: 'kira-greenwood.jpg', crop: { cx: 0.5, top: 0.01, height: 0.75 }, lift: 0.72 },
  { file: 'harridan-flay.jpg', crop: { cx: 0.505, top: 0.01, height: 0.72 }, lift: 0.8 },
  { file: 'isolde-gleamreach.jpg', crop: { cx: 0.52, top: 0, height: 0.85 }, lift: 0.8 },
  { file: 'calitha-wavescribe.jpg', crop: { cx: 0.545, top: 0, height: 0.8 }, lift: 0.72 },
  { file: 'eryndor-galehart.jpg', crop: { cx: 0.525, top: 0, height: 0.9 }, lift: 0.85 },
  { file: 'grist-harrow.jpg', crop: { cx: 0.44, top: 0.05, height: 0.75 }, lift: 0.62 },
  { file: 'raviaan-lorvax.jpg', crop: { cx: 0.52, top: 0, height: 0.72 }, lift: 0.8 },
  { file: 'merrick-kael.jpg', crop: { cx: 0.43, top: 0, height: 0.75 }, lift: 0.65 },
  { file: 'veradis-kastell.jpg', crop: { cx: 0.44, top: 0, height: 1 }, lift: 0.62 },
  { file: 'the-hanged-king.png', crop: { cx: 0.52, top: 0.08, height: 0.92 }, lift: 0.8 },
  { file: 'chief-talanara.jpg', crop: { cx: 0.51, top: 0, height: 0.7 }, lift: 0.68 },
  { file: 'prince-akram.jpg', crop: { cx: 0.47, top: 0.16, height: 0.72 }, lift: 0.62 },
  { file: 'zahir-ilyas.jpg', crop: { cx: 0.505, top: 0, height: 1 }, lift: 0.75 },
  { file: 'aeron-thalor.jpg', crop: { cx: 0.505, top: 0, height: 0.9 }, lift: 0.6 },
  { file: 'solan-varoth.jpg', crop: { cx: 0.545, top: 0.02, height: 0.95 }, lift: 0.55 },
  { file: 'queen-seraphine.jpg', crop: { cx: 0.505, top: 0.03, height: 0.5 }, lift: 0.62 },
  { file: 'the-blade.jpg', crop: { cx: 0.572, top: 0.01, height: 0.6 }, lift: 0.5 },
  { file: 'aemon-blackthorn.jpg', crop: { cx: 0.47, top: 0, height: 0.85 }, lift: 0.55 },
  { file: 'amara-vaelorus.jpg', crop: { cx: 0.492, top: 0.03, height: 0.62 }, lift: 0.75 },
  { file: 'calai-vaelorus.jpg', crop: { cx: 0.505, top: 0.01, height: 0.55 }, lift: 0.75 },
  { file: 'eldrina-othryss.jpg', crop: { cx: 0.485, top: 0, height: 0.62 }, lift: 0.6 },
  { file: 'maelissa-fellcrest.jpg', crop: { cx: 0.505, top: 0.01, height: 0.48 }, lift: 0.6 },
  { file: 'vaiel-sythrak.jpg', crop: { cx: 0.535, top: 0, height: 0.75 }, lift: 0.62 },
  { file: 'quenlin.jpg', crop: { cx: 0.495, top: 0.0, height: 0.62 }, lift: 0.68 },
  { file: 'kestrell.jpg', crop: { cx: 0.485, top: 0.01, height: 0.58 }, lift: 0.55 },
  { file: 'zhaelyth-skeldar.jpg', crop: { cx: 0.505, top: 0.02, height: 0.45 }, lift: 0.52 },
  { file: 'anthracia.jpg', crop: { cx: 0.58, top: 0.08, height: 0.8 }, lift: 0.7 },
  { file: 'athenodorus.png', crop: { cx: 0.45, top: 0.27, height: 0.6 }, lift: 0.8 },
  { file: 'blood-lord-varrox.png', crop: { cx: 0.5, top: 0.13, height: 0.42 }, lift: 0.65 },
  { file: 'saretha-duneveil.png', crop: { cx: 0.53, top: 0.05, height: 0.55 }, lift: 0.8 },
  { file: 'cloak.png', crop: { cx: 0.54, top: 0.05, height: 0.6 }, lift: 0.62 },
  { file: 'corben-thornstep.png', crop: { cx: 0.62, top: 0.03, height: 0.75 }, lift: 0.68 },
  { file: 'dohma-raskovar.png', crop: { cx: 0.52, top: 0.17, height: 0.45 }, lift: 0.55 },
  { file: 'glaive-beast.png', crop: { cx: 0.38, top: 0.32, height: 0.52 }, lift: 0.7 },
  { file: 'lady-avalla.png', crop: { cx: 0.4, top: 0.4, height: 0.52 }, lift: 0.85 },
  { file: 'lord-erasmus.png', crop: { cx: 0.58, top: 0.07, height: 0.55 }, lift: 0.65 },
  { file: 'nightmare.png', crop: { cx: 0.36, top: 0.2, height: 0.68 }, lift: 0.7 },
  { file: 'qar.png', crop: { cx: 0.45, top: 0.02, height: 0.36 }, lift: 0.7 },
  { file: 'queen-bargnot.png', crop: { cx: 0.41, top: 0.1, height: 0.62 }, lift: 0.6 },
  { file: 'rhazim-athor.png', crop: { cx: 0.43, top: 0.18, height: 0.58 }, lift: 0.55 },
  { file: 'eshren-delar.png', crop: { cx: 0.48, top: 0.04, height: 0.58 }, lift: 0.75 },
  { file: 'scytha.png', crop: { cx: 0.24, top: 0, height: 0.58 }, lift: 0.75 },
  { file: 'shtriga-nonna.png', crop: { cx: 0.44, top: 0.03, height: 0.5 }, lift: 0.8 },
  { file: 'glint.png', crop: { cx: 0.6, top: 0.12, height: 0.52 }, lift: 0.95 },
  { file: 'soup.jpg', crop: { cx: 0.485, top: 0.16, height: 0.66 }, lift: 0.7 },
  { file: 'ygzereth.png', crop: { cx: 0.47, top: 0, height: 1 }, lift: 0.62 },
  { file: 'zengar.png', crop: { cx: 0.52, top: 0.05, height: 0.62 }, lift: 0.5 },
  { file: 'hall-of-voices.webp', crop: { cx: 0.54, top: 0, height: 1 }, lift: 0.6, landscape: true },
]

const INK = [58, 30, 14]
const PAPER = [226, 200, 150]

// Same grain every run, so rebuilding leaves finished portraits unchanged
const grainAt = (i) => {
  const n = Math.sin(i * 12.9898) * 43758.5453
  return n - Math.floor(n) - 0.5
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

await mkdir(OUT, { recursive: true })

for (const { file, crop, lift, landscape } of PORTRAITS) {
  const [outW, outH] = landscape ? LANDSCAPE : PORTRAIT
  const src = sharp(`assets/portraits/${file}`)
  const meta = await src.metadata()
  const height = Math.round(meta.height * crop.height)
  const width = Math.min(meta.width, Math.round((height * outW) / outH))
  const left = Math.round(Math.min(meta.width - width, Math.max(0, meta.width * crop.cx - width / 2)))
  const top = Math.min(meta.height - height, Math.round(meta.height * crop.top))

  const grey = await src
    .extract({ left, top, width, height })
    .resize(outW, outH, { kernel: 'lanczos3' })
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

  const out = Buffer.alloc(outW * outH * 3)
  for (let i = 0; i < outW * outH; i++) {
    const x = ((i % outW) / outW - 0.5) * 2
    const y = (Math.floor(i / outW) / outH - 0.5) * 2
    // Pen lines: where a pixel is darker than its surroundings
    const line = Math.min(1, (fine[i] + 14) / (wide[i] + 14)) ** 1.5
    // Wash: the painting's light and shade, kept off pure black
    const wash = 0.2 + 0.8 * (tone[i] / 255) ** lift
    // Fade to bare paper towards the edges, like an unfinished sketch
    // (landscapes fade later and squarer, to show more of the scene)
    const edge = landscape
      ? smooth(0.78, 1, (x ** 4 + y ** 4) ** 0.25)
      : smooth(0.62, 1.02, Math.hypot(x, y * 0.94))
    const grain = grainAt(i) * 0.05
    const v = Math.min(1, Math.max(0, line * wash * (1 - edge) + edge + grain))
    for (let c = 0; c < 3; c++) out[i * 3 + c] = INK[c] + (PAPER[c] - INK[c]) * v
  }
  const name = file.replace(/\.\w+$/, '')
  await sharp(out, { raw: { width: outW, height: outH, channels: 3 } })
    .webp({ quality: 82 })
    .toFile(`${OUT}/${name}.webp`)
}
