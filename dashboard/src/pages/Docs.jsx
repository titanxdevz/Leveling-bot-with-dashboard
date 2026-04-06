import { useState } from 'react';
import { Link } from 'react-router-dom';

function Docs() {
  const [activeTab, setActiveTab] = useState('intro');

  const contentMap = {
    intro: {
      title: 'Introduction',
      body: (
        <>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px', marginBottom: '24px' }}>
            Welcome to the XPLevel Documentation. XPLevel is a highly customizable, zero-bloat leveling infrastructure designed directly for Discord communities. Built on a local high-performance database, it completely replaces rigid public bot systems.
          </p>

          <h2 style={{ fontSize: '24px', fontWeight: '700', marginTop: '40px', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>What Makes XPLevel Different?</h2>
          <ul style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px', paddingLeft: '24px', marginBottom: '32px' }}>
            <li style={{ marginBottom: '8px' }}><strong style={{ color: 'var(--text-primary)' }}>100% Data Sovereignty</strong> – You own the MongoDB database. No more losing stats if a public bot resets.</li>
            <li style={{ marginBottom: '8px' }}><strong style={{ color: 'var(--text-primary)' }}>Zero Branding</strong> – Generates rank cards naturally without watermarks, feeling like a bespoke feature of your server.</li>
            <li style={{ marginBottom: '8px' }}><strong style={{ color: 'var(--text-primary)' }}>Visual Editor</strong> – The included web-dashboard comes with a WYSIWYG rank card builder.</li>
          </ul>

          <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', padding: '20px', borderRadius: 'var(--radius)', marginTop: '20px' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--cyan)', marginBottom: '8px' }}>PRO TIP</p>
            <p style={{ color: 'var(--text-primary)', fontSize: '14px', lineHeight: '1.6' }}>Use the `<strong style={{color: 'var(--cyan)'}}>/dashboard</strong>` slash command directly inside Discord to receive a one-time authentication link straight to the web panel.</p>
          </div>
        </>
      )
    },
    quickstart: {
      title: 'Quick Start',
      body: (
        <>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px', marginBottom: '24px' }}>
            Get your leveling system running in less than 5 minutes.
          </p>
          <h3 style={{ fontSize: '18px', marginBottom: '12px', color: 'var(--cyan)' }}>Step 1: Invite the Bot</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px', marginBottom: '24px' }}>Make sure the bot role is dragged high enough in your role hierarchy so it can assign rewards automatically.</p>
          <h3 style={{ fontSize: '18px', marginBottom: '12px', color: 'var(--cyan)' }}>Step 2: Sync Commands</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px', marginBottom: '24px' }}>The bot uses Hybrid slash commands. They should sync automatically upon joining.</p>
          <h3 style={{ fontSize: '18px', marginBottom: '12px', color: 'var(--cyan)' }}>Step 3: Web Setup</h3>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px', marginBottom: '24px' }}>Type <code>/dashboard</code> to open this interface and bind your first custom rank card.</p>
        </>
      )
    },
    botsetup: {
      title: 'Bot Setup',
      body: (
        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px' }}>
          By default, the bot listens to all channels. You can use the dashboard settings (or <code>/xp ignorechannel</code>) to restrict bot operations to specific chat channels.
        </p>
      )
    },
    xpformula: {
      title: 'XP Formula',
      body: (
        <>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px', marginBottom: '24px' }}>
            The default baseline XP growth formula dictates exactly how much XP is needed for the next level:
          </p>
          <div style={{ background: '#08090d', padding: '16px', borderRadius: '4px', border: '1px solid var(--border)', fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--cyan)', marginBottom: '24px' }}>
            Required XP = 5 * (level ^ 2) + 50 * level + 100
          </div>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px' }}>
            This provides a smooth, exponentially decaying curve that makes early levels fast but later levels a true grind.
          </p>
        </>
      )
    },
    levelroles: {
      title: 'Level Roles',
      body: (
        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px' }}>
          Assign automatic roles for reaching certain milestones via the dashboard configuration pane. The bot will intelligently remove previous tier roles if configured to do so.
        </p>
      )
    },
    premium: {
      title: 'Premium System',
      body: (
        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px' }}>
          The premium module unlocks node-based card editing and limitless level role bindings. Currently disabled in testing.
        </p>
      )
    },
    cardeditor: {
      title: 'Rank Card Editor',
      body: (
        <>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px', marginBottom: '16px' }}>
            The rank card visualizer binds directly to Python's PILLOW library. Whatever you drag on the canvas maps 1:1 with Cartesian coordinates in the local MongoDB struct.
          </p>
          <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', padding: '20px', borderRadius: 'var(--radius)' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--cyan)', marginBottom: '8px' }}>Variables Allowed:</p>
            <ul style={{ color: 'var(--text-secondary)', fontSize: '14px', paddingLeft: '20px', lineHeight: '1.8' }}>
              <li>{'{username}'}</li>
              <li>{'{level}'}</li>
              <li>{'{xp}'}</li>
              <li>{'{needed_xp}'}</li>
              <li>{'{rank}'}</li>
            </ul>
          </div>
        </>
      )
    },
    backgrounds: {
      title: 'Custom Backgrounds',
      body: (
        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8', fontSize: '15px' }}>
          Server admins with `manage_guild` permissions can insert a raw URL into the Config pane. Images are cropped natively via center-pivot to 900x250 pixels.
        </p>
      )
    }
  };

  const navItemStyle = (tabId) => ({
    color: activeTab === tabId ? 'var(--cyan)' : 'var(--text-secondary)',
    fontSize: '14px',
    fontWeight: activeTab === tabId ? '600' : '400',
    cursor: 'pointer',
    transition: 'color 0.2s',
    borderLeft: activeTab === tabId ? '2px solid var(--cyan)' : '2px solid transparent',
    paddingLeft: '10px',
    marginLeft: '-12px'
  });

  return (
    <div style={{ padding: '80px 24px', maxWidth: '900px', margin: '0 auto', width: '100%', minHeight: '80vh', display: 'flex' }}>
      <div style={{ width: '220px', flexShrink: 0, borderRight: '1px solid var(--border)', marginRight: '40px', paddingRight: '20px' }}>
        <h4 style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '20px' }}>Getting Started</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
          <span style={navItemStyle('intro')} onClick={() => setActiveTab('intro')}>Introduction</span>
          <span style={navItemStyle('quickstart')} onClick={() => setActiveTab('quickstart')}>Quick Start</span>
          <span style={navItemStyle('botsetup')} onClick={() => setActiveTab('botsetup')}>Bot Setup</span>
        </div>

        <h4 style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '20px' }}>Core Features</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
          <span style={navItemStyle('xpformula')} onClick={() => setActiveTab('xpformula')}>XP Formula</span>
          <span style={navItemStyle('levelroles')} onClick={() => setActiveTab('levelroles')}>Level Roles</span>
          <span style={navItemStyle('premium')} onClick={() => setActiveTab('premium')}>Premium System</span>
        </div>

        <h4 style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '20px' }}>Customization</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <span style={navItemStyle('cardeditor')} onClick={() => setActiveTab('cardeditor')}>Rank Card Editor</span>
          <span style={navItemStyle('backgrounds')} onClick={() => setActiveTab('backgrounds')}>Custom Backgrounds</span>
        </div>
      </div>

      <div style={{ flex: 1 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--cyan)', border: '1px solid var(--cyan-dim)', borderRadius: '4px', padding: '4px 12px' }}>
          Documentation
        </span>
        
        <div style={{ animation: 'fadeUp 0.3s ease both' }} key={activeTab}>
          <h1 style={{ fontSize: '36px', fontWeight: '800', marginTop: '16px', marginBottom: '24px' }}>
            {contentMap[activeTab].title}
          </h1>
          {contentMap[activeTab].body}
        </div>
      </div>
    </div>
  );
}

export default Docs;
