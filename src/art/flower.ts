import type { GlyphParams } from '../types'

export function generateFlowerPaths(g: GlyphParams, cx: number, cy: number, scale: number): string[] {
  const paths: string[] = []
  const petalCount = Math.max(5, Math.round(8 + g.elegance * 12))
  const petalLength = scale * (0.3 + g.elegance * 0.4)
  const petalWidth = scale * (0.08 + g.elegance * 0.12)

  for (let i = 0; i < petalCount; i++) {
    const angle = (i / petalCount) * Math.PI * 2
    const wobble = Math.sin(i * 2.3) * 0.1
    const len = petalLength * (0.8 + Math.sin(i * 1.7) * 0.2)

    const tipX = cx + Math.cos(angle + wobble) * len
    const tipY = cy + Math.sin(angle + wobble) * len

    const cp1x = cx + Math.cos(angle - 0.3) * len * 0.6
    const cp1y = cy + Math.sin(angle - 0.3) * len * 0.6
    const cp2x = cx + Math.cos(angle + 0.3) * len * 0.6
    const cp2y = cy + Math.sin(angle + 0.3) * len * 0.6

    const perpAngle = angle + Math.PI / 2
    const widthOffset = petalWidth * (0.5 + Math.sin(i * 3.1) * 0.3)

    const leftX = cx + Math.cos(perpAngle) * widthOffset
    const leftY = cy + Math.sin(perpAngle) * widthOffset
    const rightX = cx - Math.cos(perpAngle) * widthOffset
    const rightY = cy - Math.sin(perpAngle) * widthOffset

    paths.push(
      `M ${leftX} ${leftY} Q ${cp1x} ${cp1y} ${tipX} ${tipY} Q ${cp2x} ${cp2y} ${rightX} ${rightY} Z`
    )
  }

  const coreRadius = scale * 0.06
  const corePoints = 24
  let corePath = ''
  for (let i = 0; i <= corePoints; i++) {
    const a = (i / corePoints) * Math.PI * 2
    const r = coreRadius * (1 + Math.sin(i * 5) * 0.15)
    const px = cx + Math.cos(a) * r
    const py = cy + Math.sin(a) * r
    corePath += i === 0 ? `M ${px} ${py}` : ` L ${px} ${py}`
  }
  corePath += ' Z'
  paths.push(corePath)

  return paths
}

export function flowerColors(g: GlyphParams): { petals: string; core: string; glow: string } {
  const h = 120 + g.elegance * 60
  const s = 50 + g.elegance * 30
  const l = 55 + g.elegance * 15
  return {
    petals: `hsl(${h}, ${s}%, ${l}%)`,
    core: `hsl(${h + 30}, ${s + 10}%, ${l - 20}%)`,
    glow: `hsla(${h}, ${s}%, ${l + 20}%, 0.3)`,
  }
}
