import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--border)',
      background: 'rgba(8, 9, 13, 0.9)',
      padding: '40px 28px',
      marginTop: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '24px'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '40px'
      }}>
        <div style={{ flex: '1', minWidth: '250px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <div style={{
              width: '24px', height: '24px', borderRadius: '6px', background: 'var(--cyan)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <svg viewBox="0 0 24 24" style={{ width: '12px', height: '12px', fill: '#08090d' }}>
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: '800', fontSize: '14px', color: 'var(--text-primary)' }}>XPLevel</span>
          </div>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.6', maxWidth: '300px' }}>
            The most advanced Discord leveling and role reward ecosystem. Built for scale, designed for communities.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '60px', flexWrap: 'wrap' }}>
          <div>
            <h4 style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>Product</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Link to="/features" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '13px', transition: 'color var(--transition)' }} onMouseOver={e=>e.target.style.color='var(--cyan)'} onMouseOut={e=>e.target.style.color='var(--text-secondary)'}>Features</Link>
              <Link to="/pricing" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '13px', transition: 'color var(--transition)' }} onMouseOver={e=>e.target.style.color='var(--cyan)'} onMouseOut={e=>e.target.style.color='var(--text-secondary)'}>Pricing</Link>
              <Link to="/changelog" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '13px', transition: 'color var(--transition)' }} onMouseOver={e=>e.target.style.color='var(--cyan)'} onMouseOut={e=>e.target.style.color='var(--text-secondary)'}>Changelog</Link>
            </div>
          </div>
          <div>
            <h4 style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>Resources</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Link to="/docs" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '13px', transition: 'color var(--transition)' }} onMouseOver={e=>e.target.style.color='var(--cyan)'} onMouseOut={e=>e.target.style.color='var(--text-secondary)'}>Documentation</Link>
              <Link to="/status" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '13px', transition: 'color var(--transition)' }} onMouseOver={e=>e.target.style.color='var(--cyan)'} onMouseOut={e=>e.target.style.color='var(--text-secondary)'}>System Status</Link>
              <Link to="/brand" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '13px', transition: 'color var(--transition)' }} onMouseOver={e=>e.target.style.color='var(--cyan)'} onMouseOut={e=>e.target.style.color='var(--text-secondary)'}>Brand Assets</Link>
            </div>
          </div>
          <div>
            <h4 style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>Legal</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Link to="/privacy" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '13px', transition: 'color var(--transition)' }} onMouseOver={e=>e.target.style.color='var(--cyan)'} onMouseOut={e=>e.target.style.color='var(--text-secondary)'}>Privacy Policy</Link>
              <Link to="/terms" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '13px', transition: 'color var(--transition)' }} onMouseOver={e=>e.target.style.color='var(--cyan)'} onMouseOut={e=>e.target.style.color='var(--text-secondary)'}>Terms of Service</Link>
            </div>
          </div>
        </div>
      </div>
      
      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '24px', maxWidth: '1200px', margin: '0 auto', width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)' }}>
          © 2026 XPLevel. All rights reserved. Not affiliated with Discord.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
