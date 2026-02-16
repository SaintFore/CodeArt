import type { FileMetrics } from '../types'

interface MetricsPanelProps {
  metrics: FileMetrics | null
  isAnalyzing: boolean
}

function MetricBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-24 text-gray-400 shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      <span className="w-8 text-right text-gray-500 tabular-nums">{typeof value === 'number' && value % 1 !== 0 ? value.toFixed(1) : value}</span>
    </div>
  )
}

function SmellIndicator({ score }: { score: number }) {
  const color = score < 0.3 ? '#4ade80' : score < 0.6 ? '#fbbf24' : '#ef4444'
  const label = score < 0.3 ? 'Clean' : score < 0.6 ? 'Moderate' : 'Smelly'
  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      <span style={{ color }}>{label}</span>
    </span>
  )
}

export default function MetricsPanel({ metrics, isAnalyzing }: MetricsPanelProps) {
  if (isAnalyzing) {
    return (
      <div className="p-4 text-sm text-gray-500 animate-pulse">
        Analyzing...
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className="p-4 text-sm text-gray-600">
        No code analyzed yet
      </div>
    )
  }

  return (
    <div className="p-3 space-y-3 text-sm overflow-y-auto max-h-[calc(100vh-500px)]">
      <div>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Overview
        </h3>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <div className="text-gray-500">Language</div>
          <div className="text-gray-300">{metrics.language}</div>
          <div className="text-gray-500">Lines</div>
          <div className="text-gray-300">{metrics.totalLines}</div>
          <div className="text-gray-500">Functions</div>
          <div className="text-gray-300">{metrics.totalFunctions}</div>
          <div className="text-gray-500">Imports</div>
          <div className="text-gray-300">{metrics.importCount}</div>
          <div className="text-gray-500">Comment Ratio</div>
          <div className="text-gray-300">{(metrics.commentRatio * 100).toFixed(0)}%</div>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
          Complexity
        </h3>
        <div className="space-y-1.5">
          <MetricBar label="Avg Complexity" value={metrics.avgComplexity} max={20} color="#818cf8" />
          <MetricBar label="Max Complexity" value={metrics.maxComplexity} max={30} color="#f472b6" />
          <MetricBar label="Global" value={metrics.globalComplexity} max={50} color="#fb923c" />
        </div>
      </div>

      {metrics.functions.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Functions
          </h3>
          <div className="space-y-2">
            {metrics.functions
              .sort((a, b) => b.smellScore - a.smellScore)
              .map((fn, i) => (
                <div key={`${fn.name}-${i}`} className="bg-gray-800/50 rounded px-2 py-1.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300 font-mono text-xs truncate max-w-[140px]">{fn.name}</span>
                    <SmellIndicator score={fn.smellScore} />
                  </div>
                  <div className="space-y-0.5">
                    <MetricBar label="Complexity" value={fn.complexity} max={20} color="#818cf8" />
                    <MetricBar label="Depth" value={fn.maxDepth} max={8} color="#a78bfa" />
                    <MetricBar label="Lines" value={fn.lineCount} max={100} color="#67e8f9" />
                    <MetricBar label="Calls" value={fn.callCount} max={15} color="#fbbf24" />
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
