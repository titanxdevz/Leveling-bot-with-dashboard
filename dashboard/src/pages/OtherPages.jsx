export function BrandAssets() {
  return (
    <div style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', width: '100%', minHeight: '80vh' }}>
      <span className="tag">Brand Assets</span>
      <h1 style={{ fontSize: '36px', fontWeight: '800', marginTop: '16px', marginBottom: '24px' }}>Press & Brand Kit</h1>
      <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px', marginBottom: '40px' }}>
        Download official XPLevel logos, app icons, and color palettes to accurately represent our platform in external media. Please do not modify the proportions or spacing.
      </p>

      <h3 style={{ fontSize: '20px', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>Color Palette</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '20px', marginBottom: '60px' }}>
        {[
          { name: 'Base Dark', hex: '#08090d' },
          { name: 'Surface', hex: '#0e1018' },
          { name: 'Electric Cyan', hex: '#00d4ff' },
          { name: 'Distant Glow', hex: 'rgba(0,212,255,0.25)' }
        ].map(c => (
          <div key={c.name} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', padding: '16px', borderRadius: 'var(--radius)' }}>
            <div style={{ background: c.hex, height: '60px', borderRadius: '4px', marginBottom: '12px', border: '1px solid var(--border-bright)' }} />
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: '600', fontSize: '13px', marginBottom: '4px' }}>{c.name}</div>
            <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: '11px' }}>{c.hex}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PrivacyPolicy() {
  return (
    <div style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', width: '100%', minHeight: '80vh' }}>
      <span className="tag">Legal</span>
      <h1 style={{ fontSize: '36px', fontWeight: '800', marginTop: '16px', marginBottom: '24px' }}>Privacy Policy</h1>
      <div style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px' }}>
        <p style={{ marginBottom: '16px' }}><strong>Last Updated: April 2026</strong></p>
        <p style={{ marginBottom: '16px' }}>We take data sovereignty seriously. XPLevel does not farm out external queries to third party REST aggregators.</p>
        <h3 style={{ color: 'var(--text-primary)', marginTop: '32px', marginBottom: '12px' }}>1. Data Collection</h3>
        <p style={{ marginBottom: '16px' }}>The bot intrinsically tracks User IDs, Guild IDs, and exact message timestamps to generate mathematically sound cooldowns and XP distributions.</p>
        <h3 style={{ color: 'var(--text-primary)', marginTop: '32px', marginBottom: '12px' }}>2. Data Storage</h3>
        <p style={{ marginBottom: '16px' }}>All data rests in your dedicated self-hosted MongoDB instance. We do not access, throttle, or read your data outside the bounds of the Python logic executed on your host.</p>
      </div>
    </div>
  );
}

export function TermsOfService() {
  return (
    <div style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', width: '100%', minHeight: '80vh' }}>
      <span className="tag">Legal</span>
      <h1 style={{ fontSize: '36px', fontWeight: '800', marginTop: '16px', marginBottom: '24px' }}>Terms of Service</h1>
      <div style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px' }}>
        <p style={{ marginBottom: '16px' }}><strong>Last Updated: April 2026</strong></p>
        <p style={{ marginBottom: '16px' }}>By deploying the bot code, you acknowledge full responsibility for its execution. XPLevel is provided "as is" under standard open-core licensing models without warranties.</p>
        <h3 style={{ color: 'var(--text-primary)', marginTop: '32px', marginBottom: '12px' }}>Acceptable Use</h3>
        <p style={{ marginBottom: '16px' }}>You may not manipulate the API endpoints aggressively to crash the Python asyncio event-loop. The developer holds no responsibility for rate limits invoked by Discord due to gross modification of our XP spam-throttling functions.</p>
      </div>
    </div>
  );
}
