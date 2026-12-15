import { describe, expect, it, vi, beforeEach } from "vitest";
vi.mock("../lib/tmdb-request.server", () => ({ requestTmdb: vi.fn() }));
import { requestTmdb } from "../lib/tmdb-request.server";
import { catalog } from "../lib/catalog.server";
const tmdb = vi.mocked(requestTmdb);
beforeEach(() => tmdb.mockReset());
describe("Public Firestick catalog", () => {
  it("returns bounded Home rows and correctly identifies TV titles", async () => {
    tmdb.mockResolvedValue({ results: Array.from({ length: 30 }, (_, i) => ({ id: i + 1, name: "Series", media_type: "tv", poster_path: "/poster.jpg" })) });
    const page = await catalog(new URLSearchParams("section=home&limit=5"));
    expect(page.rows).toHaveLength(3); expect(page.rows?.[0]?.items).toHaveLength(5);
    expect(page.hero).toMatchObject({ type: "series", media_type: "tv", poster: "https://image.tmdb.org/t/p/w500/poster.jpg" });
  });
  it("uses Japanese animation discovery for Anime", async () => {
    tmdb.mockResolvedValue({ results: [] }); await catalog(new URLSearchParams("section=anime"));
    expect(tmdb).toHaveBeenCalledWith({ path: "/discover/tv", params: expect.objectContaining({ with_genres: "16", with_original_language: "ja" }) });
    expect(tmdb).toHaveBeenCalledWith({ path: "/discover/movie", params: expect.objectContaining({ with_genres: "16", with_original_language: "ja" }) });
  });
  it("returns runtime, cast and selected season episodes with playback coordinates", async () => {
    tmdb.mockResolvedValueOnce({ id: 12, name: "Series", episode_run_time: [45], credits: { cast: [{ id: 3, name: "Actor", character: "Lead" }] }, seasons: [{ season_number: 1, episode_count: 1 }, { season_number: 2, episode_count: 1 }] }).mockResolvedValueOnce({ episodes: [{ id: 99, episode_number: 1, name: "Episode" }] });
    const detail = await catalog(new URLSearchParams("id=12&type=tv&season=2"));
    expect(detail).toMatchObject({ runtime: 45, cast: [{ name: "Actor" }], seasons: [{ number: 1, episodes: [] }, { number: 2, episodes: [{ id: "12:2:1", number: 1 }] }] });
    expect(tmdb).toHaveBeenLastCalledWith({ path: "/tv/12/season/2" });
  });
  it("rejects arbitrary IDs, media types and oversized payloads", async () => {
    for (const query of ["id=../secret", "id=1&type=person", "limit=1000"]) await expect(catalog(new URLSearchParams(query))).rejects.toThrow();
    expect(tmdb).not.toHaveBeenCalled();
  });
});
