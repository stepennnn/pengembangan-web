import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ExternalLinkIcon,
  HeartIcon,
  PauseIcon,
  PlayIcon,
  PlaylistIcon,
  PlusIcon,
  TrashIcon,
} from '../components/Icons';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { ARTWORK_FALLBACK, formatDuration } from '../utils/formatters';

export function Library() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') === 'playlists' ? 'playlists' : 'favorites';
  const selectedPlaylistId = searchParams.get('playlist') || '';

  const {
    currentTrack,
    isPlaying,
    playTrack,
    favorites,
    removeFavorite,
    playlists,
    createPlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    openPlaylistModal,
  } = useMusicPlayer();

  // Controlled form state untuk pembuatan playlist
  const [playlistName, setPlaylistName] = useState('');
  const [playlistDesc, setPlaylistDesc] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // State lokal untuk memilih lagu favorit yang akan ditambahkan ke playlist aktif
  const [selectedFavoriteId, setSelectedFavoriteId] = useState('');
  const [addFeedback, setAddFeedback] = useState('');

  const activePlaylist = useMemo(() => {
    if (playlists.length === 0) return null;
    return (
      playlists.find((pl) => pl.id === selectedPlaylistId) || playlists[0]
    );
  }, [playlists, selectedPlaylistId]);

  const setTab = (tab, playlistId = '') => {
    const next = new URLSearchParams();
    next.set('tab', tab);
    if (tab === 'playlists' && playlistId) {
      next.set('playlist', playlistId);
    }
    setSearchParams(next);
  };

  const handleCreatePlaylist = (event) => {
    event.preventDefault();
    setFormSuccess('');

    const result = createPlaylist(playlistName, playlistDesc);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    setPlaylistName('');
    setPlaylistDesc('');
    setFormError('');
    setFormSuccess(`Playlist "${result.playlist.name}" berhasil dibuat.`);
    setTab('playlists', result.playlist.id);
  };

  const handleAddFavoriteToActivePlaylist = (event) => {
    event.preventDefault();
    if (!activePlaylist || !selectedFavoriteId) return;

    const track = favorites.find(
      (item) => String(item.trackId) === String(selectedFavoriteId)
    );
    if (!track) return;

    const result = addTrackToPlaylist(activePlaylist.id, track);
    setAddFeedback(result.message);
    if (result.ok) {
      setSelectedFavoriteId('');
    }
  };

  return (
    <div className="page library-page">
      <header className="page-header">
        <div>
          <h1 className="page-title">My Library</h1>
          <p className="page-subtitle">
            Kelola lagu favorit dan playlist pribadimu. Semua data tersimpan
            otomatis di browser.
          </p>
        </div>
      </header>

      <div className="library-tabs" role="tablist" aria-label="Koleksi Library">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'favorites'}
          className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
          onClick={() => setTab('favorites')}
        >
          <HeartIcon size={16} filled={activeTab === 'favorites'} />
          <span>Lagu Favorit ({favorites.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'playlists'}
          className={`tab-btn ${activeTab === 'playlists' ? 'active' : ''}`}
          onClick={() => setTab('playlists', activePlaylist?.id || '')}
        >
          <PlaylistIcon size={16} />
          <span>Playlist Saya ({playlists.length})</span>
        </button>
      </div>

      {/* TAB FAVORIT */}
      {activeTab === 'favorites' && (
        <section className="content-section" role="tabpanel">
          {favorites.length === 0 ? (
            <div className="state-box empty-state">
              <div className="state-icon subtle" aria-hidden="true">
                ♡
              </div>
              <h2 className="state-title">Belum ada lagu favorit</h2>
              <p className="state-description">
                Tekan ikon hati pada lagu mana saja untuk menyimpannya ke daftar
                favorit pribadimu.
              </p>
              <Link to="/app/explore" className="btn btn-primary">
                Jelajahi Musik
              </Link>
            </div>
          ) : (
            <div className="track-list-card">
              <div className="track-list-header">
                <h2 className="section-title">Daftar Lagu Favorit</h2>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => playTrack(favorites[0], favorites)}
                >
                  <PlayIcon size={14} />
                  <span>Putar Semua</span>
                </button>
              </div>

              <ul className="track-rows">
                {favorites.map((track, idx) => {
                  const isTrackPlaying =
                    currentTrack?.trackId === track.trackId && isPlaying;
                  return (
                    <li key={track.trackId} className="track-row">
                      <span className="track-row-num">{idx + 1}</span>
                      <button
                        type="button"
                        className={`track-row-play ${isTrackPlaying ? 'playing' : ''}`}
                        onClick={() => playTrack(track, favorites)}
                        aria-label={
                          isTrackPlaying
                            ? `Jeda ${track.trackName}`
                            : `Putar preview ${track.trackName}`
                        }
                      >
                        {isTrackPlaying ? (
                          <PauseIcon size={14} />
                        ) : (
                          <PlayIcon size={14} />
                        )}
                      </button>

                      <img
                        src={track.artworkSmall || track.artworkUrl || ARTWORK_FALLBACK}
                        alt={track.trackName}
                        className="track-row-cover"
                        onError={(event) => {
                          event.currentTarget.onerror = null;
                          event.currentTarget.src = ARTWORK_FALLBACK;
                        }}
                      />

                      <div className="track-row-main">
                        <Link
                          to={`/app/music/${track.trackId}`}
                          state={{ track }}
                          className="track-row-title"
                        >
                          {track.trackName}
                        </Link>
                        <p className="track-row-artist">
                          {track.artistName} · {track.collectionName}
                        </p>
                      </div>

                      <span className="track-row-duration">
                        {formatDuration(track.trackTimeMillis)}
                      </span>

                      <div className="track-row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => openPlaylistModal(track)}
                          aria-label={`Tambah ${track.trackName} ke playlist`}
                          title="Tambah ke playlist"
                        >
                          <PlaylistIcon size={16} />
                        </button>
                        <a
                          href={track.trackViewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="icon-btn"
                          aria-label={`Buka ${track.trackName} di iTunes`}
                          title="Buka di iTunes"
                        >
                          <ExternalLinkIcon size={14} />
                        </a>
                        <button
                          type="button"
                          className="icon-btn danger"
                          onClick={() => removeFavorite(track.trackId)}
                          aria-label={`Hapus ${track.trackName} dari favorit`}
                          title="Hapus dari favorit"
                        >
                          <TrashIcon size={15} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* TAB PLAYLIST */}
      {activeTab === 'playlists' && (
        <section className="library-playlists-layout" role="tabpanel">
          {/* Kolom Kiri: Form Buat Playlist + Daftar Playlist */}
          <div className="playlist-sidebar-col">
            <form
              className="playlist-form-card"
              onSubmit={handleCreatePlaylist}
              noValidate
            >
              <h2 className="card-heading">Buat Playlist Baru</h2>

              <div className="form-field">
                <label htmlFor="playlist-name-input" className="form-label">
                  Nama Playlist <span className="required-mark">*</span>
                </label>
                <input
                  id="playlist-name-input"
                  type="text"
                  className={`form-input ${formError ? 'is-invalid' : ''}`}
                  value={playlistName}
                  onChange={(event) => {
                    setPlaylistName(event.target.value);
                    if (formError) setFormError('');
                    if (formSuccess) setFormSuccess('');
                  }}
                  aria-invalid={Boolean(formError)}
                  aria-describedby={formError ? 'playlist-name-error' : undefined}
                />
                {formError && (
                  <p id="playlist-name-error" className="form-error" role="alert">
                    {formError}
                  </p>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="playlist-desc-input" className="form-label">
                  Deskripsi (opsional)
                </label>
                <input
                  id="playlist-desc-input"
                  type="text"
                  className="form-input"
                  value={playlistDesc}
                  onChange={(event) => setPlaylistDesc(event.target.value)}
                />
              </div>

              {formSuccess && (
                <p className="form-success" role="status">
                  {formSuccess}
                </p>
              )}

              <button type="submit" className="btn btn-primary btn-full">
                <PlusIcon size={16} />
                <span>Buat Playlist</span>
              </button>
            </form>

            <div className="playlist-list-card">
              <h2 className="card-heading">Playlist Tersimpan</h2>
              {playlists.length === 0 ? (
                <p className="muted-copy">
                  Belum ada playlist. Gunakan formulir di atas untuk membuat
                  playlist pertamamu.
                </p>
              ) : (
                <ul className="playlist-selector-list">
                  {playlists.map((playlist) => {
                    const isSelected = activePlaylist?.id === playlist.id;
                    return (
                      <li key={playlist.id}>
                        <button
                          type="button"
                          className={`playlist-selector-btn ${
                            isSelected ? 'active' : ''
                          }`}
                          onClick={() => {
                            setAddFeedback('');
                            setTab('playlists', playlist.id);
                          }}
                        >
                          <div className="playlist-selector-meta">
                            <span className="playlist-selector-name">
                              {playlist.name}
                            </span>
                            <span className="playlist-selector-count">
                              {playlist.tracks.length} lagu
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Kolom Kanan: Detail Playlist Aktif */}
          <div className="playlist-detail-col">
            {!activePlaylist ? (
              <div className="state-box empty-state">
                <div className="state-icon subtle" aria-hidden="true">
                  ♫
                </div>
                <h2 className="state-title">Pilih atau Buat Playlist</h2>
                <p className="state-description">
                  Buat playlist pribadimu untuk mengelompokkan lagu-lagu pilihan
                  dari katalog iTunes.
                </p>
              </div>
            ) : (
              <div className="track-list-card">
                <div className="track-list-header playlist-header-bar">
                  <div>
                    <h2 className="section-title">{activePlaylist.name}</h2>
                    <p className="section-subtitle">
                      {activePlaylist.description ||
                        `${activePlaylist.tracks.length} lagu tersimpan di playlist ini`}
                    </p>
                  </div>

                  <div className="playlist-header-actions">
                    {activePlaylist.tracks.length > 0 && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() =>
                          playTrack(
                            activePlaylist.tracks[0],
                            activePlaylist.tracks
                          )
                        }
                      >
                        <PlayIcon size={14} />
                        <span>Putar Playlist</span>
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm danger-outline"
                      onClick={() => deletePlaylist(activePlaylist.id)}
                    >
                      <TrashIcon size={14} />
                      <span>Hapus Playlist</span>
                    </button>
                  </div>
                </div>

                {/* Tambah cepat lagu dari Favorit ke Playlist aktif */}
                {favorites.length > 0 && (
                  <form
                    className="add-track-inline"
                    onSubmit={handleAddFavoriteToActivePlaylist}
                  >
                    <select
                      className="filter-select"
                      value={selectedFavoriteId}
                      onChange={(event) => {
                        setSelectedFavoriteId(event.target.value);
                        setAddFeedback('');
                      }}
                      aria-label="Pilih lagu dari favorit untuk ditambahkan ke playlist"
                    >
                      <option value="">
                        Tambah lagu dari daftar favorit...
                      </option>
                      {favorites.map((fav) => (
                        <option key={fav.trackId} value={fav.trackId}>
                          {fav.trackName} — {fav.artistName}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="btn btn-secondary btn-sm"
                      disabled={!selectedFavoriteId}
                    >
                      <PlusIcon size={14} />
                      <span>Tambah</span>
                    </button>
                  </form>
                )}

                {addFeedback && (
                  <p className="inline-feedback" role="status">
                    {addFeedback}
                  </p>
                )}

                {activePlaylist.tracks.length === 0 ? (
                  <div className="playlist-empty-inner">
                    <p className="muted-copy">
                      Playlist ini masih kosong. Tambahkan lagu dari menu
                      Explore atau dari daftar favoritmu.
                    </p>
                    <Link to="/app/explore" className="btn btn-secondary btn-sm">
                      Cari Lagu di Explore
                    </Link>
                  </div>
                ) : (
                  <ul className="track-rows">
                    {activePlaylist.tracks.map((track, idx) => {
                      const isTrackPlaying =
                        currentTrack?.trackId === track.trackId && isPlaying;
                      return (
                        <li key={track.trackId} className="track-row">
                          <span className="track-row-num">{idx + 1}</span>
                          <button
                            type="button"
                            className={`track-row-play ${
                              isTrackPlaying ? 'playing' : ''
                            }`}
                            onClick={() =>
                              playTrack(track, activePlaylist.tracks)
                            }
                            aria-label={
                              isTrackPlaying
                                ? `Jeda ${track.trackName}`
                                : `Putar preview ${track.trackName}`
                            }
                          >
                            {isTrackPlaying ? (
                              <PauseIcon size={14} />
                            ) : (
                              <PlayIcon size={14} />
                            )}
                          </button>

                          <img
                            src={
                              track.artworkSmall ||
                              track.artworkUrl ||
                              ARTWORK_FALLBACK
                            }
                            alt={track.trackName}
                            className="track-row-cover"
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src = ARTWORK_FALLBACK;
                            }}
                          />

                          <div className="track-row-main">
                            <Link
                              to={`/app/music/${track.trackId}`}
                              state={{ track }}
                              className="track-row-title"
                            >
                              {track.trackName}
                            </Link>
                            <p className="track-row-artist">
                              {track.artistName}
                            </p>
                          </div>

                          <span className="track-row-duration">
                            {formatDuration(track.trackTimeMillis)}
                          </span>

                          <div className="track-row-actions">
                            <button
                              type="button"
                              className="icon-btn danger"
                              onClick={() =>
                                removeTrackFromPlaylist(
                                  activePlaylist.id,
                                  track.trackId
                                )
                              }
                              aria-label={`Hapus ${track.trackName} dari playlist`}
                              title="Hapus dari playlist"
                            >
                              <TrashIcon size={15} />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
