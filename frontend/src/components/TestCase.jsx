import { useState } from 'react'
import useStore from '../store/useStore'

export default function TestCase({ tc, index, onRun }) {
  const { updateTestCase, removeTestCase } = useStore()
  const [collapsed, setCollapsed] = useState(false)

  const statusLabel = {
    idle: null,
    running: { text: 'Running...', color: 'var(--text-muted)' },
    pass: { text: 'Passed', color: 'var(--accent)' },
    fail: { text: 'Failed', color: 'var(--danger)' },
  }[tc.status]

  const borderColor = {
    idle: 'var(--border)',
    running: 'var(--border)',
    pass: 'var(--accent-border)',
    fail: 'var(--danger-border)',
  }[tc.status]

  return (
    <div style={{
      border: `1px solid ${borderColor}`,
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      background: 'var(--bg-surface)',
      transition: 'border-color 0.2s ease',
    }}>

      {/* Header */}
      <div
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '7px 10px', background: 'var(--bg-elevated)',
          cursor: 'pointer', userSelect: 'none',
        }}
        onClick={() => setCollapsed(!collapsed)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: 'var(--text-ghost)', fontSize: '10px' }}>
            {collapsed ? '▶' : '▼'}
          </span>
          <span style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-secondary)', fontWeight: '500' }}>
            TC {index + 1}
          </span>
          {statusLabel && (
            <span style={{ fontSize: 'var(--font-size-xs)', color: statusLabel.color, display: 'flex', alignItems: 'center', gap: '4px' }}>
              {tc.status === 'running' && (
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ animation: 'spin 1s linear infinite' }}>
                  <circle cx="5" cy="5" r="3.5" stroke="var(--text-muted)" strokeWidth="1.5" strokeDasharray="11 8" strokeLinecap="round" />
                </svg>
              )}
              {statusLabel.text}
              {tc.time != null && tc.status !== 'running' && (
                <span style={{ color: 'var(--text-ghost)' }}>{tc.time}ms</span>
              )}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '5px' }} onClick={e => e.stopPropagation()}>
          <button
            className="btn btn-accent-ghost"
            onClick={() => onRun(tc)}
            title="Run this case"
            style={{ padding: '0', width: '26px', height: '26px', justifyContent: 'center', fontSize: '9px' }}
          >
            ▶
          </button>
          <button
            className="btn"
            onClick={() => removeTestCase(tc.id)}
            title="Remove"
            style={{
              padding: '0',
              width: '26px',
              height: '26px',
              justifyContent: 'center',
              background: 'var(--danger-bg)',
              borderColor: 'var(--danger-border)',
              color: 'var(--danger)',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#3a1a1a'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--danger-bg)'}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M1.5 3H10.5M4.5 3V2H7.5V3M2.5 3L3 10H9L9.5 3" stroke="var(--danger)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M5 5.5V8M7 5.5V8" stroke="var(--danger)" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Body */}
      {!collapsed && (
        <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>

          <Field label="Input:" value={tc.input}>
            <textarea
              value={tc.input}
              onChange={e => updateTestCase(tc.id, { input: e.target.value })}
              rows={3}
              placeholder="stdin..."
            />
          </Field>

          <Field label="Expected Output:" value={tc.expected}>
            <textarea
              value={tc.expected}
              onChange={e => updateTestCase(tc.id, { expected: e.target.value })}
              rows={2}
              placeholder="expected..."
            />
          </Field>

          {tc.received !== null && (
            <Field label="Received Output:" value={tc.received} labelColor={statusLabel?.color}>
              <div style={{
                background: 'var(--bg-base)',
                border: `1px solid ${borderColor}`,
                borderRadius: 'var(--radius-sm)',
                padding: '6px 8px',
                minHeight: '36px',
                fontSize: 'var(--font-size-sm)',
                color: tc.status === 'pass' ? 'var(--accent)' : tc.status === 'fail' ? '#f87171' : 'var(--text-muted)',
                lineHeight: '1.6',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                transition: 'border-color 0.2s ease',
              }}>
                {tc.received || '(empty)'}
              </div>
            </Field>
          )}

          {tc.stderr && (
            <Field label="Stderr:" labelColor="var(--danger)">
              <div style={{
                background: 'var(--bg-base)',
                border: '1px solid var(--danger-border)',
                borderRadius: 'var(--radius-sm)',
                padding: '6px 8px',
                fontSize: 'var(--font-size-xs)',
                color: '#f87171',
                lineHeight: '1.6',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
              }}>
                {tc.stderr}
              </div>
            </Field>
          )}
        </div>
      )}
    </div>
  )
}

function Field({ label, value, labelColor, children }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
        <label className="label" style={{ color: labelColor || 'var(--text-faint)', marginBottom: 0 }}>
          {label}
        </label>
        {value !== undefined && (
          <button
            onClick={() => navigator.clipboard.writeText(value)}
            style={{ background: 'none', border: 'none', color: 'var(--text-ghost)', fontSize: 'var(--font-size-xs)', padding: '0', transition: 'color 0.15s ease' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-muted)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-ghost)'}
          >
            Copy
          </button>
        )}
      </div>
      {children}
    </div>
  )
}