import type { Movie, MovieCategory, PaginatedResponse } from "../types/tmdb";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY as string;
const BASE    = "https://api.themoviedb.org/3";
const IMG     = "https://image.tmdb.org/t/p";

function buildUrl(path: string, params: Record<string, string | number> = {}): string {
  const q = new URLSearchParams({
    api_key: API_KEY,
    ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
  });
  return `${BASE}${path}?${q}`;
}

async function get<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const res = await fetch(buildUrl(path, params));
  if (!res.ok) throw new Error(`TMDB ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

export function posterUrl(path: string, size = "w500"): string {
  return `${IMG}/${size}${path}`;
}

export function backdropUrl(path: string, size = "w1280"): string {
  return `${IMG}/${size}${path}`;
}

export const tmdb = {
  trending:   (page = 1) => get<PaginatedResponse<Movie>>("/trending/movie/week", { page }),
  popular:    (page = 1) => get<PaginatedResponse<Movie>>("/movie/popular", { page }),
  topRated:   (page = 1) => get<PaginatedResponse<Movie>>("/movie/top_rated", { page }),
  upcoming:   (page = 1) => get<PaginatedResponse<Movie>>("/movie/upcoming", { page }),
  nowPlaying: (page = 1) => get<PaginatedResponse<Movie>>("/movie/now_playing", { page }),
  detail:     (id: number) => get<Movie>(`/movie/${id}`),
  similar:    (id: number) => get<PaginatedResponse<Movie>>(`/movie/${id}/similar`),
  search:     (query: string, page = 1) => get<PaginatedResponse<Movie>>("/search/movie", { query, page }),

  byCategory(category: MovieCategory, page = 1): Promise<PaginatedResponse<Movie>> {
    const map: Record<MovieCategory, (page: number) => Promise<PaginatedResponse<Movie>>> = {
      trending:    tmdb.trending,
      popular:     tmdb.popular,
      top_rated:   tmdb.topRated,
      upcoming:    tmdb.upcoming,
      now_playing: tmdb.nowPlaying,
    };
    return map[category](page);
  },
};
