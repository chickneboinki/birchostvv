import { z } from "zod";
import { requestTmdb } from "./tmdb-request.server";

const querySchema = z.object({
  section: z.enum(["home", "movies", "tv", "anime"]).default("home"),
  q: z.string().trim().max(120).default(""),
  offset: z.coerce.number().int().min(0).max(9980).default(0),
  limit: z.coerce.number().int().min(1).max(20).default(20),
  id: z.string().regex(/^[1-9]\d{0,9}$/).optional(),
  type: z.enum(["movie", "tv"]).default("movie"),
  season: z.coerce.number().int().min(0).max(1000).optional(),
});
type Media = "movie" | "tv";
type RowSpec = [string, string, Media, Record<string, string>?];
const rows: Record<string, RowSpec[]> = {
  home: [["Trending this week", "/trending/all/week", "movie"], ["Popular movies", "/movie/popular", "movie"], ["Popular TV", "/tv/popular", "tv"]],
  movies: [["Trending movies", "/trending/movie/week", "movie"], ["Popular", "/movie/popular", "movie"], ["Top rated", "/movie/top_rated", "movie"], ["Action", "/discover/movie", "movie", { with_genres: "28" }], ["Sci-Fi", "/discover/movie", "movie", { with_genres: "878" }], ["Comedy", "/discover/movie", "movie", { with_genres: "35" }]],
  tv: [["Trending series", "/trending/tv/week", "tv"], ["Popular TV", "/tv/popular", "tv"], ["Top rated TV", "/tv/top_rated", "tv"]],
  anime: [["Anime series", "/discover/tv", "tv", { with_genres: "16", with_original_language: "ja" }], ["Anime movies", "/discover/movie", "movie", { with_genres: "16", with_original_language: "ja" }]],
};
function item(raw: any, fallback: Media) {
  const media: Media = raw.media_type === "tv" ? "tv" : raw.media_type === "movie" ? "movie" : fallback;
  const poster = typeof raw.poster_path === "string" && raw.poster_path.startsWith("/") ? raw.poster_path : null;
  const backdrop = typeof raw.backdrop_path === "string" && raw.backdrop_path.startsWith("/") ? raw.backdrop_path : null;
  return { id: String(raw.id), title: String(raw.title ?? raw.name ?? "Untitled").slice(0, 300), type: media === "tv" ? "series" : "movie", media_type: media, poster_path: poster, backdrop_path: backdrop,
    poster: poster ? `https://image.tmdb.org/t/p/w500${poster}` : "", backdrop: backdrop ? `https://image.tmdb.org/t/p/w1280${backdrop}` : "", overview: String(raw.overview ?? "").slice(0, 4000), release_date: raw.release_date ?? raw.first_air_date ?? "", rating: Number(raw.vote_average) || 0 };
}

// Anonymous read-only TMDB metadata only; never account data or credentials.
export async function catalog(search: URLSearchParams) {
  const input = querySchema.parse(Object.fromEntries(search));
  if (input.id) {
    const detail = await requestTmdb({ path: `/${input.type}/${input.id}`, params: { append_to_response: "credits" } });
    const seasons = input.type === "tv" ? (detail.seasons ?? []).filter((s: any) => s.season_number > 0).slice(0, 40) : [];
    const selected = input.season ?? seasons[0]?.season_number;
    const season = selected === undefined || !seasons.some((s: any) => s.season_number === selected) ? null : await requestTmdb({ path: `/tv/${input.id}/season/${selected}` });
    return { ...item(detail, input.type), runtime: detail.runtime ?? detail.episode_run_time?.[0] ?? null,
      cast: (detail.credits?.cast ?? []).slice(0, 20).map((c: any) => ({ id: c.id, name: c.name, character: c.character, profile_path: c.profile_path ?? null })),
      seasons: seasons.map((s: any) => ({ number: s.season_number, title: s.name, episode_count: s.episode_count, episodes: s.season_number === selected ? (season?.episodes ?? []).slice(0, 100).map((e: any) => ({ id: `${input.id}:${s.season_number}:${e.episode_number}`, tmdb_id: e.id, number: e.episode_number, title: e.name, overview: String(e.overview ?? "").slice(0, 4000), runtime: e.runtime ?? null, air_date: e.air_date ?? "" })) : [] })), selected_season: selected ?? null };
  }
  const page = String(Math.floor(input.offset / 20) + 1);
  const specs: RowSpec[] = input.q ? [["Search results", input.section === "movies" ? "/search/movie" : input.section === "tv" || input.section === "anime" ? "/search/tv" : "/search/multi", input.section === "tv" || input.section === "anime" ? "tv" : "movie", { query: input.q }]] : rows[input.section] ?? [];
  const result = await Promise.all(specs.map(async ([title, path, type, params]) => {
    const data = await requestTmdb({ path, params: { language: "en-US", include_adult: "false", page, ...params } });
    return { title, items: (data.results ?? []).filter((r: any) => r.media_type !== "person" && r.adult !== true && (input.section !== "anime" || !input.q || r.original_language === "ja" && r.genre_ids?.includes(16))).slice(input.offset % 20, input.offset % 20 + input.limit).map((r: any) => item(r, type)) };
  }));
  return { section: input.section, hero: result[0]?.items[0] ?? null, rows: result, offset: input.offset, limit: input.limit };
}
