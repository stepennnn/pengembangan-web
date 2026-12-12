export function Loading({ variant = 'grid', count = 8, message = 'Memuat katalog musik...' }) {
  if (variant === 'detail') {
    return (
      <div className="loading-detail" role="status" aria-live="polite">
        <div className="skeleton skeleton-detail-cover" />
        <div className="loading-detail-meta">
          <div className="skeleton skeleton-pill" />
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-subtitle" />
          <div className="skeleton skeleton-row" />
          <div className="skeleton skeleton-row short" />
        </div>
        <span className="sr-only">{message}</span>
      </div>
    );
  }

  return (
    <div className="loading-wrapper" role="status" aria-live="polite">
      <div className="music-grid">
        {Array.from({ length: count }).map((_, index) => (
          <div className="skeleton-card" key={index}>
            <div className="skeleton skeleton-artwork" />
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line short" />
          </div>
        ))}
      </div>
      <span className="sr-only">{message}</span>
    </div>
  );
}
