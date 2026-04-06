import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', width: '100%', minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '4px', padding: '4px 12px' }}>
        Error 404
      </span>
      <h1 style={{ fontSize: 'clamp(48px, 8vw, 80px)', fontWeight: '800', marginTop: '16px', marginBottom: '8px', textAlign: 'center', color: 'var(--text-primary)' }}>
        Not Found
      </h1>
      <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '14px', lineHeight: '1.7', textAlign: 'center', maxWidth: '400px', marginBottom: '32px' }}>
        The endpoint you are trying to reach does not exist within the dashboard router.
      </p>
      
      <Link to="/" style={{ padding: '12px 24px', background: 'var(--cyan)', color: 'var(--bg-base)', border: 'none', borderRadius: 'var(--radius)', fontWeight: '600', textDecoration: 'none', fontFamily: 'var(--font-mono)', letterSpacing: '0.05em', textTransform: 'uppercase', fontSize: '12px', boxShadow: '0 0 16px var(--cyan-glow)' }}>
        Return Overview
      </Link>
    </div>
  );
}

export default NotFound;
