import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeftIcon, MenuIcon, SearchIcon } from './Icons';

function getPageTitle(pathname) {
  if (pathname.startsWith('/app/explore')) return 'Explore';
  if (pathname.startsWith('/app/library')) return 'My Library';
  if (pathname.startsWith('/app/music/')) return 'Detail Lagu';
  return 'Home';
}

export function Navbar({ isSidebarOpen, onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [quickQuery, setQuickQuery] = useState('');

  const pageTitle = getPageTitle(location.pathname);

  const handleQuickSearch = (event) => {
    event.preventDefault();
    const cleaned = quickQuery.trim();
    if (!cleaned) {
      navigate('/app/explore');
      return;
    }
    navigate(`/app/explore?q=${encodeURIComponent(cleaned)}&page=1`);
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="icon-btn navbar-menu-btn"
          onClick={onMenuClick}
          aria-label={isSidebarOpen ? 'Tutup sidebar navigasi' : 'Buka sidebar navigasi'}
          aria-expanded={isSidebarOpen}
        >
          <MenuIcon size={20} />
        </button>
        <span className="navbar-title">{pageTitle}</span>
      </div>

      <div className="navbar-right">
        <form
          className="navbar-search"
          role="search"
          onSubmit={handleQuickSearch}
        >
          <SearchIcon size={15} />
          <input
            type="search"
            className="navbar-search-input"
            value={quickQuery}
            onChange={(event) => setQuickQuery(event.target.value)}
            placeholder="Cari lagu atau artis..."
            aria-label="Pencarian cepat musik"
          />
        </form>

        <a
          href="/"
          className="navbar-home-link"
          title="Kembali ke Beranda Web Tugas"
        >
          <ChevronLeftIcon size={15} />
          <span className="navbar-home-label-full">Kembali ke Beranda</span>
          <span className="navbar-home-label-short">Beranda</span>
        </a>
      </div>
    </header>
  );
}
