import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export const MusicContext = createContext(null);

const FAVORITES_STORAGE_KEY = 'tunespace_favorites_v1';
const PLAYLISTS_STORAGE_KEY = 'tunespace_playlists_v1';
const VOLUME_STORAGE_KEY = 'tunespace_volume_v1';

function readLocalStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeLocalStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika storage penuh atau diblokir oleh browser
  }
}

export function MusicProvider({ children }) {
  // Satu instance Audio global agar pemutaran tetap berjalan lintas halaman
  const audioRef = useRef(null);
  if (!audioRef.current && typeof Audio !== 'undefined') {
    audioRef.current = new Audio();
    audioRef.current.preload = 'metadata';
  }

  const [currentTrack, setCurrentTrack] = useState(null);
  const [queue, setQueue] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState('');

  const [volume, setVolumeState] = useState(() => {
    const saved = readLocalStorage(VOLUME_STORAGE_KEY, 0.8);
    return typeof saved === 'number' && saved >= 0 && saved <= 1 ? saved : 0.8;
  });
  const [isMuted, setIsMuted] = useState(false);

  const [favorites, setFavorites] = useState(() => {
    const saved = readLocalStorage(FAVORITES_STORAGE_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [playlists, setPlaylists] = useState(() => {
    const saved = readLocalStorage(PLAYLISTS_STORAGE_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [playlistModalTrack, setPlaylistModalTrack] = useState(null);

  // Sinkronisasi volume ke instance Audio global
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
    writeLocalStorage(VOLUME_STORAGE_KEY, volume);
  }, [volume, isMuted]);

  // Sinkronisasi favorites & playlists ke LocalStorage
  useEffect(() => {
    writeLocalStorage(FAVORITES_STORAGE_KEY, favorites);
  }, [favorites]);

  useEffect(() => {
    writeLocalStorage(PLAYLISTS_STORAGE_KEY, playlists);
  }, [playlists]);

  // Event listeners untuk satu instance Audio global
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const handleLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
      setIsLoadingAudio(false);
    };

    const handleCanPlay = () => {
      setIsLoadingAudio(false);
    };

    const handleWaiting = () => {
      setIsLoadingAudio(true);
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setAudioError('');
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      audio.currentTime = 0;
    };

    const handleError = () => {
      // Abaikan error kosong saat src dikosongkan sengaja
      if (!audio.getAttribute('src')) return;
      setIsPlaying(false);
      setIsLoadingAudio(false);
      setAudioError(
        'Preview audio tidak dapat diputar. Coba lagu lain atau buka di iTunes.'
      );
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('durationchange', handleLoadedMetadata);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('waiting', handleWaiting);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('durationchange', handleLoadedMetadata);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('waiting', handleWaiting);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  const currentIndex = useMemo(() => {
    if (!currentTrack || queue.length === 0) return -1;
    return queue.findIndex((item) => item.trackId === currentTrack.trackId);
  }, [currentTrack, queue]);

  const startPlayback = useCallback((track) => {
    const audio = audioRef.current;
    if (!audio || !track) return;

    setCurrentTrack(track);
    setCurrentTime(0);
    setDuration(0);

    if (!track.previewUrl) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      setIsPlaying(false);
      setIsLoadingAudio(false);
      setAudioError('Preview audio tidak tersedia untuk lagu ini.');
      return;
    }

    setAudioError('');
    setIsLoadingAudio(true);
    audio.pause();
    audio.src = track.previewUrl;
    audio.currentTime = 0;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        if (err && err.name === 'AbortError') return;
        setIsPlaying(false);
        setIsLoadingAudio(false);
        setAudioError(
          'Pemutaran preview diblokir browser atau gagal dimuat. Klik Play untuk mencoba lagi.'
        );
      });
    }
  }, []);

  const playTrack = useCallback(
    (track, trackList = null) => {
      if (!track) return;

      if (Array.isArray(trackList) && trackList.length > 0) {
        setQueue(trackList);
      } else {
        setQueue((prev) => {
          const exists = prev.some((item) => item.trackId === track.trackId);
          return exists ? prev : [track, ...prev];
        });
      }

      const audio = audioRef.current;
      const isSameTrack =
        currentTrack && currentTrack.trackId === track.trackId;

      if (isSameTrack && track.previewUrl && audio && audio.getAttribute('src')) {
        if (audio.paused) {
          setAudioError('');
          audio.play().catch(() => {
            setIsPlaying(false);
            setAudioError('Gagal melanjutkan pemutaran audio.');
          });
        } else {
          audio.pause();
        }
        return;
      }

      startPlayback(track);
    },
    [currentTrack, startPlayback]
  );

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (!currentTrack.previewUrl) {
      setAudioError('Preview audio tidak tersedia untuk lagu ini.');
      return;
    }

    if (audio.paused) {
      if (!audio.getAttribute('src')) {
        startPlayback(currentTrack);
        return;
      }
      setAudioError('');
      audio.play().catch(() => {
        setIsPlaying(false);
        setAudioError('Gagal memutar preview audio.');
      });
    } else {
      audio.pause();
    }
  }, [currentTrack, startPlayback]);

  const playNext = useCallback(() => {
    if (queue.length === 0 || currentIndex < 0) return;
    const nextIndex = currentIndex + 1;
    if (nextIndex < queue.length) {
      startPlayback(queue[nextIndex]);
    }
  }, [queue, currentIndex, startPlayback]);

  const playPrevious = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    if (queue.length === 0 || currentIndex <= 0) return;
    startPlayback(queue[currentIndex - 1]);
  }, [queue, currentIndex, startPlayback]);

  const seekTo = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    const safeTime = Math.max(0, Math.min(seconds, audio.duration || 0));
    audio.currentTime = safeTime;
    setCurrentTime(safeTime);
  }, []);

  const setVolume = useCallback((value) => {
    const clamped = Math.max(0, Math.min(1, Number(value)));
    setVolumeState(clamped);
    if (clamped > 0) {
      setIsMuted(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const clearAudioError = useCallback(() => {
    setAudioError('');
  }, []);

  // Favorites management
  const favoriteIds = useMemo(
    () => new Set(favorites.map((item) => item.trackId)),
    [favorites]
  );

  const isFavorite = useCallback(
    (trackId) => favoriteIds.has(Number(trackId)),
    [favoriteIds]
  );

  const toggleFavorite = useCallback((track) => {
    if (!track || !track.trackId) return;
    setFavorites((prev) => {
      const exists = prev.some((item) => item.trackId === track.trackId);
      if (exists) {
        return prev.filter((item) => item.trackId !== track.trackId);
      }
      return [track, ...prev];
    });
  }, []);

  const removeFavorite = useCallback((trackId) => {
    setFavorites((prev) =>
      prev.filter((item) => item.trackId !== Number(trackId))
    );
  }, []);

  // Playlists management
  const createPlaylist = useCallback((name, description = '') => {
    const trimmedName = (name || '').trim();
    if (!trimmedName) {
      return { ok: false, error: 'Nama playlist wajib diisi.' };
    }
    if (trimmedName.length < 2) {
      return { ok: false, error: 'Nama playlist minimal 2 karakter.' };
    }
    if (trimmedName.length > 50) {
      return { ok: false, error: 'Nama playlist maksimal 50 karakter.' };
    }

    let duplicate = false;
    const newPlaylist = {
      id: `pl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: trimmedName,
      description: (description || '').trim(),
      createdAt: new Date().toISOString(),
      tracks: [],
    };

    setPlaylists((prev) => {
      if (
        prev.some(
          (pl) => pl.name.toLowerCase() === trimmedName.toLowerCase()
        )
      ) {
        duplicate = true;
        return prev;
      }
      return [newPlaylist, ...prev];
    });

    if (duplicate) {
      return { ok: false, error: 'Playlist dengan nama tersebut sudah ada.' };
    }

    return { ok: true, error: '', playlist: newPlaylist };
  }, []);

  const deletePlaylist = useCallback((playlistId) => {
    setPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));
  }, []);

  const addTrackToPlaylist = useCallback((playlistId, track) => {
    if (!playlistId || !track || !track.trackId) {
      return { ok: false, message: 'Data playlist atau lagu tidak valid.' };
    }

    let alreadyExists = false;
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        if (pl.tracks.some((item) => item.trackId === track.trackId)) {
          alreadyExists = true;
          return pl;
        }
        return { ...pl, tracks: [...pl.tracks, track] };
      })
    );

    if (alreadyExists) {
      return { ok: false, message: 'Lagu sudah ada di playlist ini.' };
    }
    return { ok: true, message: 'Lagu berhasil ditambahkan ke playlist.' };
  }, []);

  const removeTrackFromPlaylist = useCallback((playlistId, trackId) => {
    setPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        return {
          ...pl,
          tracks: pl.tracks.filter((item) => item.trackId !== Number(trackId)),
        };
      })
    );
  }, []);

  const openPlaylistModal = useCallback((track) => {
    setPlaylistModalTrack(track);
  }, []);

  const closePlaylistModal = useCallback(() => {
    setPlaylistModalTrack(null);
  }, []);

  const value = useMemo(
    () => ({
      // Player state
      currentTrack,
      queue,
      currentIndex,
      hasNext: currentIndex >= 0 && currentIndex < queue.length - 1,
      hasPrevious: currentIndex > 0,
      isPlaying,
      isLoadingAudio,
      currentTime,
      duration,
      volume,
      isMuted,
      audioError,
      // Player actions
      playTrack,
      togglePlayPause,
      playNext,
      playPrevious,
      seekTo,
      setVolume,
      toggleMute,
      clearAudioError,
      // Library state & actions
      favorites,
      isFavorite,
      toggleFavorite,
      removeFavorite,
      playlists,
      createPlaylist,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      // Add-to-playlist modal state
      playlistModalTrack,
      openPlaylistModal,
      closePlaylistModal,
    }),
    [
      currentTrack,
      queue,
      currentIndex,
      isPlaying,
      isLoadingAudio,
      currentTime,
      duration,
      volume,
      isMuted,
      audioError,
      playTrack,
      togglePlayPause,
      playNext,
      playPrevious,
      seekTo,
      setVolume,
      toggleMute,
      clearAudioError,
      favorites,
      isFavorite,
      toggleFavorite,
      removeFavorite,
      playlists,
      createPlaylist,
      deletePlaylist,
      addTrackToPlaylist,
      removeTrackFromPlaylist,
      playlistModalTrack,
      openPlaylistModal,
      closePlaylistModal,
    ]
  );

  return (
    <MusicContext.Provider value={value}>{children}</MusicContext.Provider>
  );
}
