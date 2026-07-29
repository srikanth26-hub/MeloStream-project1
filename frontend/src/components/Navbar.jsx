import { useAuth } from '../context/auth.context';
import { User, LogOut } from 'lucide-react';

export default function Navbar({ title = 'Browse' }) {
  const { user, logout } = useAuth();

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <header className="main-header">
      <h2>{title}</h2>
      
      {user && (
        <div className="user-profile">
          <div className="user-avatar" title={user.email}>
            {getInitials(user.username)}
          </div>
          <div className="user-info">
            <span className="user-name">{user.username}</span>
            <span className="user-role">{user.role}</span>
          </div>
          
          {/* Mobile logout option helper */}
          <button 
            onClick={logout} 
            className="btn btn-secondary" 
            style={{ 
              padding: '6px 12px', 
              fontSize: '0.75rem', 
              borderRadius: '6px',
              marginLeft: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            <LogOut size={12} />
            <span className="hide-mobile">Log Out</span>
          </button>
        </div>
      )}
    </header>
  );
}
