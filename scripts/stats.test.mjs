import assert from 'node:assert/strict'
import test from 'node:test'
import { bestLag, ols, pearson } from './stats.mjs'

test('pearson is 1 on a perfect line', () => {
  const r = pearson([1, 2, 3, 4, 5], [2, 4, 6, 8, 10])
  assert.ok(r != null && Math.abs(r - 1) < 1e-9)
})

test('ols recovers the slope and a small standard error', () => {
  const fit = ols([1, 2, 3, 4, 5, 6], [2, 4, 6, 8, 10, 12])
  assert.ok(fit)
  assert.ok(Math.abs(fit.beta - 2) < 1e-9)
  assert.ok(fit.se < 1e-9)
  assert.equal(fit.n, 6)
})

test('best lag finds a one-year delay', () => {
  const wave = [1, 8, 2, 9, 3, 7, 4, 11, 2, 10, 5, 12, 3, 9, 6, 13, 4]
  const source = wave.map((value, index) => ({ year: 2000 + index, value }))
  const target = wave.map((value, index) => ({ year: 2001 + index, value }))
  const fit = bestLag(source, target)
  assert.ok(fit)
  assert.equal(fit.lag, 1)
  assert.ok(fit.r != null && Math.abs(fit.r - 1) < 1e-9)
})

test('a short sample is refused', () => {
  const source = [
    { year: 2010, value: 1 },
    { year: 2011, value: 2 },
    { year: 2012, value: 3 },
  ]
  const target = [
    { year: 2010, value: 4 },
    { year: 2011, value: 5 },
    { year: 2012, value: 6 },
  ]
  assert.equal(bestLag(source, target), null)
})
