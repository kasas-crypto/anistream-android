// AniStream WatchlistModal — Add/remove from watchlist and favorites

import { X, Heart, Bookmark, Check } from 'lucide-react';
import { type Anime } from '@/lib/anime-api';

interface WatchlistModalProps {
  anime: Anime;
  isInWatchlist: boolean;
  isFavorite: boolean;
  onAddToWatchlist: (isFav: boolean) => void;
  onRemoveFromWatchlist: () => void;
  onToggleFavorite: () => void;
  onClose: () => void;
}

export default function WatchlistModal({
  anime,
  isInWatchlist,
  isFavorite,
  onAddToWatchlist,
  onRemoveFromWatchlist,
  onToggleFavorite,
  onClose,
}: WatchlistModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div
        className="w-full max-w-sm rounded-2xl overflow-hidden animate-slide-up"
        style={{ background: '#12121a', border: '1px solid rgba(230,57,70,0.2)' }}
      >
        <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <h3 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.25rem', color: '#f0f0f8', letterSpacing: '0.05em' }}>
            {isInWatchlist ? 'In Your Watchlist' : 'Add to Watchlist'}
          </h3>
          <button onClick={onClose} className="hover:opacity-70 transition-opacity" style={{ color: '#8888aa' }}>
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Anime info */}
          <div className="flex gap-4 pb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <img
              src={anime.images?.webp?.small_image_url || anime.images?.jpg?.small_image_url}
              alt={anime.title}
              className="w-16 h-24 object-cover rounded-lg"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate" style={{ color: '#f0f0f8', fontFamily: 'Nunito, sans-serif' }}>
                {anime.title_english || anime.title}
              </p>
              <p className="text-xs mt-1" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
                {anime.episodes} episodes
              </p>
              {anime.score && (
                <p className="text-xs mt-1 font-semibold" style={{ color: '#f4a261', fontFamily: 'Nunito, sans-serif' }}>
                  ★ {anime.score}
                </p>
              )}
            </div>
          </div>

          {/* Action buttons */}
          {isInWatchlist ? (
            <>
              {/* Toggle favorite */}
              <button
                onClick={onToggleFavorite}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-all"
                style={{
                  background: isFavorite ? 'linear-gradient(135deg, #e63946, #f4a261)' : 'rgba(255,255,255,0.06)',
                  color: isFavorite ? 'white' : '#f0f0f8',
                  border: isFavorite ? 'none' : '1px solid rgba(255,255,255,0.08)',
                  fontFamily: 'Nunito, sans-serif',
                }}
              >
                <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
                {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
              </button>

              {/* Remove from watchlist */}
              <button
                onClick={onRemoveFromWatchlist}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-colors hover:bg-red-500/20"
                style={{
                  background: 'rgba(239,68,68,0.08)',
                  color: '#ef4444',
                  border: '1px solid rgba(239,68,68,0.2)',
                  fontFamily: 'Nunito, sans-serif',
                }}
              >
                <X size={16} />
                Remove from Watchlist
              </button>
            </>
          ) : (
            <>
              {/* Add to watchlist as regular */}
              <button
                onClick={() => onAddToWatchlist(false)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-all"
                style={{
                  background: 'linear-gradient(135deg, #e63946, #f4a261)',
                  color: 'white',
                  fontFamily: 'Nunito, sans-serif',
                }}
              >
                <Bookmark size={16} />
                Add to Watchlist
              </button>

              {/* Add to favorites directly */}
              <button
                onClick={() => onAddToWatchlist(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-all"
                style={{
                  background: 'rgba(230,57,70,0.12)',
                  border: '1px solid rgba(230,57,70,0.3)',
                  color: '#e63946',
                  fontFamily: 'Nunito, sans-serif',
                }}
              >
                <Heart size={16} />
                Add to Favorites
              </button>
            </>
          )}

          {/* Info text */}
          <p className="text-xs text-center" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
            Your watchlist is saved locally on this device.
          </p>
        </div>
      </div>
    </div>
  );
}
