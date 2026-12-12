import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ErrorState } from '../components/ErrorState';
import { FilterBar } from '../components/FilterBar';
import { Loading } from '../components/Loading';
import { MusicCard } from '../components/MusicCard';
import { Pagination } from '../components/Pagination';
import { SearchBar } from '../components/SearchBar';
import { useDebounce } from '../hooks/useDebounce';
import { searchMusic } from '../services/musicService';

const DEFAULT_QUERY = 'hindia';
const ITEMS_PER_PAGE = 12;

const QUICK_SUGGESTIONS = [
  'Hindia',
  'Tulus',
  'Nadin Amizah',
  'Bernadya',
  'Taylor Swift',
  'Coldplay',
  'Billie Eilish',
];

export function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') ?? '';
  const selectedGenre = searchParams.get('genre') || 'all';
  const sortBy = searchParams.get('sort') || 'relevance';
  const currentPage = Math.max(1, Number(searchParams.get('page')) || 1);

  const [inputValue, setInputValue] = useState(urlQuery);
  const debouncedInput = useDebounce(inputValue, 450);

  const [tracks, setTracks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  // Sinkronkan input lokal saat URL berubah dari navigasi luar (Navbar / Home genre)
  useEffect(() => {
    setInputValue(urlQuery);
  }, [urlQuery]);

  // Sinkronkan debounced search ke URL state
  useEffect(() => {
    const trimmed = debouncedInput.trim();
    if (trimmed === urlQuery) return;

    const next = new URLSearchParams(searchParams);
    if (trimmed) {
      next.set('q', trimmed);
    } else {
      next.delete('q');
    }
    next.set('page', '1');
    setSearchParams(next, { replace: true });
  }, [debouncedInput, urlQuery, searchParams, setSearchParams]);

  const effectiveTerm = urlQuery.trim() || DEFAULT_QUERY;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function fetchTracks() {
      setIsLoading(true);
      setError('');
      try {
        const results = await searchMusic({
          term: effectiveTerm,
          limit: 50,
          country: 'id',
          signal: controller.signal,
        });
        if (active) {
          setTracks(results);
        }
      } catch (err) {
        if (err.name === 'AbortError') return;
        if (active) {
          setError(err.message || 'Gagal mengambil hasil pencarian dari iTunes.');
          setTracks([]);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    fetchTracks();
    return () => {
      active = false;
      controller.abort();
    };
  }, [effectiveTerm, retryToken]);

  const updateUrlParam = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === '' || value === 'all') {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  // Kumpulkan genre unik dari hasil pencarian
  const availableGenres = useMemo(() => {
    const set = new Set();
    for (const track of tracks) {
      if (track.primaryGenreName) {
        set.add(track.primaryGenreName);
      }
    }
    if (selectedGenre !== 'all') {
      set.add(selectedGenre);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [tracks, selectedGenre]);

  // Filter & Sorting
  const processedTracks = useMemo(() => {
    let list = tracks;

    if (selectedGenre !== 'all') {
      list = list.filter(
        (track) =>
          track.primaryGenreName.toLowerCase() === selectedGenre.toLowerCase()
      );
    }

    const sorted = [...list];
    switch (sortBy) {
      case 'title-asc':
        sorted.sort((a, b) => a.trackName.localeCompare(b.trackName));
        break;
      case 'title-desc':
        sorted.sort((a, b) => b.trackName.localeCompare(a.trackName));
        break;
      case 'artist-asc':
        sorted.sort((a, b) => a.artistName.localeCompare(b.artistName));
        break;
      case 'year-desc':
        sorted.sort((a, b) => (b.releaseYear || 0) - (a.releaseYear || 0));
        break;
      case 'year-asc':
        sorted.sort((a, b) => (a.releaseYear || 0) - (b.releaseYear || 0));
        break;
      default:
        break;
    }

    return sorted;
  }, [tracks, selectedGenre, sortBy]);

  const totalPages = Math.max(
    1,
    Math.ceil(processedTracks.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedTracks = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return processedTracks.slice(start, start + ITEMS_PER_PAGE);
  }, [processedTracks, safePage]);

  const handleGenreChange = (genre) => {
    updateUrlParam({ genre, page: '1' });
  };

  const handleSortChange = (sort) => {
    updateUrlParam({ sort: sort === 'relevance' ? '' : sort, page: '1' });
  };

  const handlePageChange = (page) => {
    updateUrlParam({ page: String(page) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearSearch = () => {
    setInputValue('');
    updateUrlParam({ q: '', genre: 'all', page: '1' });
  };

  const handleSuggestionClick = (term) => {
    setInputValue(term);
    updateUrlParam({ q: term, genre: 'all', page: '1' });
  };

  return (
    <div className="page explore-page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Explore Musik</h1>
          <p className="page-subtitle">
            Cari jutaan lagu berdasarkan judul atau nama artis —{' '}
            <span>provided courtesy of iTunes</span>.
          </p>
        </div>
      </header>

      <section className="explore-toolbar">
        <SearchBar
          value={inputValue}
          onChange={setInputValue}
          onClear={handleClearSearch}
          onSubmit={(val) =>
            updateUrlParam({ q: val.trim(), page: '1' })
          }
          placeholder="Cari judul lagu atau artis (misal: Hindia, Tulus, Coldplay)..."
        />

        <div className="suggestion-chips" aria-label="Saran pencarian cepat">
          <span className="suggestion-label">Populer:</span>
          {QUICK_SUGGESTIONS.map((term) => (
            <button
              key={term}
              type="button"
              className={`chip-btn ${
                effectiveTerm.toLowerCase() === term.toLowerCase() ? 'active' : ''
              }`}
              onClick={() => handleSuggestionClick(term)}
            >
              {term}
            </button>
          ))}
        </div>

        <FilterBar
          genres={availableGenres}
          selectedGenre={selectedGenre}
          onGenreChange={handleGenreChange}
          sortBy={sortBy}
          onSortChange={handleSortChange}
          totalCount={isLoading || error ? undefined : processedTracks.length}
        />
      </section>

      {isLoading ? (
        <Loading count={12} message="Mencari lagu di iTunes..." />
      ) : error ? (
        <ErrorState
          title="Pencarian Gagal"
          message={error}
          onRetry={() => setRetryToken((prev) => prev + 1)}
        />
      ) : processedTracks.length === 0 ? (
        <section className="state-box empty-state">
          <div className="state-icon subtle" aria-hidden="true">
            ♪
          </div>
          <h2 className="state-title">Lagu tidak ditemukan</h2>
          <p className="state-description">
            Tidak ada hasil untuk &ldquo;{effectiveTerm}&rdquo;
            {selectedGenre !== 'all' ? ` pada genre ${selectedGenre}` : ''}.
            Coba kata kunci lain atau ubah filter genre.
          </p>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleClearSearch}
          >
            Reset Pencarian &amp; Filter
          </button>
        </section>
      ) : (
        <>
          <div className="music-grid">
            {paginatedTracks.map((track) => (
              <MusicCard
                key={track.trackId}
                track={track}
                queue={processedTracks}
              />
            ))}
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
