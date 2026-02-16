import type { Language, FileMetrics, FunctionMetrics } from '../types'

export function detectLanguage(code: string): Language {
  const pySignals = [
    /^def\s+\w+/m,
    /^class\s+\w+.*:/m,
    /^from\s+\w+\s+import/m,
    /:\s*$/m,
    /^\s+print\(/m,
    /^\s*elif\s+/m,
  ]
  const tsSignals = [
    /^(export\s+)?(interface|type|enum)\s+/m,
    /:\s*(string|number|boolean|void|any|unknown)\b/,
    /<\w+(\s*,\s*\w+)*>/,
    /^(const|let|var)\s+\w+\s*:\s*/m,
  ]
  const jsSignals = [
    /^(const|let|var)\s+/m,
    /^(export\s+)?(function|class)\s+/m,
    /=>\s*[{(]/,
    /require\(/,
    /module\.exports/,
  ]

  const pyScore = pySignals.filter((r) => r.test(code)).length
  const tsScore = tsSignals.filter((r) => r.test(code)).length
  const jsScore = jsSignals.filter((r) => r.test(code)).length

  if (pyScore > tsScore && pyScore > jsScore) return 'python'
  if (tsScore > jsScore) return 'typescript'
  return 'javascript'
}

interface FunctionBlock {
  name: string
  startLine: number
  body: string
  endLine: number
}

function extractJSFunctions(code: string): FunctionBlock[] {
  const lines = code.split('\n')
  const results: FunctionBlock[] = []

  const fnPatterns = [
    /(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\(/,
    /(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s+)?\(/,
    /(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s+)?function/,
    /(\w+)\s*\([^)]*\)\s*\{/,
  ]

  const reserved = new Set(['if', 'for', 'while', 'switch', 'catch', 'else', 'return', 'throw', 'new', 'typeof', 'delete'])

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    for (const pattern of fnPatterns) {
      const match = line.match(pattern)
      if (match?.[1] && !reserved.has(match[1])) {
        const endLine = findBlockEnd(lines, i, '{', '}')
        const body = lines.slice(i, endLine + 1).join('\n')
        results.push({ name: match[1], startLine: i + 1, body, endLine: endLine + 1 })
        break
      }
    }
  }

  return deduplicateBlocks(results)
}

function extractPyFunctions(code: string): FunctionBlock[] {
  const lines = code.split('\n')
  const results: FunctionBlock[] = []
  const fnPattern = /^(\s*)(?:async\s+)?def\s+(\w+)\s*\(/

  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(fnPattern)
    if (match?.[2]) {
      const indent = match[1].length
      let endLine = i
      for (let j = i + 1; j < lines.length; j++) {
        const trimmed = lines[j].trimStart()
        if (trimmed.length === 0) continue
        const currentIndent = lines[j].length - trimmed.length
        if (currentIndent <= indent) break
        endLine = j
      }
      const body = lines.slice(i, endLine + 1).join('\n')
      results.push({ name: match[2], startLine: i + 1, body, endLine: endLine + 1 })
    }
  }

  return results
}

function findBlockEnd(lines: string[], startIdx: number, openChar: string, closeChar: string): number {
  let depth = 0
  let foundOpen = false
  let parenDepth = 0
  let inParamScan = true

  for (let i = startIdx; i < lines.length; i++) {
    for (const ch of lines[i]) {
      if (inParamScan) {
        if (ch === '(') parenDepth++
        if (ch === ')') {
          parenDepth--
          if (parenDepth <= 0) inParamScan = false
        }
        continue
      }

      if (ch === openChar) { depth++; foundOpen = true }
      if (ch === closeChar) depth--
      if (foundOpen && depth === 0) return i
    }
  }

  return Math.min(startIdx + 30, lines.length - 1)
}

function deduplicateBlocks(blocks: FunctionBlock[]): FunctionBlock[] {
  const seen = new Set<string>()
  return blocks.filter((b) => {
    const key = `${b.name}:${b.startLine}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function computeSmellScore(
  complexity: number,
  depth: number,
  lineCount: number,
  paramCount: number
): number {
  const complexityWeight = Math.min(complexity / 15, 1) * 0.4
  const depthWeight = Math.min(depth / 6, 1) * 0.25
  const lengthWeight = Math.min(lineCount / 80, 1) * 0.2
  const paramWeight = Math.min(paramCount / 6, 1) * 0.15
  return Math.min(1, complexityWeight + depthWeight + lengthWeight + paramWeight)
}

function analyzeFunctionBody(block: FunctionBlock, lang: Language): FunctionMetrics {
  const { body } = block

  const branchPatterns = lang === 'python'
    ? [/\bif\b/g, /\belif\b/g, /\bfor\b/g, /\bwhile\b/g, /\bexcept\b/g, /\band\b/g, /\bor\b/g, /\bwith\b/g]
    : [/\bif\b/g, /\belse\b/g, /\bfor\b/g, /\bwhile\b/g, /\bcatch\b/g, /&&/g, /\|\|/g, /\?(?!=)/g]

  let complexity = 1
  for (const p of branchPatterns) {
    const matches = body.match(p)
    if (matches) complexity += matches.length
  }

  const depthPatterns = lang === 'python'
    ? [/\bif\b/, /\bfor\b/, /\bwhile\b/, /\bwith\b/, /\btry\b/]
    : [/\bif\b/, /\bfor\b/, /\bwhile\b/, /\btry\b/, /\bswitch\b/]

  let maxDepth = 0
  const bodyLines = body.split('\n')
  const baseIndent = bodyLines[0]?.search(/\S/) ?? 0
  for (const line of bodyLines) {
    if (line.trim().length === 0) continue
    const indent = line.search(/\S/)
    if (indent < 0) continue
    const relativeDepth = Math.floor(Math.max(0, indent - baseIndent) / (lang === 'python' ? 4 : 2))
    const hasNesting = depthPatterns.some((p) => p.test(line))
    if (hasNesting && relativeDepth > maxDepth) maxDepth = relativeDepth
  }
  maxDepth = Math.max(1, maxDepth)

  const callMatches = body.match(/\w+\s*\(/g)
  const callCount = Math.max(0, (callMatches?.length ?? 0) - 1)

  const paramMatch = block.body.match(/\(([^)]*)\)/)
  const paramCount = paramMatch?.[1]?.trim()
    ? paramMatch[1].split(',').filter((p) => p.trim().length > 0).length
    : 0

  const returnCount = (body.match(/\breturn\b/g) ?? []).length
  const lineCount = block.endLine - block.startLine + 1

  return {
    name: block.name,
    startLine: block.startLine,
    endLine: block.endLine,
    lineCount,
    complexity,
    maxDepth,
    callCount,
    paramCount,
    returnCount,
    smellScore: computeSmellScore(complexity, maxDepth, lineCount, paramCount),
  }
}

export async function parseCode(
  code: string,
  lang?: Language
): Promise<FileMetrics> {
  const detectedLang = lang ?? detectLanguage(code)
  const blocks =
    detectedLang === 'python'
      ? extractPyFunctions(code)
      : extractJSFunctions(code)

  const functions = blocks.map((b) => analyzeFunctionBody(b, detectedLang))

  const lines = code.split('\n')
  const totalLines = lines.length

  const importPatterns =
    detectedLang === 'python'
      ? [/^import\s/, /^from\s+\w+\s+import/]
      : [/^import\s/, /require\(/]

  let importCount = 0
  for (const line of lines) {
    if (importPatterns.some((p) => p.test(line))) importCount++
  }

  const commentPatterns =
    detectedLang === 'python' ? [/^\s*#/] : [/^\s*\/\//, /^\s*\/\*/, /^\s*\*/]

  let commentLines = 0
  for (const line of lines) {
    if (commentPatterns.some((p) => p.test(line))) commentLines++
  }

  const codeLines = Math.max(1, totalLines - commentLines)
  const complexities = functions.map((f) => f.complexity)
  const avgComplexity =
    complexities.length > 0
      ? complexities.reduce((a, b) => a + b, 0) / complexities.length
      : 0
  const maxComplexity = complexities.length > 0 ? Math.max(...complexities) : 0

  let globalComplexity = 0
  const globalBranchPatterns =
    detectedLang === 'python'
      ? [/\bif\b/g, /\bfor\b/g, /\bwhile\b/g]
      : [/\bif\b/g, /\bfor\b/g, /\bwhile\b/g, /\bswitch\b/g]
  for (const p of globalBranchPatterns) {
    const m = code.match(p)
    if (m) globalComplexity += m.length
  }

  return {
    language: detectedLang,
    totalLines,
    totalFunctions: functions.length,
    functions,
    globalComplexity,
    avgComplexity,
    maxComplexity,
    importCount,
    commentLines,
    commentRatio: commentLines / codeLines,
  }
}

export async function initParser(): Promise<void> {
  return
}
