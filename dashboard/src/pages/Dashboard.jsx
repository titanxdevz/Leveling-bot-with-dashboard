import { Routes, Route, NavLink, useParams } from 'react-router-dom';
import Settings from './Settings';
import CardEditor from './CardEditor';

function Dashboard() {
  const { guildId } = useParams();

  return (
    <div>
      <h2>Server Dashboard</h2>
      <p style={{color: 'var(--text-muted)'}}>Manage configuration for server ID: {guildId}</p>

      <div className="settings-layout">
        <div className="settings-sidebar">
          <NavLink to={`/server/${guildId}/settings`} className={({isActive}) => isActive ? 'active' : ''}>
            General Settings
          </NavLink>
          <NavLink to={`/server/${guildId}/editor`} className={({isActive}) => isActive ? 'active' : ''}>
            Card Editor
          </NavLink>
        </div>
        
        <div className="settings-content">
          <Routes>
            <Route path="settings" element={<Settings guildId={guildId} />} />
            <Route path="editor" element={<CardEditor guildId={guildId} />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
