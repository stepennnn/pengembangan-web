import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { MusicProvider } from './context/MusicContext';
import { MainLayout } from './layouts/MainLayout';
import { Explore } from './pages/Explore';
import { Home } from './pages/Home';
import { Library } from './pages/Library';
import { MusicDetail } from './pages/MusicDetail';

function NotFoundPage() {
  return (
    <div className="page">
      <section className="state-box empty-state">
        <div className="state-icon subtle" aria-hidden="true">
          404
        </div>
        <h1 className="state-title">Halaman Tidak Ditemukan</h1>
        <p className="state-description">
          Rute yang Anda tuju tidak tersedia di TuneSpace.
        </p>
        <Link to="/app" className="btn btn-primary">
          Kembali ke Home
        </Link>
      </section>
    </div>
  );
}

export default function App() {
  return (
    <MusicProvider>
      <BrowserRouter basename="/TuneSpace">
        <Routes>
          <Route path="/" element={<Navigate to="/app" replace />} />
          <Route path="/app" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="explore" element={<Explore />} />
            <Route path="music/:id" element={<MusicDetail />} />
            <Route path="library" element={<Library />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Routes>
      </BrowserRouter>
    </MusicProvider>
  );
}
