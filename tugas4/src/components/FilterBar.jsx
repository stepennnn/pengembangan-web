export function FilterBar({
  genres,
  selectedGenre,
  onGenreChange,
  sortBy,
  onSortChange,
  totalCount,
}) {
  return (
    <div className="filter-bar">
      <div className="filter-controls">
        <div className="filter-group">
          <label htmlFor="genre-select" className="filter-label">
            Genre
          </label>
          <select
            id="genre-select"
            className="filter-select"
            value={selectedGenre}
            onChange={(event) => onGenreChange(event.target.value)}
          >
            <option value="all">Semua Genre</option>
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="sort-select" className="filter-label">
            Urutkan
          </label>
          <select
            id="sort-select"
            className="filter-select"
            value={sortBy}
            onChange={(event) => onSortChange(event.target.value)}
          >
            <option value="relevance">Relevansi</option>
            <option value="title-asc">Judul (A - Z)</option>
            <option value="title-desc">Judul (Z - A)</option>
            <option value="artist-asc">Artis (A - Z)</option>
            <option value="year-desc">Tahun Rilis (Terbaru)</option>
            <option value="year-asc">Tahun Rilis (Terlama)</option>
          </select>
        </div>
      </div>

      {typeof totalCount === 'number' && (
        <p className="filter-summary">
          Menampilkan <strong>{totalCount}</strong> lagu
        </p>
      )}
    </div>
  );
}
