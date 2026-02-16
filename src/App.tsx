import { useState, useCallback, useEffect, lazy, Suspense } from 'react'
import { useCodeArt } from './hooks/useCodeArt'
import ArtCanvas from './components/ArtCanvas'
import MetricsPanel from './components/MetricsPanel'
import Toolbar from './components/Toolbar'
import { SAMPLE_CODE, SAMPLE_PYTHON } from './utils/samples'
import type { Language } from './types'

const CodeEditor = lazy(() => import('./components/CodeEditor'))

function App() {
  const [code, setCode] = useState(SAMPLE_CODE)
  const [language, setLanguage] = useState<Language | 'auto'>('auto')
  const { metrics, composition, isAnalyzing, error, analyze } = useCodeArt()

  useEffect(() => {
    analyze(code, language === 'auto' ? undefined : language)
  }, [code, language, analyze])

  const handleCodeChange = useCallback((value: string) => {
    setCode(value)
  }, [])

  const handleLoadSample = useCallback((type: 'js' | 'py') => {
    if (type === 'js') {
      setCode(SAMPLE_CODE)
      setLanguage('auto')
    } else {
      setCode(SAMPLE_PYTHON)
      setLanguage('python')
    }
  }, [])

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0f]">
      <Toolbar
        language={language}
        onLanguageChange={setLanguage}
        onLoadSample={handleLoadSample}
        hasComposition={composition !== null}
      />

      <div className="flex flex-1 overflow-hidden">
        <div className="w-[400px] flex flex-col border-r border-gray-800 shrink-0">
          <div className="flex-1 overflow-hidden">
            <Suspense fallback={
              <div className="h-full bg-[#0d0d14] flex items-center justify-center text-gray-600 text-sm">
                Loading editor...
              </div>
            }>
              <CodeEditor
                code={code}
                language={language}
                onChange={handleCodeChange}
              />
            </Suspense>
          </div>

          <div className="border-t border-gray-800 bg-gray-900/50">
            {error && (
              <div className="px-3 py-2 text-xs text-red-400 bg-red-900/20">
                {error}
              </div>
            )}
            <MetricsPanel metrics={metrics} isAnalyzing={isAnalyzing} />
          </div>
        </div>

        <div className="flex-1 bg-[#0a0a0f] p-4">
          <div className="w-full h-full rounded-lg overflow-hidden border border-gray-800/50 shadow-2xl">
            <ArtCanvas composition={composition} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
