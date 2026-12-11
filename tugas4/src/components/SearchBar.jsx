import { CloseIcon, SearchIcon } from './Icons';

export function SearchBar({
  value,
  onChange,
  onClear,
  onSubmit,
  placeholder = 'Cari judul lagu atau nama artis...',
  ariaLabel = 'Cari musik',
}) {
  const handleFormSubmit = (event) => {
    event.preventDefault();
    if (onSubmit) {
      onSubmit(value);
    }
  };

  return (
    <form className="search-bar" role="search" onSubmit={handleFormSubmit}>
      <span className="search-bar-icon">
        <SearchIcon size={17} />
      </span>
      <input
        type="search"
        className="search-bar-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value && (
        <button
          type="button"
          className="search-bar-clear"
          onClick={() => (onClear ? onClear() : onChange(''))}
          aria-label="Hapus pencarian"
        >
          <CloseIcon size={14} />
        </button>
      )}
    </form>
  );
}
