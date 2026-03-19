import useStore from '../store/useStore'
import TestCase from './TestCase'

export default function LeftPanel({ onRunCase }) {
  const { activeTab, setActiveTab, testCases, addTestCase, problem } = useStore()

  const passCount = testCases.filter(tc => tc.status === 'pass').length
  const failCount = testCases.filter(tc => tc.status === 'fail').length
  const ranCount = testCases.filter(tc => tc.status !== 'idle').length

  return (
    <div style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--bg-surface)',
      overflow: 'hidden',
    }}>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
        background: 'var(--bg-elevated)',
      }}>
        {['problem', 'cases'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              flex: 1,
              padding: '11px 0',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === tab ? '2px solid var(--accent)' : '2px solid transparent',
              color: activeTab === tab ? 'var(--text-primary)' : 'var(--text-faint)',
              fontSize: 'var(--font-size-sm)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              marginBottom: '-1px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
            onMouseEnter={e => { if (activeTab !== tab) e.currentTarget.style.color = 'var(--text-muted)' }}
            onMouseLeave={e => { if (activeTab !== tab) e.currentTarget.style.color = 'var(--text-faint)' }}
          >
            {tab}
            {tab === 'cases' && ranCount > 0 && (
              <span style={{
                fontSize: '10px',
                color: failCount > 0 ? 'var(--danger)' : 'var(--accent)',
                background: failCount > 0 ? 'var(--danger-bg)' : 'var(--accent-bg)',
                padding: '1px 6px',
                borderRadius: '10px',
                border: `1px solid ${failCount > 0 ? 'var(--danger-border)' : 'var(--accent-border)'}`,
              }}>
                {passCount}/{testCases.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Scrollable content */}
      <div style={{ flex: 1, overflow: 'auto', padding: '10px' }}>

        {/* Problem tab */}
        {activeTab === 'problem' && (
          problem ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <h2 style={{ fontSize: 'var(--font-size-lg)', color: 'var(--text-primary)', fontWeight: '600', marginBottom: '8px', lineHeight: '1.4' }}>
                  {problem.name}
                </h2>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-faint)' }}>⏱ {problem.timeLimit}ms</span>
                  <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--text-faint)' }}>⬛ {problem.memoryLimit}MB</span>
                  {problem.rating && (
                    <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--warning)' }}>★ {problem.rating}</span>
                  )}
                </div>
              </div>

              {problem.statement && (
                <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-muted)', lineHeight: '1.8', whiteSpace: 'pre-wrap' }}>
                  {problem.statement}
                </p>
              )}

              {problem.url && (
                <a
                  href={problem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                  style={{ width: 'fit-content', textDecoration: 'none', fontSize: 'var(--font-size-sm)' }}
                >
                  Open on Codeforces ↗
                </a>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '220px', gap: '14px', textAlign: 'center' }}>
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" opacity="0.12">
                <rect x="2" y="2" width="14" height="14" rx="2" fill="var(--accent)" />
                <rect x="20" y="2" width="14" height="14" rx="2" fill="var(--accent)" />
                <rect x="2" y="20" width="14" height="14" rx="2" fill="var(--accent)" />
                <rect x="20" y="20" width="14" height="14" rx="2" fill="var(--accent)" />
              </svg>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--text-ghost)', lineHeight: '1.8' }}>
                No problem loaded.<br />
                Install the extension to<br />
                load from Codeforces.
              </p>
            </div>
          )
        )}

        {/* Cases tab */}
        {activeTab === 'cases' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '8px' }}>
            {testCases.length === 0 && (
              <p style={{ textAlign: 'center', padding: '40px 0', fontSize: 'var(--font-size-sm)', color: 'var(--text-ghost)' }}>
                no test cases yet
              </p>
            )}
            {testCases.map((tc, i) => (
              <TestCase key={tc.id} tc={tc} index={i} onRun={onRunCase} />
            ))}
          </div>
        )}
      </div>

      {/* Fixed bottom bar */}
      {activeTab === 'cases' && (
        <div style={{
          flexShrink: 0,
          borderTop: '1px solid var(--border)',
          padding: '8px 10px',
          background: 'var(--bg-elevated)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <button className="btn btn-accent-ghost" onClick={addTestCase} style={{ fontSize: 'var(--font-size-sm)' }}>
            + New Testcase
          </button>
          {ranCount > 0 && (
            <span style={{
              fontSize: 'var(--font-size-xs)',
              color: failCount > 0 ? 'var(--danger)' : 'var(--accent)',
              marginLeft: 'auto',
            }}>
              {passCount}/{testCases.length} passed
            </span>
          )}
        </div>
      )}
    </div>
  )
}