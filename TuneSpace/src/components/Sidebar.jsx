import { NavLink, Link } from 'react-router-dom';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import {
  CompassIcon,
  HeartIcon,
  HomeIcon,
  LibraryIcon,
  PlaylistIcon,
} from './Icons';

export function Sidebar({ isOpen, onClose }) {
  const { favorites, playlists } = useMusicPlayer();

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`sidebar ${isOpen ? 'is-open' : ''}`}
        aria-label="Navigasi utama TuneSpace"
      >
        <div className="sidebar-header">
          <Link to="/app" className="brand-logo" onClick={onClose}>
            <span className="brand-mark" aria-hidden="true">
              ♪
            </span>
            <span className="brand-text">TuneSpace</span>
          </Link>
        </div>

        <nav className="sidebar-nav">
          <p className="sidebar-section-label">Menu</p>
          <ul className="sidebar-list">
            <li>
              <NavLink
                to="/app"
                end
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
                onClick={onClose}
              >
                <HomeIcon size={18} />
                <span>Home</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/app/explore"
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
                onClick={onClose}
              >
                <CompassIcon size={18} />
                <span>Explore</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/app/library"
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
                onClick={onClose}
              >
                <LibraryIcon size={18} />
                <span>My Library</span>
                {favorites.length > 0 && (
                  <span className="sidebar-count">{favorites.length}</span>
                )}
              </NavLink>
            </li>
          </ul>

          <div className="sidebar-divider" />

          <p className="sidebar-section-label">Koleksi Saya</p>
          <ul className="sidebar-list">
            <li>
              <Link
                to="/app/library?tab=favorites"
                className="sidebar-link subtle"
                onClick={onClose}
              >
                <HeartIcon size={16} />
                <span>Lagu Favorit</span>
                <span className="sidebar-count">{favorites.length}</span>
              </Link>
            </li>
            {playlists.slice(0, 5).map((playlist) => (
              <li key={playlist.id}>
                <Link
                  to={`/app/library?tab=playlists&playlist=${playlist.id}`}
                  className="sidebar-link subtle"
                  onClick={onClose}
                >
                  <PlaylistIcon size={16} />
                  <span className="truncate">{playlist.name}</span>
                  <span className="sidebar-count">{playlist.tracks.length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <p className="sidebar-credit">
            Data &amp; preview musik{' '}
            <strong>provided courtesy of iTunes</strong>.
          </p>
          <a
            href="https://music.apple.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="sidebar-itunes-link"
          >
            Kunjungi Apple Music / iTunes →
          </a>
        </div>
      </aside>
    </>
  );
}
