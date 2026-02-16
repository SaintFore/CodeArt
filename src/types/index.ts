/** Supported languages for code analysis */
export type Language = 'typescript' | 'javascript' | 'python'

/** Raw metrics extracted from a single function/block */
export interface FunctionMetrics {
  name: string
  startLine: number
  endLine: number
  lineCount: number
  /** Cyclomatic complexity (branches, loops, ternaries) */
  complexity: number
  /** Maximum nesting depth of control flow */
  maxDepth: number
  /** Number of function/method calls made */
  callCount: number
  /** Number of parameters */
  paramCount: number
  /** Number of return statements */
  returnCount: number
  /** Estimated "smell" score: high complexity + long body + deep nesting */
  smellScore: number
}

/** Aggregate metrics for an entire file/snippet */
export interface FileMetrics {
  language: Language
  totalLines: number
  totalFunctions: number
  functions: FunctionMetrics[]
  /** Global-scope complexity (top-level branches) */
  globalComplexity: number
  /** Average function complexity */
  avgComplexity: number
  /** Max function complexity */
  maxComplexity: number
  /** Import/dependency count */
  importCount: number
  /** Comment line count */
  commentLines: number
  /** Comment-to-code ratio */
  commentRatio: number
}

/** Normalized visual parameters for a single function glyph */
export interface GlyphParams {
  /** Source function name */
  name: string
  /** 0-1: how complex (drives fractal depth, turbulence) */
  intensity: number
  /** 0-1: how "smelly" (drives red storm effect) */
  danger: number
  /** 0-1: how elegant (drives flower bloom) */
  elegance: number
  /** 0-1: relative size in the composition */
  size: number
  /** Hue rotation (0-360) based on function role */
  hue: number
  /** Number of sub-branches (driven by call count) */
  branches: number
  /** Nesting depth drives fractal recursion */
  depth: number
  /** Position in the composition (0-1 normalized) */
  position: { x: number; y: number }
}

/** Full art composition parameters */
export interface CompositionParams {
  glyphs: GlyphParams[]
  /** Overall file health: 0=terrible, 1=pristine */
  health: number
  /** Background mood color */
  bgHue: number
  /** Canvas dimensions */
  width: number
  height: number
}

/** Art style presets */
export type ArtStyle = 'organic' | 'geometric' | 'cosmic' | 'minimal'

/** Export format */
export type ExportFormat = 'svg' | 'png'
