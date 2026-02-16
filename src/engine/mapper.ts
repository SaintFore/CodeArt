import type { FileMetrics, GlyphParams, CompositionParams } from '../types'

function clamp(v: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, v))
}

function goldenAngle(index: number): number {
  return index * 137.508
}

function spiralPosition(
  index: number,
  total: number,
  _width: number,
  _height: number
): { x: number; y: number } {
  if (total <= 1) return { x: 0.5, y: 0.5 }

  const angle = goldenAngle(index) * (Math.PI / 180)
  const radius = 0.35 * Math.sqrt(index / total)
  const cx = 0.5 + radius * Math.cos(angle)
  const cy = 0.5 + radius * Math.sin(angle)

  return {
    x: clamp(cx, 0.08, 0.92),
    y: clamp(cy, 0.08, 0.92),
  }
}

function functionToGlyph(
  fn: FileMetrics['functions'][0],
  index: number,
  total: number,
  maxComplexity: number,
  maxLineCount: number,
  width: number,
  height: number
): GlyphParams {
  const normalizedComplexity = maxComplexity > 1
    ? clamp((fn.complexity - 1) / (maxComplexity - 1))
    : 0

  const normalizedDepth = clamp(fn.maxDepth / 8)
  const normalizedLength = clamp(fn.lineCount / Math.max(maxLineCount, 1))
  const normalizedCalls = clamp(fn.callCount / 20)

  const intensity = normalizedComplexity * 0.5 + normalizedDepth * 0.3 + normalizedCalls * 0.2
  const danger = fn.smellScore
  const elegance = clamp(1 - danger)

  const size = 0.15 + normalizedLength * 0.35 + normalizedComplexity * 0.15
  const hue = intensity < 0.3
    ? 120 + elegance * 60
    : intensity < 0.6
      ? 40 + (1 - intensity) * 30
      : 0 + danger * 20

  const branches = Math.max(2, Math.min(12, fn.callCount))
  const depth = Math.max(1, Math.min(6, fn.maxDepth))
  const position = spiralPosition(index, total, width, height)

  return {
    name: fn.name,
    intensity: clamp(intensity),
    danger: clamp(danger),
    elegance: clamp(elegance),
    size: clamp(size, 0.1, 0.6),
    hue,
    branches,
    depth,
    position,
  }
}

export function metricsToComposition(
  metrics: FileMetrics,
  width = 1200,
  height = 900
): CompositionParams {
  const maxLineCount = Math.max(
    1,
    ...metrics.functions.map((f) => f.lineCount)
  )

  const glyphs = metrics.functions.map((fn, i) =>
    functionToGlyph(
      fn,
      i,
      metrics.functions.length,
      metrics.maxComplexity,
      maxLineCount,
      width,
      height
    )
  )

  const avgSmell =
    metrics.functions.length > 0
      ? metrics.functions.reduce((a, f) => a + f.smellScore, 0) /
        metrics.functions.length
      : 0

  const health = clamp(1 - avgSmell)

  const bgHue = health > 0.7 ? 220 : health > 0.4 ? 270 : 340

  return { glyphs, health, bgHue, width, height }
}
