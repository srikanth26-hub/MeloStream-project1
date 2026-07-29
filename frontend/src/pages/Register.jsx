import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/auth.context';
import { useToast } from '../context/toast.context';
import { Music, Eye, EyeOff } from 'lucide-react';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // Default to regular 'user', other option is 'artist'
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const validate = () => {
    if (!username.trim() || username.length < 3) {
      setError('Username must be at least 3 characters long');
      return false;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('A valid email address is required');
      return false;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await register(username, email, password, role);
      showToast(
        'Registration Successful!',
        `Welcome to MeloStream. Registered as an ${role}.`,
        'success'
      );
      navigate('/');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Registration failed');
      showToast('Registration Failed', err.message || 'Something went wrong', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', color: 'var(--color-primary)' }}>
            <Music size={40} strokeWidth={2.5} />
          </div>
          <h1 className="auth-title" style={{ fontSize: '1.75rem', margin: '0 0 4px 0' }}>Join MeloStream</h1>
          <p className="auth-subtitle">Create an account to start listening or uploading</p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div 
              style={{ 
                backgroundColor: 'rgba(239, 68, 68, 0.1)', 
                border: '1px solid rgba(239, 68, 68, 0.2)', 
                color: 'var(--color-danger)', 
                padding: '12px', 
                borderRadius: '8px', 
                fontSize: '0.875rem',
                marginBottom: '20px'
              }}
            >
              {error}
            </div>
          )}

          <div className="input-group">
            <label className="input-label" htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              className="input-control"
              placeholder="e.g. music_lover"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              className="input-control"
              placeholder="e.g. user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="input-group" style={{ position: 'relative' }}>
            <label className="input-label" htmlFor="password">Password</label>
            <div style={{ position: 'relative', width: '100%' }}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="input-control"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                style={{ width: '100%', paddingRight: '48px' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Select Your Role</label>
            <div className="radio-group">
              <div className="radio-option">
                <input
                  type="radio"
                  id="role-user"
                  name="role"
                  value="user"
                  checked={role === 'user'}
                  onChange={() => setRole('user')}
                  disabled={isSubmitting}
                />
                <label htmlFor="role-user" className="radio-label">
                  Listener
                </label>
              </div>
              <div className="radio-option">
                <input
                  type="radio"
                  id="role-artist"
                  name="role"
                  value="artist"
                  checked={role === 'artist'}
                  onChange={() => setRole('artist')}
                  disabled={isSubmitting}
                />
                <label htmlFor="role-artist" className="radio-label">
                  Artist
                </label>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '14px', borderRadius: '8px', marginTop: '12px' }}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Log In</Link>
        </div>
      </div>
    </div>
  );
}
