import React, { useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { LANGUAGES } from '../utils/languages';

// Sanitize socketId into a safe CSS class identifier
const safeId = (id) => String(id || '').replace(/[^a-zA-Z0-9_-]/g, '_');

const CodeEditor = ({
  language,
  code,
  onChange,
  onRunShortcut,
  fontSize = 14,
  theme = 'codepad-dark',
  wordWrap = 'on',
  tabSize = 2,
  minimap = false,
  remoteCursors = {},
  onCursorMove,
}) => {
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const decorationsRef = useRef([]);
  const runCallbackRef = useRef(onRunShortcut);
  const cursorCallbackRef = useRef(onCursorMove);
  runCallbackRef.current = onRunShortcut;
  cursorCallbackRef.current = onCursorMove;

  const handleEditorWillMount = (monaco) => {
    monaco.editor.defineTheme('codepad-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'c084fc' },
        { token: 'string', foreground: '34d399' },
        { token: 'number', foreground: 'fbbf24' },
        { token: 'type', foreground: '38bdf8' },
        { token: 'function', foreground: '67e8f9' },
      ],
      colors: {
        'editor.background': '#080b12',
        'editor.foreground': '#e2e8f0',
        'editor.lineHighlightBackground': '#111624',
        'editorLineNumber.foreground': '#475569',
        'editorLineNumber.activeForeground': '#94a3b8',
        'editorCursor.foreground': '#22d3ee',
        'editor.selectionBackground': '#22d3ee2e',
        'editor.inactiveSelectionBackground': '#6366f120',
        'editorIndentGuide.background': '#1e293b',
        'editorIndentGuide.activeBackground': '#334155',
        'editorWidget.background': '#0d111a',
        'editorWidget.border': '#1e293b',
      },
    });
  };

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      if (runCallbackRef.current) runCallbackRef.current();
    });

    editor.onDidChangeCursorPosition((e) => {
      if (cursorCallbackRef.current) {
        cursorCallbackRef.current({
          lineNumber: e.position.lineNumber,
          column: e.position.column,
        });
      }
    });

    editor.focus();
  };

  // Render live remote cursors with floating colored name tags (e.g. ALICE / BOB)
  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;

    const styleElId = 'codemate-remote-cursor-styles';
    let styleEl = document.getElementById(styleElId);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleElId;
      document.head.appendChild(styleEl);
    }

    const cssRules = [];
    const newDecorations = [];

    Object.entries(remoteCursors).forEach(([socketId, cursor]) => {
      if (!cursor?.position) return;
      const key = safeId(socketId);
      const color = cursor.color || '#22d3ee';
      const label = String(cursor.name || 'Guest')
        .toUpperCase()
        .slice(0, 12)
        .replace(/'/g, '');
      const line = Math.max(1, cursor.position.lineNumber || 1);
      const col = Math.max(1, cursor.position.column || 1);

      cssRules.push(`
        .rc-bar-${key} {
          border-left: 2px solid ${color} !important;
          margin-left: -1px;
        }
        .rc-label-${key}::after {
          content: '${label}';
          position: relative;
          top: -15px;
          left: 0;
          display: inline-block;
          background: ${color};
          color: #050811;
          font-family: 'Inter', sans-serif;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 0.04em;
          padding: 1px 5px;
          border-radius: 3px;
          line-height: 1.3;
          white-space: nowrap;
          pointer-events: none;
          box-shadow: 0 2px 8px rgba(0,0,0,0.45);
          z-index: 20;
        }
      `);

      newDecorations.push({
        range: new monaco.Range(line, col, line, col),
        options: {
          className: `rc-bar-${key}`,
          afterContentClassName: `rc-label-${key}`,
          stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
        },
      });
    });

    styleEl.textContent = cssRules.join('\n');
    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations);
  }, [remoteCursors]);

  const monacoLanguage = LANGUAGES[language]?.monacoId || 'javascript';

  return (
    <div className="monaco-container">
      <Editor
        height="100%"
        language={monacoLanguage}
        value={code}
        theme={theme}
        beforeMount={handleEditorWillMount}
        onMount={handleEditorDidMount}
        onChange={(value) => onChange(value ?? '')}
        loading={
          <div
            style={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              color: '#64748b',
              background: '#080b12',
            }}
          >
            <span className="spinner" /> Loading Monaco Editor...
          </div>
        }
        options={{
          fontSize,
          fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
          fontLigatures: true,
          minimap: { enabled: minimap },
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize,
          padding: { top: 20, bottom: 14 },
          lineNumbersMinChars: 3,
          smoothScrolling: true,
          cursorBlinking: 'smooth',
          cursorSmoothCaretAnimation: 'on',
          bracketPairColorization: { enabled: true },
          renderLineHighlight: 'all',
          wordWrap,
        }}
      />
    </div>
  );
};

export default CodeEditor;
