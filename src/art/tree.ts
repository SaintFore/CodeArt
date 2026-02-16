import type { GlyphParams } from '../types'

interface Branch {
  x1: number
  y1: number
  x2: number
  y2: number
  thickness: number
  depth: number
}

export function generateTreeBranches(
  g: GlyphParams,
  cx: number,
  baseY: number,
  scale: number
): Branch[] {
  const branches: Branch[] = []
  const maxDepth = Math.min(g.depth + 2, 8)
  const trunkLength = scale * (0.2 + g.size * 0.15)
  const spreadAngle = 25 + g.branches * 3
  const lengthDecay = 0.65 + (1 - g.intensity) * 0.1

  function grow(
    x: number,
    y: number,
    angle: number,
    length: number,
    thickness: number,
    depth: number
  ): void {
    if (depth > maxDepth || length < 2) return

    const radians = (angle * Math.PI) / 180
    const endX = x + Math.sin(radians) * length
    const endY = y - Math.cos(radians) * length

    branches.push({ x1: x, y1: y, x2: endX, y2: endY, thickness, depth })

    const branchCount = depth < 2 ? Math.min(g.branches, 4) : Math.min(g.branches, 3)
    const angleStep = (spreadAngle * 2) / Math.max(branchCount - 1, 1)

    for (let i = 0; i < branchCount; i++) {
      const branchAngle =
        branchCount === 1
          ? angle
          : angle - spreadAngle + angleStep * i

      const jitter = (Math.random() - 0.5) * 10 * g.intensity
      const newLength = length * lengthDecay * (0.9 + Math.random() * 0.2)
      const newThickness = thickness * 0.6

      grow(endX, endY, branchAngle + jitter, newLength, newThickness, depth + 1)
    }
  }

  grow(cx, baseY, 0, trunkLength, 3 + g.size * 4, 0)
  return branches
}

export function treeColors(g: GlyphParams): { trunk: string; leaves: string; glow: string } {
  const h = 30 + g.elegance * 90
  const s = 30 + g.intensity * 40
  return {
    trunk: `hsl(${h - 80}, ${s - 10}%, 35%)`,
    leaves: `hsl(${h}, ${s + 20}%, 50%)`,
    glow: `hsla(${h}, ${s}%, 60%, 0.2)`,
  }
}
