// AniStream Watch Page — Ink & Fire design
// Video player with pre-roll ad, cast button, episode navigation

import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useParams, useLocation } from 'wouter';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  SkipForward, SkipBack, ChevronLeft, Cast, X, Wifi,
  AlertCircle, ExternalLink
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import { useWatchlist } from '@/hooks/useWatchlist';
import { getAnimeById, getAnimeEpisodes, getDisplayTitle, getImageUrl, type Anime, type AnimeEpisode } from '@/lib/anime-api';
import { toast } from 'sonner';

// ── Ad Component ──────────────────────────────────────────────────────────────
interface AdOverlayProps {
  onAdComplete: () => void;
}

function AdOverlay({ onAdComplete }: AdOverlayProps) {
  const [countdown, setCountdown] = useState(5);
  const [canSkip, setCanSkip] = useState(false);
  const totalDuration = 15; // total ad duration in seconds
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(prev => {
        const next = prev + 1;
        if (next >= totalDuration) {
          clearInterval(interval);
          onAdComplete();
        }
        return next;
      });
    }, 1000);

    const skipTimer = setTimeout(() => setCanSkip(true), 5000);
    const countdownInterval = setInterval(() => {
      setCountdown(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => {
      clearInterval(interval);
      clearTimeout(skipTimer);
      clearInterval(countdownInterval);
    };
  }, [onAdComplete]);

  const progress = (elapsed / totalDuration) * 100;
  const circumference = 2 * Math.PI * 20; // r=20
  const dashOffset = circumference * (1 - (5 - countdown) / 5);

  return (
    <div
      className="absolute inset-0 z-30 flex flex-col"
      style={{ background: 'rgba(10,10,15,0.92)', backdropFilter: 'blur(4px)' }}
    >
      {/* Ad content area */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-lg">
          {/* Ad badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6"
            style={{ background: 'rgba(230,57,70,0.15)', border: '1px solid rgba(230,57,70,0.4)', color: '#e63946', fontFamily: 'Nunito, sans-serif' }}>
            Advertisement
          </div>

          {/* Fake ad content */}
          <div className="rounded-2xl overflow-hidden mb-6"
            style={{ background: 'linear-gradient(135deg, #12121a, #1a1a26)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="p-8">
              <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)' }}>
                <Wifi size={28} color="white" />
              </div>
              <h3 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '2rem', color: '#f0f0f8', letterSpacing: '0.05em' }}>
                AniStream Premium
              </h3>
              <p className="mt-2 text-sm" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
                Enjoy ad-free streaming, 4K quality, and exclusive content.
              </p>
              <button
                className="mt-4 px-6 py-2 rounded-xl text-sm font-bold"
                style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)', color: 'white', fontFamily: 'Nunito, sans-serif' }}
                onClick={() => toast.info('Premium coming soon!')}
              >
                Upgrade Now
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full h-1 rounded-full overflow-hidden mb-4"
            style={{ background: 'rgba(255,255,255,0.1)' }}>
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #e63946, #f4a261)' }}
            />
          </div>

          <p className="text-xs" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
            Your episode starts in {totalDuration - elapsed}s
          </p>
        </div>
      </div>

      {/* Skip button */}
      <div className="flex justify-end p-6">
        {canSkip ? (
          <button
            onClick={onAdComplete}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)', color: 'white', fontFamily: 'Nunito, sans-serif' }}
          >
            Skip Ad <SkipForward size={16} />
          </button>
        ) : (
          <div className="flex items-center gap-3 px-5 py-2.5 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.08)', color: '#8888aa', fontFamily: 'Nunito, sans-serif', fontSize: '0.875rem' }}>
            <svg width="44" height="44" viewBox="0 0 44 44">
              <circle cx="22" cy="22" r="20" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
              <circle
                cx="22" cy="22" r="20"
                fill="none"
                stroke="url(#fireGrad)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 22 22)"
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
              <defs>
                <linearGradient id="fireGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#e63946" />
                  <stop offset="100%" stopColor="#f4a261" />
                </linearGradient>
              </defs>
              <text x="22" y="27" textAnchor="middle" fill="#f0f0f8" fontSize="12" fontFamily="Nunito, sans-serif" fontWeight="bold">
                {countdown}
              </text>
            </svg>
            Skip in {countdown}s
          </div>
        )}
      </div>
    </div>
  );
}

// ── Cast Modal ────────────────────────────────────────────────────────────────
function CastModal({ onClose, animeTitle }: { onClose: () => void; animeTitle: string }) {
  const [casting, setCasting] = useState(false);
  const [device, setDevice] = useState('');

  const devices = [
    { id: 'chromecast', name: 'Living Room TV', type: 'Chromecast Ultra' },
    { id: 'tv1', name: 'Bedroom TV', type: 'Google TV' },
    { id: 'firestick', name: 'Office Screen', type: 'Fire TV Stick' },
  ];

  const handleCast = (d: typeof devices[0]) => {
    setDevice(d.name);
    setCasting(true);
    setTimeout(() => {
      toast.success(`Casting to ${d.name}`, {
        description: `Now playing: ${animeTitle}`,
      });
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div
        className="w-full max-w-sm rounded-2xl overflow-hidden animate-slide-up"
        style={{ background: '#12121a', border: '1px solid rgba(230,57,70,0.2)' }}
      >
        <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-3">
            <Cast size={20} style={{ color: '#e63946' }} />
            <h3 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.25rem', color: '#f0f0f8', letterSpacing: '0.05em' }}>
              Cast to Device
            </h3>
          </div>
          <button onClick={onClose} className="hover:opacity-70 transition-opacity" style={{ color: '#8888aa' }}>
            <X size={18} />
          </button>
        </div>

        <div className="p-4">
          {casting ? (
            <div className="py-8 text-center">
              <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center cast-active"
                style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)' }}>
                <Cast size={28} color="white" />
              </div>
              <p style={{ color: '#f0f0f8', fontFamily: 'Nunito, sans-serif', fontWeight: 600 }}>
                Connecting to {device}...
              </p>
            </div>
          ) : (
            <>
              <p className="text-xs mb-4" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
                Available devices on your network:
              </p>
              <div className="space-y-2">
                {devices.map(d => (
                  <button
                    key={d.id}
                    onClick={() => handleCast(d)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors hover:bg-white/5"
                    style={{ border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: 'rgba(230,57,70,0.12)' }}>
                      <Tv2Icon size={18} style={{ color: '#e63946' }} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: '#f0f0f8', fontFamily: 'Nunito, sans-serif' }}>{d.name}</p>
                      <p className="text-xs" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>{d.type}</p>
                    </div>
                  </button>
                ))}
              </div>
              <div className="mt-4 p-3 rounded-xl flex items-start gap-2"
                style={{ background: 'rgba(230,57,70,0.08)', border: '1px solid rgba(230,57,70,0.15)' }}>
                <AlertCircle size={14} className="shrink-0 mt-0.5" style={{ color: '#e63946' }} />
                <p className="text-xs" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
                  Make sure your device is on the same Wi-Fi network. Chromecast and Google Cast devices are supported.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Tv2Icon({ size, style }: { size: number; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
      <rect x="2" y="7" width="20" height="15" rx="2" ry="2"/>
      <polyline points="17 2 12 7 7 2"/>
    </svg>
  );
}

// ── Main Watch Page ───────────────────────────────────────────────────────────
export default function Watch() {
  const params = useParams<{ animeId: string; episode: string }>();
  const [, navigate] = useLocation();
  const animeId = parseInt(params.animeId || '0');
  const episodeNum = parseInt(params.episode || '1');

  const [anime, setAnime] = useState<Anime | null>(null);
  const [episodes, setEpisodes] = useState<AnimeEpisode[]>([]);
  const [currentEp, setCurrentEp] = useState<AnimeEpisode | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAd, setShowAd] = useState(true);
  const [adWatched, setAdWatched] = useState(false);
  const [showCast, setShowCast] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const playerRef = useRef<HTMLDivElement>(null);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { updateProgress } = useWatchlist();

  useEffect(() => {
    if (!animeId) return;
    let cancelled = false;
    setLoading(true);
    setShowAd(true);
    setAdWatched(false);

    async function load() {
      try {
        const [animeRes, epsRes] = await Promise.all([
          getAnimeById(animeId),
          getAnimeEpisodes(animeId, Math.ceil(episodeNum / 100)),
        ]);
        if (cancelled) return;
        setAnime(animeRes.data);
        setEpisodes(epsRes.data);
        const ep = epsRes.data.find(e => e.mal_id === episodeNum) || epsRes.data[0] || null;
        setCurrentEp(ep);
      } catch { /* silent */ }
      setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, [animeId, episodeNum]);

  const handleAdComplete = useCallback(() => {
    setShowAd(false);
    setAdWatched(true);
  }, []);

  const handleMouseMove = useCallback(() => {
    setShowControls(true);
    if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      playerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Track progress on page load (for continue watching)
  useEffect(() => {
    if (anime && adWatched) {
      updateProgress(animeId, episodeNum, anime);
    }
  }, [animeId, episodeNum, anime, adWatched, updateProgress]);

  const navigateEpisode = (epId: number) => {
    navigate(`/watch/${animeId}/${epId}`);
  };

  // Track progress when ad is watched
  useEffect(() => {
    if (adWatched && anime) {
      updateProgress(animeId, episodeNum, anime);
    }
  }, [adWatched, animeId, episodeNum, anime, updateProgress]);

  const prevEp = episodes.find(e => e.mal_id === episodeNum - 1);
  const nextEp = episodes.find(e => e.mal_id === episodeNum + 1);
  const currentEpIndex = episodes.findIndex(e => e.mal_id === episodeNum);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a0f' }}>
        <Navbar />
        <div className="text-center">
          <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)' }}>
            <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          </div>
          <p style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>Loading episode...</p>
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
  const epTitle = currentEp?.title || `Episode ${episodeNum}`;
  const trailerYtId = anime.trailer?.youtube_id;
  const videoSrc = trailerYtId
    ? `https://www.youtube.com/embed/${trailerYtId}?autoplay=1&rel=0&modestbranding=1`
    : null;

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0f' }}>
      {!isFullscreen && <Navbar />}

      <div className={`${isFullscreen ? '' : 'pt-16'} flex flex-col lg:flex-row`} style={{ minHeight: isFullscreen ? '100vh' : 'calc(100vh - 64px)' }}>
        {/* ── Player Column ── */}
        <div className="flex-1 min-w-0">
          {/* Video Player */}
          <div
            ref={playerRef}
            className="relative w-full bg-black"
            style={{ aspectRatio: '16/9', maxHeight: isFullscreen ? '100vh' : '75vh' }}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setShowControls(false)}
          >
            {/* Ad Overlay */}
            {showAd && <AdOverlay onAdComplete={handleAdComplete} />}

            {/* Video content */}
            {!showAd && (
              <>
                {videoSrc ? (
                  <iframe
                    src={videoSrc}
                    className="absolute inset-0 w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={`${title} - ${epTitle}`}
                  />
                ) : (
                  /* Fallback: show anime cover with play state */
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-6"
                    style={{ background: '#0a0a0f' }}>
                    <img
                      src={getImageUrl(anime, 'large')}
                      alt={title}
                      className="absolute inset-0 w-full h-full object-cover opacity-20"
                    />
                    <div className="relative z-10 text-center">
                      <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center play-pulse"
                        style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)' }}>
                        <Play size={32} fill="white" color="white" className="ml-1" />
                      </div>
                      <h3 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.5rem', color: '#f0f0f8', letterSpacing: '0.05em' }}>
                        {title}
                      </h3>
                      <p className="text-sm mt-1" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>{epTitle}</p>
                      <a
                        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} episode ${episodeNum} english sub`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold"
                        style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)', color: 'white', fontFamily: 'Nunito, sans-serif' }}
                      >
                        Watch on YouTube <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>
                )}

                {/* Custom Controls Overlay */}
                <div
                  className="absolute inset-0 flex flex-col justify-between p-4 transition-opacity duration-300"
                  style={{ opacity: showControls ? 1 : 0, pointerEvents: showControls ? 'auto' : 'none' }}
                >
                  {/* Top bar */}
                  <div className="flex items-center justify-between">
                    <Link href={`/anime/${anime.mal_id}`}>
                      <button className="flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors hover:bg-white/10"
                        style={{ color: '#f0f0f8', background: 'rgba(0,0,0,0.5)', fontFamily: 'Nunito, sans-serif' }}>
                        <ChevronLeft size={16} /> {title}
                      </button>
                    </Link>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setShowCast(true)}
                        className="flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors hover:bg-white/10"
                        style={{ color: '#f0f0f8', background: 'rgba(0,0,0,0.5)', fontFamily: 'Nunito, sans-serif' }}
                      >
                        <Cast size={16} /> Cast
                      </button>
                    </div>
                  </div>

                  {/* Bottom bar */}
                  <div style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)', padding: '16px', margin: '-16px', marginTop: 'auto' }}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {prevEp && (
                          <button onClick={() => navigateEpisode(prevEp.mal_id)}
                            className="p-2 rounded-full hover:bg-white/10 transition-colors"
                            style={{ color: '#f0f0f8' }}>
                            <SkipBack size={20} />
                          </button>
                        )}
                        {nextEp && (
                          <button onClick={() => navigateEpisode(nextEp.mal_id)}
                            className="p-2 rounded-full hover:bg-white/10 transition-colors"
                            style={{ color: '#f0f0f8' }}>
                            <SkipForward size={20} />
                          </button>
                        )}
                        <span className="text-sm font-semibold" style={{ color: '#f0f0f8', fontFamily: 'Nunito, sans-serif' }}>
                          Ep {episodeNum}: {epTitle}
                        </span>
                      </div>
                      <button
                        onClick={toggleFullscreen}
                        className="p-2 rounded-full hover:bg-white/10 transition-colors"
                        style={{ color: '#f0f0f8' }}
                      >
                        {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Episode info below player */}
          {!isFullscreen && (
            <div className="p-4 lg:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.75rem', color: '#f0f0f8', letterSpacing: '0.05em' }}>
                    {title}
                  </h1>
                  <p className="text-sm mt-1" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
                    Episode {episodeNum} — {epTitle}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setShowCast(true)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors hover:bg-white/10"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f0f8', fontFamily: 'Nunito, sans-serif' }}
                  >
                    <Cast size={16} /> Cast
                  </button>
                </div>
              </div>

              {/* Ad notice */}
              {adWatched && (
                <div className="mt-4 flex items-center gap-2 text-xs px-3 py-2 rounded-lg"
                  style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)', color: '#4ade80', fontFamily: 'Nunito, sans-serif' }}>
                  ✓ Ad watched — enjoy your episode!
                </div>
              )}

              {/* Ep navigation */}
              <div className="flex items-center gap-3 mt-4">
                {prevEp && (
                  <button onClick={() => navigateEpisode(prevEp.mal_id)}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
                    style={{ background: 'rgba(255,255,255,0.06)', color: '#f0f0f8', fontFamily: 'Nunito, sans-serif' }}>
                    <SkipBack size={14} /> Ep {prevEp.mal_id}
                  </button>
                )}
                {nextEp && (
                  <button onClick={() => navigateEpisode(nextEp.mal_id)}
                    className="btn-fire flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
                    style={{ fontFamily: 'Nunito, sans-serif' }}>
                    Next: Ep {nextEp.mal_id} <SkipForward size={14} />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Episode Sidebar ── */}
        {!isFullscreen && episodes.length > 0 && (
          <div
            className="w-full lg:w-80 xl:w-96 shrink-0 overflow-y-auto"
            style={{
              background: '#0d0d16',
              borderLeft: '1px solid rgba(255,255,255,0.06)',
              maxHeight: 'calc(100vh - 64px)',
            }}
          >
            <div className="p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <h3 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.25rem', color: '#f0f0f8', letterSpacing: '0.05em' }}>
                Episodes
              </h3>
            </div>
            <div className="p-2">
              {episodes.map(ep => (
                <button
                  key={ep.mal_id}
                  onClick={() => navigateEpisode(ep.mal_id)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all mb-1"
                  style={{
                    background: ep.mal_id === episodeNum
                      ? 'linear-gradient(135deg, rgba(230,57,70,0.15), rgba(244,162,97,0.1))'
                      : 'transparent',
                    border: ep.mal_id === episodeNum
                      ? '1px solid rgba(230,57,70,0.3)'
                      : '1px solid transparent',
                  }}
                  onMouseEnter={e => {
                    if (ep.mal_id !== episodeNum) {
                      (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (ep.mal_id !== episodeNum) {
                      (e.currentTarget as HTMLElement).style.background = 'transparent';
                    }
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-sm font-bold"
                    style={{
                      background: ep.mal_id === episodeNum
                        ? 'linear-gradient(135deg, #e63946, #f4a261)'
                        : 'rgba(255,255,255,0.06)',
                      color: ep.mal_id === episodeNum ? 'white' : '#8888aa',
                      fontFamily: 'Bebas Neue, sans-serif',
                      letterSpacing: '0.05em',
                    }}
                  >
                    {ep.mal_id}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate"
                      style={{ color: ep.mal_id === episodeNum ? '#f0f0f8' : 'rgba(240,240,248,0.7)', fontFamily: 'Nunito, sans-serif' }}>
                      {ep.title || `Episode ${ep.mal_id}`}
                    </p>
                    {ep.filler && (
                      <span className="text-xs" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>Filler</span>
                    )}
                  </div>
                  {ep.mal_id === episodeNum && (
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background: '#e63946' }} />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Cast Modal */}
      {showCast && (
        <CastModal
          onClose={() => setShowCast(false)}
          animeTitle={`${title} - ${epTitle}`}
        />
      )}
    </div>
  );
}
