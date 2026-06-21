// AniStream — Jikan API (MyAnimeList) integration
// Jikan v4: https://api.jikan.moe/v4

export const JIKAN_BASE = 'https://api.jikan.moe/v4';

export interface AnimeImage {
  jpg: { image_url: string; small_image_url: string; large_image_url: string };
  webp: { image_url: string; small_image_url: string; large_image_url: string };
}

export interface AnimeGenre {
  mal_id: number;
  name: string;
}

export interface AnimeTitle {
  type: string;
  title: string;
}

export interface Anime {
  mal_id: number;
  title: string;
  title_english: string | null;
  titles: AnimeTitle[];
  images: AnimeImage;
  synopsis: string | null;
  episodes: number | null;
  score: number | null;
  rank: number | null;
  popularity: number | null;
  status: string;
  year: number | null;
  season: string | null;
  genres: AnimeGenre[];
  studios: { name: string }[];
  rating: string | null;
  duration: string | null;
  type: string | null;
  trailer: { youtube_id: string | null; url: string | null } | null;
}

export interface AnimeEpisode {
  mal_id: number;
  title: string;
  title_romanji: string | null;
  aired: string | null;
  score: number | null;
  filler: boolean;
  recap: boolean;
}

export interface JikanResponse<T> {
  data: T;
  pagination?: {
    last_visible_page: number;
    has_next_page: boolean;
    current_page: number;
    items: { count: number; total: number; per_page: number };
  };
}

// Rate-limit safe fetch with retry
async function jikanFetch<T>(path: string, retries = 2): Promise<T> {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(`${JIKAN_BASE}${path}`);
      if (res.status === 429) {
        await new Promise(r => setTimeout(r, 1200 + i * 600));
        continue;
      }
      if (!res.ok) throw new Error(`Jikan ${res.status}`);
      return res.json();
    } catch (e) {
      if (i === retries) throw e;
      await new Promise(r => setTimeout(r, 800));
    }
  }
  throw new Error('Jikan fetch failed');
}

export async function getTopAnime(page = 1): Promise<JikanResponse<Anime[]>> {
  return jikanFetch(`/top/anime?page=${page}&limit=20`);
}

export async function getSeasonalAnime(): Promise<JikanResponse<Anime[]>> {
  return jikanFetch(`/seasons/now?limit=20`);
}

export async function getAnimeById(id: number): Promise<JikanResponse<Anime>> {
  return jikanFetch(`/anime/${id}/full`);
}

export async function getAnimeEpisodes(id: number, page = 1): Promise<JikanResponse<AnimeEpisode[]>> {
  return jikanFetch(`/anime/${id}/episodes?page=${page}`);
}

export async function searchAnime(query: string, page = 1): Promise<JikanResponse<Anime[]>> {
  return jikanFetch(`/anime?q=${encodeURIComponent(query)}&page=${page}&limit=20&sfw=true`);
}

export async function getAnimeByGenre(genreId: number, page = 1): Promise<JikanResponse<Anime[]>> {
  return jikanFetch(`/anime?genres=${genreId}&page=${page}&limit=20&order_by=score&sort=desc`);
}

export async function getAnimeRecommendations(id: number): Promise<JikanResponse<{ entry: Anime }[]>> {
  return jikanFetch(`/anime/${id}/recommendations`);
}

// Get a YouTube embed URL for an anime trailer or fallback to a generic anime intro
export function getEpisodeVideoUrl(anime: Anime, episodeNum: number): string {
  // Use the anime's trailer if available
  if (anime.trailer?.youtube_id) {
    return `https://www.youtube.com/embed/${anime.trailer.youtube_id}?autoplay=1&rel=0`;
  }
  // Fallback: search YouTube for the anime episode
  const query = encodeURIComponent(`${anime.title_english || anime.title} episode ${episodeNum}`);
  return `https://www.youtube.com/results?search_query=${query}`;
}

// Genre list for browse filters
export const ANIME_GENRES = [
  { id: 1, name: 'Action' },
  { id: 2, name: 'Adventure' },
  { id: 4, name: 'Comedy' },
  { id: 8, name: 'Drama' },
  { id: 10, name: 'Fantasy' },
  { id: 14, name: 'Horror' },
  { id: 7, name: 'Mystery' },
  { id: 22, name: 'Romance' },
  { id: 24, name: 'Sci-Fi' },
  { id: 36, name: 'Slice of Life' },
  { id: 30, name: 'Sports' },
  { id: 37, name: 'Supernatural' },
];

export function getDisplayTitle(anime: Anime): string {
  return anime.title_english || anime.title;
}

export function getImageUrl(anime: Anime, size: 'small' | 'normal' | 'large' = 'normal'): string {
  const imgs = anime.images?.webp || anime.images?.jpg;
  if (!imgs) return 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&h=600&fit=crop';
  if (size === 'small') return imgs.small_image_url;
  if (size === 'large') return imgs.large_image_url;
  return imgs.image_url;
}
