import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlayer } from '../context/player.context';
import { musicApi } from '../services/api';
import { fallbackTracks } from '../utils/fallbackTracks';
import { Play, Pause, AlertTriangle, Disc } from 'lucide-react';
import Navbar from '../components/Navbar';
import heroImg from '../assets/hero.png';

export default function Home() {
  const navigate = useNavigate();
  const [tracks, setTracks] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(false);
  const { currentTrack, isPlaying, playTrack } = usePlayer();

  useEffect(() => {
    async function loadMusic() {
      try {
        setLoading(true);
        // Attempt to fetch from backend
        const [data, albumsData] = await Promise.all([
          musicApi.getAllMusic().catch(err => {
            console.warn('Backend GET music failed:', err.message);
            return null;
          }),
          musicApi.getAllAlbums().catch(err => {
            console.warn('Backend GET albums failed:', err.message);
            return { albums: [] };
          })
        ]);
        
        if (albumsData && albumsData.albums) {
          setAlbums(albumsData.albums);
        }

        // If successful and returned array
        if (data && Array.isArray(data)) {
          setTracks(data);
          setIsFallback(false);
        } else if (data && data.music && Array.isArray(data.music)) {
          setTracks(data.music);
          setIsFallback(false);
        } else {
          // Fallback to demo tracks if empty or weird format
          setTracks(fallbackTracks);
          setIsFallback(true);
        }
      } catch (err) {
        console.warn('Backend GET music failed, using local demo fallback:', err.message);
        setTracks(fallbackTracks);
        setIsFallback(true);
      } finally {
        setLoading(false);
      }
    }
    loadMusic();
  }, []);

  const handlePlay = (track) => {
    playTrack(track, tracks);
  };

  const isCurrentTrack = (track) => {
    if (!currentTrack || !track) return false;
    const currentId = currentTrack.id || currentTrack._id;
    const targetId = track.id || track._id;
    return Boolean(currentId && currentId === targetId);
  };

  return (
    <div className="main-content">
      <Navbar title="Discover Music" />
      
      <div className="content-body">
        {/* Welcome Hero Card */}
        <div className="home-hero">
          <div className="hero-content">
            <h2>Welcome to MeloStream</h2>
            <p>
              Experience high-fidelity, seamless music streaming. Browse our handpicked 
              selection of tracks, or sign up as an Artist to publish your own music.
            </p>
          </div>
          <div className="hero-image-container">
            <img src={heroImg} className="hero-img" alt="MeloStream headphones" />
          </div>
        </div>

        {/* API Missing Banner Warning */}
        {isFallback && (
          <div className="api-warning-banner">
            <AlertTriangle size={20} style={{ flexShrink: 0 }} />
            <div>
              <strong>Graceful API Fallback:</strong> The backend is locked and missing an endpoint to query 
              uploaded tracks (e.g. <code>GET /api/music</code>). We are showing curated lofi and synthwave 
              demo tracks for testing. If you add this endpoint later, the UI will integrate automatically.
            </div>
          </div>
        )}

        {albums.length > 0 && (
          <>
            <div className="section-title">
              <h3>Featured Albums</h3>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                {albums.length} albums
              </span>
            </div>
            <div className="music-grid" style={{ marginBottom: '32px' }}>
              {albums.map((album) => (
                <div 
                  key={album._id} 
                  className="track-card"
                  onClick={() => navigate(`/album/${album._id}`)}
                >
                  <div className="track-art-wrapper" style={{ background: 'linear-gradient(135deg, var(--color-primary) 0%, #1e1b4b 100%)' }}>
                    <Disc size={48} style={{ color: 'rgba(255,255,255,0.8)' }} />
                  </div>
                  <div className="track-info">
                    <span className="track-title" title={album.title}>{album.title}</span>
                    <span className="track-artist">
                      {album.artist?.username || 'Unknown Artist'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="section-title">
          <h3>Featured Playlist</h3>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            {tracks.length} tracks available
          </span>
        </div>

        {loading ? (
          <div className="music-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton-card">
                <div className="skeleton-art"></div>
                <div className="skeleton-line"></div>
                <div className="skeleton-line short"></div>
              </div>
            ))}
          </div>
        ) : tracks.length === 0 ? (
          <div className="empty-state">
            <Disc className="empty-state-icon" size={48} />
            <h3>No music available</h3>
            <p>Try logging in as an artist and uploading your first audio track!</p>
          </div>
        ) : (
          <div className="music-grid">
            {tracks.map((track) => {
              const playingThis = isCurrentTrack(track) && isPlaying;
              return (
                <div 
                  key={track.id || track._id} 
                  className="track-card"
                  onClick={() => handlePlay(track)}
                >
                  <div className="track-art-wrapper">
                    <div className="track-art-fallback">
                      <Disc size={48} className={playingThis ? 'spin-animation' : ''} style={{ animation: playingThis ? 'spin 6s linear infinite' : 'none' }} />
                    </div>
                    
                    <button 
                      className="play-overlay-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlay(track);
                      }}
                    >
                      {playingThis ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" style={{ marginLeft: '2px' }} />}
                    </button>
                  </div>
                  
                  <div className="track-info">
                    <span className="track-title" title={track.title}>{track.title}</span>
                    <span className="track-artist">
                      {track.artistName || 
                       (typeof track.artist === 'object' ? track.artist?.username : track.artist) || 
                       'MeloStream Artist'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dynamic Keyframe style injector for spin animation */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
