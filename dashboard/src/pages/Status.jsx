import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../config';

function Status() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/stats`)
      .then(res => {
        if (!res.ok) throw new Error("Offline");
        return res.json();
      })
      .then(data => setStats(data))
      .catch(err => setStats({ offline: true }));
  }, []);

  const isDBOnline = stats && stats.db_status === "Operational";
  const isBotOnline = stats && !stats.offline;

  return (
    <div style={{ padding: '80px 24px', maxWidth: '800px', margin: '0 auto', width: '100%', minHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '40px' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--cyan)', border: '1px solid var(--cyan-dim)', borderRadius: '4px', padding: '4px 12px' }}>
          System Status
        </span>
        <h1 style={{ fontSize: 'clamp(32px, 5vw, 42px)', fontWeight: '800', marginTop: '16px', marginBottom: '12px' }}>
          {isBotOnline ? 'All systems operational' : 'System Degraded / Offline'}
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '13px', lineHeight: '1.7', maxWidth: '500px' }}>
          Real-time overview of our services. If you're experiencing issues not listed here, please contact support.
        </p>
      </div>

      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '24px', marginBottom: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid var(--border)' }}>
          <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>API Status </span>
          <span style={{ color: isBotOnline ? '#2bff8a' : '#ef4444', fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 'bold' }}>{isBotOnline ? 'Online' : 'Unreachable'}</span>
        </div>
        
        <div style={{ display: 'grid', gap: '20px' }}>
          {[
            { name: 'Discord WebSocket Context', status: isBotOnline ? 'Operational' : 'Offline', dot: isBotOnline ? '#2bff8a' : '#ef4444' },
            { name: 'Primary MongoDB Database', status: isDBOnline ? 'Operational' : 'Offline', dot: isDBOnline ? '#2bff8a' : '#ef4444' },
            { name: 'Internal API Server (:8080)', status: isBotOnline ? 'Operational' : 'Offline', dot: isBotOnline ? '#2bff8a' : '#ef4444' },
            { name: 'Web Dashboard Delivery', status: 'Operational', dot: '#2bff8a' }
          ].map((svc, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>{svc.name}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: svc.dot === '#2bff8a' ? 'var(--text-muted)' : '#ef4444', textTransform: 'uppercase' }}>{svc.status}</span>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: svc.dot, boxShadow: `0 0 10px ${svc.dot}80` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: '20px' }}>
        <h3 style={{ fontSize: '20px', marginBottom: '16px' }}>Past Incidents</h3>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{isBotOnline ? 'No incidents recorded in the last 14 days.' : 'CRITICAL INCIDENT: The bot API is completely offline.'}</p>
      </div>
    </div>
  );
}

export default Status;
