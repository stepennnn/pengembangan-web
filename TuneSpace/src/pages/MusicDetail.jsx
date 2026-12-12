import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ErrorState } from '../components/ErrorState';
import {
  ChevronLeftIcon,
  ExternalLinkIcon,
  HeartIcon,
  PauseIcon,
  PlayIcon,
  PlaylistIcon,
} from '../components/Icons';
import { Loading } from '../components/Loading';
import { MusicCard } from '../components/MusicCard';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { getMusicById, searchMusic } from '../services/musicService';
import {
  ARTWORK_FALLBACK,
  formatDuration,
  formatReleaseDate,
} from '../utils/formatters';

export function MusicDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const initialTrack =
    location.state?.track && String(location.state.track.trackId) === String(id)
      ? location.state.track
      : null;

  const [track, setTrack] = useState(initialTrack);
  const [relatedTracks, setRelatedTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(!initialTrack);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const {
    currentTrack,
    isPlaying,
    playTrack,
    isFavorite,
    toggleFavorite,
    openPlaylistModal,
  } = useMusicPlayer();

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadDetail() {
      if (!initialTrack) {
        setIsLoading(true);
      }
      setError('');

      try {
        const fetched = await getMusicById(id, { signal: controller.signal });
        if (!active) return;

        if (!fetched) {
          setTrack(null);
          setError('Lagu dengan ID tersebut tidak ditemukan di katalog iTunes.');
          setIsLoading(false);
          return;
        }

        setTrack(fetched);
        setIsLoading(false);

        // Muat lagu lain dari artis yang sama (tidak menggagalkan halaman jika gagal)
        try {
          const artistSongs = await searchMusic({
            term: fetched.artistName,
            limit: 10,
            country: 'id',
            signal: controller.signal,
          });
          if (active) {
            setRelatedTracks(
              artistSongs
                .filter((item) => item.trackId !== fetched.trackId)
                .slice(0, 4)
            );
          }
        } catch {
          if (active) setRelatedTracks([]);
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (active) {
          if (!initialTrack) {
            setError(err.message || 'Gagal memuat detail lagu dari iTunes.');
          }
          setIsLoading(false);
        }
      }
    }

    loadDetail();
    return () => {
      active = false;
      controller.abort();
    };
  }, [id, retryCount]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) {
    return (
      <div className="page detail-page">
        <Loading variant="detail" message="Memuat detail lagu..." />
      </div>
    );
  }

  if (error && !track) {
    return (
      <div className="page detail-page">
        <button
          type="button"
          className="back-link"
          onClick={() => navigate(-1)}
        >
          <ChevronLeftIcon size={16} />
          <span>Kembali</span>
        </button>
        <ErrorState
          title="Detail Lagu Tidak Tersedia"
          message={error}
          onRetry={() => setRetryCount((prev) => prev + 1)}
        />
      </div>
    );
  }

  if (!track) return null;

  const isCurrent = currentTrack?.trackId === track.trackId;
  const isTrackPlaying = isCurrent && isPlaying;
  const favorited = isFavorite(track.trackId);
  const hasPreview = Boolean(track.previewUrl);

  return (
    <div className="page detail-page">
      <button
        type="button"
        className="back-link"
        onClick={() => navigate(-1)}
      >
        <ChevronLeftIcon size={16} />
        <span>Kembali</span>
      </button>

      <section className="detail-hero">
        <div className="detail-cover-wrap">
          <img
            src={track.artworkUrl || ARTWORK_FALLBACK}
            alt={`Sampul album ${track.collectionName}`}
            className="detail-cover"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = ARTWORK_FALLBACK;
            }}
          />
          <p className="detail-courtesy">
            Artwork &amp; preview <strong>provided courtesy of iTunes</strong>
          </p>
        </div>

        <div className="detail-info">
          <span className="detail-genre-pill">{track.primaryGenreName}</span>
          <h1 className="detail-title">{track.trackName}</h1>
          <p className="detail-artist">{track.artistName}</p>
          <p className="detail-album">Album: {track.collectionName}</p>

          <dl className="detail-meta-grid">
            <div className="detail-meta-item">
              <dt>Genre</dt>
              <dd>{track.primaryGenreName}</dd>
            </div>
            <div className="detail-meta-item">
              <dt>Tanggal Rilis</dt>
              <dd>{formatReleaseDate(track.releaseDate)}</dd>
            </div>
            <div className="detail-meta-item">
              <dt>Durasi</dt>
              <dd>{formatDuration(track.trackTimeMillis)}</dd>
            </div>
            <div className="detail-meta-item">
              <dt>Status Preview</dt>
              <dd>
                {hasPreview ? (
                  <span className="status-ok">Tersedia (30 detik)</span>
                ) : (
                  <span className="status-muted">Preview tidak tersedia</span>
                )}
              </dd>
            </div>
          </dl>

          {!hasPreview && (
            <p className="preview-unavailable-note" role="status">
              Cuplikan audio untuk lagu ini tidak tersedia dari Apple iTunes.
              Anda dapat membuka halaman resmi di iTunes untuk mendengarkan
              versi penuhnya.
            </p>
          )}

          <div className="detail-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => playTrack(track, [track, ...relatedTracks])}
              disabled={!hasPreview}
            >
              {isTrackPlaying ? <PauseIcon size={17} /> : <PlayIcon size={17} />}
              <span>
                {!hasPreview
                  ? 'Preview Tidak Tersedia'
                  : isTrackPlaying
                    ? 'Jeda Preview'
                    : 'Putar Preview'}
              </span>
            </button>

            <button
              type="button"
              className={`btn btn-secondary ${favorited ? 'is-favorite' : ''}`}
              onClick={() => toggleFavorite(track)}
              aria-pressed={favorited}
            >
              <HeartIcon size={17} filled={favorited} />
              <span>{favorited ? 'Hapus dari Favorit' : 'Simpan Favorit'}</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => openPlaylistModal(track)}
            >
              <PlaylistIcon size={17} />
              <span>Tambah ke Playlist</span>
            </button>

            <a
              href={track.trackViewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
            >
              <span>Lihat di iTunes</span>
              <ExternalLinkIcon size={14} />
            </a>
          </div>
        </div>
      </section>

      {relatedTracks.length > 0 && (
        <section className="content-section">
          <div className="section-header">
            <div>
              <h2 className="section-title">Lainnya dari {track.artistName}</h2>
              <p className="section-subtitle">
                Jelajahi rilisan terkait di katalog iTunes
              </p>
            </div>
            <Link
              to={`/app/explore?q=${encodeURIComponent(track.artistName)}&page=1`}
              className="section-link"
            >
              Lihat Semua →
            </Link>
          </div>

          <div className="music-grid">
            {relatedTracks.map((item) => (
              <MusicCard
                key={item.trackId}
                track={item}
                queue={[track, ...relatedTracks]}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
