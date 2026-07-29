import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePlayer } from '../context/player.context';
import { musicApi } from '../services/api';
import { Play, Pause, Disc, ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function AlbumDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentTrack, isPlaying, playTrack } = usePlayer();
  
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAlbum() {
      try {
        setLoading(true);
        const data = await musicApi.getAlbumById(id);
        if (data.album) {
          setAlbum(data.album);
        } else {
          setError('Album not found.');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load album details.');
      } finally {
        setLoading(false);
      }
    }
    loadAlbum();
  }, [id]);

  const handlePlay = (track) => {
    // Pass the album's musics array as the track list
    playTrack(track, album.musics || []);
  };

  const isCurrentTrack = (track) => {
    if (!currentTrack || !track) return false;
    const currentId = currentTrack.id || currentTrack._id;
    const targetId = track.id || track._id;
    return Boolean(currentId && currentId === targetId);
  };

  if (loading) {
    return (
      <div className="main-content">
        <Navbar title="Album Details" />
        <div className="content-body" style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
          <div style={{ color: 'var(--text-secondary)' }}>Loading album...</div>
        </div>
      </div>
    );
  }

  if (error || !album) {
    return (
      <div className="main-content">
        <Navbar title="Album Details" />
        <div className="content-body">
          <button className="btn btn-outline" style={{ marginBottom: '24px', display: 'inline-flex', alignItems: 'center', gap: '8px' }} onClick={() => navigate(-1)}>
            <ArrowLeft size={16} /> Back
          </button>
          <div className="empty-state">
            <Disc size={48} style={{ color: 'var(--color-danger)' }} />
            <h3>Oops!</h3>
            <p>{error}</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>Return Home</button>
          </div>
        </div>
      </div>
    );
  }

  const artistName = album.artist?.username || 'Unknown Artist';

  return (
    <div className="main-content">
      <Navbar title={album.title} />

      <div className="content-body">
        <button className="btn btn-outline" style={{ marginBottom: '24px', display: 'inline-flex', alignItems: 'center', gap: '8px' }} onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '32px' }}>
          <div style={{
            width: '150px',
            height: '150px',
            background: 'linear-gradient(135deg, var(--color-primary) 0%, #1e1b4b 100%)',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
          }}>
            <Disc size={64} style={{ color: 'rgba(255,255,255,0.8)' }} />
          </div>
          <div>
            <h5 style={{ color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.75rem', marginBottom: '8px' }}>Album</h5>
            <h1 style={{ fontSize: '3rem', margin: '0 0 8px 0', lineHeight: 1.2 }}>{album.title}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
              <span style={{ fontWeight: 'bold', color: '#fff' }}>{artistName}</span>
              <span>•</span>
              <span>{album.musics?.length || 0} tracks</span>
            </div>
          </div>
        </div>

        <div className="section-title">
          <h3>Tracks</h3>
        </div>

        {!album.musics || album.musics.length === 0 ? (
          <div className="empty-state" style={{ padding: '20px' }}>
            <p>This album has no tracks.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {album.musics.map((track, index) => {
              const playingThis = isCurrentTrack(track) && isPlaying;
              
              // Handle populated vs unpopulated artist in the track itself (if not populated, use album artist name visually)
              const trackArtistName = track.artistName || (typeof track.artist === 'object' ? track.artist?.username : track.artist) || artistName;

              return (
                <div 
                  key={track._id || track.id || index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderRadius: '8px',
                    backgroundColor: playingThis ? 'rgba(16, 185, 129, 0.1)' : 'transparent',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    if (!playingThis) e.currentTarget.style.backgroundColor = 'var(--bg-secondary)';
                  }}
                  onMouseLeave={(e) => {
                    if (!playingThis) e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                  onClick={() => handlePlay(track)}
                >
                  <div style={{ width: '40px', color: playingThis ? 'var(--color-primary)' : 'var(--text-muted)' }}>
                    {playingThis ? (
                      <Pause size={16} fill="currentColor" />
                    ) : (
                      <span style={{ fontSize: '0.875rem' }}>{index + 1}</span>
                    )}
                  </div>
                  <div style={{ flexGrow: 1 }}>
                    <div style={{ fontWeight: '500', color: playingThis ? 'var(--color-primary)' : '#fff' }}>
                      {track.title}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      {trackArtistName}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
