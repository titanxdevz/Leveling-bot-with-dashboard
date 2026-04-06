import { Link } from 'react-router-dom';

function Pricing() {
  return (
    <div style={{ padding: '80px 24px', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
      <div style={{ textAlign: 'center', marginBottom: '60px' }}>
        <span className="tag">Pricing</span>
        <h1 style={{ fontSize: 'clamp(32px, 5vw, 48px)', fontWeight: '800', marginTop: '16px', marginBottom: '16px' }}>
          Open Beta is Free.
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '13px', lineHeight: '1.7', margin: '0 auto', maxWidth: '500px' }}>
          Currently, the entire bot ecosystem is free while in beta testing. Once V1.0 launches, premium features will be walled behind minimal server contribution tiers.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '40px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '24px', marginBottom: '8px' }}>Community</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>Essential leveling tools for small communities.</p>
          <div style={{ fontSize: '42px', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '32px' }}>
            $0<span style={{ fontSize: '16px', color: 'var(--text-muted)', fontWeight: '400' }}>/mo</span>
          </div>
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '40px', flex: 1 }}>
            <li style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}><span style={{ color: 'var(--cyan)' }}>✓</span> Standard canvas generation</li>
            <li style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}><span style={{ color: 'var(--cyan)' }}>✓</span> Global leaderboards</li>
            <li style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}><span style={{ color: 'var(--cyan)' }}>✓</span> Up to 5 level roles</li>
          </ul>
          <button style={{ width: '100%', padding: '12px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)', borderRadius: 'var(--radius)', cursor: 'not-allowed', opacity: 0.7 }}>Current Plan</button>
        </div>

        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--cyan)', borderRadius: 'var(--radius)', padding: '40px', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '16px', right: '16px', background: 'var(--cyan-dim)', color: 'var(--cyan)', padding: '4px 12px', borderRadius: '4px', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'var(--font-mono)' }}>Coming Soon</div>
          <h3 style={{ fontSize: '24px', marginBottom: '8px' }}>Premium</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>Advanced customization and analytics.</p>
          <div style={{ fontSize: '42px', fontWeight: '800', color: 'var(--cyan)', marginBottom: '32px' }}>
            $5<span style={{ fontSize: '16px', color: 'var(--text-muted)', fontWeight: '400' }}>/mo</span>
          </div>
          <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '40px', flex: 1 }}>
            <li style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-primary)', fontSize: '14px' }}><span style={{ color: 'var(--cyan)' }}>✓</span> Visual node card editor</li>
            <li style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-primary)', fontSize: '14px' }}><span style={{ color: 'var(--cyan)' }}>✓</span> Unlimited level roles</li>
            <li style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-primary)', fontSize: '14px' }}><span style={{ color: 'var(--cyan)' }}>✓</span> Custom local backgrounds</li>
            <li style={{ display: 'flex', gap: '12px', alignItems: 'center', color: 'var(--text-primary)', fontSize: '14px' }}><span style={{ color: 'var(--cyan)' }}>✓</span> Advanced role multipliers</li>
          </ul>
          <button style={{ width: '100%', padding: '12px', background: 'var(--cyan)', border: 'none', color: 'var(--bg-base)', fontWeight: '600', borderRadius: 'var(--radius)', cursor: 'not-allowed', opacity: 0.5 }}>Notify Me</button>
        </div>
      </div>
    </div>
  );
}

export default Pricing;
