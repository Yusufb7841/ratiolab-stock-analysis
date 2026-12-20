// The geometry of a sparkline: a tiny line without axes. A plain function, so it can be tested without React.

/**
 * The points of an SVG polyline for the values, e.g. "0,18 50,10 100,2": the first value at the left edge, the last at
 * the right; the highest value at the top and the lowest at the bottom, `padding` pixels away from the edge so the line
 * is not cut off. A flat series is drawn in the middle.
 */
export function sparklinePoints(values: number[], width: number, height: number, padding = 2): string {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const step = values.length > 1 ? width / (values.length - 1) : 0
  return values
    .map((value, index) => {
      const x = index * step
      const y = max === min ? height / 2 : padding + ((max - value) / (max - min)) * (height - 2 * padding)
      return `${round(x)},${round(y)}`
    })
    .join(' ')
}

/** One decimal is enough for screen pixels and keeps the SVG short */
function round(value: number): number {
  return Math.round(value * 10) / 10
}
