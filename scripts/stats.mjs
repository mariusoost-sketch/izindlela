export function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

export function pearson(xs, ys) {
  const n = xs.length
  if (n < 3 || n !== ys.length) return null
  const mx = mean(xs)
  const my = mean(ys)
  let num = 0
  let dx = 0
  let dy = 0
  for (let i = 0; i < n; i += 1) {
    const a = xs[i] - mx
    const b = ys[i] - my
    num += a * b
    dx += a * a
    dy += b * b
  }
  if (dx === 0 || dy === 0) return null
  return num / Math.sqrt(dx * dy)
}

/** Ordinary least squares: target = a + b * source. se is the standard error of b. */
export function ols(xs, ys) {
  const n = xs.length
  if (n < 5 || n !== ys.length) return null
  const mx = mean(xs)
  const my = mean(ys)
  let sxx = 0
  let sxy = 0
  for (let i = 0; i < n; i += 1) {
    sxx += (xs[i] - mx) ** 2
    sxy += (xs[i] - mx) * (ys[i] - my)
  }
  if (sxx === 0) return null
  const beta = sxy / sxx
  const intercept = my - beta * mx
  let sse = 0
  for (let i = 0; i < n; i += 1) {
    const residual = ys[i] - (intercept + beta * xs[i])
    sse += residual * residual
  }
  const se = Math.sqrt(sse / (n - 2) / sxx)
  const r = pearson(xs, ys)
  return { intercept, beta, se, r, r2: r == null ? null : r * r, n }
}

/**
 * Pair source(year - lag) with target(year) for lags 0..maxLag.
 * Returns the lag with the largest absolute correlation, or null when every lag has fewer than minN pairs.
 */
export function bestLag(source, target, { maxLag = 3, minN = 8 } = {}) {
  const sourceByYear = new Map(source.map((point) => [point.year, point.value]))
  let best = null
  for (let lag = 0; lag <= maxLag; lag += 1) {
    const xs = []
    const ys = []
    const years = []
    for (const point of target) {
      const x = sourceByYear.get(point.year - lag)
      if (x == null || point.value == null || !Number.isFinite(x) || !Number.isFinite(point.value)) continue
      xs.push(x)
      ys.push(point.value)
      years.push(point.year)
    }
    if (xs.length < minN) continue
    const fit = ols(xs, ys)
    if (!fit || fit.r == null) continue
    const score = Math.abs(fit.r)
    if (!best || score > best.score) {
      best = {
        ...fit,
        lag,
        fromYear: years[0],
        toYear: years[years.length - 1],
        score,
      }
    }
  }
  return best
}

export const METHOD =
  'Lagged correlation and a one-variable regression on annual observations. Lags of 0, 1, 2 and 3 years are tried. The lag with the strongest absolute correlation is reported. Beta is the change in the target per one unit of the source, at that lag. The standard error is the ordinary-least-squares error of beta.'

export const MIN_N = 8
export const WEAK_R = 0.25
