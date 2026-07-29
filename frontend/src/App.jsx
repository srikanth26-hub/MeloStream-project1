import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/auth.context';
import { ToastProvider } from './context/toast.context';
import { PlayerProvider } from './context/player.context';

import Sidebar from './components/Sidebar';
import MusicPlayer from './components/MusicPlayer';
import MobileNav from './components/MobileNav';

import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Library from './pages/Library';
import UploadTrack from './pages/UploadTrack';
import CreateAlbum from './pages/CreateAlbum';
import AlbumDetails from './pages/AlbumDetails';

/**
 * Route protector that redirects unauthenticated users to login page.
 */
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div 
        style={{ 
          display: 'flex', 
          flexDirection: 'column',
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          backgroundColor: '#09090b',
          color: '#f4f4f5',
          gap: '16px'
        }}
      >
        <div 
          style={{
            border: '4px solid rgba(16, 185, 129, 0.1)',
            borderTop: '4px solid var(--color-primary)',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            animation: 'spin 1s linear infinite'
          }}
        ></div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Loading MeloStream...</p>
        
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

/**
 * Main application dashboard layout with persistent sidebar and bottom audio player.
 */
function MainLayout() {
  return (
    <div className="dashboard-layout">
      {/* Persistent Left Sidebar */}
      <Sidebar />
      
      {/* Route Views */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/library" element={<Library />} />
        <Route path="/upload" element={<UploadTrack />} />
        <Route path="/create-album" element={<CreateAlbum />} />
        <Route path="/album/:id" element={<AlbumDetails />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      
      {/* Responsive Bottom Mobile Navigation */}
      <MobileNav />
      
      {/* Sticky Global Music Player */}
      <MusicPlayer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <PlayerProvider>
            <Routes>
              {/* Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Protected App Routes */}
              <Route 
                path="/*" 
                element={
                  <ProtectedRoute>
                    <MainLayout />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </PlayerProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
