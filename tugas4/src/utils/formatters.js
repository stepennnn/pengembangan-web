export const ARTWORK_FALLBACK =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none">
      <rect width="400" height="400" fill="#f0f0f5"/>
      <circle cx="200" cy="200" r="96" fill="#e5e5ec"/>
      <path d="M236 140v92a28 28 0 1 1-16-25.3V170l-60 14v66a28 28 0 1 1-16-25.3v-64.7a11 11 0 0 1 8.5-10.7l72-16.8A11 11 0 0 1 236 140Z" fill="#a1a1aa"/>
    </svg>`
  );

export function getHighResArtwork(artworkUrl, size = 600) {
  if (!artworkUrl || typeof artworkUrl !== 'string') {
    return ARTWORK_FALLBACK;
  }
  return artworkUrl.replace(/100x100bb/i, `${size}x${size}bb`);
}

export function formatDuration(millis) {
  if (!Number.isFinite(millis) || millis <= 0) {
    return '--:--';
  }
  const totalSeconds = Math.floor(millis / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function formatSeconds(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatReleaseDate(dateString) {
  if (!dateString) return 'Tidak diketahui';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Tidak diketahui';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function getReleaseYear(dateString) {
  if (!dateString) return 0;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 0;
  return date.getFullYear();
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Selamat Pagi';
  if (hour >= 11 && hour < 15) return 'Selamat Siang';
  if (hour >= 15 && hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}
