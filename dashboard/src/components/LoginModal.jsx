import { useState } from 'react';

function LoginModal({ onClose, onAuthorize }) {
  const [loading, setLoading] = useState(false);

  const handleAuthorize = () => {
    setLoading(true);
    setTimeout(() => {
      onAuthorize();
    }, 1500); // Simulate network latency
  };

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(5, 5, 8, 0.8)', backdropFilter: 'blur(8px)', animation: 'fadeIn 0.2s ease' }}>
      <div style={{ width: '400px', background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
        
        <div style={{ padding: '32px 32px 24px', textAlign: 'center', borderBottom: '1px solid var(--border)' }}>
          <div style={{ width: '64px', height: '64px', background: 'var(--cyan-dim)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', boxShadow: '0 0 20px var(--cyan-glow)' }}>
            <svg viewBox="0 0 24 24" style={{ width: '32px', height: '32px', fill: 'var(--cyan)' }}>
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '8px', color: 'var(--text-primary)' }}>Authorize XPLevel</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: '1.6' }}>XPLevel Dashboard wants to access your Discord account to manage your servers securely.</p>
        </div>

        <div style={{ padding: '24px 32px', background: 'var(--bg-base)' }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '16px', letterSpacing: '0.05em' }}>This application will be able to:</p>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: 'var(--text-secondary)', fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><span style={{ color: 'var(--cyan)' }}>✓</span> Access your username and avatar</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><span style={{ color: 'var(--cyan)' }}>✓</span> Know what servers you're in</li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><span style={{ color: 'var(--cyan)' }}>✓</span> Verify your administrative permissions</li>
          </ul>
        </div>

        <div style={{ padding: '24px 32px', display: 'flex', gap: '12px', background: 'var(--bg-surface)', borderTop: '1px solid var(--border)' }}>
          <button onClick={onClose} disabled={loading} style={{ flex: 1, padding: '10px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text-primary)', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.5 : 1 }}>
            Cancel
          </button>
          <button onClick={handleAuthorize} disabled={loading} style={{ flex: 1, padding: '10px', background: loading ? 'var(--cyan-dim)' : 'var(--cyan)', border: 'none', borderRadius: '6px', color: loading ? 'var(--cyan)' : 'var(--bg-base)', fontWeight: '600', cursor: loading ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            {loading ? 'Authenticating...' : 'Authorize'}
          </button>
        </div>

      </div>
    </div>
  );
}

export default LoginModal;
