import { getHighResArtwork, getReleaseYear } from '../utils/formatters';

const ITUNES_SEARCH_ENDPOINT = 'https://itunes.apple.com/search';
const ITUNES_LOOKUP_ENDPOINT = 'https://itunes.apple.com/lookup';

const CACHE_TTL_MS = 5 * 60 * 1000;
const responseCache = new Map();

export const FEATURED_GENRES = [
  { id: 'Pop', label: 'Pop', query: 'pop hits', accent: '#fa243c' },
  { id: 'Indonesian Pop', label: 'Pop Indonesia', query: 'hindia tulus', accent: '#e11d48' },
  { id: 'Alternative', label: 'Alternative', query: 'alternative indie', accent: '#db2777' },
  { id: 'Rock', label: 'Rock', query: 'rock classics', accent: '#be123c' },
  { id: 'R&B/Soul', label: 'R&B / Soul', query: 'r&b soul', accent: '#9333ea' },
  { id: 'Hip-Hop/Rap', label: 'Hip-Hop', query: 'hip hop', accent: '#2563eb' },
  { id: 'Jazz', label: 'Jazz', query: 'jazz', accent: '#0d9488' },
  { id: 'Electronic', label: 'Electronic', query: 'electronic', accent: '#4f46e5' },
];

export function normalizeTrack(item) {
  if (!item || !item.trackId) return null;

  return {
    trackId: Number(item.trackId),
    trackName: item.trackName || 'Judul Tidak Diketahui',
    artistName: item.artistName || 'Artis Tidak Diketahui',
    collectionName: item.collectionName || 'Single',
    collectionId: item.collectionId ? Number(item.collectionId) : null,
    artworkUrl100: item.artworkUrl100 || '',
    artworkUrl: getHighResArtwork(item.artworkUrl100, 600),
    artworkSmall: getHighResArtwork(item.artworkUrl100, 200),
    previewUrl: item.previewUrl || null,
    trackTimeMillis: Number(item.trackTimeMillis) || 0,
    primaryGenreName: item.primaryGenreName || 'Lainnya',
    releaseDate: item.releaseDate || '',
    releaseYear: getReleaseYear(item.releaseDate),
    trackViewUrl: item.trackViewUrl || item.collectionViewUrl || 'https://music.apple.com/',
    collectionViewUrl: item.collectionViewUrl || item.trackViewUrl || 'https://music.apple.com/',
    artistViewUrl: item.artistViewUrl || 'https://music.apple.com/',
    country: item.country || 'IDN',
  };
}

function getFromCache(key) {
  const cached = responseCache.get(key);
  if (!cached) return null;
  if (Date.now() - cached.timestamp > CACHE_TTL_MS) {
    responseCache.delete(key);
    return null;
  }
  return cached.data;
}

function setInCache(key, data) {
  responseCache.set(key, { data, timestamp: Date.now() });
}

async function fetchJson(url, { signal } = {}) {
  const cached = getFromCache(url);
  if (cached) {
    return cached;
  }

  let response;
  try {
    response = await fetch(url, {
      method: 'GET',
      signal,
      headers: {
        Accept: 'application/json',
      },
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    throw new Error(
      'Tidak dapat terhubung ke Apple iTunes API. Periksa koneksi internet Anda lalu coba lagi.'
    );
  }

  if (!response.ok) {
    throw new Error(
      `Permintaan ke Apple iTunes API gagal (HTTP ${response.status}). Silakan coba beberapa saat lagi.`
    );
  }

  const data = await response.json();
  setInCache(url, data);
  return data;
}

/**
 * Mencari lagu melalui Apple iTunes Search API.
 */
export async function searchMusic({
  term,
  limit = 40,
  country = 'id',
  signal,
} = {}) {
  const cleanedTerm = (term || '').trim();
  if (!cleanedTerm) {
    return [];
  }

  const params = new URLSearchParams({
    term: cleanedTerm,
    entity: 'song',
    media: 'music',
    limit: String(limit),
    country,
  });

  const url = `${ITUNES_SEARCH_ENDPOINT}?${params.toString()}`;
  const data = await fetchJson(url, { signal });

  const results = Array.isArray(data?.results) ? data.results : [];
  const seen = new Set();
  const normalized = [];

  for (const item of results) {
    const track = normalizeTrack(item);
    if (track && !seen.has(track.trackId)) {
      seen.add(track.trackId);
      normalized.push(track);
    }
  }

  return normalized;
}

/**
 * Mengambil detail satu lagu berdasarkan trackId menggunakan iTunes Lookup API.
 */
export async function getMusicById(trackId, { country = 'id', signal } = {}) {
  if (!trackId) {
    throw new Error('ID lagu tidak valid.');
  }

  const params = new URLSearchParams({
    id: String(trackId),
    country,
    entity: 'song',
  });

  const url = `${ITUNES_LOOKUP_ENDPOINT}?${params.toString()}`;
  const data = await fetchJson(url, { signal });

  const results = Array.isArray(data?.results) ? data.results : [];
  const match =
    results.find((item) => String(item.trackId) === String(trackId)) ||
    results.find((item) => item.wrapperType === 'track' && item.trackId);

  if (!match) {
    // Fallback lookup tanpa parameter country bila lagu hanya terdaftar di storefront US
    if (country !== 'us') {
      return getMusicById(trackId, { country: 'us', signal });
    }
    return null;
  }

  return normalizeTrack(match);
}

/**
 * Mengambil koleksi katalog untuk halaman Home (rekomendasi, populer, album)
 * secara hemat request dari Apple iTunes Search API.
 */
export async function getHomeCatalog({ signal } = {}) {
  const [recommendedRaw, popularRaw] = await Promise.all([
    searchMusic({ term: 'hindia', limit: 16, country: 'id', signal }),
    searchMusic({ term: 'tulus', limit: 16, country: 'id', signal }),
  ]);

  const recommended = recommendedRaw.slice(0, 8);
  const popular = popularRaw.slice(0, 8);

  // Kumpulkan koleksi album unik dari hasil API
  const albumMap = new Map();
  for (const track of [...recommendedRaw, ...popularRaw]) {
    if (!track.collectionName) continue;
    const albumKey = `${track.collectionId || track.collectionName}::${track.artistName}`;
    if (!albumMap.has(albumKey)) {
      albumMap.set(albumKey, {
        collectionId: track.collectionId || track.trackId,
        collectionName: track.collectionName,
        artistName: track.artistName,
        artworkUrl: track.artworkUrl,
        primaryGenreName: track.primaryGenreName,
        releaseYear: track.releaseYear,
        collectionViewUrl: track.collectionViewUrl,
        sampleTrack: track,
      });
    }
  }

  const albums = Array.from(albumMap.values()).slice(0, 8);

  return {
    heroTrack: recommended[0] || popular[0] || null,
    recommended,
    popular,
    albums,
  };
}
