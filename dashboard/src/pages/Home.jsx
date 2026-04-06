import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../config';

function Home() {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE_URL}/guilds`)
      .then(res => res.json())
      .then(data => {
        setServers(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <h2>Manage Servers</h2>
      <p style={{color: 'var(--text-muted)'}}>Select a server to edit its configuration and cards.</p>
      
      {loading ? (
        <p>Loading servers...</p>
      ) : (
        <div className="card-grid">
          {servers.map(server => (
            <Link key={server.id} to={`/server/${server.id}/settings`} className="server-card">
              {server.icon ? (
                <img src={server.icon} alt={server.name} className="server-icon" />
              ) : (
                <div className="server-icon" style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  {server.name.charAt(0)}
                </div>
              )}
              <div>
                <h3 style={{fontSize: '1.1rem'}}>{server.name}</h3>
                <span style={{fontSize: '0.85rem', color: 'var(--text-muted)'}}>Manage Bot</span>
              </div>
            </Link>
          ))}
          {servers.length === 0 && <p>No servers found or bot is offline.</p>}
        </div>
      )}
    </div>
  );
}

export default Home;
