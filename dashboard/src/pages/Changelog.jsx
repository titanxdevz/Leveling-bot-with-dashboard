function Changelog() {
  return (
    <div style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', width: '100%' }}>
      <div style={{ marginBottom: '60px' }}>
        <span className="tag">Updates</span>
        <h1 style={{ fontSize: 'clamp(32px, 5vw, 42px)', fontWeight: '800', marginTop: '16px', marginBottom: '16px' }}>
          Changelog
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '13px', lineHeight: '1.7', maxWidth: '500px' }}>
          New updates and improvements to the bot and dashboard.
        </p>
      </div>

      <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: '32px', position: 'relative' }}>
        
        <div style={{ marginBottom: '48px', position: 'relative' }}>
          <div style={{ position: 'absolute', left: '-38px', top: '0', width: '12px', height: '12px', background: 'var(--cyan)', borderRadius: '50%', boxShadow: '0 0 12px var(--cyan-glow)', border: '2px solid var(--bg-base)' }} />
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>April 2026</div>
          <h3 style={{ fontSize: '20px', marginBottom: '16px', color: 'var(--text-primary)' }}>v2.0 Dashboard Release</h3>
          <ul style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.8', listStyleType: 'disc', paddingLeft: '16px' }}>
            <li style={{ marginBottom: '8px' }}>Built drag & drop Rank Card Editor directly into the web pane.</li>
            <li style={{ marginBottom: '8px' }}>Refactored all CSS to a highly coherent glassmorphic design token format.</li>
            <li style={{ marginBottom: '8px' }}>Created persistent data feeds directly to the MongoDB cache.</li>
            <li style={{ marginBottom: '8px' }}>Internalized an `aiohttp` micro-server directly into the bot logic.</li>
          </ul>
        </div>

        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: '-38px', top: '0', width: '12px', height: '12px', background: 'var(--border-bright)', borderRadius: '50%', border: '2px solid var(--bg-base)' }} />
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>March 2026</div>
          <h3 style={{ fontSize: '20px', marginBottom: '16px', color: 'var(--text-primary)' }}>v1.0 Baseline Engine</h3>
          <ul style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.8', listStyleType: 'disc', paddingLeft: '16px' }}>
            <li style={{ marginBottom: '8px' }}>Wrote Python Discord Bot baseline using Motor Async drivers.</li>
            <li style={{ marginBottom: '8px' }}>Implemented modular `/rank`, `/leaderboard`, and `/setxp` commands.</li>
            <li style={{ marginBottom: '8px' }}>Built PILLOW canvas string interpolation logic.</li>
          </ul>
        </div>
        
      </div>
    </div>
  );
}

export default Changelog;
