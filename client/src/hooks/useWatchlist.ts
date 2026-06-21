// AniStream Watchlist Hook — localStorage-based favorites and progress tracking

import { useState, useEffect, useCallback } from 'react';
import { type Anime } from '@/lib/anime-api';

export interface WatchProgress {
  animeId: number;
  episodeNum: number;
  lastWatched: number; // timestamp
  title: string;
  coverUrl: string;
}

export interface WatchlistItem {
  animeId: number;
  anime: Anime;
  addedAt: number;
  isFavorite: boolean;
}

const WATCHLIST_KEY = 'anistream_watchlist';
const PROGRESS_KEY = 'anistream_progress';

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [progress, setProgress] = useState<WatchProgress[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedWatchlist = localStorage.getItem(WATCHLIST_KEY);
      const savedProgress = localStorage.getItem(PROGRESS_KEY);
      
      if (savedWatchlist) setWatchlist(JSON.parse(savedWatchlist));
      if (savedProgress) setProgress(JSON.parse(savedProgress));
    } catch (e) {
      console.error('Failed to load watchlist:', e);
    }
    setLoaded(true);
  }, []);

  // Save watchlist to localStorage whenever it changes
  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
      } catch (e) {
        console.error('Failed to save watchlist:', e);
      }
    }
  }, [watchlist, loaded]);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
      } catch (e) {
        console.error('Failed to save progress:', e);
      }
    }
  }, [progress, loaded]);

  const addToWatchlist = useCallback((anime: Anime, isFavorite = false) => {
    setWatchlist(prev => {
      const exists = prev.find(item => item.animeId === anime.mal_id);
      if (exists) {
        return prev.map(item =>
          item.animeId === anime.mal_id ? { ...item, isFavorite } : item
        );
      }
      return [
        ...prev,
        {
          animeId: anime.mal_id,
          anime,
          addedAt: Date.now(),
          isFavorite,
        },
      ];
    });
  }, []);

  const removeFromWatchlist = useCallback((animeId: number) => {
    setWatchlist(prev => prev.filter(item => item.animeId !== animeId));
    setProgress(prev => prev.filter(p => p.animeId !== animeId));
  }, []);

  const toggleFavorite = useCallback((animeId: number) => {
    setWatchlist(prev =>
      prev.map(item =>
        item.animeId === animeId ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  }, []);

  const updateProgress = useCallback((animeId: number, episodeNum: number, anime: Anime) => {
    setProgress(prev => {
      const exists = prev.find(p => p.animeId === animeId);
      const newProgress: WatchProgress = {
        animeId,
        episodeNum,
        lastWatched: Date.now(),
        title: anime.title_english || anime.title,
        coverUrl: anime.images?.webp?.small_image_url || anime.images?.jpg?.small_image_url || '',
      };

      if (exists) {
        return prev.map(p => (p.animeId === animeId ? newProgress : p));
      }
      return [...prev, newProgress];
    });

    // Auto-add to watchlist if not already there
    addToWatchlist(anime);
  }, [addToWatchlist]);

  const getProgress = useCallback((animeId: number) => {
    return progress.find(p => p.animeId === animeId);
  }, [progress]);

  const isInWatchlist = useCallback((animeId: number) => {
    return watchlist.some(item => item.animeId === animeId);
  }, [watchlist]);

  const isFavorite = useCallback((animeId: number) => {
    return watchlist.some(item => item.animeId === animeId && item.isFavorite);
  }, [watchlist]);

  // Get continue watching list sorted by most recent
  const continueWatching = progress
    .sort((a, b) => b.lastWatched - a.lastWatched)
    .slice(0, 12);

  // Get favorites sorted by date added
  const favorites = watchlist
    .filter(item => item.isFavorite)
    .sort((a, b) => b.addedAt - a.addedAt);

  return {
    watchlist,
    progress,
    loaded,
    addToWatchlist,
    removeFromWatchlist,
    toggleFavorite,
    updateProgress,
    getProgress,
    isInWatchlist,
    isFavorite,
    continueWatching,
    favorites,
  };
}
