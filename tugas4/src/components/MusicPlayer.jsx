import { Link } from 'react-router-dom';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { ARTWORK_FALLBACK, formatSeconds } from '../utils/formatters';
import {
  CloseIcon,
  ExternalLinkIcon,
  HeartIcon,
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  VolumeIcon,
} from './Icons';

export function MusicPlayer() {
  const {
    currentTrack,
    hasNext,
    hasPrevious,
    isPlaying,
    isLoadingAudio,
    currentTime,
    duration,
    volume,
    isMuted,
    audioError,
    togglePlayPause,
    playNext,
    playPrevious,
    seekTo,
    setVolume,
    toggleMute,
    clearAudioError,
    isFavorite,
    toggleFavorite,
  } = useMusicPlayer();

  const progressMax = duration > 0 ? duration : 30;
  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const effectiveVolume = isMuted ? 0 : volume;
  const favorited = currentTrack ? isFavorite(currentTrack.trackId) : false;

  return (
    <footer className="music-player" aria-label="Pemutar preview musik">
      {audioError && (
        <div className="player-notice" role="status">
          <span>{audioError}</span>
          <button
            type="button"
            className="player-notice-close"
            onClick={clearAudioError}
            aria-label="Tutup pemberitahuan"
          >
            <CloseIcon size={14} />
          </button>
        </div>
      )}

      <div className="player-inner">
        {/* Kiri: Info Lagu */}
        <div className="player-track">
          {currentTrack ? (
            <>
              <Link
                to={`/app/music/${currentTrack.trackId}`}
                state={{ track: currentTrack }}
                className="player-cover-link"
              >
                <img
                  src={currentTrack.artworkSmall || currentTrack.artworkUrl || ARTWORK_FALLBACK}
                  alt={currentTrack.trackName}
                  className="player-cover"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = ARTWORK_FALLBACK;
                  }}
                />
              </Link>
              <div className="player-track-info">
                <Link
                  to={`/app/music/${currentTrack.trackId}`}
                  state={{ track: currentTrack }}
                  className="player-track-title"
                  title={currentTrack.trackName}
                >
                  {currentTrack.trackName}
                </Link>
                <p className="player-track-artist" title={currentTrack.artistName}>
                  {currentTrack.artistName}
                </p>
              </div>
              <button
                type="button"
                className={`icon-btn player-fav-btn ${favorited ? 'is-favorite' : ''}`}
                onClick={() => toggleFavorite(currentTrack)}
                aria-label={favorited ? 'Hapus dari favorit' : 'Tambah ke favorit'}
                aria-pressed={favorited}
              >
                <HeartIcon size={16} filled={favorited} />
              </button>
            </>
          ) : (
            <div className="player-placeholder">
              <div className="player-cover player-cover-empty" aria-hidden="true">
                ♪
              </div>
              <div className="player-track-info">
                <p className="player-track-title">Belum ada lagu diputar</p>
                <p className="player-track-artist">
                  Pilih lagu untuk memutar preview 30 detik
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Tengah: Kontrol & Progress Bar */}
        <div className="player-center">
          <div className="player-controls">
            <button
              type="button"
              className="player-ctrl-btn"
              onClick={playPrevious}
              disabled={!currentTrack || (!hasPrevious && currentTime <= 3)}
              aria-label="Lagu sebelumnya"
              title="Sebelumnya"
            >
              <SkipBackIcon size={17} />
            </button>

            <button
              type="button"
              className="player-play-btn"
              onClick={togglePlayPause}
              disabled={!currentTrack || !currentTrack.previewUrl}
              aria-label={isPlaying ? 'Jeda' : 'Putar preview'}
              title={
                !currentTrack
                  ? 'Pilih lagu terlebih dahulu'
                  : !currentTrack.previewUrl
                    ? 'Preview tidak tersedia'
                    : isPlaying
                      ? 'Jeda'
                      : 'Putar preview'
              }
            >
              {isLoadingAudio ? (
                <span className="mini-spinner" aria-hidden="true" />
              ) : isPlaying ? (
                <PauseIcon size={18} />
              ) : (
                <PlayIcon size={18} />
              )}
            </button>

            <button
              type="button"
              className="player-ctrl-btn"
              onClick={playNext}
              disabled={!hasNext}
              aria-label="Lagu berikutnya"
              title="Berikutnya"
            >
              <SkipForwardIcon size={17} />
            </button>
          </div>

          <div className="player-progress-row">
            <span className="player-time">{formatSeconds(currentTime)}</span>
            <input
              type="range"
              className="player-range"
              min={0}
              max={progressMax}
              step={0.1}
              value={Math.min(currentTime, progressMax)}
              onChange={(event) => seekTo(Number(event.target.value))}
              disabled={!currentTrack || !currentTrack.previewUrl || duration <= 0}
              aria-label="Posisi pemutaran preview"
              style={{ '--range-progress': `${progressPercent}%` }}
            />
            <span className="player-time">{formatSeconds(duration)}</span>
          </div>
        </div>

        {/* Kanan: Volume & Atribusi iTunes */}
        <div className="player-right">
          <div className="player-volume">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleMute}
              aria-label={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              <VolumeIcon size={17} muted={isMuted || volume === 0} />
            </button>
            <input
              type="range"
              className="player-range volume-range"
              min={0}
              max={1}
              step={0.01}
              value={effectiveVolume}
              onChange={(event) => setVolume(Number(event.target.value))}
              aria-label="Volume audio"
              style={{ '--range-progress': `${effectiveVolume * 100}%` }}
            />
          </div>

          <div className="player-attribution">
            {currentTrack ? (
              <a
                href={currentTrack.trackViewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="itunes-pill"
                title="Buka di iTunes"
              >
                <span>iTunes</span>
                <ExternalLinkIcon size={11} />
              </a>
            ) : null}
            <span className="courtesy-text">provided courtesy of iTunes</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
