import { useMemo, useRef } from 'react'
import type { CompositionParams, GlyphParams } from '../types'
import { generateFlowerPaths, flowerColors } from '../art/flower'
import { generateStormPaths, stormColors } from '../art/storm'
import { generateTreeBranches, treeColors } from '../art/tree'

interface ArtCanvasProps {
  composition: CompositionParams | null
}

function renderGlyph(g: GlyphParams, width: number, height: number, seed: number): React.ReactElement {
  const cx = g.position.x * width
  const cy = g.position.y * height
  const scale = Math.min(width, height) * g.size

  if (g.danger > 0.55) {
    return <StormGlyph key={`storm-${seed}`} g={g} cx={cx} cy={cy} scale={scale} seed={seed} />
  }

  if (g.elegance > 0.65) {
    return <FlowerGlyph key={`flower-${seed}`} g={g} cx={cx} cy={cy} scale={scale} seed={seed} />
  }

  return <TreeGlyph key={`tree-${seed}`} g={g} cx={cx} cy={cy} scale={scale} seed={seed} />
}

function FlowerGlyph({ g, cx, cy, scale, seed }: { g: GlyphParams; cx: number; cy: number; scale: number; seed: number }) {
  const paths = useMemo(() => generateFlowerPaths(g, cx, cy, scale), [g, cx, cy, scale])
  const colors = useMemo(() => flowerColors(g), [g])

  return (
    <g className="glyph-flower" data-name={g.name}>
      <circle cx={cx} cy={cy} r={scale * 0.5} fill={colors.glow} />
      {paths.slice(0, -1).map((d, i) => (
        <path
          key={`petal-${seed}-${i}`}
          d={d}
          fill={colors.petals}
          fillOpacity={0.6 + Math.sin(i * 1.3) * 0.2}
          stroke={colors.core}
          strokeWidth={0.5}
        />
      ))}
      <path
        d={paths[paths.length - 1]}
        fill={colors.core}
      />
      <text
        x={cx}
        y={cy + scale * 0.55}
        textAnchor="middle"
        fontSize={Math.max(9, scale * 0.06)}
        fill="white"
        fillOpacity={0.7}
        fontFamily="monospace"
      >
        {g.name}
      </text>
    </g>
  )
}

function StormGlyph({ g, cx, cy, scale, seed }: { g: GlyphParams; cx: number; cy: number; scale: number; seed: number }) {
  const spiralPaths = useMemo(() => generateStormPaths(g, cx, cy, scale), [g, cx, cy, scale])
  const colors = useMemo(() => stormColors(g), [g])
  const armCount = Math.max(3, Math.round(3 + g.danger * 8))

  return (
    <g className="glyph-storm" data-name={g.name}>
      <circle cx={cx} cy={cy} r={scale * 0.55} fill={colors.glow} />

      {spiralPaths.slice(0, armCount).map((d, i) => (
        <path
          key={`arm-${seed}-${i}`}
          d={d}
          fill="none"
          stroke={colors.arms}
          strokeWidth={2 + g.danger * 2}
          strokeOpacity={0.7}
          strokeLinecap="round"
        />
      ))}

      {spiralPaths.slice(armCount).map((d, i) => (
        <path
          key={`ring-${seed}-${i}`}
          d={d}
          fill="none"
          stroke={colors.rings}
          strokeWidth={1}
        />
      ))}

      <circle cx={cx} cy={cy} r={scale * 0.04} fill={colors.core} />

      <text
        x={cx}
        y={cy + scale * 0.55}
        textAnchor="middle"
        fontSize={Math.max(9, scale * 0.06)}
        fill="#ff6b6b"
        fillOpacity={0.8}
        fontFamily="monospace"
        fontWeight="bold"
      >
        {g.name}
      </text>
    </g>
  )
}

function TreeGlyph({ g, cx, cy, scale, seed }: { g: GlyphParams; cx: number; cy: number; scale: number; seed: number }) {
  const baseY = cy + scale * 0.2
  const branches = useMemo(() => generateTreeBranches(g, cx, baseY, scale), [g, cx, baseY, scale])
  const colors = useMemo(() => treeColors(g), [g])

  return (
    <g className="glyph-tree" data-name={g.name}>
      <circle cx={cx} cy={cy} r={scale * 0.4} fill={colors.glow} />

      {branches.map((b, i) => (
        <line
          key={`branch-${seed}-${i}`}
          x1={b.x1}
          y1={b.y1}
          x2={b.x2}
          y2={b.y2}
          stroke={b.depth < 2 ? colors.trunk : colors.leaves}
          strokeWidth={b.thickness}
          strokeLinecap="round"
          strokeOpacity={0.8 - b.depth * 0.08}
        />
      ))}

      {branches
        .filter((b) => b.depth >= 3)
        .map((b, i) => (
          <circle
            key={`leaf-${seed}-${i}`}
            cx={b.x2}
            cy={b.y2}
            r={2 + (1 - b.depth / 8) * 3}
            fill={colors.leaves}
            fillOpacity={0.6}
          />
        ))}

      <text
        x={cx}
        y={baseY + 15}
        textAnchor="middle"
        fontSize={Math.max(9, scale * 0.06)}
        fill="white"
        fillOpacity={0.7}
        fontFamily="monospace"
      >
        {g.name}
      </text>
    </g>
  )
}

function BackgroundPattern({ composition }: { composition: CompositionParams }) {
  const { width, height, health, bgHue } = composition
  const gridSize = 30
  const cols = Math.ceil(width / gridSize)
  const rows = Math.ceil(height / gridSize)

  const dots = useMemo(() => {
    const result: { x: number; y: number; r: number; opacity: number }[] = []
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = col * gridSize + gridSize / 2
        const y = row * gridSize + gridSize / 2
        const distFromCenter = Math.sqrt(
          Math.pow(x - width / 2, 2) + Math.pow(y - height / 2, 2)
        )
        const maxDist = Math.sqrt(Math.pow(width / 2, 2) + Math.pow(height / 2, 2))
        const normalizedDist = distFromCenter / maxDist
        const opacity = 0.03 + (1 - normalizedDist) * 0.08 * health
        const r = 1 + (1 - normalizedDist) * 1.5

        result.push({ x, y, r, opacity })
      }
    }
    return result
  }, [width, height, rows, cols, health, gridSize])

  return (
    <g className="bg-pattern">
      {dots.map((dot, i) => (
        <circle
          key={`dot-${i}`}
          cx={dot.x}
          cy={dot.y}
          r={dot.r}
          fill={`hsl(${bgHue}, 30%, 70%)`}
          fillOpacity={dot.opacity}
        />
      ))}
    </g>
  )
}

export default function ArtCanvas({ composition }: ArtCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  if (!composition || composition.glyphs.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        <div className="text-center">
          <div className="text-6xl mb-4 opacity-30">{'{ }'}</div>
          <p className="text-lg">Paste code on the left to generate art</p>
          <p className="text-sm mt-2 opacity-60">Functions become flowers, storms, or trees</p>
        </div>
      </div>
    )
  }

  const { width, height, bgHue, health } = composition

  const bgGradient = {
    start: `hsl(${bgHue}, 15%, 8%)`,
    mid: `hsl(${bgHue + 20}, 20%, 12%)`,
    end: `hsl(${bgHue - 10}, 10%, 6%)`,
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-full"
      xmlns="http://www.w3.org/2000/svg"
      style={{ background: bgGradient.start }}
    >
      <defs>
        <radialGradient id="bg-gradient" cx="50%" cy="50%" r="70%">
          <stop offset="0%" stopColor={bgGradient.mid} />
          <stop offset="100%" stopColor={bgGradient.end} />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="soft-glow">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width={width} height={height} fill="url(#bg-gradient)" />

      <BackgroundPattern composition={composition} />

      <g filter="url(#soft-glow)" opacity={0.6}>
        {composition.glyphs.map((g, i) => renderGlyph(g, width, height, i))}
      </g>

      <g>
        {composition.glyphs.map((g, i) => renderGlyph(g, width, height, i + 1000))}
      </g>

      <text
        x={width - 15}
        y={height - 15}
        textAnchor="end"
        fontSize={11}
        fill={`hsl(${bgHue}, 30%, 50%)`}
        fillOpacity={0.5}
        fontFamily="monospace"
      >
        health: {(health * 100).toFixed(0)}% | {composition.glyphs.length} functions
      </text>
    </svg>
  )
}

export function getSvgRef(): SVGSVGElement | null {
  return document.querySelector('svg[xmlns]')
}
