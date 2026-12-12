/**
 * Generic function untuk mengambil data bertipe T dari localStorage.
 * Jika data tidak ditemukan atau gagal di-parse, mengembalikan fallback.
 */
export function getFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw: string | null = window.localStorage.getItem(key);
    if (raw === null) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Generic function untuk menyimpan data bertipe T ke localStorage.
 * Mengembalikan boolean untuk menandakan keberhasilan penyimpanan.
 */
export function saveToStorage<T>(key: string, value: T): boolean {
  try {
    const serialized: string = JSON.stringify(value);
    window.localStorage.setItem(key, serialized);
    return true;
  } catch {
    return false;
  }
}

/**
 * Generic helper untuk menyaring array item bertipe T berdasarkan predikat.
 */
export function filterItems<T>(
  items: readonly T[],
  predicate: (item: T) => boolean
): T[] {
  return items.filter(predicate);
}
