import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'

export default function Login() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!email || !password) {
      setError('Email and password are required')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch(`${BACKEND_URL}/auth/${tab}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Something went wrong')
        return
      }

      // success — go back to editor
      const pending = sessionStorage.getItem('cr_pending_action')
      sessionStorage.removeItem('cr_pending_action')
      navigate(pending === 'save' ? '/?save=true' : '/')
    } catch (err) { 
      setError('Cannot reach server')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <div style={{
      height: '100vh',
      background: 'var(--bg-base)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    }}>

      {/* Card */}
      <div style={{
        width: '100%',
        maxWidth: '380px',
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        borderRadius: '8px',
        overflow: 'hidden',
      }}>

        {/* Logo */}
        <div style={{
          padding: '28px 28px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}>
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
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
          {['login', 'register'].map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setError('') }}
              style={{
                flex: 1,
                padding: '12px 0',
                background: 'none',
                border: 'none',
                borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent',
                color: tab === t ? 'var(--text-primary)' : 'var(--text-faint)',
                fontSize: 'var(--font-size-sm)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                marginBottom: '-1px',
              }}
              onMouseEnter={e => { if (tab !== t) e.currentTarget.style.color = 'var(--text-muted)' }}
              onMouseLeave={e => { if (tab !== t) e.currentTarget.style.color = 'var(--text-faint)' }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Form */}
        <div style={{ padding: '24px 28px 28px', display: 'flex', flexDirection: 'column', gap: '14px' }}>

          {/* Email */}
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="you@example.com"
              autoFocus
              style={{
                width: '100%',
                background: 'var(--bg-base)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-secondary)',
                fontSize: 'var(--font-size-md)',
                padding: '8px 10px',
                outline: 'none',
                fontFamily: 'var(--font-mono)',
                transition: 'border-color 0.15s ease',
              }}
              onFocus={e => e.target.style.borderColor = '#4a4a4a'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          {/* Password */}
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="••••••••"
              style={{
                width: '100%',
                background: 'var(--bg-base)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-secondary)',
                fontSize: 'var(--font-size-md)',
                padding: '8px 10px',
                outline: 'none',
                fontFamily: 'var(--font-mono)',
                transition: 'border-color 0.15s ease',
              }}
              onFocus={e => e.target.style.borderColor = '#4a4a4a'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          {/* Error */}
          {error && (
            <div style={{
              fontSize: 'var(--font-size-xs)',
              color: '#f87171',
              background: 'var(--danger-bg)',
              border: '1px solid var(--danger-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '8px 10px',
            }}>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            className="btn btn-accent"
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: '100%',
              padding: '9px',
              justifyContent: 'center',
              fontSize: 'var(--font-size-md)',
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '4px',
            }}
          >
            {loading ? (
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ animation: 'spin 1s linear infinite' }}>
                <circle cx="7" cy="7" r="5.5" stroke="white" strokeWidth="2" strokeDasharray="18 14" strokeLinecap="round" />
              </svg>
            ) : null}
            {loading ? 'Please wait...' : tab === 'login' ? 'Login' : 'Create account'}
          </button>

          {/* Switch tab hint */}
          <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-ghost)', textAlign: 'center' }}>
            {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              onClick={() => { setTab(tab === 'login' ? 'register' : 'login'); setError('') }}
              style={{
                background: 'none', border: 'none',
                color: 'var(--accent)', cursor: 'pointer',
                fontSize: 'var(--font-size-xs)',
                padding: '0',
              }}
            >
              {tab === 'login' ? 'Register' : 'Login'}
            </button>
          </p>
        </div>
      </div>

      {/* Back to editor */}
      <Link
        to="/"
        style={{
          marginTop: '20px',
          fontSize: 'var(--font-size-xs)',
          color: 'var(--text-ghost)',
          textDecoration: 'none',
          transition: 'color 0.15s ease',
        }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--text-muted)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-ghost)'}
      >
        ← back to editor
      </Link>
    </div>
  )
}