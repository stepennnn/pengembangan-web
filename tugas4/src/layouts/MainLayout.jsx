import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { MusicPlayer } from '../components/MusicPlayer';
import { Navbar } from '../components/Navbar';
import { PlaylistModal } from '../components/PlaylistModal';
import { Sidebar } from '../components/Sidebar';

const DESKTOP_BREAKPOINT = 900;

export function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined'
      ? window.innerWidth > DESKTOP_BREAKPOINT
      : true
  );
  const location = useLocation();

  // Tutup sidebar drawer otomatis saat berpindah halaman pada layar kecil
  useEffect(() => {
    if (window.innerWidth <= DESKTOP_BREAKPOINT) {
      setSidebarOpen(false);
    }
  }, [location.pathname, location.search]);

  const handleToggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const handleCloseMobileSidebar = () => {
    if (window.innerWidth <= DESKTOP_BREAKPOINT) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className={`app-shell ${sidebarOpen ? 'sidebar-expanded' : 'sidebar-collapsed'}`}>
      <Sidebar isOpen={sidebarOpen} onClose={handleCloseMobileSidebar} />

      <div className="app-workspace">
        <Navbar
          isSidebarOpen={sidebarOpen}
          onMenuClick={handleToggleSidebar}
        />

        <main className="app-content" id="main-content">
          <Outlet />
        </main>
      </div>

      <MusicPlayer />
      <PlaylistModal />
    </div>
  );
}
