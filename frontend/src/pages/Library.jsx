import { useState, useEffect } from 'react';
import { usePlayer } from '../context/player.context';
import { fallbackTracks } from '../utils/fallbackTracks';
import { Play, Pause, Heart, Disc, Music } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function Library() {
  const [likedTracks, setLikedTracks] = useState([]);
  const { currentTrack, isPlaying, playTrack } = usePlayer();

  useEffect(() => {
    // Load liked tracks from localStorage
    const saved = localStorage.getItem('music_app_liked_tracks');
    if (saved) {
      try {
        setLikedTracks(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load liked tracks:', e);
      }
    } else {
      // Seed with 2 demo tracks as default liked songs to make it look active
      setLikedTracks([fallbackTracks[0], fallbackTracks[2]]);
      localStorage.setItem('music_app_liked_tracks', JSON.stringify([fallbackTracks[0], fallbackTracks[2]]));
    }
  }, []);

  const handlePlay = (track) => {
    playTrack(track, likedTracks);
  };

  const isCurrentTrack = (track) => {
    if (!currentTrack || !track) return false;
    const currentId = currentTrack.id || currentTrack._id;
    const targetId = track.id || track._id;
    return Boolean(currentId && currentId === targetId);
  };

  const toggleLike = (track, e) => {
    e.stopPropagation();
    const updated = likedTracks.filter(t => (t.id !== track.id && t._id !== track._id));
    // If not removed, then add it (but here we are in library, clicking heart removes it from library)
    setLikedTracks(updated);
    localStorage.setItem('music_app_liked_tracks', JSON.stringify(updated));
  };

  return (
    <div className="main-content">
      <Navbar title="Your Library" />
      
      <div className="content-body">
        <div className="section-title">
          <h3>Liked Songs</h3>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            {likedTracks.length} songs
          </span>
        </div>

        {likedTracks.length === 0 ? (
          <div className="empty-state" style={{ marginBottom: '40px' }}>
            <Heart size={48} className="empty-state-icon" style={{ fill: 'none', color: 'var(--text-muted)' }} />
            <h3>No liked songs yet</h3>
            <p>Songs you favorite while browsing MeloStream will appear here.</p>
          </div>
        ) : (
          <div className="music-grid" style={{ marginBottom: '40px' }}>
            {likedTracks.map((track) => {
              const playingThis = isCurrentTrack(track) && isPlaying;
              return (
                <div 
                  key={track.id || track._id} 
                  className="track-card"
                  onClick={() => handlePlay(track)}
                >
                  <div className="track-art-wrapper">
                    <div className="track-art-fallback">
                      <Disc size={48} style={{ animation: playingThis ? 'spin 6s linear infinite' : 'none' }} />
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="track-title" style={{ maxWidth: '80%' }} title={track.title}>{track.title}</span>
                      <button 
                        onClick={(e) => toggleLike(track, e)}
                        style={{ background: 'none', border: 'none', color: '#10b981', cursor: 'pointer' }}
                        title="Remove from Liked Songs"
                      >
                        <Heart size={14} style={{ fill: 'currentColor' }} />
                      </button>
                    </div>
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

        <div className="section-title">
          <h3>Your Playlists</h3>
        </div>
        <div className="music-grid">
          <div className="track-card" style={{ cursor: 'default' }}>
            <div className="track-art-wrapper" style={{ background: 'linear-gradient(135deg, #1e1b4b 0%, #311042 100%)' }}>
              <Music size={40} style={{ color: 'var(--text-secondary)' }} />
            </div>
            <div className="track-info">
              <span className="track-title">Chill Vibes</span>
              <span className="track-artist">Private Playlist</span>
            </div>
          </div>
          <div className="track-card" style={{ cursor: 'default' }}>
            <div className="track-art-wrapper" style={{ background: 'linear-gradient(135deg, #064e3b 0%, #022c22 100%)' }}>
              <Music size={40} style={{ color: 'var(--text-secondary)' }} />
            </div>
            <div className="track-info">
              <span className="track-title">Workout Beats</span>
              <span className="track-artist">Private Playlist</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
