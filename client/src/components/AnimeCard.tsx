// AniStream AnimeCard — Ink & Fire design
// Reusable card for anime grid displays

import { Link } from 'wouter';
import { Star, Play } from 'lucide-react';
import { type Anime, getDisplayTitle, getImageUrl } from '@/lib/anime-api';

interface AnimeCardProps {
  anime: Anime;
  index?: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function AnimeCard({ anime, index = 0, size = 'md' }: AnimeCardProps) {
  const title = getDisplayTitle(anime);
  const imgUrl = getImageUrl(anime, size === 'sm' ? 'small' : 'normal');

  const heights = { sm: 'h-48', md: 'h-64', lg: 'h-80' };

  return (
    <Link href={`/anime/${anime.mal_id}`}>
      <div
        className="anime-card group relative rounded-xl overflow-hidden cursor-pointer animate-slide-up"
        style={{
          background: '#12121a',
          border: '1px solid rgba(255,255,255,0.06)',
          animationDelay: `${index * 50}ms`,
          animationFillMode: 'both',
        }}
      >
        {/* Poster */}
        <div className={`relative ${heights[size]} overflow-hidden`}>
          <img
            src={imgUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={e => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&h=600&fit=crop';
            }}
          />
          {/* Overlay on hover */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            style={{ background: 'rgba(0,0,0,0.55)' }}>
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center play-pulse"
              style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)' }}
            >
              <Play size={20} fill="white" color="white" className="ml-0.5" />
            </div>
          </div>

          {/* Score badge */}
          {anime.score && (
            <div
              className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
              style={{ background: 'rgba(10,10,15,0.85)', color: '#f4a261', fontFamily: 'Nunito, sans-serif' }}
            >
              <Star size={10} fill="#f4a261" color="#f4a261" />
              {anime.score.toFixed(1)}
            </div>
          )}

          {/* Type badge */}
          {anime.type && (
            <div
              className="absolute top-2 left-2 px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide"
              style={{ background: 'linear-gradient(135deg, #e63946, #f4a261)', color: 'white', fontFamily: 'Nunito, sans-serif' }}
            >
              {anime.type}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3">
          <h3
            className="font-bold text-sm leading-tight truncate mb-1"
            style={{ color: '#f0f0f8', fontFamily: 'Nunito, sans-serif' }}
            title={title}
          >
            {title}
          </h3>
          <div className="flex items-center gap-2 text-xs" style={{ color: '#8888aa', fontFamily: 'Nunito, sans-serif' }}>
            {anime.year && <span>{anime.year}</span>}
            {anime.episodes && (
              <>
                <span>·</span>
                <span>{anime.episodes} eps</span>
              </>
            )}
            {anime.status === 'Currently Airing' && (
              <>
                <span>·</span>
                <span style={{ color: '#4ade80' }}>Airing</span>
              </>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
