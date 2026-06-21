// AniStream AnimeDetail Page — Ink & Fire design
// Full anime info + episodes list + recommendations

import { useState, useEffect } from 'react';
import { Link, useParams } from 'wouter';
import { Play, Star, Calendar, Tv, Clock, ChevronLeft, ChevronRight, Heart, Bookmark } from 'lucide-react';
import Navbar from '@/components/Navbar';
import AnimeCard from '@/components/AnimeCard';
import WatchlistModal from '@/components/WatchlistModal';
import { useWatchlist } from '@/hooks/useWatchlist';
import {
  getAnimeById, getAnimeEpisodes, getAnimeRecommendations,
  getDisplayTitle, getImageUrl,
  type Anime, type AnimeEpisode
} from '@/lib/anime-api';

export default function AnimeDetail() {
  const params = useParams<{ id: string }>();
  const animeId = parseInt(params.id || '0');

  const [anime, setAnime] = useState<Anime | null>(null);
  const [episodes, setEpisodes] = useState<AnimeEpisode[]>([]);
  const [recommendations, setRecommendations] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [episodePage, setEpisodePage] = useState(1);
  const [hasMoreEps, setHasMoreEps] = useState(false);
  const [activeTab, setActiveTab] = useState<'episodes' | 'info'>('episodes');
  const [showWatchlistModal, setShowWatchlistModal] = useState(false);
  const { addToWatchlist, removeFromWatchlist, toggleFavorite, isInWatchlist, isFavorite } = useWatchlist();

  useEffect(() => {
    if (!animeId) return;
    let cancelled = false;
    setLoading(true);
    setEpisodes([]);
    setEpisodePage(1);

    async function load() {
      try {
        const [animeRes, epsRes] = await Promise.all([
          getAnimeById(animeId),
          getAnimeEpisodes(animeId, 1),
        ]);
        if (cancelled) return;
        setAnime(animeRes.data);
        setEpisodes(epsRes.data);
        setHasMoreEps(epsRes.pagination?.has_next_page ?? false);

        // Load recommendations with slight delay to avoid rate limit
        setTimeout(async () => {
          try {
            const recRes = await getAnimeRecommendations(animeId);
            if (!cancelled) {
              setRecommendations(recRes.data.slice(0, 12).map(r => r.entry));
            }
          } catch { /* silent */ }
        }, 600);
      } catch { /* silent */ }
      setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, [animeId]);

  const loadMoreEps = async () => {
    const next = episodePage + 1;
    try {
      const res = await getAnimeEpisodes(animeId, next);
      setEpisodes(prev => [...prev, ...res.data]);
      setHasMoreEps(res.pagination?.has_next_page ?? false);
      setEpisodePage(next);
    } catch { /* silent */ }
  };

  if (loading) {
    return (
      <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
        <Navbar />
        <div className="pt-24 container">
          <div className="flex gap-8">
            <div className="w-64 h-96 rounded-2xl skeleton-fire shrink-0" />
            <div className="flex-1 space-y-4 pt-4">
              <div className="h-12 w-3/4 rounded skeleton-fire" />
              <div className="h-6 w-1/3 rounded skeleton-fire" />
              <div className="h-32 rounded skeleton-fire" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0f' }}>
        <Navbar />
        <div className="text-center">
          <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '2rem', color: '#f0f0f8' }}>Anime Not Found</h2>
          <Link href="/browse" className="text-sm mt-4 block" style={{ color: '#e63946' }}>← Back to Browse</Link>
        </div>
      </div>
    );
  }

  const title = getDisplayTitle(anime);
  const coverImg = getImageUrl(anime, 'large');

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
      <Navbar />

      {/* ── Hero Banner ── */}
      <div className="relative pt-16" style={{ minHeight: '420px' }}>
        {/* Blurred background */}
        <div className="absolute inset-0 overflow-hidden">
          <img src={coverImg} alt="" className="w-full h-full object-cover scale-110 blur-2xl" style={{ opacity: 0.2 }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(10,10,15,0.6) 0%, rgba(10,10,15,1) 100%)' }} />
        </div>

        <div className="relative z-10 container py-12">
          {/* Back link */}
          <Link href="/browse" className="inline-flex items-center gap-1 text-sm mb-8 hover:opacity-80 transition-opacity"
            style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
            <ChevronLeft size={16} /> Back to Browse
          </Link>

          <div className="flex flex-col md:flex-row gap-8">
            {/* Poster */}
            <div className="shrink-0">
              <div className="relative w-48 md:w-56 rounded-2xl overflow-hidden shadow-2xl"
                style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 40px rgba(230,57,70,0.15)' }}>
                <img src={coverImg} alt={title} className="w-full aspect-[2/3] object-cover" />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              {/* Genres */}
              <div className="flex flex-wrap gap-2 mb-3">
                {anime.genres?.slice(0, 4).map(g => (
                  <span key={g.mal_id} className="text-xs px-3 py-1 rounded-full font-semibold"
                    style={{ background: 'rgba(230,57,70,0.12)', border: '1px solid rgba(230,57,70,0.25)', color: '#e63946', fontFamily: 'Nunito, sans-serif' }}>
                    {g.name}
                  </span>
                ))}
              </div>

              <h1 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 'clamp(2rem, 5vw, 3.5rem)', color: '#f0f0f8', letterSpacing: '0.03em', lineHeight: 1 }}>
                {title}
              </h1>
              {anime.title !== title && (
                <p className="mt-1 text-sm" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>{anime.title}</p>
              )}

              {/* Stats row */}
              <div className="flex flex-wrap items-center gap-4 mt-4 mb-6">
                {anime.score && (
                  <div className="flex items-center gap-1.5">
                    <Star size={16} fill="#f4a261" color="#f4a261" />
                    <span className="font-bold text-base" style={{ color: '#f4a261', fontFamily: 'Nunito, sans-serif' }}>{anime.score}</span>
                  </div>
                )}
                {anime.year && (
                  <div className="flex items-center gap-1.5" style={{ color: '#8888aa' }}>
                    <Calendar size={14} />
                    <span className="text-sm" style={{ fontFamily: 'Nunito, sans-serif' }}>{anime.year}</span>
                  </div>
                )}
                {anime.episodes && (
                  <div className="flex items-center gap-1.5" style={{ color: '#8888aa' }}>
                    <Tv size={14} />
                    <span className="text-sm" style={{ fontFamily: 'Nunito, sans-serif' }}>{anime.episodes} Episodes</span>
                  </div>
                )}
                {anime.duration && (
                  <div className="flex items-center gap-1.5" style={{ color: '#8888aa' }}>
                    <Clock size={14} />
                    <span className="text-sm" style={{ fontFamily: 'Nunito, sans-serif' }}>{anime.duration}</span>
                  </div>
                )}
                <span
                  className="text-xs px-2 py-0.5 rounded font-semibold"
                  style={{
                    background: anime.status === 'Currently Airing' ? 'rgba(74,222,128,0.15)' : 'rgba(255,255,255,0.08)',
                    color: anime.status === 'Currently Airing' ? '#4ade80' : '#8888aa',
                    fontFamily: 'Nunito, sans-serif',
                  }}
                >
                  {anime.status}
                </span>
              </div>

              {/* Synopsis */}
              {anime.synopsis && (
                <p className="text-sm leading-relaxed mb-6 max-w-2xl"
                  style={{ color: 'rgba(240,240,248,0.7)', fontFamily: 'Nunito, sans-serif' }}>
                  {anime.synopsis.replace('[Written by MAL Rewrite]', '').trim()}
                </p>
              )}

              {/* Studios */}
              {anime.studios?.length > 0 && (
                <p className="text-xs mb-6" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
                  Studio: <span style={{ color: '#f0f0f8' }}>{anime.studios.map(s => s.name).join(', ')}</span>
                </p>
              )}

              {/* Buttons */}
              <div className="flex items-center gap-3">
                {episodes.length > 0 && (
                  <Link href={`/watch/${anime.mal_id}/1`}>
                    <button className="btn-fire flex items-center gap-2 px-8 py-3 rounded-xl text-base font-bold"
                      style={{ fontFamily: 'Nunito, sans-serif' }}>
                      <Play size={18} fill="white" />
                      Watch Episode 1
                    </button>
                  </Link>
                )}
                <button
                  onClick={() => setShowWatchlistModal(true)}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl text-base font-bold transition-all"
                  style={{
                    background: isInWatchlist(anime.mal_id) ? 'rgba(230,57,70,0.15)' : 'rgba(255,255,255,0.06)',
                    border: isInWatchlist(anime.mal_id) ? '1px solid rgba(230,57,70,0.3)' : '1px solid rgba(255,255,255,0.08)',
                    color: isInWatchlist(anime.mal_id) ? '#e63946' : '#f0f0f8',
                    fontFamily: 'Nunito, sans-serif',
                  }}
                >
                  {isFavorite(anime.mal_id) ? (
                    <Heart size={18} fill="#e63946" color="#e63946" />
                  ) : isInWatchlist(anime.mal_id) ? (
                    <Bookmark size={18} />
                  ) : (
                    <Bookmark size={18} />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="container">
        <div className="flex gap-1 mb-8 mt-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          {(['episodes', 'info'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-6 py-3 text-sm font-bold capitalize transition-colors relative"
              style={{
                fontFamily: 'Nunito, sans-serif',
                color: activeTab === tab ? '#f0f0f8' : '#8888aa',
              }}
            >
              {tab === 'episodes' ? `Episodes${episodes.length > 0 ? ` (${anime.episodes || episodes.length})` : ''}` : 'More Info'}
              {activeTab === tab && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                  style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)' }} />
              )}
            </button>
          ))}
        </div>

        {/* Episodes Tab */}
        {activeTab === 'episodes' && (
          <div className="mb-16">
            {episodes.length === 0 ? (
              <div className="py-12 text-center">
                <p style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
                  Episode list not available. Watch from Episode 1 below.
                </p>
                <Link href={`/watch/${anime.mal_id}/1`} className="mt-4 inline-block">
                  <button className="btn-fire flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm"
                    style={{ fontFamily: 'Nunito, sans-serif' }}>
                    <Play size={16} fill="white" />
                    Watch Episode 1
                  </button>
                </Link>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-2">
                  {episodes.map((ep, i) => (
                    <Link key={ep.mal_id} href={`/watch/${anime.mal_id}/${ep.mal_id}`}>
                      <div
                        className="episode-row flex items-center gap-4 p-4 rounded-xl cursor-pointer"
                        style={{ background: '#12121a', border: '1px solid rgba(255,255,255,0.05)' }}
                      >
                        {/* Ep number */}
                        <div
                          className="w-12 h-12 rounded-lg flex items-center justify-center shrink-0 font-bold text-lg"
                          style={{
                            background: 'linear-gradient(135deg, rgba(230,57,70,0.15), rgba(244,162,97,0.15))',
                            border: '1px solid rgba(230,57,70,0.2)',
                            fontFamily: 'Bebas Neue, sans-serif',
                            color: '#e63946',
                            letterSpacing: '0.05em',
                          }}
                        >
                          {ep.mal_id}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm truncate" style={{ color: '#f0f0f8', fontFamily: 'Nunito, sans-serif' }}>
                            {ep.title || `Episode ${ep.mal_id}`}
                          </p>
                          {ep.title_romanji && ep.title_romanji !== ep.title && (
                            <p className="text-xs truncate" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
                              {ep.title_romanji}
                            </p>
                          )}
                        </div>

                        {/* Badges */}
                        <div className="flex items-center gap-2 shrink-0">
                          {ep.filler && (
                            <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.06)', color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
                              Filler
                            </span>
                          )}
                          {ep.score && (
                            <span className="text-xs font-bold" style={{ color: '#f4a261', fontFamily: 'Nunito, sans-serif' }}>
                              ★ {ep.score}
                            </span>
                          )}
                          <div className="w-8 h-8 rounded-full flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)' }}>
                            <Play size={12} fill="white" color="white" className="ml-0.5" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {hasMoreEps && (
                  <div className="flex justify-center mt-6">
                    <button onClick={loadMoreEps}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold"
                      style={{ background: 'rgba(255,255,255,0.06)', color: '#f0f0f8', fontFamily: 'Nunito, sans-serif' }}>
                      Load More Episodes <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Info Tab */}
        {activeTab === 'info' && (
          <div className="mb-16 max-w-2xl">
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Type', value: anime.type },
                { label: 'Status', value: anime.status },
                { label: 'Episodes', value: anime.episodes?.toString() },
                { label: 'Duration', value: anime.duration },
                { label: 'Year', value: anime.year?.toString() },
                { label: 'Season', value: anime.season ? `${anime.season} ${anime.year}` : undefined },
                { label: 'Rating', value: anime.rating },
                { label: 'Rank', value: anime.rank ? `#${anime.rank}` : undefined },
                { label: 'Popularity', value: anime.popularity ? `#${anime.popularity}` : undefined },
                { label: 'Studios', value: anime.studios?.map(s => s.name).join(', ') },
              ].filter(item => item.value).map(item => (
                <div key={item.label} className="p-4 rounded-xl" style={{ background: '#12121a', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <p className="text-xs uppercase tracking-widest mb-1" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>{item.label}</p>
                  <p className="text-sm font-semibold" style={{ color: '#f0f0f8', fontFamily: 'Nunito, sans-serif' }}>{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Recommendations ── */}
        {recommendations.length > 0 && (
          <div className="mb-16">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-1 h-8 rounded-full" style={{ background: 'linear-gradient(to bottom, #e63946, #f4a261)' }} />
              <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.75rem', color: '#f0f0f8', letterSpacing: '0.05em' }}>
                You May Also Like
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {recommendations.map((rec, i) => (
                <AnimeCard key={rec.mal_id} anime={rec} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Watchlist Modal */}
      {showWatchlistModal && (
        <WatchlistModal
          anime={anime}
          isInWatchlist={isInWatchlist(anime.mal_id)}
          isFavorite={isFavorite(anime.mal_id)}
          onAddToWatchlist={(isFav) => {
            addToWatchlist(anime, isFav);
            setShowWatchlistModal(false);
          }}
          onRemoveFromWatchlist={() => {
            removeFromWatchlist(anime.mal_id);
            setShowWatchlistModal(false);
          }}
          onToggleFavorite={() => toggleFavorite(anime.mal_id)}
          onClose={() => setShowWatchlistModal(false)}
        />
      )}
    </div>
  );
}
