import { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';

function Settings({ guildId }) {
  const [config, setConfig] = useState(null);
  const [channels, setChannels] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE_URL}/guilds/${guildId}`)
      .then(res => res.json())
      .then(data => setConfig(data))
      .catch(console.error);

    fetch(`${API_BASE_URL}/guilds/${guildId}/channels`)
      .then(res => res.json())
      .then(data => setChannels(data))
      .catch(console.error);
  }, [guildId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value
    }));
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
      body: JSON.stringify(config)
    })
      .then(() => alert('Saved successfully!'))
      .catch(console.error)
      .finally(() => setSaving(false));
  };

  if (!config) return <p>Loading settings...</p>;

  return (
    <div style={{color: 'var(--text-primary)'}}>
      <h3 style={{fontSize: '20px', marginBottom: '24px', borderBottom: '1px solid var(--border)', paddingBottom: '12px'}}>General Configuration</h3>
      <div style={{marginBottom: '20px'}}>
        <label style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontFamily: 'var(--font-mono)'}}>
          <input type="checkbox" name="xp_enabled" checked={config.xp_enabled} onChange={handleChange} style={{accentColor: 'var(--cyan)', width: '16px', height: '16px'}} /> 
          Enable XP System
        </label>
      </div>
      <div style={{marginBottom: '20px'}}>
        <label style={{display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)'}}>Minimum XP per message</label>
        <input type="number" name="xp_min" value={config.xp_min} onChange={handleChange} style={{width: '100%', padding: '12px', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', outline: 'none'}} />
      </div>
      <div style={{marginBottom: '20px'}}>
        <label style={{display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)'}}>Maximum XP per message</label>
        <input type="number" name="xp_max" value={config.xp_max} onChange={handleChange} style={{width: '100%', padding: '12px', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', outline: 'none'}} />
      </div>
      <div style={{marginBottom: '20px'}}>
        <label style={{display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)'}}>Cooldown (seconds)</label>
        <input type="number" name="cooldown" value={config.cooldown} onChange={handleChange} style={{width: '100%', padding: '12px', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', outline: 'none'}} />
      </div>

      <h3 style={{fontSize: '20px', margin: '40px 0 24px', borderBottom: '1px solid var(--border)', paddingBottom: '12px'}}>Level-Up Notifications</h3>
      <div style={{marginBottom: '20px'}}>
        <label style={{display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontFamily: 'var(--font-mono)'}}>
          <input type="checkbox" name="levelup_enabled" checked={config.levelup_enabled} onChange={handleChange} style={{accentColor: 'var(--cyan)', width: '16px', height: '16px'}} />
          Enable Level-Up Notifications
        </label>
      </div>
      <div style={{marginBottom: '20px'}}>
        <label style={{display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)'}}>Level-Up Channel</label>
        <select name="levelup_channel" value={config.levelup_channel || ""} onChange={handleChange} style={{width: '100%', padding: '12px', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', outline: 'none'}}>
          <option value="">Current Channel (Default)</option>
          {channels.map(ch => (
            <option key={ch.id} value={ch.id}>#{ch.name}</option>
          ))}
        </select>
      </div>
      <div style={{marginBottom: '20px'}}>
        <label style={{display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)'}}>Level-Up Message</label>
        <textarea name="levelup_message" value={config.levelup_message} onChange={handleChange} rows="3" style={{width: '100%', padding: '12px', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', outline: 'none', resize: 'vertical'}} />
      </div>
      <div style={{marginBottom: '32px'}}>
        <label style={{display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)'}}>Auto-Delete after (seconds, 0 to disable)</label>
        <input type="number" name="levelup_autodelete" value={config.levelup_autodelete || 0} onChange={handleChange} style={{width: '100%', padding: '12px', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', outline: 'none'}} />
      </div>

      <button onClick={handleSave} disabled={saving} style={{background: 'var(--cyan)', color: 'var(--bg-base)', border: 'none', padding: '12px 24px', borderRadius: 'var(--radius)', fontWeight: '600', cursor: 'pointer', fontFamily: 'var(--font-mono)', letterSpacing: '0.05em', textTransform: 'uppercase', fontSize: '12px', boxShadow: '0 0 16px var(--cyan-glow)'}}>
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}

export default Settings;
