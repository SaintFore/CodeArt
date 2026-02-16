import type { Language } from '../types'
import { downloadSVG, downloadPNG } from '../utils/export'
import { getSvgRef } from './ArtCanvas'

interface ToolbarProps {
  language: Language | 'auto'
  onLanguageChange: (lang: Language | 'auto') => void
  onLoadSample: (type: 'js' | 'py') => void
  hasComposition: boolean
}

export default function Toolbar({
  language,
  onLanguageChange,
  onLoadSample,
  hasComposition,
}: ToolbarProps) {
  const handleExportSVG = () => {
    const svg = getSvgRef()
    if (svg) downloadSVG(svg)
  }

  const handleExportPNG = () => {
    const svg = getSvgRef()
    if (svg) downloadPNG(svg, 'code-art.png', 3)
  }

  return (
    <div className="flex items-center gap-3 px-4 py-2 bg-gray-900/80 border-b border-gray-800">
      <div className="flex items-center gap-1.5 text-sm">
        <span className="text-xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
          Code Art
        </span>
      </div>

      <div className="w-px h-5 bg-gray-700" />

      <select
        value={language}
        onChange={(e) => onLanguageChange(e.target.value as Language | 'auto')}
        className="bg-gray-800 text-gray-300 text-xs px-2 py-1 rounded border border-gray-700 focus:border-indigo-500 focus:outline-none"
      >
        <option value="auto">Auto-detect</option>
        <option value="javascript">JavaScript</option>
        <option value="typescript">TypeScript</option>
        <option value="python">Python</option>
      </select>

      <div className="w-px h-5 bg-gray-700" />

      <button
        onClick={() => onLoadSample('js')}
        className="text-xs px-2 py-1 text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded transition-colors"
      >
        JS Sample
      </button>
      <button
        onClick={() => onLoadSample('py')}
        className="text-xs px-2 py-1 text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded transition-colors"
      >
        PY Sample
      </button>

      <div className="flex-1" />

      <button
        onClick={handleExportSVG}
        disabled={!hasComposition}
        className="text-xs px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        Export SVG
      </button>
      <button
        onClick={handleExportPNG}
        disabled={!hasComposition}
        className="text-xs px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        Export PNG
      </button>
    </div>
  )
}
