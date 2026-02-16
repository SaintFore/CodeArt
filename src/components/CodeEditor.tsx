import { useMemo } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { EditorView } from '@codemirror/view'
import type { Language } from '../types'

const editorTheme = EditorView.theme({
  '&': { backgroundColor: '#0d0d14' },
  '.cm-content': { caretColor: '#818cf8' },
  '.cm-cursor': { borderLeftColor: '#818cf8' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground': {
    backgroundColor: 'rgba(99, 102, 241, 0.2)',
  },
})

interface CodeEditorProps {
  code: string
  language: Language | 'auto'
  onChange: (value: string) => void
}

export default function CodeEditor({ code, language, onChange }: CodeEditorProps) {
  const extensions = useMemo(() => {
    if (language === 'python') return [python(), editorTheme]
    return [javascript({ typescript: language === 'typescript' || language === 'auto' }), editorTheme]
  }, [language])

  return (
    <CodeMirror
      value={code}
      onChange={onChange}
      extensions={extensions}
      theme="dark"
      basicSetup={{
        lineNumbers: true,
        highlightActiveLineGutter: true,
        highlightActiveLine: true,
        foldGutter: true,
        autocompletion: false,
      }}
      className="h-full"
    />
  )
}
