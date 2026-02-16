import type { GlyphParams } from '../types'

export function generateStormPaths(
  g: GlyphParams,
  cx: number,
  cy: number,
  scale: number
): string[] {
  const paths: string[] = []
  const armCount = Math.max(3, Math.round(3 + g.danger * 8))
  const spiralTurns = 1.5 + g.intensity * 3
  const maxRadius = scale * (0.3 + g.danger * 0.3)
  const pointsPerArm = 40

  for (let arm = 0; arm < armCount; arm++) {
    const baseAngle = (arm / armCount) * Math.PI * 2
    let d = `M ${cx} ${cy}`

    for (let i = 1; i <= pointsPerArm; i++) {
      const t = i / pointsPerArm
      const angle = baseAngle + t * spiralTurns * Math.PI * 2
      const radius = t * maxRadius
      const turbulence = Math.sin(t * 15 + arm * 2) * scale * 0.02 * g.danger
      const px = cx + Math.cos(angle) * radius + turbulence
      const py = cy + Math.sin(angle) * radius + turbulence * 0.7

      if (i === 1) {
        d += ` L ${px} ${py}`
      } else {
        const prevT = (i - 1) / pointsPerArm
        const prevAngle = baseAngle + prevT * spiralTurns * Math.PI * 2
        const prevRadius = prevT * maxRadius
        const cpx = cx + Math.cos((prevAngle + angle) / 2) * (prevRadius + radius) / 2 + turbulence * 2
        const cpy = cy + Math.sin((prevAngle + angle) / 2) * (prevRadius + radius) / 2
        d += ` Q ${cpx} ${cpy} ${px} ${py}`
      }
    }
    paths.push(d)
  }

  const ringCount = Math.round(2 + g.danger * 4)
  for (let r = 0; r < ringCount; r++) {
    const radius = maxRadius * ((r + 1) / (ringCount + 1))
    const distortion = g.danger * 0.15
    const segments = 48
    let ringPath = ''

    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2
      const wobble = 1 + Math.sin(a * (3 + r)) * distortion + Math.cos(a * (5 + r * 2)) * distortion * 0.5
      const px = cx + Math.cos(a) * radius * wobble
      const py = cy + Math.sin(a) * radius * wobble
      ringPath += i === 0 ? `M ${px} ${py}` : ` L ${px} ${py}`
    }
    ringPath += ' Z'
    paths.push(ringPath)
  }

  return paths
}

export function stormColors(g: GlyphParams): { arms: string; rings: string; glow: string; core: string } {
  const h = 0 + g.danger * 30
  const s = 60 + g.danger * 30
  const l = 45 + (1 - g.danger) * 20
  return {
    arms: `hsl(${h}, ${s}%, ${l}%)`,
    rings: `hsla(${h + 10}, ${s}%, ${l + 10}%, 0.4)`,
    glow: `hsla(${h}, 90%, 50%, ${0.2 + g.danger * 0.3})`,
    core: `hsl(${h - 10}, ${s + 10}%, ${l - 15}%)`,
  }
}
