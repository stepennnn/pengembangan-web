import { Link } from 'react-router-dom';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { ARTWORK_FALLBACK, formatDuration } from '../utils/formatters';
import {
  ExternalLinkIcon,
  HeartIcon,
  PauseIcon,
  PlayIcon,
  PlaylistIcon,
} from './Icons';

export function MusicCard({ track, queue = [] }) {
  const {
    currentTrack,
    isPlaying,
    playTrack,
    isFavorite,
    toggleFavorite,
    openPlaylistModal,
  } = useMusicPlayer();

  const isCurrent = currentTrack?.trackId === track.trackId;
  const isTrackPlaying = isCurrent && isPlaying;
  const favorited = isFavorite(track.trackId);
  const hasPreview = Boolean(track.previewUrl);

  const handlePlayClick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    playTrack(track, queue.length > 0 ? queue : [track]);
  };

  return (
    <article className={`music-card ${isCurrent ? 'is-active' : ''}`}>
      <div className="music-card-cover-wrap">
        <Link
          to={`/app/music/${track.trackId}`}
          state={{ track }}
          className="music-card-cover-link"
          aria-label={`Lihat detail ${track.trackName} oleh ${track.artistName}`}
        >
          <img
            src={track.artworkUrl || ARTWORK_FALLBACK}
            alt={`Sampul album ${track.collectionName}`}
            className="music-card-cover"
            loading="lazy"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = ARTWORK_FALLBACK;
            }}
          />
        </Link>

        <button
          type="button"
          className={`music-card-play ${isTrackPlaying ? 'playing' : ''} ${!hasPreview ? 'no-preview' : ''}`}
          onClick={handlePlayClick}
          aria-label={
            !hasPreview
              ? `Preview tidak tersedia untuk ${track.trackName}`
              : isTrackPlaying
                ? `Jeda ${track.trackName}`
                : `Putar preview ${track.trackName}`
          }
          title={
            !hasPreview
              ? 'Preview tidak tersedia'
              : isTrackPlaying
                ? 'Jeda preview'
                : 'Putar preview 30 detik'
          }
        >
          {isTrackPlaying ? <PauseIcon size={17} /> : <PlayIcon size={17} />}
        </button>

        {!hasPreview && (
          <span className="music-card-badge">Tanpa Preview</span>
        )}
      </div>

      <div className="music-card-body">
        <Link
          to={`/app/music/${track.trackId}`}
          state={{ track }}
          className="music-card-title"
          title={track.trackName}
        >
          {track.trackName}
        </Link>

        <p className="music-card-artist" title={track.artistName}>
          {track.artistName}
        </p>

        <div className="music-card-meta">
          <span className="music-card-genre">{track.primaryGenreName}</span>
          <span className="music-card-dot" aria-hidden="true">·</span>
          <span>{formatDuration(track.trackTimeMillis)}</span>
        </div>

        <div className="music-card-actions">
          <div className="music-card-action-group">
            <button
              type="button"
              className={`icon-btn ${favorited ? 'is-favorite' : ''}`}
              onClick={() => toggleFavorite(track)}
              aria-label={
                favorited
                  ? `Hapus ${track.trackName} dari favorit`
                  : `Tambah ${track.trackName} ke favorit`
              }
              aria-pressed={favorited}
              title={favorited ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            >
              <HeartIcon size={16} filled={favorited} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => openPlaylistModal(track)}
              aria-label={`Tambahkan ${track.trackName} ke playlist`}
              title="Tambahkan ke playlist"
            >
              <PlaylistIcon size={16} />
            </button>
          </div>

          <a
            href={track.trackViewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="itunes-mini-link"
            title="Buka di iTunes / Apple Music"
          >
            <span>iTunes</span>
            <ExternalLinkIcon size={12} />
          </a>
        </div>
      </div>
    </article>
  );
}
