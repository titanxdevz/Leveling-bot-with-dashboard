import { Routes, Route, NavLink, useParams, Navigate } from 'react-router-dom';
import Settings from './Settings';
import CardEditor from './CardEditor';

function ManageServer() {
  const { guildId } = useParams();

  const getNavLinkStyle = ({ isActive }) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 16px',
    borderRadius: '10px',
    textDecoration: 'none',
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    background: isActive ? 'var(--cyan-dim)' : 'transparent',
    color: isActive ? 'var(--cyan)' : 'var(--text-secondary)',
    border: isActive ? '1px solid var(--cyan-glow)' : '1px solid transparent',
    transition: 'all 0.2s ease',
    boxSizing: 'border-box'
  });

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <span style={{ fontSize: '10px', fontWeight: 'bold', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--cyan)', background: 'var(--cyan-dim)', border: '1px solid var(--cyan-glow)', borderRadius: '4px', padding: '4px 10px' }}>
                Management
            </span>
            <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>ID: {guildId}</span>
        </div>
        <h1 style={{ fontSize: 'clamp(24px, 4vw, 36px)', fontWeight: '800', margin: 0, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
            Server Dashboard
        </h1>
      </div>

      <div className="manage-grid" style={{ display: 'flex', gap: '24px', flex: 1, minHeight: 0 }}>
        {/* Sidebar Nav */}
        <div className="manage-sidebar" style={{ width: '260px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <NavLink to={`/server/${guildId}/settings`} style={getNavLinkStyle}>
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
             General Config
          </NavLink>
          <NavLink to={`/server/${guildId}/editor`} style={getNavLinkStyle}>
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
             Card Designer
          </NavLink>
        </div>

        {/* Viewport Area */}
        <div className="manage-viewport" style={{ flex: 1, background: '#0e111a', border: '1px solid var(--border)', borderRadius: '16px', padding: '32px', minHeight: '600px', overflowY: 'auto' }}>
          <Routes>
            <Route index element={<Navigate to="settings" replace />} />
            <Route path="settings" element={<Settings guildId={guildId} />} />
            <Route path="editor" element={<CardEditor guildId={guildId} />} />
            <Route path="*" element={<Navigate to="settings" replace />} />
          </Routes>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .manage-grid { flex-direction: column !important; }
          .manage-sidebar { width: 100% !important; flex-direction: row !important; overflow-x: auto; padding-bottom: 8px; }
          .manage-sidebar > a { white-space: nowrap; flex: 1; }
          .manage-viewport { padding: 20px !important; }
        }
      `}</style>
    </div>
  );
}

export default ManageServer;