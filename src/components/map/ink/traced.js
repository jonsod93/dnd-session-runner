import { paste } from './cutout'

// Beasts that are not made up here, but taken from the pictures of them.

const cut = (c, make, alpha = 1) => { const before = c.globalAlpha; c.globalCompositeOperation = 'destination-out'; c.globalAlpha = alpha; make(); c.globalAlpha = before; c.globalCompositeOperation = 'source-over' }

// ── The Glaive Beast ─────────────────────────────────────────────────────────

// Cut into pieces from its own silhouette (see scripts/build-ink-cutouts.mjs), and put
// together again around its joints. In the picture it looks to the left.
const INKED = '#110905'
const piece = (c, name, [x, y], angle, then) => { c.save(); c.translate(x, y); c.rotate(angle); c.translate(-x, -y); then?.(); paste(c, [name], INKED); c.restore() }

// It faces right here. gait: where it is in its run, or 0 as it stands. tail: how far its
// tail has shot off to somewhere else (see glaiveTail), from 0 to 1
const EYE = [144, 668]
export function glaiveBeast(c, t, { gait = 0, tail = 0 } = {}) {
  c.save()
  c.scale(-0.125, 0.125)
  c.translate(-750, -984)
  const run = gait ? 1 : 0
  const breath = Math.sin(t * 1.5)
  // It bounds: down in front, then up again
  c.translate(700, 700); c.rotate(run * 0.09 * Math.sin(gait) + 0.006 * breath); c.translate(-700, -700 - run * 46 * Math.max(0, Math.cos(gait)))
  const sway = 0.045 * Math.sin(t * 1.1) + run * 0.07 * Math.sin(gait + 1)
  if (tail < 0.98) {
    c.globalAlpha = 1 - tail
    piece(c, 'b.tail', [1075, 525], sway, () => piece(c, 'b.whip', [1440, 335], sway * 1.2, () => piece(c, 'b.glaive', [1120, 140], sway * 1.5 + 0.03 * Math.sin(t * 1.7))))
    c.globalAlpha = 1
  }
  piece(c, 'b.fore', [360, 690], run * 0.42 * Math.cos(gait + 0.7))
  piece(c, 'b.mid', [830, 625], run * 0.5 * Math.sin(gait + 2.4))
  piece(c, 'b.leg', [1000, 580], -run * 0.42 * Math.sin(gait) + 0.006 * breath)
  piece(c, 'b.jaw', [288, 705], -0.08 + 0.05 * Math.sin(t * 1.3) - run * (0.12 + 0.12 * Math.max(0, Math.sin(gait))))
  paste(c, ['b.body'], INKED)
  // Its eye, a little larger than it is drawn and open around the slit
  cut(c, () => { c.beginPath(); c.ellipse(...EYE, 31, 36, 0, 0, 7); c.ellipse(EYE[0] - 4, EYE[1], 6, 27, 0, 0, 7); c.fill('evenodd') })
  piece(c, 'b.arm', [590, 595], run * 0.5 * Math.cos(gait) + 0.008 * breath)
  c.restore()
}

// Where its eye is, in metres from where it stands
export function glaiveEye(t, { gait = 0, size = 1, flip = false } = {}) {
  const run = gait ? 1 : 0
  const a = run * 0.09 * Math.sin(gait) + 0.006 * Math.sin(t * 1.5)
  const [x, y] = [EYE[0] - 700, EYE[1] - 700 - run * 46 * Math.max(0, Math.cos(gait))]
  const k = (0.125 * size) / 31
  return [(flip ? 1 : -1) * k * (700 + x * Math.cos(a) - y * Math.sin(a) - 750), -k * (700 + x * Math.sin(a) + y * Math.cos(a) - 984)]
}

// Only its tail, reaching in from the right with the blade ahead. k: how far it has come
export function glaiveTail(c, k) {
  c.save()
  c.translate(108 - 148 * k, -36)
  c.rotate(-0.05 - 0.12 * (1 - k)); c.scale(0.17, 0.17); c.translate(-520, -42)
  piece(c, 'b.whip', [1120, 140], -0.35, () => piece(c, 'b.tail', [1440, 335], -0.5))
  paste(c, ['b.glaive'], INKED)
  c.restore()
}

// ── Zengar ───────────────────────────────────────────────────────────────────

// Everything from the coils up, once as it was drawn and once as it sways, on canvases of
// their own, so that no seams show between the rows. bend(up): how far a row has moved,
// from 0 at the coils to 1 at the top.
const HOOD = [1500, 1080]
const canvas = () => Object.assign(document.createElement('canvas'), { width: HOOD[0], height: HOOD[1] })
let hood = null
function hooded(bend) {
  if (!hood) {
    hood = [canvas(), canvas()]
    paste(hood[0].getContext('2d'), ['z.hood'], INKED)
  }
  const [still, sways] = hood
  const c = sways.getContext('2d')
  c.clearRect(0, 0, ...HOOD)
  const row = 4
  for (let y = 0; y < HOOD[1]; y += row) c.drawImage(still, 0, y, HOOD[0], row, bend(Math.max(0, (1010 - y) / 1010)), y, HOOD[0], row)
  return sways
}

// Six heads that grow out of one hood, which stays in one piece just as it was drawn. It
// faces left here, and sways like a cobra: the higher up, the further. rise: 0 down among
// its coils to 1 reared up. strike: how far it has thrown itself forwards, 0 to 1
export function zengar(c, t, { rise = 1, strike = 0 } = {}) {
  c.save()
  c.scale(-0.112, 0.112)
  c.translate(-655, -1168)
  paste(c, ['z.coils'], INKED)
  // The tip of its tail, behind the hood until that moves away
  c.fillStyle = INKED
  c.beginPath(); c.moveTo(464, 562); c.quadraticCurveTo(476, 505, 520, 462); c.quadraticCurveTo(503, 520, 500, 590); c.closePath(); c.fill()
  // Everything above turns around where its neck leaves the coils
  c.translate(640, 1010)
  c.rotate(0.14 * strike + 0.75 * (1 - rise) + 0.008 * Math.sin(t * 0.8))
  c.scale(1, 0.25 + 0.75 * rise)
  c.translate(-640, -1010)
  c.drawImage(hooded((up) => up * up * (26 * Math.sin(t * 0.8 - up * 1.6) + 270 * up * strike)), 0, 0)
  c.restore()
}

// ── Glint ────────────────────────────────────────────────────────────────────

// The prince's lightbender. It faces right here. perched: up on its rock, as in the picture.
// Otherwise it is on level ground, and gait is where it is in its run. leap: how far into a
// leap it is, 0 to 1 and back. nod: how far it follows something with its head
export function lightbender(c, t, { perched = false, gait = 0, leap = 0, nod = 0 } = {}) {
  const breath = Math.sin(t * 1.2)
  const run = gait ? 1 : 0
  c.save()
  c.scale(0.104, 0.104)
  c.translate(-640, -1176)
  if (perched) paste(c, ['g.rock'], INKED)
  // Down in front where there is no rock to stand on, and up again as it leaps
  c.translate(370, 1150); c.rotate((perched ? 0 : 0.16) - 0.34 * leap); c.translate(-370, -1150)
  const level = perched ? 0 : -0.16
  const swing = (k) => run * 0.5 * Math.sin(gait + k) + level * 0.6
  const front = (k, x, y) => { c.save(); c.translate(790 + x, 740 + y); c.rotate(swing(k)); if (!perched) c.scale(1.12, 1.36); c.translate(-790, -740); paste(c, ['g.front'], INKED); c.restore() }
  piece(c, 'g.tail', [430, 870], 0.045 * Math.sin(t * 0.9) + 0.1 * leap)
  if (!perched) front(1.2, 70, -12)
  piece(c, 'g.far', [640, 820], swing(3.4))
  piece(c, 'g.hind', [530, 780], swing(2.6))
  paste(c, ['g.body'], INKED)
  front(0.4, 0, 0)
  // What hangs around its head follows, more slowly
  piece(c, 'g.mane', [850, 620], 0.012 * breath + level * 0.7 + nod * 0.3 + 0.12 * leap, () => {
    for (const [name, k] of [['g.star', 0], ['g.other', 2]]) { c.save(); c.translate(0, 9 * Math.sin(t * 0.8 + k)); paste(c, [name], INKED); c.restore() }
  })
  c.restore()
}

// ── Ygzereth ─────────────────────────────────────────────────────────────────

// The spirit of the jungle under the city: two flowers for heads, on a body of roots. heal: 0
// while it is ill and hangs its heads, to 1 once it is itself again
export function ygzereth(c, t, { heal = 0 } = {}) {
  const breath = Math.sin(t * (0.9 + 0.3 * heal))
  const down = 1 - heal
  c.save()
  c.scale(0.172, 0.172)
  c.translate(-770, -1000)
  // It sags on its legs
  const body = () => { c.translate(0, 60 * down + 5 * breath) }
  const leg = (name, at, lean) => { c.save(); c.translate(at[0], at[1] + 60 * down + 5 * breath); c.rotate(lean * down * 0.09); c.scale(1, 1 - (60 * down + 5 * breath) / (985 - at[1])); c.translate(-at[0], -at[1]); paste(c, [name], INKED); c.restore() }
  leg('y.e', [1130, 590], -1)
  leg('y.a', [410, 650], 1)
  leg('y.c', [890, 640], 0.6)
  c.save(); body(); piece(c, 'y.vine', [1180, 480], (0.03 + 0.03 * heal) * Math.sin(t * 0.7) + 0.12 * down); c.restore()
  leg('y.d', [1060, 610], -0.5)
  leg('y.b', [780, 620], 0.8)
  c.save()
  body()
  paste(c, ['y.body'], INKED)
  for (const [name, [x, y], [u, v], way] of [['y.1', [450, 430], [450, 280], -1], ['y.2', [1010, 480], [1020, 310], 1]]) {
    // The petals close a little around the heart of each flower
    const open = 0.8 + 0.2 * heal + 0.012 * Math.sin(t * 1.1 + way)
    const flower = () => piece(c, name, [x, y], way * 0.2 * down + 0.025 * Math.sin(t * 0.8 + way), () => { c.translate(u, v); c.scale(open, open); c.translate(-u, -v) })
    // Out of the dark behind it first, or its lines would be lost
    cut(c, flower)
    flower()
  }
  c.restore()
  c.restore()
}

// ── The one on the iron door ─────────────────────────────────────────────────

// 268 wide and 200 high, the middle of his foot at 0,0
export const KING = 'M-162,-200.7L-162.3,-200L-148,-185L-135,-174.7L-131,-172.5L-127,-168.6L-126,-169.1L-124.7,-168L-125,-166.8L-124,-166.3L-122.5,-167L-123.7,-166L-122,-164.7L-121,-164.2L-120.3,-165L-121.8,-166L-121,-166.3L-109,-162.2L-92,-162.2L-91,-163L-89,-162.6L-87,-163.2L-84.4,-163L-82.7,-162L-88,-160.7L-90,-161.7L-91,-160.8L-97,-159.8L-114,-159.6L-117,-161L-118,-160.4L-124,-160.5L-127,-161.5L-131,-161.6L-131.4,-161L-130,-160.4L-119,-159.4L-115,-158.3L-95,-158.4L-109,-155.9L-114,-155.9L-117,-157.6L-122,-156.8L-128,-158.8L-133,-159L-139.2,-162L-136.3,-163L-137,-163.4L-141,-162.8L-140.3,-164L-141,-164.5L-143,-164.6L-153,-168.8L-166,-179.8L-166.7,-179L-164.1,-176L-165.3,-176L-178,-182.7L-183,-187.4L-184,-186.7L-186,-187.7L-186.7,-187L-185.7,-186L-186.7,-186L-205,-191.9L-205.8,-191L-196.1,-188L-186,-183.5L-164.7,-171L-188,-180.2L-204,-184.2L-207.1,-184L-194,-179.4L-189.3,-177L-191,-176.4L-195,-178L-196,-177L-178.3,-172L-170,-167.1L-165.9,-166L-166.1,-165L-164,-163.9L-146,-155.6L-143.5,-156L-144,-154.9L-141,-154.7L-127,-148.5L-118.6,-146L-121,-144.9L-127,-144.5L-137,-147.6L-137.8,-147L-135.5,-146L-137,-145.6L-147.6,-147L-150,-148.4L-152,-147.6L-163,-147.8L-166,-149.2L-167,-148.2L-179,-155.6L-181.7,-158L-181,-159L-182,-159L-187,-163.1L-188,-162.7L-193,-166.3L-194,-165.9L-201,-168.6L-201.5,-168L-191,-162.5L-180,-152.9L-174,-149L-180,-148.6L-186,-149.4L-196,-149.4L-202,-148.4L-207,-148.4L-207.7,-148L-207,-147.6L-205,-147.5L-193,-148L-184,-147.4L-181.5,-146L-187,-144.9L-191.7,-145L-193,-143.8L-201.5,-143L-179,-142.9L-158,-139.2L-156.7,-138L-163,-136.9L-169.6,-137L-166.6,-136L-190,-131.5L-198,-132.3L-200,-131.5L-204,-131.8L-218.8,-136L-218,-136.8L-213.6,-137L-225,-137.3L-208,-130.4L-195.2,-128L-208.5,-123L-204,-122.8L-202,-121.4L-195,-124.1L-184,-126.5L-183,-127.4L-177,-128.6L-175,-128L-175.4,-127L-179,-125.7L-192,-117.6L-203,-115.1L-215.2,-110L-213,-109.9L-207,-111.9L-202,-111.7L-201.7,-111L-206.7,-107L-210,-105.5L-214.4,-105L-210,-104.5L-201,-106.3L-185,-108.1L-180,-109.1L-179,-110L-185,-105.7L-195.9,-100L-194.5,-99L-207,-89L-213.2,-82L-213,-81.2L-203,-90.6L-188,-100.4L-186,-101.3L-185,-100.4L-184,-101L-177,-107.4L-173.9,-109L-178,-103.3L-179.9,-102L-182,-97.3L-187.2,-92L-186.6,-91L-190.7,-85L-205,-75.5L-212,-68.8L-224,-69.5L-234,-71.4L-244.4,-71L-229,-69.3L-226,-68.2L-225,-66.6L-223,-67.1L-218,-65.6L-211,-65.6L-210,-65L-219,-64L-225,-63.9L-227,-65.2L-229,-64.4L-233,-64.8L-233.9,-64L-221.4,-61L-209.8,-61L-203,-62.6L-188,-68.4L-178,-73.5L-166,-82.2L-165.8,-80L-168.8,-72L-168.8,-57L-168,-55.1L-167,-63.6L-164,-75.7L-160,-82.9L-153.3,-91L-150.3,-96L-145,-102L-131.6,-109L-126.7,-110L-126.3,-111L-125.3,-111L-124.7,-110L-129,-108.9L-131,-106.9L-137,-105.1L-143.6,-100L-147.4,-96L-152.2,-86L-152,-85.1L-147,-89.5L-146,-89.2L-146.9,-83L-146.9,-81L-146,-80.3L-141,-89L-140.8,-81L-136.7,-71L-137,-65.1L-136,-64.3L-131.6,-65L-125.8,-61L-125.2,-52L-127.6,-50L-127,-49.1L-124,-50L-108.5,-56L-116.5,-46L-115,-45.4L-112,-47L-103,-54.7L-93,-59.3L-92,-58L-89,-59.7L-88.7,-59L-89.5,-58L-96,-53.6L-106,-51.8L-108.6,-47L-108,-46.5L-102,-47.9L-88,-56.3L-89.3,-51L-88.5,-50L-89,-48L-88,-47.3L-86,-50.6L-84,-51.6L-83.9,-51L-85.4,-47L-84.9,-46L-86,-41L-85,-40.1L-77.7,-45L-83,-40.4L-86.6,-36L-85,-35.9L-77,-39.5L-76,-39L-78,-38.8L-80,-36.8L-83,-35.6L-84.4,-34L-84,-33.4L-71.7,-32L-75.8,-30L-75.1,-29L-78,-28.6L-79,-27.7L-76,-26.2L-65.6,-27L-69,-24L-71.6,-23L-77,-16.9L-79,-16.4L-86,-10.7L-90,-8.8L-91,-8L-91,-6.9L-96,-4.8L-96.7,-4L-96,-2.5L-91.1,-4L-87,-8L-87.5,-7L-86,-6.7L-82,-10.3L-79,-11.6L-79,-13.1L-78,-12.7L-73,-15.5L-71.3,-17L-72.2,-18L-71,-19.1L-69,-18L-66,-22.2L-63.6,-23L-61.5,-26L-60,-26.2L-50,-36.9L-48,-37.3L-45,-43.1L-43.3,-40L-42.7,-37L-43.4,-34L-49,-27.8L-50,-31.7L-55,-27.5L-55.9,-28L-55.2,-29L-56,-29.7L-58.8,-22L-61,-21.4L-62.2,-20L-61,-18.4L-56,-15.5L-54.4,-17L-54,-20.4L-53,-18L-48.8,-22L-48.5,-16L-52.7,-7L-51.2,-2L-46.3,-2L-47,-7.4L-45.3,-2L-44,-1.8L41.5,-2L41.4,-6L39.8,-8L38.4,-14L30.6,-24L28,-26L28,-27L25,-28.9L26,-30L24.8,-31L25,-33.7L23.4,-37L21,-39.7L20,-38.2L16.9,-42L17,-43L12.4,-47L11.7,-48L12.8,-50L12,-51.1L11,-49.2L8,-52.2L6.2,-52L4,-50.4L1,-50.9L-6.1,-59L-5.6,-60L-6.7,-61L-5.1,-64L-7,-64.9L-8.2,-64L-7.3,-65L-8,-66L-6,-69.9L5,-85L6,-92.7L8,-99.6L6.3,-81L10.2,-73L10.4,-66L12.5,-56L15,-53L15.9,-54L14,-59L12.6,-68L13,-69.4L18.3,-62L35,-46L38.4,-41L39,-38.3L39.5,-41L37.3,-46L20,-62.9L12.9,-72L7.9,-81L9,-89.7L9.6,-85L10,-84.1L10.3,-85L9.9,-97L10.7,-101L16.8,-105L16,-105.6L11,-103.7L12,-104.8L12,-106.4L14.2,-108L12.5,-110L14,-111.6L14.4,-111L13.5,-110L15,-108.8L21,-116.1L22,-115.1L22,-112.8L23,-113.1L24.1,-110L25,-100.4L25.6,-108L26,-108.9L27,-108.6L33.6,-100L42,-85.2L42.6,-86L36.8,-98L40.6,-95L41,-93.9L41,-95L42.3,-96L41,-96.3L31,-106.5L27.8,-113L25.8,-120L26.5,-126L25,-129.8L24.2,-129L25.2,-123L23.9,-125L23,-128.5L24.8,-130L22.5,-137L23,-138.8L27,-134.4L27.8,-135L23,-141.3L23,-143L19.8,-149L30.2,-157L31.1,-160L32,-160.6L32,-163.6L27,-157.4L22,-154L22.4,-166L19,-172.6L15.3,-178L14.6,-178L18.5,-168L20.4,-161L20.1,-155L19,-152.5L13.5,-168L0.9,-183L-5,-186.9L-9,-190.6L-15,-193.5L-30,-195.4L-42,-192.7L-54,-186.6L-68,-174.9L-73,-172.4L-76,-175.7L-77,-174.5L-78.2,-176L-81.1,-181L-83,-187.2L-83.6,-184L-81.9,-178L-76.3,-171L-84.2,-168L-90,-176.1L-91,-179.9L-91.9,-179L-91.4,-175L-89.8,-171L-87.4,-168L-93,-166.8L-94.7,-167L-95,-168.3L-95.3,-167L-96,-166.8L-104,-167.9L-132,-177.8L-143,-185.9L-143.7,-185L-143,-183.9L-149.3,-189L-148.7,-190ZM-249,-177.6L-250.1,-172L-250,-171.4L-249,-172L-248,-168.9L-247.8,-176ZM-62.3,-177L-69.1,-170L-71.3,-170L-71.1,-171ZM-210,-173.4L-210,-172.6L-207,-170.7L-202,-168.4L-201.3,-169L-203.8,-171ZM-76.5,-168L-74,-168.2L-73,-167.2L-75,-165.7L-81.6,-166ZM-128.3,-151L-119.3,-151L-116,-149.7L-115.3,-150L-117,-150.7L-118,-150L-117.5,-151L-116,-151.2L-100.9,-151L-112,-146.8L-115,-146.9L-119,-148.7ZM8.7,-137L11,-137L12,-135.9L13,-136.3L13,-134.2L14,-134L14.3,-133L14.1,-131L15,-130L16,-132.2L18.9,-125L17.4,-117L16.6,-115L14,-112.6L13,-113L12.8,-114L14,-121L14,-129.8L12.8,-129L12,-122.8L11.5,-127L10,-131.2L7,-120L6.5,-122L5.8,-122L3.2,-114L2.6,-116L3.4,-117L3,-121.4L1,-117.4L0,-119.1L-1.4,-118L-1.2,-117L-2,-116.4L-2.4,-117L1.3,-124L7.3,-131ZM-191.2,-128L-187,-128.7L-185.1,-128L-196,-125.6L-196.7,-126L-196,-126.6ZM-22.4,-127L-19.4,-126L-15.8,-123L-24,-119L-27,-119.8L-28.3,-121L-29.6,-125L-27,-126.1L-23,-126.2ZM-211,-124L-225,-118.4L-235.8,-112L-235,-111.3L-221,-118.3L-212.4,-121L-212,-121.8L-208.8,-122L-210.5,-123L-208.3,-124L-209,-124.6ZM-141.3,-121L-139.2,-121L-153,-102.5L-154.5,-101L-162,-97.6L-162.6,-97L-160.9,-96L-168,-89.9L-178,-82.8L-179,-83.1L-179.5,-82L-186,-76.8L-200,-70.9L-203,-70.9L-199,-74.6L-176,-91L-169.1,-99L-155.2,-112L-154.4,-113L-155,-114.3L-172,-98.7L-185,-89.1L-186.2,-89L-184.7,-91L-181,-94.4L-173,-99.8L-172,-99.6L-172.2,-101L-170.6,-101L-170.8,-102L-160,-110.4L-152.1,-118L-145,-119.4ZM-15.3,-121L-14.5,-121L-12,-117.9L-8,-117.4L-8,-116.7L-10.6,-116L-5.5,-114L-4.9,-113L-6,-112.3L-11,-112.3L-12,-111.4L-10.6,-115L-11,-115.9L-13,-116.6L-15,-114.4L-17,-114.6L-19,-113.4L-20,-113.5L-21.5,-116L-21.1,-118ZM-73.8,-120L-70.4,-120L-70,-119L-72.6,-118L-71.8,-117L-73,-113.9L-74.8,-114L-75,-116.7L-76.5,-118L-80.5,-119L-75,-119ZM-67.6,-113L-63,-113L-55.2,-95L-52.7,-92L-49,-89.7L-43,-89.3L-40.6,-91L-40.4,-94L-44.7,-98L-42,-97.7L-37,-94.9L-34.5,-95L-34.7,-96L-37,-97.4L-39.2,-100L-42.7,-102L-42,-102.3L-38,-101.8L-29,-96.7L-28.3,-97L-29.4,-101L-28.7,-103L-27,-103.7L-24,-102.6L-20.6,-99L-23,-99.3L-25,-97.4L-24,-99L-26,-100.6L-28,-96L-29,-95.2L-31,-95.5L-33,-93.4L-38,-92.2L-39.5,-89L-42,-86.2L-44,-86.3L-46.6,-85L-48.5,-73L-49,-61.6L-49.1,-82L-48.2,-87L-53,-90.6L-54.3,-89L-55.3,-78L-53.8,-75L-52,-61.2L-55,-67.2L-57.3,-75L-58,-92.9L-59,-84.2L-59.4,-94L-65.2,-90L-65.8,-84L-65.4,-79L-58.5,-70L-56,-64L-55,-64.1L-53,-60.7L-52,-61L-51.2,-60L-50.5,-58L-50.8,-56L-52,-56.4L-53,-55.1L-55.5,-58L-56.1,-60L-58,-61.7L-67,-76L-71.6,-89L-70.7,-98L-67,-111.5ZM-191.7,-112L-189.1,-112L-192.5,-109L-199,-107.7L-200.8,-108ZM-65,-105.7L-68.4,-97L-70.5,-94L-70,-92.3L-67,-97.7L-64.7,-100L-64.1,-104ZM-40.7,-86L-39,-86.7L-38,-86.7L-37.9,-86L-40.8,-81L-41,-79L-42,-78.4L-43,-79.2L-43,-83.3L-42,-83.7ZM-74,-76L-74,-76.6L-72,-75.4L-62,-64.6L-58.2,-58L-54.9,-54L-52,-45.8L-51,-46.1L-50,-45.1L-50,-40.7L-51,-40.3L-54.6,-48L-55,-48.7L-56,-48.5L-57.2,-52L-61.2,-57L-64.5,-64L-69.6,-69L-71.2,-73ZM-171,-72.2L-177,-67.4L-204.4,-39L-213.2,-28L-213,-26.4L-201,-38.8L-201.8,-36L-205.3,-31L-205,-29.4L-185,-52.7L-184,-53.5L-183,-52.3L-175.4,-62L-173,-66.5L-181.4,-46L-189.2,-32L-192.7,-23L-192.8,-22L-192,-21.6L-187.1,-33L-186,-34.7L-185,-34.7L-185.2,-36L-178.1,-47L-176,-48.4L-175.4,-50L-176.3,-52L-175.3,-54L-176,-55L-175,-54.4L-174.6,-55L-174.4,-56L-175.3,-57L-169.8,-70L-169.6,-72ZM-188,-67.6L-204.5,-53L-208.5,-49L-208,-48.1L-186,-67L-186,-67.7ZM18,-51L17.1,-50L18.1,-48L17.8,-46L20,-43.3L21,-45.4L22,-45L22.6,-46ZM-223,-49.1L-223.6,-48L-215,-45.5L-213,-43.1L-212,-44L-211,-43.8L-207.5,-42L-211,-46.5L-212,-45.8L-215,-48ZM-142,-39L-142.8,-37L-141,-33.7L-145,-33.1L-148,-30.9L-150.4,-27L-155.8,-25L-151,-23.5L-149,-24.2L-143,-22.7L-144,-25.1L-137,-21.5L-136.3,-22L-138,-24L-130,-20.7L-129,-21.3L-128,-20.6L-125,-21.1L-120,-18.6L-118,-19.3L-115.9,-18L-116,-17.3L-123,-16.9L-135,-19.3L-140,-18.4L-147,-15.7L-156,-15.4L-162.8,-14L-163.8,-13L-163,-12.2L-155,-13.2L-145,-13.2L-142.9,-14L-131,-13.2L-130,-14.1L-127,-13.3L-126,-14.1L-115,-14.8L-112,-14L-106,-9.4L-105,-10.5L-104,-9.2L-103,-10L-106,-14L-101,-12.4L-99,-12.7L-93,-9.3L-92.1,-10L-91.8,-11L-93,-12L-100.7,-16L-99,-17L-98.1,-20L-98.6,-23L-100,-24.3L-106,-21.4L-109.5,-18L-111,-17.8L-114,-20.6L-123,-22.8L-127,-25.1L-137.3,-37ZM-135,-11.6L-137,-9.8L-142,-9.2L-147,-7.5L-148.8,-5L-148,-4.3L-146,-6L-147.5,-4L-147,-3.2L-144,-5.2L-139,-6L-134,-9L-135.1,-7L-134,-6.7L-132,-7.3L-129,-6.4L-123,-8.2L-125,-5.8L-120,-7.1L-116,-5.6L-111,-7.7L-109,-7.8L-108.4,-9L-110,-10.3L-115,-10.4L-117,-11.4L-120,-10.8L-123,-11.8L-130,-10.7L-132,-11.6ZM-154,-4.2L-156,-3.3L-157,-1.8L-151,-1.8L-148.3,-4L-149,-4.8Z'
