import { useState } from 'react';

export default function Navbar({ appName, links }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const handleToggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  const handleNavClick = (sectionId) => {
    setActiveSection(sectionId);
    setIsMenuOpen(false);
  };

  return (
    <header className="site-header">
      <nav className="back-nav" aria-label="Navigasi kembali">
        <a href="../index.html" className="back-link">
          <svg
            className="back-icon"
            viewBox="0 0 16 16"
            width="15"
            height="15"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M13 8H3" />
            <path d="M7.5 3.5L3 8l4.5 4.5" />
          </svg>
          Kembali ke Beranda
        </a>
      </nav>

      <div className="navbar">
        <a
          href="#home"
          className="brand-logo"
          onClick={() => handleNavClick('home')}
        >
          {appName}
        </a>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={isMenuOpen}
          aria-controls="primary-navigation"
          aria-label={isMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          onClick={handleToggleMenu}
        >
          <span className="menu-toggle-label">{isMenuOpen ? 'Tutup' : 'Menu'}</span>
          <svg
            viewBox="0 0 20 20"
            width="18"
            height="18"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          >
            {isMenuOpen ? (
              <>
                <path d="M5 5l10 10" />
                <path d="M15 5L5 15" />
              </>
            ) : (
              <>
                <path d="M3 5.5h14" />
                <path d="M3 10h14" />
                <path d="M3 14.5h14" />
              </>
            )}
          </svg>
        </button>

        <nav
          id="primary-navigation"
          className={`nav-links ${isMenuOpen ? 'is-open' : ''}`}
          aria-label="Navigasi utama"
        >
          {links.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-link ${activeSection === item.id ? 'is-active' : ''}`}
              onClick={() => handleNavClick(item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
