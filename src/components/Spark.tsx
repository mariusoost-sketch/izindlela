import type { WdiPoint } from '../data/wdi'

export function Spark({ points }: { points: WdiPoint[] }) {
  if (points.length < 2) return null
  const width = 148
  const height = 40
  const min = Math.min(...points.map((point) => point.value))
  const max = Math.max(...points.map((point) => point.value))
  const span = max - min || 1
  const d = points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * width
      const y = height - ((point.value - min) / span) * (height - 6) - 3
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <svg width={width} height={height} aria-hidden="true" className="mt-2">
      <path d={d} fill="none" stroke="#0077C8" strokeWidth="2" />
    </svg>
  )
}
