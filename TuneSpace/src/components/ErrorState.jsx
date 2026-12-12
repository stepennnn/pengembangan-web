export function ErrorState({
  title = 'Terjadi Kesalahan',
  message = 'Gagal mengambil data musik dari Apple iTunes API.',
  onRetry,
  actionLabel = 'Coba Lagi',
}) {
  return (
    <section className="state-box error-state" role="alert">
      <div className="state-icon" aria-hidden="true">
        !
      </div>
      <h2 className="state-title">{title}</h2>
      <p className="state-description">{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          {actionLabel}
        </button>
      )}
    </section>
  );
}
