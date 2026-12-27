import './InkPortrait.css'

// Width of a card relative to its height
export const ratioOf = (portrait) => (portrait.landscape ? 1.55 : 3 / 4)

// Width of a row of cards relative to their height, without the gaps
export const rowRatio = (row) => row.reduce((sum, p) => sum + ratioOf(p), 0)

// An ink sketch of someone, pinned to the map. The height comes from the
// --portrait-h variable and the width from the owner (see ratioOf).
export default function InkPortrait({ portrait, ...props }) {
  return (
    <figure className="ink-portrait" {...props}>
      <img src={portrait?.image} alt="" />
      <figcaption>{portrait?.name}</figcaption>
    </figure>
  )
}
