// AniStream Home Page — Ink & Fire design
// Hero banner + trending + seasonal + featured sections

import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import { Play, Info, ChevronRight, Flame, TrendingUp, Calendar, Clock } from 'lucide-react';
import Navbar from '@/components/Navbar';
import AnimeCard from '@/components/AnimeCard';
import { useWatchlist } from '@/hooks/useWatchlist';
import { getTopAnime, getSeasonalAnime, getDisplayTitle, getImageUrl, type Anime } from '@/lib/anime-api';

const HERO_BG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663780317423/9SW6yE9CPAdPmFhP4e23xb/hero-banner-ZAsYLfkBqVVUrwtVqb7sVv.webp';
const FEATURED_CARDS = [
  'https://d2xsxph8kpxj0f.cloudfront.net/310519663780317423/9SW6yE9CPAdPmFhP4e23xb/featured-card-1-UryyeyMxgzLp75Lc6ydsCM.webp',
  'https://d2xsxph8kpxj0f.cloudfront.net/310519663780317423/9SW6yE9CPAdPmFhP4e23xb/featured-card-2-Qb3zB5rAu5j3MKK8vxC3S2.webp',
  'https://d2xsxph8kpxj0f.cloudfront.net/310519663780317423/9SW6yE9CPAdPmFhP4e23xb/featured-card-3-bcgi89MpkmcjgchaPqGEor.webp',
];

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

function SectionHeader({ icon, title, href }: { icon: React.ReactNode; title: string; href: string }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <div className="w-1 h-8 rounded-full" style={{ background: 'linear-gradient(to bottom, #e63946, #f4a261)' }} />
        <div className="flex items-center gap-2">
          <span style={{ color: '#e63946' }}>{icon}</span>
          <h2 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.75rem', color: '#f0f0f8', letterSpacing: '0.05em' }}>
            {title}
          </h2>
        </div>
      </div>
      <Link href={href} className="flex items-center gap-1 text-sm font-semibold transition-colors hover:opacity-80"
        style={{ color: '#e63946', fontFamily: 'Nunito, sans-serif' }}>
        View All <ChevronRight size={16} />
      </Link>
    </div>
  );
}

export default function Home() {
  const [topAnime, setTopAnime] = useState<Anime[]>([]);
  const [seasonal, setSeasonal] = useState<Anime[]>([]);
  const [heroAnime, setHeroAnime] = useState<Anime | null>(null);
  const [loading, setLoading] = useState(true);
  const [heroIndex, setHeroIndex] = useState(0);
  const { continueWatching } = useWatchlist();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [topRes, seasonRes] = await Promise.all([
          getTopAnime(1),
          getSeasonalAnime(),
        ]);
        if (cancelled) return;
        setTopAnime(topRes.data.slice(0, 12));
        setSeasonal(seasonRes.data.slice(0, 12));
        setHeroAnime(topRes.data[0] || null);
      } catch { /* silent */ }
      setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  // Hero rotation
  useEffect(() => {
    if (topAnime.length < 3) return;
    const interval = setInterval(() => {
      setHeroIndex(i => (i + 1) % Math.min(5, topAnime.length));
    }, 6000);
    return () => clearInterval(interval);
  }, [topAnime]);

  const currentHero = topAnime[heroIndex] || heroAnime;

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
      <Navbar />

      {/* ── Hero Section ── */}
      <section className="relative w-full overflow-hidden" style={{ height: '100vh', minHeight: '600px', maxHeight: '900px' }}>
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src={currentHero ? getImageUrl(currentHero, 'large') : HERO_BG}
            alt="Hero"
            className="w-full h-full object-cover transition-opacity duration-1000"
            style={{ opacity: 0.35 }}
          />
          <img
            src={HERO_BG}
            alt="Hero overlay"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 0.25, mixBlendMode: 'overlay' }}
          />
          {/* Gradient overlays */}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(10,10,15,0.95) 40%, rgba(10,10,15,0.3) 100%)' }} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(10,10,15,1) 0%, transparent 60%)' }} />
        </div>

        {/* Hero content */}
        <div className="relative z-10 container h-full flex flex-col justify-center pt-16">
          <div className="max-w-2xl">
            {/* Tag */}
            <div className="flex items-center gap-2 mb-4 animate-slide-up" style={{ animationDelay: '0ms', animationFillMode: 'both' }}>
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest"
                style={{ background: 'rgba(230,57,70,0.15)', border: '1px solid rgba(230,57,70,0.4)', color: '#e63946', fontFamily: 'Nunito, sans-serif' }}>
                <Flame size={12} />
                #1 Trending
              </div>
            </div>

            {/* Title */}
            <h1
              className="mb-4 leading-none animate-slide-up"
              style={{
                fontFamily: 'Bebas Neue, sans-serif',
                fontSize: 'clamp(3rem, 8vw, 6rem)',
                color: '#f0f0f8',
                letterSpacing: '0.03em',
                animationDelay: '60ms',
                animationFillMode: 'both',
              }}
            >
              {currentHero ? getDisplayTitle(currentHero) : 'Every Arc. Every Episode.'}
            </h1>

            {/* Tagline */}
            <p
              className="mb-3 animate-slide-up"
              style={{
                fontFamily: 'Bebas Neue, sans-serif',
                fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
                color: '#e63946',
                letterSpacing: '0.1em',
                animationDelay: '100ms',
                animationFillMode: 'both',
              }}
            >
              Zero Cost.
            </p>

            {/* Synopsis */}
            {currentHero?.synopsis && (
              <p
                className="mb-8 line-clamp-3 max-w-lg animate-slide-up"
                style={{
                  color: 'rgba(240,240,248,0.7)',
                  fontFamily: 'Nunito, sans-serif',
                  fontSize: '0.95rem',
                  lineHeight: '1.6',
                  animationDelay: '140ms',
                  animationFillMode: 'both',
                }}
              >
                {currentHero.synopsis}
              </p>
            )}

            {/* Meta */}
            {currentHero && (
              <div className="flex items-center gap-4 mb-8 animate-slide-up"
                style={{ animationDelay: '160ms', animationFillMode: 'both' }}>
                {currentHero.score && (
                  <span className="text-sm font-bold" style={{ color: '#f4a261', fontFamily: 'Nunito, sans-serif' }}>
                    ★ {currentHero.score}
                  </span>
                )}
                {currentHero.year && (
                  <span className="text-sm" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>{currentHero.year}</span>
                )}
                {currentHero.episodes && (
                  <span className="text-sm" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>{currentHero.episodes} Episodes</span>
                )}
                {currentHero.genres?.slice(0, 2).map(g => (
                  <span key={g.mal_id} className="text-xs px-2 py-0.5 rounded"
                    style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(240,240,248,0.6)', fontFamily: 'Nunito, sans-serif' }}>
                    {g.name}
                  </span>
                ))}
              </div>
            )}

            {/* CTAs */}
            <div className="flex items-center gap-4 animate-slide-up" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
              {currentHero ? (
                <Link href={`/anime/${currentHero.mal_id}`}>
                  <button
                    className="btn-fire flex items-center gap-2 px-7 py-3 rounded-xl text-base font-bold"
                    style={{ fontFamily: 'Nunito, sans-serif' }}
                  >
                    <Play size={18} fill="white" />
                    Watch Now
                  </button>
                </Link>
              ) : (
                <Link href="/browse">
                  <button
                    className="btn-fire flex items-center gap-2 px-7 py-3 rounded-xl text-base font-bold"
                    style={{ fontFamily: 'Nunito, sans-serif' }}
                  >
                    <Play size={18} fill="white" />
                    Start Watching
                  </button>
                </Link>
              )}
              {currentHero && (
                <Link href={`/anime/${currentHero.mal_id}`}>
                  <button
                    className="flex items-center gap-2 px-7 py-3 rounded-xl text-base font-bold transition-colors hover:bg-white/10"
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.15)',
                      color: '#f0f0f8',
                      fontFamily: 'Nunito, sans-serif',
                    }}
                  >
                    <Info size={18} />
                    More Info
                  </button>
                </Link>
              )}
            </div>
          </div>

          {/* Hero dots */}
          {topAnime.length > 1 && (
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-2">
              {topAnime.slice(0, 5).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setHeroIndex(i)}
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: i === heroIndex ? '24px' : '8px',
                    height: '8px',
                    background: i === heroIndex ? '#e63946' : 'rgba(255,255,255,0.3)',
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Continue Watching ── */}
      {continueWatching.length > 0 && (
        <section className="container py-16">
          <SectionHeader icon={<Clock size={20} />} title="Continue Watching" href="/browse" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {continueWatching.slice(0, 6).map((progress) => (
              <Link key={progress.animeId} href={`/watch/${progress.animeId}/${progress.episodeNum}`}>
                <div className="group relative rounded-xl overflow-hidden cursor-pointer transition-transform hover:scale-105">
                  <img
                    src={progress.coverUrl}
                    alt={progress.title}
                    className="w-full aspect-[2/3] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-end justify-end p-3">
                    <div className="text-xs font-bold px-2 py-1 rounded" style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)', color: 'white', fontFamily: 'Nunito, sans-serif' }}>
                      Ep {progress.episodeNum}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Featured Visual Cards ── */}
      <section className="container py-16">
        <div className="grid grid-cols-3 gap-4 mb-16">
          {FEATURED_CARDS.map((src, i) => (
            <Link key={i} href="/browse">
              <div
                className="anime-card relative rounded-2xl overflow-hidden cursor-pointer"
                style={{ height: '220px' }}
              >
                <img src={src} alt={`Featured ${i + 1}`} className="w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(10,10,15,0.8) 0%, transparent 60%)' }} />
                <div className="absolute bottom-4 left-4">
                  <p className="text-xs font-bold uppercase tracking-widest mb-1"
                    style={{ color: '#e63946', fontFamily: 'Nunito, sans-serif' }}>
                    {['Action', 'Fantasy', 'Adventure'][i]}
                  </p>
                  <p className="text-lg font-bold" style={{ fontFamily: 'Bebas Neue, sans-serif', color: '#f0f0f8', letterSpacing: '0.05em' }}>
                    {['Explore Series', 'Dark Fantasy', 'Epic Battles'][i]}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* ── Top Anime ── */}
        <SectionHeader icon={<TrendingUp size={20} />} title="Top Ranked Anime" href="/browse" />
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {topAnime.map((anime, i) => (
              <AnimeCard key={anime.mal_id} anime={anime} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* ── Seasonal Anime ── */}
      <section style={{ background: '#0d0d16' }} className="py-16">
        <div className="container">
          <SectionHeader icon={<Calendar size={20} />} title="This Season" href="/browse" />
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {seasonal.map((anime, i) => (
                <AnimeCard key={anime.mal_id} anime={anime} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-12" style={{ background: '#0a0a0f', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img
                src="https://d2xsxph8kpxj0f.cloudfront.net/310519663780317423/9SW6yE9CPAdPmFhP4e23xb/logo-icon-jh74NA4dLtAFxSxuo8BACW.png"
                alt="AniStream"
                className="w-8 h-8"
              />
              <span style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.5rem', background: 'linear-gradient(135deg, #e63946, #f4a261)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                AniStream
              </span>
            </div>
            <p className="text-sm text-center" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
              Free anime streaming. One ad per episode. No subscription required.
            </p>
            <p className="text-xs" style={{ color: '#555566', fontFamily: 'Nunito, sans-serif' }}>
              Powered by Jikan API · MyAnimeList data
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
