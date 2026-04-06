import { Routes, Route, Link, useLocation, useNavigate, Navigate, NavLink as RouterNavLink } from 'react-router-dom';
import { useEffect, useState } from 'react';
import ManageServer from './pages/ManageServer';
import Docs from './pages/Docs';
import Status from './pages/Status';
import Footer from './components/Footer';
import Features from './pages/Features';
import Pricing from './pages/Pricing';
import Changelog from './pages/Changelog';
import { BrandAssets, PrivacyPolicy, TermsOfService } from './pages/OtherPages';
import NotFound from './pages/NotFound';
import LoginModal from './components/LoginModal';
import { API_BASE_URL, DISCORD_CLIENT_ID } from './config';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@300;400;500&display=swap');

  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  :root {
    --bg-base:       #08090d;
    --bg-surface:    #0e1018;
    --bg-elevated:   #13151f;
    --border:        #1e2130;
    --border-bright: #2a2f45;
    --cyan:          #00d4ff;
    --cyan-dim:      rgba(0, 212, 255, 0.12);
    --cyan-glow:     rgba(0, 212, 255, 0.25);
    --text-primary:  #ffffff;
    --text-secondary:#a1abc2;
    --text-muted:    #6b7280;
    --font-display:  'Syne', sans-serif;
    --font-mono:     'JetBrains Mono', monospace;
    --nav-h:         60px;
    --radius:        6px;
    --transition:    140ms cubic-bezier(0.4, 0, 0.2, 1);
  }

  html, body, #root, .app {
    height: 100%;
    min-height: 100vh;
    background: var(--bg-base);
    color: var(--text-primary);
    font-family: var(--font-display);
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  .app {
    display: flex;
    flex-direction: column;
    position: relative;
  }

  .page-container {
    width: 100%;
    max-width: 1400px;
    margin: 0 auto;
    padding: 20px 24px;
    box-sizing: border-box;
  }

  @media (max-width: 768px) {
    .page-container {
      padding: 16px;
    }
    .navbar {
      padding: 0 16px;
    }
  }

  .app::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(var(--border) 1px, transparent 1px),
      linear-gradient(90deg, var(--border) 1px, transparent 1px);
    background-size: 40px 40px;
    opacity: 0.35;
    pointer-events: none;
    z-index: 0;
  }

  .app::after {
    content: '';
    position: fixed;
    top: -120px;
    left: 50%;
    transform: translateX(-50%);
    width: 600px;
    height: 240px;
    background: radial-gradient(ellipse, var(--cyan-glow) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
  }

  .navbar {
    position: sticky;
    top: 0;
    z-index: 100;
    height: var(--nav-h);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 28px;
    background: rgba(8, 9, 13, 0.82);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--border);
  }

  .navbar-left {
    display: flex;
    align-items: center;
    gap: 32px;
  }

  .navbar-brand {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 15px;
    letter-spacing: 0.01em;
    color: var(--text-primary);
    transition: color var(--transition);
  }

  .navbar-brand:hover {
    color: var(--cyan);
  }

  .brand-icon {
    width: 28px;
    height: 28px;
    border-radius: 7px;
    background: var(--cyan);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 0 16px var(--cyan-glow);
  }

  .brand-icon svg {
    width: 15px;
    height: 15px;
    fill: #08090d;
  }

  .brand-label {
    display: flex;
    flex-direction: column;
    line-height: 1;
  }

  .brand-name {
    font-size: 14px;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .brand-sub {
    font-family: var(--font-mono);
    font-size: 9px;
    font-weight: 300;
    color: var(--cyan);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    margin-top: 2px;
  }

  .nav-divider {
    width: 1px;
    height: 20px;
    background: var(--border-bright);
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .nav-link {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 400;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-secondary);
    text-decoration: none;
    padding: 6px 12px;
    border-radius: var(--radius);
    transition: color var(--transition), background var(--transition);
  }

  .nav-link:hover {
    color: var(--text-primary);
    background: var(--bg-elevated);
  }

  .nav-link.active {
    color: var(--cyan);
    background: var(--cyan-dim);
  }

  .navbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .status-pill {
    display: flex;
    align-items: center;
    gap: 7px;
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 400;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    text-transform: uppercase;
    text-decoration: none;
  }
  
  .status-pill:hover {
    color: var(--text-secondary);
  }

  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #2bff8a;
    box-shadow: 0 0 8px rgba(43, 255, 138, 0.6);
    animation: pulse-dot 2.4s ease-in-out infinite;
  }

  @keyframes pulse-dot {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.4; }
  }

  .btn-login {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--bg-base);
    background: var(--cyan);
    border: none;
    border-radius: var(--radius);
    padding: 8px 18px;
    cursor: pointer;
    transition: opacity var(--transition), box-shadow var(--transition), transform var(--transition);
    box-shadow: 0 0 20px var(--cyan-glow);
  }

  .btn-login:hover {
    opacity: 0.88;
    box-shadow: 0 0 32px var(--cyan-glow);
    transform: translateY(-1px);
  }

  .btn-login:active {
    transform: translateY(0);
    opacity: 1;
  }

  .content {
    position: relative;
    z-index: 1;
    flex: 1;
    display: flex;
    flex-direction: column;
  }

  .page-placeholder {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 24px;
    padding: 80px 24px;
    animation: fadeUp 0.5s ease both;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .page-placeholder .tag {
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--cyan);
    border: 1px solid var(--cyan-dim);
    border-radius: 4px;
    padding: 4px 12px;
  }

  .page-placeholder h1 {
    font-size: clamp(28px, 5vw, 48px);
    font-weight: 800;
    letter-spacing: -0.02em;
    text-align: center;
    line-height: 1.1;
  }

  .page-placeholder p {
    font-family: var(--font-mono);
    font-size: 13px;
    color: var(--text-secondary);
    text-align: center;
    max-width: 380px;
    line-height: 1.7;
  }

  .placeholder-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    width: 100%;
    max-width: 560px;
    margin-top: 8px;
  }

  .placeholder-card {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    transition: border-color var(--transition);
  }

  .placeholder-card:hover {
    border-color: var(--border-bright);
  }

  .card-label {
    font-family: var(--font-mono);
    font-size: 9px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  .card-value {
    font-size: 22px;
    font-weight: 800;
    color: var(--cyan);
    line-height: 1;
  }

  .servers-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
    width: 100%;
    max-width: 1000px;
    margin-top: 2rem;
  }

  .server-item {
    background: var(--bg-surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 24px;
    display: flex;
    align-items: center;
    gap: 16px;
    text-decoration: none;
    transition: all var(--transition);
    cursor: pointer;
  }

  .server-item:hover {
    border-color: var(--cyan);
    background: var(--bg-elevated);
    transform: translateY(-2px);
    box-shadow: 0 8px 24px var(--cyan-glow);
  }

  .server-icon-ui {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: var(--bg-elevated);
    border: 1px solid var(--border-bright);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--cyan);
    font-weight: bold;
    font-size: 20px;
    overflow: hidden;
  }

  .server-icon-ui img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .server-info h3 {
    color: var(--text-primary);
    font-size: 16px;
    margin-bottom: 4px;
  }

  .server-info p {
    color: var(--text-secondary);
    font-size: 12px;
    font-family: var(--font-mono);
  }
`;

function NavLink({ to, children }) {
  const location = useLocation();
  const active = location.pathname.startsWith(to) && (to !== '/' || location.pathname === '/');
  return (
    <Link to={to} className={`nav-link${active ? ' active' : ''}`}>
      {children}
    </Link>
  );
}

function Landing() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/stats`)
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => setStats({ latency_ms: '—', uptime_seconds: 0, users: '—' }));
  }, []);

  const formatUptime = (seconds) => {
    if (!seconds) return '—';
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="page-placeholder">
      <span className="tag">XPLevel — v2.0</span>
      <h1>Discord XP<br />Dashboard</h1>
      <p>Connect your server to manage levels, leaderboards, and reward roles from one place.</p>
      <div className="placeholder-grid">
        <div className="placeholder-card">
          <span className="card-label">Latency</span>
          <span className="card-value">{stats ? `${stats.latency_ms}ms` : '—'}</span>
        </div>
        <div className="placeholder-card">
          <span className="card-label">Uptime</span>
          <span className="card-value">{stats ? formatUptime(stats.uptime_seconds) : '—'}</span>
        </div>
        <div className="placeholder-card">
          <span className="card-label">Users</span>
          <span className="card-value">{stats ? stats.users.toLocaleString() : '—'}</span>
        </div>
      </div>
    </div>
  );
}

function ServersList() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const auth = localStorage.getItem('auth_token');

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    Promise.all([
      fetch('https://discord.com/api/users/@me/guilds', {
        headers: { Authorization: `Bearer ${auth}` }
      }),
      fetch(`${API_BASE_URL}/guilds`)
    ])
      .then(async ([userRes, botRes]) => {
        if (userRes.status === 401) {
          localStorage.removeItem('auth_token');
          throw new Error('Token Expired');
        }
        if (!userRes.ok) throw new Error('Discord API responded with ' + userRes.status);
        
        const userData = await userRes.json();
        const botData = await botRes.json().catch(() => []);
        
        // Filter servers the user has MANAGE_GUILD in (permission bit 0x20)
        const manageable = userData.filter(guild => (guild.permissions & 0x20) === 0x20);
        
        const botGuildIds = new Set(botData.map(g => g.id));

        const decorated = manageable.map(guild => ({
          ...guild,
          icon: guild.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png` : null,
          hasBot: botGuildIds.has(guild.id)
        }));
        
        setServers(decorated);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError("Discord Connection Failed: " + err.message);
        setLoading(false);
      });
  }, [auth]);

  if (!auth) {
    return <Navigate to="/" />;
  }

  if (error) {
    return (
      <div className="page-placeholder" style={{ justifyContent: 'center', paddingTop: '40px' }}>
        <span className="tag" style={{ borderColor: '#ef4444', color: '#ef4444' }}>Backend Disconnected</span>
        <h1 style={{ fontSize: '32px' }}>Authentication Error</h1>
        <p style={{ marginTop: '1rem', color: '#ff6b6b' }}>{error}</p>
        <p style={{ fontSize: '12px', marginTop: '10px' }}>Your session may have expired. Please login again.</p>
        <Link to="/" className="btn-login" style={{ textDecoration: 'none', marginTop: '20px' }}>Return Home</Link>
      </div>
    );
  }

  return (
    <div className="page-placeholder" style={{ justifyContent: 'flex-start', paddingTop: '40px' }}>
      <span className="tag">Auth Success</span>
      <h1 style={{ fontSize: '32px' }}>Managed Servers</h1>

      {loading ? (
        <p style={{ marginTop: '2rem', fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>Authenticating and loading your servers...</p>
      ) : (
        <div className="servers-grid">
          {servers.filter(s => s.hasBot).map(server => (
            <Link key={server.id} to={`/server/${server.id}/settings`} className="server-item">
              <div className="server-icon-ui">
                {server.icon ? <img src={server.icon} alt={server.name} /> : server.name.charAt(0)}
              </div>
              <div className="server-info">
                <h3>{server.name}</h3>
                <p>Manage Configuration</p>
              </div>
            </Link>
          ))}
          
          {servers.filter(s => !s.hasBot).length > 0 && (
            <div style={{ gridColumn: '1/-1', marginTop: '20px' }}>
              <h4 style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>Invite to Server</h4>
              <div style={{ width: '100%', height: '1px', background: 'var(--border)', margin: '16px 0' }} />
            </div>
          )}

          {servers.filter(s => !s.hasBot).map(server => (
            <a 
              key={server.id} 
              href={`https://discord.com/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&permissions=8&scope=bot&guild_id=${server.id}&disable_guild_select=true`} 
              target="_blank" 
              rel="noreferrer" 
              className="server-item" 
              style={{ opacity: 0.6, borderColor: 'var(--border)' }}
              onMouseOver={e => e.currentTarget.style.opacity = '1'}
              onMouseOut={e => e.currentTarget.style.opacity = '0.6'}
            >
              <div className="server-icon-ui">
                {server.icon ? <img src={server.icon} alt={server.name} /> : server.name.charAt(0)}
              </div>
              <div className="server-info">
                <h3 style={{ color: 'var(--text-secondary)' }}>{server.name}</h3>
                <p style={{ color: 'var(--cyan)', fontWeight: 'bold' }}>+ Add Bot</p>
              </div>
            </a>
          ))}

          {servers.length === 0 && <p style={{ gridColumn: '1/-1', textAlign: 'center', color: 'var(--text-muted)' }}>No servers found where you have Manage Server permissions.</p>}
        </div>
      )}
    </div>
  );
}

function App() {
  const navigate = useNavigate();
  const [isLogged, setIsLogged] = useState(!!localStorage.getItem('auth_token'));
  const [showLoginModal, setShowLoginModal] = useState(false);

  useEffect(() => {
    // Legacy support for implicit token
    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const token = hashParams.get('access_token');
    if (token) {
      localStorage.setItem('auth_token', token);
      setIsLogged(true);
      window.history.replaceState(null, '', window.location.pathname);
      navigate('/servers');
      return;
    }

    // New backend Authorization Code Flow
    const searchParams = new URLSearchParams(window.location.search);
    const code = searchParams.get('code');
    if (code) {
      window.history.replaceState(null, '', window.location.pathname);
      fetch(`${API_BASE_URL}/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          code, 
          redirect_uri: window.location.origin + '/' 
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.access_token) {
          localStorage.setItem('auth_token', data.access_token);
          setIsLogged(true);
          navigate('/servers');
        } else {
          console.error("Authentication failed:", data);
        }
      })
      .catch(console.error);
    }
  }, [navigate]);

  const handleAuthClick = () => {
    if (isLogged) {
      localStorage.removeItem('auth_token');
      setIsLogged(false);
      navigate('/');
    } else {
      setShowLoginModal(true);
    }
  };

  const executeAuth = () => {
    const redirectUri = encodeURIComponent(window.location.origin + '/');
    window.location.href = `https://discord.com/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=identify%20guilds`;
  };

  return (
    <>
      <style>{styles}</style>
      
      {showLoginModal && (
        <LoginModal 
          onClose={() => setShowLoginModal(false)}
          onAuthorize={executeAuth}
        />
      )}

      <div className="app">
        <nav className="navbar">
          <div className="navbar-left">
            <Link to="/" className="navbar-brand">
              <div className="brand-icon">
                <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              <div className="brand-label">
                <span className="brand-name">XPLevel</span>
                <span className="brand-sub">Dashboard</span>
              </div>
            </Link>
            <div className="nav-divider" />
            <div className="nav-links">
              <NavLink to="/">Overview</NavLink>
              {isLogged && <NavLink to="/servers">Servers</NavLink>}
              <NavLink to="/docs">Docs</NavLink>
            </div>
          </div>

          <div className="navbar-right">
            <Link to="/status" className="status-pill">
              <span className="status-dot" />
              All systems operational
            </Link>
            <button 
              className="btn-login" 
              onClick={handleAuthClick} 
              style={{ 
                background: isLogged ? 'transparent' : 'var(--cyan)', 
                border: isLogged ? '1px solid var(--border)' : 'none', 
                color: isLogged ? 'var(--text-primary)' : 'var(--bg-base)', 
                boxShadow: isLogged ? 'none' : '0 0 20px var(--cyan-glow)' 
              }}
            >
              {isLogged ? 'Logout' : 'Login'}
            </button>
          </div>
        </nav>

        <div className="content">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/status" element={<Status />} />
            <Route path="/features" element={<Features />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/changelog" element={<Changelog />} />
            <Route path="/brand" element={<BrandAssets />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/servers" element={<ServersList />} />
            <Route path="/server/:guildId/*" element={isLogged ? <ManageServer /> : <Navigate to="/" />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>

        <Footer />
      </div>
    </>
  );
}

export default App;