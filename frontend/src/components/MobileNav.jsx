import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/auth.context';
import { Home, Library, Upload, LogOut } from 'lucide-react';

export default function MobileNav() {
  const { logout, isArtist } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="mobile-nav">
      <button 
        className={`mobile-nav-btn ${isActive('/') ? 'active' : ''}`}
        onClick={() => navigate('/')}
      >
        <Home size={20} />
        <span>Home</span>
      </button>

      <button 
        className={`mobile-nav-btn ${isActive('/library') ? 'active' : ''}`}
        onClick={() => navigate('/library')}
      >
        <Library size={20} />
        <span>Library</span>
      </button>

      {isArtist && (
        <button 
          className={`mobile-nav-btn ${isActive('/upload') ? 'active' : ''}`}
          onClick={() => navigate('/upload')}
        >
          <Upload size={20} />
          <span>Upload</span>
        </button>
      )}

      <button className="mobile-nav-btn" onClick={logout}>
        <LogOut size={20} />
        <span>Exit</span>
      </button>
    </nav>
  );
}
