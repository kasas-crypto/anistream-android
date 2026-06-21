// AniStream Browse Page — Ink & Fire design
// Genre filters + search + paginated anime grid

import { useState, useEffect, useCallback } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import AnimeCard from '@/components/AnimeCard';
import {
  getTopAnime, searchAnime, getAnimeByGenre,
  ANIME_GENRES, type Anime
} from '@/lib/anime-api';

function SkeletonCard() {
  return (
    <div className="rounded-xl overflow-hidden" style={{ background: '#12121a' }}>
      <div className="h-64 skeleton-fire" />
      <div className="p-3 space-y-2">
        <div className="h-4 rounded skeleton-fire" />
        <div className="h-3 w-2/3 rounded skeleton-fire" />
      </div>
    </div>
  );
}

export default function Browse() {
  const [anime, setAnime] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [query, setQuery] = useState('');
  const [activeGenre, setActiveGenre] = useState<number | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const loadAnime = useCallback(async (p: number, q: string, genre: number | null) => {
    setLoading(true);
    try {
      let res;
      if (q.trim()) {
        res = await searchAnime(q, p);
      } else if (genre !== null) {
        res = await getAnimeByGenre(genre, p);
      } else {
        res = await getTopAnime(p);
      }
      if (p === 1) {
        setAnime(res.data);
      } else {
        setAnime(prev => [...prev, ...res.data]);
      }
      setHasMore(res.pagination?.has_next_page ?? false);
    } catch { /* silent */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    setPage(1);
    loadAnime(1, query, activeGenre);
  }, [query, activeGenre, loadAnime]);

  const handleSearch = (val: string) => {
    setSearchInput(val);
    const timer = setTimeout(() => {
      setQuery(val);
      setActiveGenre(null);
    }, 500);
    return () => clearTimeout(timer);
  };

  const handleGenre = (id: number | null) => {
    setActiveGenre(id);
    setQuery('');
    setSearchInput('');
    setPage(1);
  };

  const loadMore = () => {
    const next = page + 1;
    setPage(next);
    loadAnime(next, query, activeGenre);
  };

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
      <Navbar />

      {/* Header */}
      <div className="pt-24 pb-8" style={{ background: 'linear-gradient(to bottom, #0d0d16, #0a0a0f)' }}>
        <div className="container">
          <h1
            className="mb-2"
            style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 'clamp(2.5rem, 6vw, 4rem)', color: '#f0f0f8', letterSpacing: '0.05em' }}
          >
            Browse Anime
          </h1>
          <p style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif', fontSize: '0.95rem' }}>
            Thousands of series. Zero cost. One ad per episode.
          </p>
        </div>
      </div>

      <div className="container pb-16">
        {/* Search + Filter Bar */}
        <div className="flex items-center gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#8888aa' }} />
            <input
              value={searchInput}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search anime titles..."
              className="w-full h-11 pl-10 pr-4 rounded-xl text-sm outline-none"
              style={{
                background: '#12121a',
                border: '1px solid rgba(255,255,255,0.08)',
                color: '#f0f0f8',
                fontFamily: 'Nunito, sans-serif',
              }}
            />
            {searchInput && (
              <button
                onClick={() => { setSearchInput(''); setQuery(''); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="h-11 px-4 rounded-xl flex items-center gap-2 text-sm font-semibold transition-colors"
            style={{
              background: showFilters ? 'linear-gradient(135deg, #e63946, #f4a261)' : '#12121a',
              border: '1px solid rgba(255,255,255,0.08)',
              color: showFilters ? 'white' : '#f0f0f8',
              fontFamily: 'Nunito, sans-serif',
            }}
          >
            <SlidersHorizontal size={16} />
            Genres
          </button>
        </div>

        {/* Genre Filters */}
        {showFilters && (
          <div className="flex flex-wrap gap-2 mb-8 animate-slide-up">
            <button
              onClick={() => handleGenre(null)}
              className="px-4 py-2 rounded-full text-sm font-semibold transition-all"
              style={{
                background: activeGenre === null ? 'linear-gradient(135deg, #e63946, #f4a261)' : 'rgba(255,255,255,0.06)',
                color: activeGenre === null ? 'white' : '#8888aa',
                fontFamily: 'Nunito, sans-serif',
                border: '1px solid transparent',
              }}
            >
              All
            </button>
            {ANIME_GENRES.map(genre => (
              <button
                key={genre.id}
                onClick={() => handleGenre(genre.id)}
                className="px-4 py-2 rounded-full text-sm font-semibold transition-all"
                style={{
                  background: activeGenre === genre.id ? 'linear-gradient(135deg, #e63946, #f4a261)' : 'rgba(255,255,255,0.06)',
                  color: activeGenre === genre.id ? 'white' : '#8888aa',
                  fontFamily: 'Nunito, sans-serif',
                  border: '1px solid transparent',
                }}
              >
                {genre.name}
              </button>
            ))}
          </div>
        )}

        {/* Active filter indicator */}
        {(query || activeGenre !== null) && (
          <div className="flex items-center gap-2 mb-6">
            <span className="text-sm" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
              Showing results for:
            </span>
            <span
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
              style={{ background: 'rgba(230,57,70,0.15)', border: '1px solid rgba(230,57,70,0.3)', color: '#e63946', fontFamily: 'Nunito, sans-serif' }}
            >
              {query || ANIME_GENRES.find(g => g.id === activeGenre)?.name}
              <button onClick={() => { setQuery(''); setSearchInput(''); setActiveGenre(null); }}>
                <X size={12} />
              </button>
            </span>
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {anime.map((a, i) => (
            <AnimeCard key={`${a.mal_id}-${i}`} anime={a} index={i % 20} />
          ))}
          {loading && Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={`sk-${i}`} />)}
        </div>

        {/* Empty state */}
        {!loading && anime.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="text-6xl">🔍</div>
            <h3 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '2rem', color: '#f0f0f8' }}>
              No Results Found
            </h3>
            <p style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
              Try a different search term or genre.
            </p>
          </div>
        )}

        {/* Load More */}
        {!loading && hasMore && anime.length > 0 && (
          <div className="flex justify-center mt-12">
            <button
              onClick={loadMore}
              className="btn-fire px-8 py-3 rounded-xl font-bold text-base"
              style={{ fontFamily: 'Nunito, sans-serif' }}
            >
              Load More
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
