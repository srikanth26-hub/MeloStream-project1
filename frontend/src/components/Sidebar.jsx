import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/auth.context';
import { Home, Library, Upload, LogOut, Music } from 'lucide-react';

export default function Sidebar() {
  const { user, logout, isArtist } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sidebar">
      <div className="brand">
        <Music className="brand-icon" size={28} strokeWidth={2.5} />
        <span className="brand-name">MeloStream</span>
      </div>

      <nav style={{ flexGrow: 1 }}>
        <ul className="nav-list">
          <li className={`nav-item ${isActive('/') ? 'active' : ''}`}>
            <Link to="/">
              <Home size={20} />
              <span>Home</span>
            </Link>
          </li>
          
          <li className={`nav-item ${isActive('/library') ? 'active' : ''}`}>
            <Link to="/library">
              <Library size={20} />
              <span>Your Library</span>
            </Link>
          </li>

          {isArtist && (
            <>
              <li className={`nav-item ${isActive('/upload') ? 'active' : ''}`}>
                <Link to="/upload">
                  <Upload size={20} />
                  <span>Upload Track</span>
                </Link>
              </li>
              <li className={`nav-item ${isActive('/create-album') ? 'active' : ''}`}>
                <Link to="/create-album">
                  <Music size={20} />
                  <span>Create Album</span>
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>

      {user && (
        <div className="nav-list" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
          <li className="nav-item">
            <button onClick={logout} className="logout-btn">
              <LogOut size={20} />
              <span>Log Out</span>
            </button>
          </li>
        </div>
      )}
    </aside>
  );
}
