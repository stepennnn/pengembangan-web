import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ErrorState } from '../components/ErrorState';
import { ExternalLinkIcon, PauseIcon, PlayIcon } from '../components/Icons';
import { Loading } from '../components/Loading';
import { MusicCard } from '../components/MusicCard';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { FEATURED_GENRES, getHomeCatalog } from '../services/musicService';
import { ARTWORK_FALLBACK, getGreeting } from '../utils/formatters';

export function Home() {
  const { currentTrack, isPlaying, playTrack } = useMusicPlayer();
  const [catalog, setCatalog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const loadCatalog = useCallback(() => {
    setRetryCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function fetchCatalog() {
      setIsLoading(true);
      setError('');
      try {
        const data = await getHomeCatalog({ signal: controller.signal });
        if (active) {
          setCatalog(data);
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (active) {
          setError(err.message || 'Gagal memuat katalog musik dari iTunes.');
          setCatalog(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    fetchCatalog();
    return () => {
      active = false;
      controller.abort();
    };
  }, [retryCount]);

  const greeting = getGreeting();
  const heroTrack = catalog?.heroTrack || null;
  const isHeroPlaying =
    heroTrack && currentTrack?.trackId === heroTrack.trackId && isPlaying;

  return (
    <div className="page home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-copy">
          <span className="hero-eyebrow">{greeting} · TuneSpace</span>
          <h1 className="hero-title">
            Jelajahi musik favoritmu dengan tenang dan elegan.
          </h1>
          <p className="hero-description">
            Temukan rilisan populer, dengarkan cuplikan 30 detik, simpan lagu
            favorit, dan susun playlist pribadimu. Katalog musik{' '}
            <span>provided courtesy of iTunes</span>.
          </p>

          <div className="hero-actions">
            <Link to="/app/explore" className="btn btn-primary">
              Mulai Eksplorasi
            </Link>
            <Link to="/app/library" className="btn btn-secondary">
              Buka My Library
            </Link>
          </div>
        </div>

        {heroTrack && (
          <div className="hero-spotlight">
            <img
              src={heroTrack.artworkUrl || ARTWORK_FALLBACK}
              alt={heroTrack.collectionName}
              className="hero-spotlight-cover"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = ARTWORK_FALLBACK;
              }}
            />
            <div className="hero-spotlight-info">
              <span className="hero-spotlight-label">Sorotan Hari Ini</span>
              <Link
                to={`/app/music/${heroTrack.trackId}`}
                state={{ track: heroTrack }}
                className="hero-spotlight-title"
              >
                {heroTrack.trackName}
              </Link>
              <p className="hero-spotlight-artist">
                {heroTrack.artistName} · {heroTrack.primaryGenreName}
              </p>

              <div className="hero-spotlight-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => playTrack(heroTrack, catalog.recommended)}
                >
                  {isHeroPlaying ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
                  <span>
                    {!heroTrack.previewUrl
                      ? 'Preview Tidak Tersedia'
                      : isHeroPlaying
                        ? 'Jeda Preview'
                        : 'Putar Preview'}
                  </span>
                </button>
                <a
                  href={heroTrack.trackViewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-sm"
                >
                  <span>iTunes</span>
                  <ExternalLinkIcon size={13} />
                </a>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Pilihan Genre */}
      <section className="content-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Pilihan Genre Musik</h2>
            <p className="section-subtitle">
              Pilih suasana musik untuk langsung dieksplorasi
            </p>
          </div>
          <Link to="/app/explore" className="section-link">
            Lihat Semua →
          </Link>
        </div>

        <div className="genre-grid">
          {FEATURED_GENRES.map((genre) => (
            <Link
              key={genre.id}
              to={`/app/explore?q=${encodeURIComponent(genre.query)}&page=1`}
              className="genre-card"
              style={{ '--genre-accent': genre.accent }}
            >
              <span className="genre-dot" aria-hidden="true" />
              <span className="genre-name">{genre.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* State Loading / Error / Data dari iTunes API */}
      {isLoading ? (
        <section className="content-section">
          <div className="section-header">
            <h2 className="section-title">Rekomendasi Untukmu</h2>
          </div>
          <Loading count={8} />
        </section>
      ) : error ? (
        <ErrorState
          title="Gagal Memuat Katalog Home"
          message={error}
          onRetry={loadCatalog}
        />
      ) : catalog ? (
        <>
          {/* Rekomendasi Lagu */}
          <section className="content-section">
            <div className="section-header">
              <div>
                <h2 className="section-title">Rekomendasi Untukmu</h2>
                <p className="section-subtitle">
                  Pilihan lagu Indonesia &amp; indie terbaru dari iTunes
                </p>
              </div>
              <Link to="/app/explore?q=hindia&page=1" className="section-link">
                Selengkapnya →
              </Link>
            </div>

            <div className="music-grid">
              {catalog.recommended.map((track) => (
                <MusicCard
                  key={track.trackId}
                  track={track}
                  queue={catalog.recommended}
                />
              ))}
            </div>
          </section>

          {/* Lagu Populer */}
          <section className="content-section">
            <div className="section-header">
              <div>
                <h2 className="section-title">Lagu Populer</h2>
                <p className="section-subtitle">
                  Lagu-lagu yang paling sering didengarkan
                </p>
              </div>
              <Link to="/app/explore?q=tulus&page=1" className="section-link">
                Selengkapnya →
              </Link>
            </div>

            <div className="music-grid">
              {catalog.popular.map((track) => (
                <MusicCard
                  key={track.trackId}
                  track={track}
                  queue={catalog.popular}
                />
              ))}
            </div>
          </section>

          {/* Koleksi Album */}
          {catalog.albums.length > 0 && (
            <section className="content-section">
              <div className="section-header">
                <div>
                  <h2 className="section-title">Koleksi Album</h2>
                  <p className="section-subtitle">
                    Album pilihan lengkap dengan sampul resolusi tinggi
                  </p>
                </div>
              </div>

              <div className="album-grid">
                {catalog.albums.map((album) => (
                  <article key={album.collectionId} className="album-card">
                    <Link
                      to={`/app/music/${album.sampleTrack.trackId}`}
                      state={{ track: album.sampleTrack }}
                      className="album-cover-wrap"
                    >
                      <img
                        src={album.artworkUrl || ARTWORK_FALLBACK}
                        alt={album.collectionName}
                        className="album-cover"
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = ARTWORK_FALLBACK;
                        }}
                      />
                    </Link>
                    <div className="album-info">
                      <Link
                        to={`/app/music/${album.sampleTrack.trackId}`}
                        state={{ track: album.sampleTrack }}
                        className="album-title"
                        title={album.collectionName}
                      >
                        {album.collectionName}
                      </Link>
                      <p className="album-artist">{album.artistName}</p>
                      <div className="album-footer">
                        <span className="album-meta">
                          {album.primaryGenreName}
                          {album.releaseYear ? ` · ${album.releaseYear}` : ''}
                        </span>
                        <a
                          href={album.collectionViewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="itunes-mini-link"
                        >
                          iTunes
                          <ExternalLinkIcon size={11} />
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      ) : null}
    </div>
  );
}
