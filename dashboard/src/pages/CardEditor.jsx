import { useState, useEffect, useRef } from 'react';
import { API_BASE_URL } from '../config';

const DEFAULT_LAYOUT = [
  { id: 'avatar', type: 'image', text: 'Avatar', x: 40, y: 100, width: 100, height: 100, color: '#ffffff', fontSize: 16 },
  { id: 'username', type: 'text', text: '{username}', x: 160, y: 110, width: 200, height: 40, color: '#ffffff', fontSize: 32 },
  { id: 'level', type: 'text', text: 'Level: {level}', x: 160, y: 155, width: 150, height: 30, color: '#00d4ff', fontSize: 20 }
];

const DEFAULT_BG = '';

function CardEditor({ guildId }) {
  const [elements, setElements] = useState([]);
  const [cardBackground, setCardBackground] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null); // { type, message }
  const containerRef = useRef(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    let isMounted = true;

    fetch(`${API_BASE_URL}/guilds/${guildId}`)
      .then(res => res.json())
      .then(data => {
        if (!isMounted) return;
        if (data.card_layout && Array.isArray(data.card_layout)) {
          setElements(data.card_layout);
        } else {
          setElements(DEFAULT_LAYOUT);
        }
        if (data.card_background) {
          setCardBackground(data.card_background);
        } else {
          setCardBackground(DEFAULT_BG);
        }
      })
      .catch(() => { });

    return () => {
      isMounted = false;
    };
  }, [guildId]);

  const resetToDefault = () => {
    if (confirm("Reset everything to default layout?")) {
      setElements(DEFAULT_LAYOUT);
      setCardBackground(DEFAULT_BG);
      setActiveId(null);
    }
  };

  const handleDragStart = (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveId(id);

    const rect = e.currentTarget.getBoundingClientRect();
    const offsetX = e.clientX - rect.left;
    const offsetY = e.clientY - rect.top;
    const elWidth = rect.width;
    const elHeight = rect.height;

    const handleDrag = (dragEvent) => {
      if (!containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();

      let newX = dragEvent.clientX - containerRect.left - offsetX;
      let newY = dragEvent.clientY - containerRect.top - offsetY;

      newX = Math.max(0, Math.min(newX, containerRect.width - elWidth));
      newY = Math.max(0, Math.min(newY, containerRect.height - elHeight));

      setElements(prev => prev.map(item =>
        item.id === id ? { ...item, x: newX, y: newY } : item
      ));
    };

    const handleDragEnd = () => {
      window.removeEventListener('mousemove', handleDrag);
      window.removeEventListener('mouseup', handleDragEnd);
    };

    window.addEventListener('mousemove', handleDrag);
    window.addEventListener('mouseup', handleDragEnd);
  };

  const addElement = (text, type = 'text') => {
    const newEl = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 7),
      type,
      text,
      x: 50,
      y: 50,
      width: 120,
      height: 40,
      color: '#ffffff',
      fontSize: 18
    };
    setElements(prev => [...prev, newEl]);
    setActiveId(newEl.id);
  };

  const updateActive = (field, value) => {
    setElements(prev => prev.map(el => el.id === activeId ? { ...el, [field]: value } : el));
  };

  const removeActive = () => {
    setElements(prev => prev.filter(el => el.id !== activeId));
    setActiveId(null);
  };

  const handleSave = () => {
    setSaving(true);
    const auth = localStorage.getItem('auth_token');
    fetch(`${API_BASE_URL}/guilds/${guildId}/config`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${auth}`
      },
      body: JSON.stringify({ card_layout: elements, card_background: cardBackground })
    })
      .then(() => setToast({ type: 'success', message: 'Layout published successfully!' }))
      .catch(() => setToast({ type: 'error', message: 'Failed to sync with bot API.' }))
      .finally(() => setSaving(false));
  };

  const activeElement = elements.find(e => e.id === activeId);

  const sidebarBtnStyle = {
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    color: '#a1abc2',
    padding: '12px 16px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    textAlign: 'left',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  };

  return (
    <div style={{ color: 'var(--text-primary)', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <header style={{ marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          <span style={{ background: 'var(--cyan-dim)', color: 'var(--cyan)', fontSize: '10px', padding: '4px 10px', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 'bold', border: '1px solid var(--cyan-glow)' }}>Visual Studio</span>
          <h2 style={{ fontSize: '24px', fontWeight: '800', margin: 0, letterSpacing: '-0.02em' }}>Rank Card Canvas</h2>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0, opacity: 0.7 }}>Design your server's unique identity with our drag-and-drop studio.</p>
      </header>

      <div className="editor-layout" style={{ display: 'flex', gap: '24px', flex: 1, minHeight: 0 }}>
        {/* CANVAS AREA */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            ref={containerRef}
            onMouseDown={(e) => e.target === containerRef.current && setActiveId(null)}
            style={{
              aspectRatio: '934/282',
              width: '100%',
              backgroundColor: '#000',
              borderRadius: '16px',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)',
              backgroundImage: cardBackground ? `url(${cardBackground})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              cursor: 'crosshair'
            }}
          >
            {!cardBackground && (
              <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 20% 50%, rgba(0, 212, 255, 0.15) 0%, transparent 50%), linear-gradient(to bottom right, #10121a, #08090d)' }} />
            )}

            {/* Grid Overlay */}
            <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)', backgroundSize: '20px 20px', pointerEvents: 'none' }} />

            {elements.map((el) => (
              <div
                key={el.id}
                onMouseDown={(e) => handleDragStart(e, el.id)}
                style={{
                  position: 'absolute',
                  left: el.x,
                  top: el.y,
                  width: el.type === 'image' ? el.width : 'auto',
                  height: el.type === 'image' ? el.height : 'auto',
                  color: el.color,
                  fontSize: `${el.fontSize}px`,
                  fontFamily: 'var(--font-display)',
                  fontWeight: '700',
                  userSelect: 'none',
                  cursor: activeId === el.id ? 'grabbing' : 'grab',
                  padding: el.type === 'text' ? '4px 8px' : '0',
                  border: activeId === el.id ? '2px solid var(--cyan)' : '1px solid transparent',
                  borderRadius: el.type === 'image' ? '50%' : '4px',
                  background: activeId === el.id ? 'rgba(0, 212, 255, 0.1)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: activeId === el.id ? 100 : 1,
                  transition: 'border-color 0.2s, background 0.2s',
                  boxShadow: activeId === el.id ? '0 0 20px var(--cyan-glow)' : 'none'
                }}
              >
                {el.type === 'image' ? (
                  <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255,255,255,0.2)' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" opacity="0.5"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
                  </div>
                ) : el.text}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={handleSave} disabled={saving} style={{ flex: 1, height: '48px', background: 'var(--cyan)', color: '#08090d', border: 'none', borderRadius: '12px', fontWeight: '800', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', boxShadow: '0 8px 24px var(--cyan-glow)', transition: 'all 0.2s' }}>
              {saving ? 'Syncing with Bot...' : 'Publish Layout'}
            </button>
            <button onClick={resetToDefault} style={{ width: '48px', height: '48px', background: '#1a1d29', color: 'var(--cyan)', border: '1px solid rgba(0, 212, 255, 0.2)', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Reset to Default">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></svg>
            </button>
            <button onClick={() => { if(confirm("Clear everything?")) setElements([]); }} style={{ width: '48px', height: '48px', background: '#1a1d29', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Clear Canvas">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6" /></svg>
            </button>
          </div>
        </div>

        {/* SIDEBAR CONTROLS */}
        <div className="editor-sidebar" style={{ width: '340px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>

          <div style={{ background: '#0e111a', border: '1px solid var(--border)', borderRadius: '16px', padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
              <button
                onClick={() => setActiveId(null)}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: !activeId ? 'var(--bg-elevated)' : 'transparent', color: !activeId ? 'var(--cyan)' : '#6b7280', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', cursor: 'pointer' }}
              >Global</button>
              <button
                disabled={!activeId}
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: 'none', background: activeId ? 'var(--bg-elevated)' : 'transparent', color: activeId ? 'var(--cyan)' : '#6b7280', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', cursor: activeId ? 'pointer' : 'default', opacity: activeId ? 1 : 0.5 }}
              >Element</button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', paddingRight: '4px' }}>
              {!activeId ? (
                <div className="fade-in">
                  <h4 style={{ fontSize: '11px', textTransform: 'uppercase', color: '#6b7280', letterSpacing: '0.1em', marginBottom: '16px' }}>Available Components</h4>
                  <div className="sidebar-btn-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                    <button style={sidebarBtnStyle} onClick={() => addElement('{username}')}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                      Username
                    </button>
                    <button style={sidebarBtnStyle} onClick={() => addElement('Level {level}')}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                      Level
                    </button>
                    <button style={sidebarBtnStyle} onClick={() => addElement('Rank #{rank}')}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
                      Server Rank
                    </button>
                    <button style={sidebarBtnStyle} onClick={() => addElement('{xp} / {needed_xp} XP')}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
                      XP Status
                    </button>
                    <button style={sidebarBtnStyle} onClick={() => addElement('#{discriminator}')}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>
                      Discriminator
                    </button>
                    <button style={sidebarBtnStyle} onClick={() => addElement('{guild}')}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                      Server Name
                    </button>
                    <button style={sidebarBtnStyle} onClick={() => addElement('Static Text')}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      Static Text
                    </button>
                  </div>

                  <h4 style={{ fontSize: '11px', textTransform: 'uppercase', color: '#6b7280', letterSpacing: '0.1em', margin: '32px 0 16px' }}>Atmosphere</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '10px', color: '#4b5563', textTransform: 'uppercase', fontWeight: 'bold' }}>Background Image URL</label>
                    <input
                      type="text"
                      placeholder="Paste image URL..."
                      value={cardBackground}
                      onChange={e => setCardBackground(e.target.value)}
                      style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: '10px', color: '#fff', fontSize: '12px', outline: 'none' }}
                    />
                  </div>
                </div>
              ) : (
                <div className="fade-in">
                  <h4 style={{ fontSize: '11px', textTransform: 'uppercase', color: '#6b7280', letterSpacing: '0.1em', marginBottom: '24px' }}>Style Properties</h4>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '10px', color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>Content</label>
                      <input
                        type="text"
                        value={activeElement?.text || ''}
                        onChange={e => updateActive('text', e.target.value)}
                        style={{ width: '100%', padding: '12px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: '10px', color: '#fff', fontSize: '13px' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '10px', color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>Text Color</label>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <input
                            type="color"
                            value={activeElement?.color || '#ffffff'}
                            onChange={e => updateActive('color', e.target.value)}
                            style={{ width: '40px', height: '40px', border: 'none', borderRadius: '8px', cursor: 'pointer', background: 'none' }}
                          />
                          <span style={{ fontSize: '12px', color: '#fff', fontFamily: 'var(--font-mono)' }}>{activeElement?.color}</span>
                        </div>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '10px', color: '#6b7280', textTransform: 'uppercase', marginBottom: '8px' }}>Size (px)</label>
                        <input
                          type="number"
                          value={activeElement?.fontSize || 16}
                          onChange={e => updateActive('fontSize', parseInt(e.target.value) || 0)}
                          style={{ width: '100%', padding: '10px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: '10px', color: '#fff' }}
                        />
                      </div>
                    </div>

                    <button
                      onClick={removeActive}
                      style={{ marginTop: '20px', width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.05)', color: '#ef4444', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s' }}
                    >Remove Component</button>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '32px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: toast.type === 'success' ? '#10b981' : '#ef4444',
          color: '#fff',
          padding: '12px 24px',
          borderRadius: '12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          zIndex: 1000,
          fontFamily: 'var(--font-mono)',
          fontSize: '13px',
          fontWeight: '600',
          animation: 'toastUp 0.4s cubic-bezier(0.18, 0.89, 0.32, 1.28) both'
        }}>
          {toast.type === 'success' ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          )}
          {toast.message}
        </div>
      )}

      <style>{`
        @keyframes toastUp { from { opacity: 0; transform: translate(-50%, 20px); } to { opacity: 1; transform: translate(-50%, 0); } }
        .fade-in { animation: fadeIn 0.3s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
        
        @media (max-width: 1150px) {
          .editor-layout { flex-direction: column !important; }
          .editor-sidebar { width: 100% !important; }
          .editor-sidebar > div { height: auto !important; min-height: 400px; }
        }

        @media (max-width: 600px) {
          .editor-sidebar .sidebar-btn-grid { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </div>
  );
}

export default CardEditor;