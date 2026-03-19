import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import useStore from '../store/useStore'

const LANGUAGES = [
  { value: 'cpp', label: 'C++17' },
  { value: 'python', label: 'Python 3' },
  { value: 'java', label: 'Java 17' },
]

export default function TopBar({ onRun, onSubmit, onSave }) {
  const { language, setLanguage, isRunning, timerSeconds, timerRunning, setTimerRunning, tickTimer, resetTimer, code, user } = useStore()
  const [langOpen, setLangOpen] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (code.length > 0 && !timerRunning) setTimerRunning(true)
  }, [code])

  useEffect(() => {
    if (timerRunning) intervalRef.current = setInterval(tickTimer, 1000)
    else clearInterval(intervalRef.current)
    return () => clearInterval(intervalRef.current)
  }, [timerRunning])

  const formatTime = (s) => {
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = s % 60
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const timerColor = timerSeconds > 5400 ? 'var(--danger)' : timerSeconds > 3000 ? 'var(--warning)' : 'var(--text-faint)'
  const timerBorderColor = timerSeconds > 5400 ? '#7f1d1d' : timerSeconds > 3000 ? '#78350f' : 'var(--border)'
  const selectedLang = LANGUAGES.find(l => l.value === language)

  return (
    <div style={{
      height: '46px',
      background: 'var(--bg-elevated)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 20px',
      flexShrink: 0,
      position: 'relative',
      zIndex: 50,
    }}>

      {/* Logo */}
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="8" height="8" rx="1.5" fill="var(--accent)" />
          <rect x="13" y="3" width="8" height="8" rx="1.5" fill="var(--accent)" opacity="0.6" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" fill="var(--accent)" opacity="0.6" />
          <rect x="13" y="13" width="8" height="8" rx="1.5" fill="var(--accent)" opacity="0.3" />
        </svg>
        <span style={{ color: 'var(--text-primary)', fontSize: 'var(--font-size-lg)', fontWeight: '600' }}>
          coderunner
        </span>
      </Link>

      {/* Timer */}
      <div style={{
        position: 'absolute', left: '50%', transform: 'translateX(-50%)',
        display: 'flex', alignItems: 'center', gap: '8px',
        padding: '4px 12px',
        border: `1px solid ${timerBorderColor}`,
        borderRadius: 'var(--radius-md)',
        background: 'var(--bg-surface)',
        transition: 'border-color 0.5s ease',
      }}>
        <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
          <circle cx="5.5" cy="5.5" r="4.5" stroke={timerColor} strokeWidth="1.2" opacity="0.7" />
          <path d="M5.5 3V5.5L7 7" stroke={timerColor} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 'var(--font-size-md)', color: timerColor, letterSpacing: '0.1em', transition: 'color 0.5s ease' }}>
          {formatTime(timerSeconds)}
        </span>
        <button
          onClick={resetTimer}
          title="Reset timer"
          style={{ background: 'none', border: 'none', color: 'var(--text-ghost)', fontSize: '13px', padding: '0', transition: 'color 0.15s ease' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--text-muted)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-ghost)'}
        >↺</button>
      </div>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>

        {/* Language */}
        <div style={{ position: 'relative' }}>
          <button
            className="btn"
            onClick={() => setLangOpen(!langOpen)}
            style={{ fontSize: 'var(--font-size-md)', padding: '5px 12px' }}
          >
            {selectedLang?.label}
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 3.5L5 6.5L8 3.5" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>

          {langOpen && (
            <>
              <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={() => setLangOpen(false)} />
              <div style={{
                position: 'absolute', top: 'calc(100% + 6px)', right: 0,
                background: 'var(--bg-overlay)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)', overflow: 'hidden',
                zIndex: 100, minWidth: '140px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              }}>
                {LANGUAGES.map(l => (
                  <button
                    key={l.value}
                    onClick={() => { setLanguage(l.value); setLangOpen(false) }}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      width: '100%', padding: '9px 14px', background: 'none', border: 'none',
                      color: l.value === language ? 'var(--text-primary)' : 'var(--text-muted)',
                      fontSize: 'var(--font-size-md)',
                      transition: 'background 0.1s ease',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    {l.label}
                    {l.value === language && <span style={{ color: 'var(--accent)', fontSize: '11px' }}>✓</span>}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="divider-v" />

        {/* Run */}
        <button
          className="btn"
          onClick={onRun}
          disabled={isRunning}
          style={{
            fontSize: 'var(--font-size-md)',
            padding: '5px 14px',
            opacity: isRunning ? 0.5 : 1,
            cursor: isRunning ? 'not-allowed' : 'pointer',
          }}
        >
          {isRunning ? (
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ animation: 'spin 1s linear infinite' }}>
              <circle cx="6.5" cy="6.5" r="5" stroke="var(--text-muted)" strokeWidth="1.8" strokeDasharray="16 14" strokeLinecap="round" />
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <path d="M4 2.5L11 6.5L4 10.5V2.5Z" fill="var(--text-secondary)" />
            </svg>
          )}
          {isRunning ? 'Running...' : 'Run'}
        </button>

        {/* Submit */}
        <button className="btn btn-accent" onClick={onSubmit} style={{ fontSize: 'var(--font-size-md)', padding: '5px 16px' }}>
          Submit
        </button>
          
        {/* Save */}
        <button className="btn" onClick={onSave} style={{ fontSize: 'var(--font-size-md)', padding: '5px 14px' }}>
          Save
        </button>

        <div className="divider-v" />

        {/* Profile */}
        <Link to={user ? '/projects' : '/login'} style={  { textDecoration: 'none' }}>
          <button
            className="btn"
            style={{
              padding: '0',
              width: '32px', height: '32px',
              borderRadius: '50%',
              justifyContent: 'center',
              background: user ? 'var(--accent-bg)' : 'var(--bg-overlay)',
              borderColor: user ? 'var(--accent-border)' : 'var(--border)',
            }}
          >
            {user ? (
              <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--accent)', fontWeight: '600' }}>
                {user.email[0].toUpperCase()}
              </span>
            ) : (
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <circle cx="7.5" cy="5.5" r="2.8" stroke="var(--text-muted)" strokeWidth="1.4" />
                <path d="M2 13c0-3.038 2.462-5.5 5.5-5.5S13 9.962 13 13" stroke="var(--text-muted)" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </Link>
      </div>
    </div>
  )
}