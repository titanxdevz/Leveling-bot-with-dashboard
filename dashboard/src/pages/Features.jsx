function Features() {
  return (
    <div style={{ padding: '80px 24px', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: '60px' }}>
        <span className="tag">Core Features</span>
        <h1 style={{ fontSize: 'clamp(32px, 5vw, 48px)', fontWeight: '800', marginTop: '16px', marginBottom: '16px' }}>
          Built for Scale
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '13px', lineHeight: '1.7', margin: '0 auto', maxWidth: '500px' }}>
          Discover the complete unified ecosystem that powers XPLevel. We removed the bloat so you can focus on building your community.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '32px', transition: 'border-color var(--transition)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--cyan-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
            <svg viewBox="0 0 24 24" style={{ width: '24px', height: '24px', fill: 'var(--cyan)' }}><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
          </div>
          <h3 style={{ fontSize: '20px', marginBottom: '12px' }}>Multi-layered Variables</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '14px' }}>
            Assign independent XP multipliers to server boosters, premium roles, or complete channel category blocks dynamically.
          </p>
        </div>

        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '32px', transition: 'border-color var(--transition)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--cyan-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
            <svg viewBox="0 0 24 24" style={{ width: '24px', height: '24px', fill: 'var(--cyan)' }}><path d="M4 4h16v16H4V4zm2 2v12h12V6H6zm2 2h8v2H8V8zm0 4h8v2H8v-2z"/></svg>
          </div>
          <h3 style={{ fontSize: '20px', marginBottom: '12px' }}>Drag & Drop Canvas</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '14px' }}>
            Fully configure your user rank cards through a native web UI. Adjust text bounds, typography, styling, and geometry on the fly.
          </p>
        </div>

        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '32px', transition: 'border-color var(--transition)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--cyan-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
            <svg viewBox="0 0 24 24" style={{ width: '24px', height: '24px', fill: 'var(--cyan)' }}><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
          </div>
          <h3 style={{ fontSize: '20px', marginBottom: '12px' }}>Lightning Fast</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '14px' }}>
            Compiled over Python asynchronously using local event loops and directly tethered to a local MongoDB backend for ~5ms query resolving.
          </p>
        </div>

        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '32px', transition: 'border-color var(--transition)' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--cyan-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
            <svg viewBox="0 0 24 24" style={{ width: '24px', height: '24px', fill: 'var(--cyan)' }}><path d="M12 1L3 5v6c0 5.5 3.84 10.74 9 12 5.16-1.26 9-6.5 9-12V5l-9-4zm0 2.18l7 3.12v4.7c0 4.67-3.13 8.9-7 10-3.87-1.1-7-5.33-7-10v-4.7l7-3.12z"/></svg>
          </div>
          <h3 style={{ fontSize: '20px', marginBottom: '12px' }}>Zero Trackers</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '14px' }}>
            Your data never bounces through an external REST API. Self-hosted and fully native meaning extreme privacy and data security.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Features;
