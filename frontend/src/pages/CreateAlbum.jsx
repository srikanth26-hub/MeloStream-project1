import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth.context';
import { useToast } from '../context/toast.context';
import { musicApi } from '../services/api';
import { Disc, AlertCircle, CheckSquare, Square } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function CreateAlbum() {
  const { user, isArtist } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  
  const [title, setTitle] = useState('');
  const [myTracks, setMyTracks] = useState([]);
  const [selectedTracks, setSelectedTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');

  // Security redirect for non-artists
  if (!isArtist) {
    return (
      <div className="main-content">
        <Navbar title="Access Denied" />
        <div className="content-body" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <div className="empty-state" style={{ maxWidth: '400px' }}>
            <AlertCircle size={48} style={{ color: 'var(--color-danger)' }} />
            <h3>Artists Only</h3>
            <p>Your current account role is "{user?.role || 'guest'}". Only users registered with the Artist role can create albums.</p>
            <button className="btn btn-primary" onClick={() => navigate('/')}>Return Home</button>
          </div>
        </div>
      </div>
    );
  }

  useEffect(() => {
    async function loadMyTracks() {
      try {
        setLoading(true);
        const data = await musicApi.getAllMusic();
        let allTracks = [];
        if (data && Array.isArray(data)) {
          allTracks = data;
        } else if (data && data.music && Array.isArray(data.music)) {
          allTracks = data.music;
        }
        
        // Filter tracks belonging to the current user
        const artistTracks = allTracks.filter(
          track => (track.artist && track.artist._id === user._id) || track.artist === user._id
        );
        setMyTracks(artistTracks);
      } catch (err) {
        console.error('Failed to load tracks:', err);
        setError('Failed to load your tracks. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    loadMyTracks();
  }, [user._id]);

  const toggleTrackSelection = (trackId) => {
    setSelectedTracks(prev => 
      prev.includes(trackId) 
        ? prev.filter(id => id !== trackId)
        : [...prev, trackId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setError('Album title is required');
      return;
    }
    if (selectedTracks.length === 0) {
      setError('Please select at least one track for the album');
      return;
    }

    setIsCreating(true);
    setError('');

    try {
      showToast('Creating album...', 'Please wait while your album is being created.', 'success');
      await musicApi.createAlbum(title, selectedTracks);
      
      showToast('Album Created!', `"${title}" is now available.`, 'success');
      navigate('/');
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred while creating the album.');
      showToast('Creation Failed', err.message || 'Failed to create album.', 'error');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="main-content">
      <Navbar title="Create Album" />

      <div className="content-body">
        <div className="upload-card" style={{ maxWidth: '600px' }}>
          <h3 style={{ marginBottom: '8px', fontSize: '1.25rem' }}>Create a New Album</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '24px' }}>
            Group your uploaded tracks into a cohesive album for your listeners.
          </p>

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
                  marginBottom: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div className="input-group">
              <label className="input-label" htmlFor="album-title">Album Title</label>
              <input
                id="album-title"
                type="text"
                className="input-control"
                placeholder="e.g. Midnight Memories"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isCreating}
              />
            </div>

            <div className="input-group">
              <label className="input-label">Select Tracks</label>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem', marginBottom: '12px' }}>
                Choose the tracks you want to include in this album.
              </p>
              
              {loading ? (
                <div style={{ color: 'var(--text-secondary)' }}>Loading your tracks...</div>
              ) : myTracks.length === 0 ? (
                <div className="empty-state" style={{ padding: '20px' }}>
                  <Disc size={32} style={{ color: 'var(--text-muted)' }} />
                  <p style={{ marginTop: '12px', fontSize: '0.875rem' }}>You haven't uploaded any tracks yet.</p>
                  <button type="button" className="btn btn-outline" style={{ marginTop: '12px' }} onClick={() => navigate('/upload')}>
                    Upload Track First
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto', paddingRight: '4px' }}>
                  {myTracks.map(track => (
                    <div 
                      key={track._id} 
                      onClick={() => !isCreating && toggleTrackSelection(track._id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '12px',
                        backgroundColor: selectedTracks.includes(track._id) ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg-secondary)',
                        border: `1px solid ${selectedTracks.includes(track._id) ? 'var(--color-primary)' : 'transparent'}`,
                        borderRadius: '8px',
                        cursor: isCreating ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ marginRight: '12px', color: selectedTracks.includes(track._id) ? 'var(--color-primary)' : 'var(--text-muted)' }}>
                        {selectedTracks.includes(track._id) ? <CheckSquare size={20} /> : <Square size={20} />}
                      </div>
                      <div style={{ flexGrow: 1 }}>
                        <div style={{ fontWeight: '500', fontSize: '0.9375rem' }}>{track.title}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', padding: '14px', borderRadius: '8px', marginTop: '24px' }}
              disabled={isCreating || myTracks.length === 0}
            >
              {isCreating ? 'Creating Album...' : 'Create Album'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
