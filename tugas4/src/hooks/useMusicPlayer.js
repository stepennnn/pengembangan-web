import { useContext } from 'react';
import { MusicContext } from '../context/MusicContext';

export function useMusicPlayer() {
  const context = useContext(MusicContext);
  if (!context) {
    throw new Error('useMusicPlayer harus digunakan di dalam MusicProvider.');
  }
  return context;
}
