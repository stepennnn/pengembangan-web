import { useEffect, useId, useRef, useState } from 'react';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { ARTWORK_FALLBACK } from '../utils/formatters';
import { CloseIcon, PlusIcon } from './Icons';

export function PlaylistModal() {
  const {
    playlistModalTrack,
    closePlaylistModal,
    playlists,
    createPlaylist,
    addTrackToPlaylist,
  } = useMusicPlayer();

  const dialogRef = useRef(null);
  const titleId = useId();
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (playlistModalTrack) {
      setNewPlaylistName('');
      setFormError('');
      setFeedback('');
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [playlistModalTrack]);

  // Fallback light-dismiss untuk browser tanpa dukungan dialog closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined;

    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (event) => {
      pressedOutside = isOutside(event);
    };
    const onPointerUp = (event) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.returnValue = '';
    }
    closePlaylistModal();
  };

  const handleAddToExisting = (playlistId) => {
    if (!playlistModalTrack) return;
    const result = addTrackToPlaylist(playlistId, playlistModalTrack);
    setFeedback(result.message);
  };

  const handleQuickCreate = (event) => {
    event.preventDefault();
    if (!playlistModalTrack) return;

    const created = createPlaylist(newPlaylistName);
    if (!created.ok) {
      setFormError(created.error);
      return;
    }

    addTrackToPlaylist(created.playlist.id, playlistModalTrack);
    setNewPlaylistName('');
    setFormError('');
    setFeedback(`Playlist "${created.playlist.name}" dibuat dan lagu ditambahkan.`);
  };

  return (
    <dialog
      ref={dialogRef}
      className="ts-dialog"
      aria-labelledby={titleId}
      closedby="any"
      onClose={handleClose}
    >
      {playlistModalTrack && (
        <div className="ts-dialog-content">
          <div className="ts-dialog-header">
            <h1 id={titleId} className="ts-dialog-title">
              Tambahkan ke Playlist
            </h1>
            <button
              type="button"
              className="icon-btn"
              onClick={() => dialogRef.current?.close()}
              aria-label="Tutup dialog"
            >
              <CloseIcon size={18} />
            </button>
          </div>

          <div className="ts-dialog-track">
            <img
              src={playlistModalTrack.artworkSmall || ARTWORK_FALLBACK}
              alt={playlistModalTrack.trackName}
              className="ts-dialog-thumb"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = ARTWORK_FALLBACK;
              }}
            />
            <div>
              <p className="ts-dialog-track-name">{playlistModalTrack.trackName}</p>
              <p className="ts-dialog-track-artist">{playlistModalTrack.artistName}</p>
            </div>
          </div>

          {feedback && (
            <p className="ts-dialog-feedback" role="status">
              {feedback}
            </p>
          )}

          <div className="ts-dialog-list">
            {playlists.length === 0 ? (
              <p className="ts-dialog-empty">
                Belum ada playlist. Buat playlist pertamamu di bawah ini.
              </p>
            ) : (
              playlists.map((playlist) => {
                const alreadyIn = playlist.tracks.some(
                  (item) => item.trackId === playlistModalTrack.trackId
                );
                return (
                  <button
                    key={playlist.id}
                    type="button"
                    className={`ts-dialog-playlist-item ${alreadyIn ? 'is-added' : ''}`}
                    onClick={() => handleAddToExisting(playlist.id)}
                  >
                    <div>
                      <span className="playlist-item-name">{playlist.name}</span>
                      <span className="playlist-item-count">
                        {playlist.tracks.length} lagu
                      </span>
                    </div>
                    <span className="playlist-item-status">
                      {alreadyIn ? 'Tersimpan' : '+ Tambah'}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          <form className="ts-dialog-form" onSubmit={handleQuickCreate} noValidate>
            <label htmlFor="quick-playlist-name" className="form-label">
              Atau buat playlist baru
            </label>
            <div className="ts-dialog-input-row">
              <input
                id="quick-playlist-name"
                type="text"
                className={`form-input ${formError ? 'is-invalid' : ''}`}
                value={newPlaylistName}
                onChange={(event) => {
                  setNewPlaylistName(event.target.value);
                  if (formError) setFormError('');
                }}
                autoFocus
              />
              <button type="submit" className="btn btn-primary btn-sm">
                <PlusIcon size={15} />
                <span>Buat</span>
              </button>
            </div>
            {formError && (
              <p className="form-error" role="alert">
                {formError}
              </p>
            )}
          </form>
        </div>
      )}
    </dialog>
  );
}
