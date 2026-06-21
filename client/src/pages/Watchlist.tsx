// AniStream Watchlist Page — Ink & Fire design
// Manage saved anime with tabs for All, Favorites, and Watching

import { useState } from 'react';
import { Link } from 'wouter';
import { Heart, Trash2, Play, BookmarkX, Bookmark, ChevronLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useWatchlist } from '@/hooks/useWatchlist';
import { getDisplayTitle, getImageUrl } from '@/lib/anime-api';
import { toast } from 'sonner';

type TabType = 'all' | 'favorites' | 'watching';

export default function WatchlistPage() {
  const [activeTab, setActiveTab] = useState<TabType>('all');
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

  const tabContent = getTabContent();
  const isEmpty = tabContent.length === 0;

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

        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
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

        {/* Empty State */}
        {isEmpty ? (
          <div className="py-16 text-center">
            <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center"
              style={{ background: 'rgba(230,57,70,0.1)' }}>
              <BookmarkX size={32} style={{ color: '#e63946' }} />
            </div>
            <h3 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.5rem', color: '#f0f0f8', letterSpacing: '0.05em' }}>
              {activeTab === 'all' && 'No Anime Saved Yet'}
              {activeTab === 'favorites' && 'No Favorites Yet'}
              {activeTab === 'watching' && 'Not Watching Anything'}
            </h3>
            <p className="mt-2 text-sm" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
              {activeTab === 'all' && 'Start adding anime to your watchlist from the browse page or anime details.'}
              {activeTab === 'favorites' && 'Mark anime as favorites to see them here.'}
              {activeTab === 'watching' && 'Watch episodes to start tracking your progress.'}
            </p>
            <Link href="/browse">
              <button className="btn-fire flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold mt-6 mx-auto"
                style={{ fontFamily: 'Nunito, sans-serif' }}>
                <Play size={16} /> Browse Anime
              </button>
            </Link>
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
