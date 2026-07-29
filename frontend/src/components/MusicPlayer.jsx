import { usePlayer } from '../context/player.context';
import { 
  Play, Pause, SkipForward, SkipBack, 
  Volume2, VolumeX, Music 
} from 'lucide-react';

export default function MusicPlayer() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    togglePlay,
    nextTrack,
    prevTrack,
    seek,
    changeVolume,
    hasQueue
  } = usePlayer();

  // Helper to format seconds to MM:SS
  const formatTime = (secs) => {
    if (isNaN(secs) || secs === Infinity) return '0:00';
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  if (!currentTrack) {
    return (
      <div className="music-player-bar" style={{ justifyContent: 'center', display: 'flex', alignItems: 'center' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Music size={16} />
          Select a track to start playing
        </p>
      </div>
    );
  }

  const handleSliderChange = (e) => {
    seek(parseFloat(e.target.value));
  };

  const handleVolumeChange = (e) => {
    changeVolume(parseFloat(e.target.value));
  };

  const toggleMute = () => {
    if (volume > 0) {
      changeVolume(0);
    } else {
      changeVolume(0.8);
    }
  };

  return (
    <div className="music-player-bar">
      {/* Left side: Track Info & Visualizer */}
      <div className="player-track-info">
        <div className="player-art">
          <Music size={24} />
        </div>
        <div className="player-details">
          <div className="player-title">{currentTrack.title}</div>
          <div className="player-artist">
            {currentTrack.artistName || 
             (typeof currentTrack.artist === 'object' ? currentTrack.artist?.username : currentTrack.artist) || 
             'Unknown Artist'}
          </div>
        </div>
        
        {/* Glowing live visualizer when playing */}
        {isPlaying && (
          <div className="visualizer-container" style={{ marginLeft: '12px' }}>
            <div className="visualizer-bar"></div>
            <div className="visualizer-bar"></div>
            <div className="visualizer-bar"></div>
            <div className="visualizer-bar"></div>
          </div>
        )}
      </div>

      {/* Center: Playback Controls & Progress Bar */}
      <div className="player-controls-container">
        <div className="player-buttons">
          <button 
            className="player-btn" 
            onClick={prevTrack} 
            disabled={!hasQueue}
            title="Previous"
          >
            <SkipBack size={20} />
          </button>
          
          <button 
            className="player-btn player-btn-play" 
            onClick={togglePlay}
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" style={{ marginLeft: '2px' }} />}
          </button>
          
          <button 
            className="player-btn" 
            onClick={nextTrack} 
            disabled={!hasQueue}
            title="Next"
          >
            <SkipForward size={20} />
          </button>
        </div>

        <div className="player-progress-bar">
          <span className="player-time">{formatTime(currentTime)}</span>
          <input 
            type="range" 
            className="player-range"
            min="0" 
            max={duration || 100} 
            step="0.1"
            value={currentTime} 
            onChange={handleSliderChange}
            style={{
              background: `linear-gradient(to right, var(--color-primary) ${(currentTime / (duration || 1)) * 100}%, var(--border-color) ${(currentTime / (duration || 1)) * 100}%)`
            }}
          />
          <span className="player-time">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Right side: Volume controls */}
      <div className="player-extra-controls">
        <div className="volume-control">
          <button className="player-btn" onClick={toggleMute} title={volume === 0 ? 'Unmute' : 'Mute'}>
            {volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input 
            type="range" 
            className="player-range"
            min="0" 
            max="1" 
            step="0.01"
            value={volume} 
            onChange={handleVolumeChange}
            style={{
              background: `linear-gradient(to right, var(--color-primary) ${volume * 100}%, var(--border-color) ${volume * 100}%)`
            }}
          />
        </div>
      </div>
    </div>
  );
}
