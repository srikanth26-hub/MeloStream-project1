import { createContext, useContext, useState, useEffect, useRef } from 'react';

const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8); // Default volume 80%
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  // Single HTML5 Audio instance ref
  const audioRef = useRef(new Audio());

  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = volume;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onDurationChange = () => {
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };
    const onEnded = () => {
      handleNext();
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDurationChange);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDurationChange);
      audio.removeEventListener('ended', onEnded);
    };
  }, [queue, currentIndex, volume]);

  // Handle playing a specific track from a playlist/grid
  const playTrack = (track, trackList = []) => {
    if (!track) return;

    const audio = audioRef.current;

    // If it's the same track, just toggle play
    const currentId = currentTrack?.id || currentTrack?._id;
    const targetId = track?.id || track?._id;
    if (currentTrack && currentId && currentId === targetId) {
      togglePlay();
      return;
    }

    // Set new track and queue
    setCurrentTrack(track);
    setQueue(trackList);
    
    // Find index
    const index = trackList.findIndex(t => {
      const tId = t.id || t._id;
      const targetId = track.id || track._id;
      return tId && tId === targetId;
    });
    setCurrentIndex(index !== -1 ? index : 0);

    // Load and play
    audio.src = track.url;
    audio.load();
    audio.play()
      .then(() => setIsPlaying(true))
      .catch((err) => {
        console.error('Playback failed:', err);
        setIsPlaying(false);
      });
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!currentTrack) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.error('Play failed:', err);
          setIsPlaying(false);
        });
    }
  };

  const handleNext = () => {
    if (queue.length === 0 || currentIndex === -1) return;
    const nextIndex = (currentIndex + 1) % queue.length;
    setCurrentIndex(nextIndex);
    const nextTrack = queue[nextIndex];
    setCurrentTrack(nextTrack);
    
    const audio = audioRef.current;
    audio.src = nextTrack.url;
    audio.load();
    audio.play()
      .then(() => setIsPlaying(true))
      .catch((err) => {
        console.error('Next track play failed:', err);
        setIsPlaying(false);
      });
  };

  const handlePrev = () => {
    if (queue.length === 0 || currentIndex === -1) return;
    // Go to previous track, or wrap around
    const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
    setCurrentIndex(prevIndex);
    const prevTrack = queue[prevIndex];
    setCurrentTrack(prevTrack);

    const audio = audioRef.current;
    audio.src = prevTrack.url;
    audio.load();
    audio.play()
      .then(() => setIsPlaying(true))
      .catch((err) => {
        console.error('Previous track play failed:', err);
        setIsPlaying(false);
      });
  };

  const seek = (time) => {
    if (isNaN(time)) return;
    const audio = audioRef.current;
    audio.currentTime = time;
    setCurrentTime(time);
  };

  const changeVolume = (newVolume) => {
    const vol = Math.max(0, Math.min(1, newVolume));
    setVolume(vol);
    audioRef.current.volume = vol;
  };

  return (
    <PlayerContext.Provider
      value={{
        currentTrack,
        isPlaying,
        currentTime,
        duration,
        volume,
        playTrack,
        togglePlay,
        nextTrack: handleNext,
        prevTrack: handlePrev,
        seek,
        changeVolume,
        hasQueue: queue.length > 1,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
}
