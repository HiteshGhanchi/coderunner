import Editor from '@monaco-editor/react'
import useStore from '../store/useStore'

const DEFAULT_CODE = {
  cpp: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
    
    
    
    return 0;
}`,
  python: `import sys
input = sys.stdin.readline

def solve():
    pass

solve()`,
  java: `import java.util.*;
import java.io.*;

public class Solution {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        
    }
}`,
}

const FILE_NAMES = { cpp: 'solution.cpp', python: 'solution.py', java: 'Solution.java' }
const LANG_COLORS = { cpp: '#3b82f6', python: 'var(--accent)', java: 'var(--warning)' }

export default function CodeEditor() {
  const { language, code, setCode } = useStore()

  const handleMount = (editor, monaco) => {
    monaco.editor.defineTheme('coderunner', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '4b5563', fontStyle: 'italic' },
        { token: 'keyword', foreground: '3b82f6' },
        { token: 'string', foreground: '2db55d' },
        { token: 'number', foreground: 'd97706' },
        { token: 'type', foreground: 'a78bfa' },
      ],
      colors: {
        'editor.background': '#1a1a1a',
        'editor.foreground': '#e5e7eb',
        'editor.lineHighlightBackground': '#222222',
        'editor.selectionBackground': '#2db55d22',
        'editorCursor.foreground': '#2db55d',
        'editorLineNumber.foreground': '#3a3a3a',
        'editorLineNumber.activeForeground': '#6b7280',
        'scrollbarSlider.background': '#3a3a3a',
        'scrollbarSlider.hoverBackground': '#4a4a4a',
        'editorIndentGuide.background1': '#2a2a2a',
        'editorIndentGuide.activeBackground1': '#3a3a3a',
      }
    })
    monaco.editor.setTheme('coderunner')
    editor.focus()
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--bg-base)', overflow: 'hidden' }}>

      {/* Tab bar */}
      <div style={{
        height: '36px',
        background: 'var(--bg-elevated)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'flex-end',
        padding: '0 12px',
        flexShrink: 0,
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          padding: '5px 12px',
          background: 'var(--bg-base)',
          borderRadius: '4px 4px 0 0',
          border: '1px solid var(--border)',
          borderBottom: '1px solid var(--bg-base)',
          marginBottom: '-1px',
        }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: LANG_COLORS[language] }} />
          <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-muted)' }}>
            {FILE_NAMES[language]}
          </span>
        </div>
      </div>

      {/* Monaco */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <Editor
          height="100%"
          language={language === 'cpp' ? 'cpp' : language === 'python' ? 'python' : 'java'}
          value={code || DEFAULT_CODE[language] || ''}
          onChange={val => setCode(val || '')}
          onMount={handleMount}
          options={{
            fontSize: 13,
            fontFamily: 'JetBrains Mono, monospace',
            fontLigatures: true,
            lineHeight: 1.7,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            renderLineHighlight: 'line',
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            smoothScrolling: true,
            padding: { top: 16, bottom: 16 },
            lineNumbers: 'on',
            glyphMargin: false,
            folding: true,
            renderWhitespace: 'none',
            bracketPairColorization: { enabled: true },
            tabSize: 4,
            wordWrap: 'off',
            scrollbar: {
              vertical: 'auto',
              horizontal: 'auto',
              verticalScrollbarSize: 6,
              horizontalScrollbarSize: 6,
            },
          }}
        />
      </div>
    </div>
  )
}