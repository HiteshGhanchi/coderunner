import { useRef, useState, useCallback, useEffect } from 'react'
import TopBar from '../components/TopBar'
import LeftPanel from '../components/LeftPanel'
import CodeEditor from '../components/CodeEditor'
import useStore from '../store/useStore'
import { useNavigate } from 'react-router-dom'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'
const MIN_PANEL_PERCENT = 20
const MAX_PANEL_PERCENT = 80

export default function Editor() {
  const { language, code, testCases, updateTestCase, setIsRunning, setActiveTab, setUser } = useStore()

  const [leftPercent, setLeftPercent] = useState(30)
  const containerRef = useRef(null)
  const isDragging = useRef(false)
  const navigate = useNavigate()

  useEffect(() => {
  const checkAuth = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/auth/me`, { credentials: 'include' })
      if (res.ok) {
        const data = await res.json()
        setUser(data)
      }
    } catch {}
  }
  checkAuth()
}, [])

  // ─── Resize logic ─────────────────────────────────────────────
  const handleDividerMouseDown = useCallback((e) => {
    e.preventDefault()
    isDragging.current = true
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'

    const onMouseMove = (e) => {
      if (!isDragging.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const percent = ((e.clientX - rect.left) / rect.width) * 100
      setLeftPercent(Math.min(MAX_PANEL_PERCENT, Math.max(MIN_PANEL_PERCENT, percent)))
    }

    const onMouseUp = () => {
      isDragging.current = false
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
  }, [])

  const handleSave = async () => {
  // check if logged in
  try {
    const res = await fetch(`${BACKEND_URL}/auth/me`, { credentials: 'include' })
    if (!res.ok) {
      // not logged in — save intent and redirect
      sessionStorage.setItem('cr_pending_action', 'save')
      navigate('/login')
      return
    }
    // logged in — save project
    // TODO: save to backend
    alert('Saved! (projects page coming soon)')
  } catch {
    sessionStorage.setItem('cr_pending_action', 'save')
    navigate('/login')
  }
}

  // ─── Run a single test case ────────────────────────────────────
  const runSingleCase = async (tc) => {
    updateTestCase(tc.id, { status: 'running', received: null, stderr: null, time: null })

    try {
      const res = await fetch(`${BACKEND_URL}/execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ language, code, input: tc.input }),
      })
      const result = await res.json()

      const received = result.stdout?.trimEnd() ?? ''
      const expected = tc.expected?.trimEnd() ?? ''
      const passed = expected === '' || received === expected

      updateTestCase(tc.id, {
        status: passed ? 'pass' : 'fail',
        received,
        stderr: result.stderr || null,
        time: result.time,
      })
    } catch (err) {
      updateTestCase(tc.id, {
        status: 'fail',
        received: '',
        stderr: 'Network error: could not reach server',
        time: null,
      })
    }
  }

  // ─── Run all test cases ────────────────────────────────────────
  const handleRunAll = async () => {
    if (!code?.trim()) return
    setIsRunning(true)
    setActiveTab('cases')
    await Promise.all(testCases.map(tc => runSingleCase(tc)))
    setIsRunning(false)
  }

  // ─── Submit ────────────────────────────────────────────────────
  const handleSubmit = () => {
    alert('CF submission coming in Phase 2 — install the extension!')
  }

  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: '#0d0d0d',
      overflow: 'hidden',
    }}>
      <TopBar onRun={handleRunAll} onSubmit={handleSubmit} onSave={handleSave} />

      {/* Main split */}
      <div
        ref={containerRef}
        style={{
          flex: 1,
          display: 'flex',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Left panel */}
        <div style={{ width: `${leftPercent}%`, overflow: 'hidden', flexShrink: 0 }}>
          <LeftPanel onRunCase={runSingleCase} />
        </div>

        {/* Draggable divider */}
        <div
          onMouseDown={handleDividerMouseDown}
          style={{
            width: '4px',
            background: '#1a1a1a',
            cursor: 'col-resize',
            flexShrink: 0,
            position: 'relative',
            zIndex: 10,
            transition: 'background 0.15s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#3b82f6'}
          onMouseLeave={e => e.currentTarget.style.background = '#1a1a1a'}
        />

        {/* Right panel */}
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <CodeEditor />
        </div>
      </div>
    </div>
  )
}