import { useState, useCallback, useRef, useEffect } from 'react'
import type { Language, FileMetrics, CompositionParams } from '../types'
import { parseCode } from '../engine/parser'
import { metricsToComposition } from '../engine/mapper'

interface UseCodeArtResult {
  metrics: FileMetrics | null
  composition: CompositionParams | null
  isAnalyzing: boolean
  error: string | null
  analyze: (code: string, lang?: Language) => void
}

export function useCodeArt(width = 1200, height = 900): UseCodeArtResult {
  const [metrics, setMetrics] = useState<FileMetrics | null>(null)
  const [composition, setComposition] = useState<CompositionParams | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const analyze = useCallback(
    (code: string, lang?: Language) => {
      if (debounceRef.current) clearTimeout(debounceRef.current)

      debounceRef.current = setTimeout(async () => {
        if (!code.trim()) {
          setMetrics(null)
          setComposition(null)
          setError(null)
          return
        }

        setIsAnalyzing(true)
        setError(null)

        try {
          const m = await parseCode(code, lang)
          setMetrics(m)
          const c = metricsToComposition(m, width, height)
          setComposition(c)
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Analysis failed')
          setMetrics(null)
          setComposition(null)
        } finally {
          setIsAnalyzing(false)
        }
      }, 300)
    },
    [width, height]
  )

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  return { metrics, composition, isAnalyzing, error, analyze }
}
