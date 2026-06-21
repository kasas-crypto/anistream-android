// AniStream Watchlist Page — Ink & Fire design
// Manage saved anime with tabs, sorting, and genre filtering

import { useState, useMemo } from 'react';
import { Link } from 'wouter';
import { Heart, Trash2, Play, BookmarkX, Bookmark, ChevronLeft, ChevronDown, Search, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useWatchlist } from '@/hooks/useWatchlist';
import { getDisplayTitle, getImageUrl } from '@/lib/anime-api';
import { toast } from 'sonner';

type TabType = 'all' | 'favorites' | 'watching';
type SortBy = 'added' | 'score' | 'progress' | 'title';
type FilterGenre = string | null;

export default function WatchlistPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [sortBy, setSortBy] = useState<SortBy>('added');
  const [filterGenre, setFilterGenre] = useState<FilterGenre>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const { watchlist, continueWatching, favorites, removeFromWatchlist, toggleFavorite } = useWatchlist();

  const tabs: { id: TabType; label: string; icon: React.ReactNode; count: number }[] = [
    { id: 'all', label: 'All Saved', icon: <Bookmark size={16} />, count: watchlist.length },
    { id: 'favorites', label: 'Favorites', icon: <Heart size={16} />, count: favorites.length },
    { id: 'watching', label: 'Watching', icon: <Play size={16} />, count: continueWatching.length },
  ];

  const getTabContent = () => {
    switch (activeTab) {
      case 'all':
        return watchlist;
      case 'favorites':
        return favorites;
      case 'watching':
        return continueWatching
          .map(p => watchlist.find(w => w.animeId === p.animeId))
          .filter(Boolean) as typeof watchlist;
      default:
        return [];
    }
  };

  // Get all unique genres from current tab
  const allGenres = useMemo(() => {
    const genres = new Set<string>();
    getTabContent().forEach(item => {
      const anime = 'anime' in item ? item.anime : item;
      anime.genres?.forEach(g => genres.add(g.name));
    });
    return Array.from(genres).sort();
  }, [activeTab, watchlist, favorites, continueWatching]);

  // Filter and sort content
  const filteredAndSorted = useMemo(() => {
    let result = getTabContent();

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(item => {
        const anime = 'anime' in item ? item.anime : item;
        const title = getDisplayTitle(anime).toLowerCase();
        return title.includes(query);
      });
    }

    // Apply genre filter
    if (filterGenre) {
      result = result.filter(item => {
        const anime = 'anime' in item ? item.anime : item;
        return anime.genres?.some(g => g.name === filterGenre);
      });
    }

    // Apply sorting
    result = [...result].sort((a, b) => {
      const animeA = 'anime' in a ? a.anime : a;
      const animeB = 'anime' in b ? b.anime : b;

      switch (sortBy) {
        case 'score':
          return (animeB.score || 0) - (animeA.score || 0);
        case 'title':
          return (animeA.title || '').localeCompare(animeB.title || '');
        case 'progress': {
          const progressA = continueWatching.find(p => p.animeId === animeA.mal_id)?.episodeNum || 0;
          const progressB = continueWatching.find(p => p.animeId === animeB.mal_id)?.episodeNum || 0;
          return progressB - progressA;
        }
        case 'added':
        default:
          return 0; // Keep original order
      }
    });

    return result;
  }, [activeTab, watchlist, favorites, continueWatching, sortBy, filterGenre, searchQuery]);

  const tabContent = filteredAndSorted;
  const isEmpty = tabContent.length === 0;
  const hasFilters = filterGenre !== null || sortBy !== 'added' || searchQuery.trim() !== '';

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
      <Navbar />

      <div className="container pt-8 pb-16">
        {/* Header */}
        <div className="mb-8">
          <Link href="/">
            <button className="flex items-center gap-1.5 text-sm font-semibold mb-4 transition-colors hover:opacity-70"
              style={{ color: '#e63946', fontFamily: 'Nunito, sans-serif' }}>
              <ChevronLeft size={16} /> Back
            </button>
          </Link>
          <h1 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '3rem', color: '#f0f0f8', letterSpacing: '0.05em' }}>
            My Watchlist
          </h1>
          <p className="mt-2 text-sm" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
            {watchlist.length} anime saved · {continueWatching.length} currently watching
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#8888aa' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search anime by title..."
              className="w-full pl-10 pr-10 py-2.5 rounded-lg text-sm outline-none"
              style={{
                background: 'rgba(26,26,38,0.95)',
                border: '1px solid rgba(230,57,70,0.3)',
                color: '#f0f0f8',
                fontFamily: 'Nunito, sans-serif',
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-70 transition-opacity"
                style={{ color: '#8888aa' }}
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* Tabs + Controls */}
        <div className="mb-8">
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold whitespace-nowrap transition-all"
                style={{
                  background: activeTab === tab.id
                    ? 'linear-gradient(135deg, rgba(230,57,70,0.15), rgba(244,162,97,0.1))'
                    : 'transparent',
                  border: activeTab === tab.id
                    ? '1px solid rgba(230,57,70,0.3)'
                    : '1px solid rgba(255,255,255,0.06)',
                  color: activeTab === tab.id ? '#e63946' : '#8888aa',
                  fontFamily: 'Nunito, sans-serif',
                }}
              >
                {tab.icon}
                {tab.label}
                <span className="ml-1 px-2 py-0.5 rounded text-xs font-bold"
                  style={{
                    background: activeTab === tab.id ? 'rgba(230,57,70,0.2)' : 'rgba(255,255,255,0.08)',
                    color: activeTab === tab.id ? '#e63946' : '#8888aa',
                  }}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Sort & Filter Controls */}
          {!isEmpty && (
            <div className="flex gap-3 mt-6 flex-wrap">
              {/* Sort Dropdown */}
              <div className="relative">
                <button
                  onClick={() => { setShowSortMenu(!showSortMenu); setShowFilterMenu(false); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#f0f0f8',
                    fontFamily: 'Nunito, sans-serif',
                  }}
                >
                  Sort: {sortBy === 'added' && 'Recently Added'}
                  {sortBy === 'score' && 'Highest Score'}
                  {sortBy === 'progress' && 'Episode Progress'}
                  {sortBy === 'title' && 'Title (A-Z)'}
                  <ChevronDown size={14} />
                </button>
                {showSortMenu && (
                  <div
                    className="absolute top-12 left-0 w-48 rounded-lg overflow-hidden shadow-2xl z-40"
                    style={{ background: '#12121a', border: '1px solid rgba(230,57,70,0.2)' }}
                  >
                    {[
                      { id: 'added' as SortBy, label: 'Recently Added' },
                      { id: 'score' as SortBy, label: 'Highest Score' },
                      { id: 'progress' as SortBy, label: 'Episode Progress' },
                      { id: 'title' as SortBy, label: 'Title (A-Z)' },
                    ].map(option => (
                      <button
                        key={option.id}
                        onClick={() => { setSortBy(option.id); setShowSortMenu(false); }}
                        className="w-full text-left px-4 py-2.5 text-sm font-semibold hover:bg-white/5 transition-colors"
                        style={{
                          color: sortBy === option.id ? '#e63946' : '#f0f0f8',
                          background: sortBy === option.id ? 'rgba(230,57,70,0.1)' : 'transparent',
                          fontFamily: 'Nunito, sans-serif',
                        }}
                      >
                        ✓ {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Genre Filter Dropdown */}
              {allGenres.length > 0 && (
                <div className="relative">
                  <button
                    onClick={() => { setShowFilterMenu(!showFilterMenu); setShowSortMenu(false); }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all"
                    style={{
                      background: filterGenre ? 'rgba(230,57,70,0.15)' : 'rgba(255,255,255,0.06)',
                      border: filterGenre ? '1px solid rgba(230,57,70,0.3)' : '1px solid rgba(255,255,255,0.08)',
                      color: filterGenre ? '#e63946' : '#f0f0f8',
                      fontFamily: 'Nunito, sans-serif',
                    }}
                  >
                    Genre: {filterGenre || 'All'}
                    <ChevronDown size={14} />
                  </button>
                  {showFilterMenu && (
                    <div
                      className="absolute top-12 left-0 w-56 rounded-lg overflow-hidden shadow-2xl z-40 max-h-80 overflow-y-auto"
                      style={{ background: '#12121a', border: '1px solid rgba(230,57,70,0.2)' }}
                    >
                      <button
                        onClick={() => { setFilterGenre(null); setShowFilterMenu(false); }}
                        className="w-full text-left px-4 py-2.5 text-sm font-semibold hover:bg-white/5 transition-colors"
                        style={{
                          color: filterGenre === null ? '#e63946' : '#f0f0f8',
                          background: filterGenre === null ? 'rgba(230,57,70,0.1)' : 'transparent',
                          fontFamily: 'Nunito, sans-serif',
                        }}
                      >
                        ✓ All Genres
                      </button>
                      {allGenres.map(genre => (
                        <button
                          key={genre}
                          onClick={() => { setFilterGenre(genre); setShowFilterMenu(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm font-semibold hover:bg-white/5 transition-colors"
                          style={{
                            color: filterGenre === genre ? '#e63946' : '#f0f0f8',
                            background: filterGenre === genre ? 'rgba(230,57,70,0.1)' : 'transparent',
                            fontFamily: 'Nunito, sans-serif',
                          }}
                        >
                          ✓ {genre}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Results count */}
              <div className="ml-auto flex items-center text-sm" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
                {tabContent.length} {tabContent.length === 1 ? 'result' : 'results'}
              </div>
            </div>
          )}
        </div>

        {/* Empty State */}
        {isEmpty ? (
          <div className="py-16 text-center">
            <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ background: 'rgba(230,57,70,0.1)' }}>
              <BookmarkX size={32} style={{ color: '#e63946' }} />
            </div>
            <h3 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.5rem', color: '#f0f0f8', letterSpacing: '0.05em' }}>
              {hasFilters ? 'No Results Found' : (
                <>
                  {activeTab === 'all' && 'No Anime Saved Yet'}
                  {activeTab === 'favorites' && 'No Favorites Yet'}
                  {activeTab === 'watching' && 'Not Watching Anything'}
                </>
              )}
            </h3>
            <p className="mt-2 text-sm" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
              {hasFilters ? 'Try adjusting your filters or sorting options.' : (
                <>
                  {activeTab === 'all' && 'Start adding anime to your watchlist from the browse page or anime details.'}
                  {activeTab === 'favorites' && 'Mark anime as favorites to see them here.'}
                  {activeTab === 'watching' && 'Watch episodes to start tracking your progress.'}
                </>
              )}
            </p>
            {hasFilters ? (
              <button
                onClick={() => { setFilterGenre(null); setSortBy('added'); setSearchQuery(''); }}
                className="mt-6 px-4 py-2 rounded-lg text-sm font-bold transition-all"
                style={{
                  background: 'rgba(230,57,70,0.15)',
                  border: '1px solid rgba(230,57,70,0.3)',
                  color: '#e63946',
                  fontFamily: 'Nunito, sans-serif',
                }}
              >
                Clear All Filters
              </button>
            ) : (
              <Link href="/browse">
                <button className="btn-fire flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold mt-6 mx-auto"
                  style={{ fontFamily: 'Nunito, sans-serif' }}>
                  <Play size={16} /> Browse Anime
                </button>
              </Link>
            )}
          </div>
        ) : (
          /* Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {tabContent.map((item) => {
              const anime = 'anime' in item ? item.anime : item;
              const progress = continueWatching.find(p => p.animeId === anime.mal_id);
              const isFav = favorites.some(f => f.animeId === anime.mal_id);

              return (
                <div key={anime.mal_id} className="group relative">
                  {/* Card */}
                  <Link href={`/anime/${anime.mal_id}`}>
                    <div className="relative rounded-xl overflow-hidden cursor-pointer transition-transform hover:scale-105">
                      <img
                        src={getImageUrl(anime, 'small')}
                        alt={getDisplayTitle(anime)}
                        className="w-full aspect-[2/3] object-cover"
                      />
                      {/* Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-end justify-end p-3">
                        {progress && (
                          <div className="text-xs font-bold px-2 py-1 rounded mb-2" style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)', color: 'white', fontFamily: 'Nunito, sans-serif' }}>
                            Ep {progress.episodeNum}
                          </div>
                        )}
                        <div className="text-xs font-semibold" style={{ color: '#f0f0f8', fontFamily: 'Nunito, sans-serif' }}>
                          {anime.episodes} eps
                        </div>
                      </div>
                    </div>
                  </Link>

                  {/* Title */}
                  <p className="mt-2 text-xs font-semibold line-clamp-2" style={{ color: '#f0f0f8', fontFamily: 'Nunito, sans-serif' }}>
                    {getDisplayTitle(anime)}
                  </p>

                  {/* Meta */}
                  <div className="mt-1 flex items-center justify-between">
                    {anime.score && (
                      <span className="text-xs" style={{ color: '#f4a261', fontFamily: 'Nunito, sans-serif' }}>
                        ★ {anime.score}
                      </span>
                    )}
                    {anime.year && (
                      <span className="text-xs" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
                        {anime.year}
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        toggleFavorite(anime.mal_id);
                        toast.success(isFav ? 'Removed from favorites' : 'Added to favorites');
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-bold transition-all"
                      style={{
                        background: isFav ? 'linear-gradient(135deg, #e63946, #f4a261)' : 'rgba(255,255,255,0.06)',
                        color: isFav ? 'white' : '#f0f0f8',
                        border: isFav ? 'none' : '1px solid rgba(255,255,255,0.08)',
                        fontFamily: 'Nunito, sans-serif',
                      }}
                    >
                      <Heart size={12} fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        removeFromWatchlist(anime.mal_id);
                        toast.success('Removed from watchlist');
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-bold transition-all hover:bg-red-500/20"
                      style={{
                        background: 'rgba(239,68,68,0.08)',
                        color: '#ef4444',
                        border: '1px solid rgba(239,68,68,0.2)',
                        fontFamily: 'Nunito, sans-serif',
                      }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
