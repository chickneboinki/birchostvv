import { createServerFn } from "@tanstack/react-start";

export type TmdbItem = {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
  vote_average?: number;
  release_date?: string;
  first_air_date?: string;
  media_type?: string;
};

export const tmdb = createServerFn({ method: "GET" })
  .inputValidator((d: { path: string; params?: Record<string, string> }) => {
    if (!/^\/[a-z0-9/_]+$/i.test(d.path)) throw new Error("Bad path");
    return d;
  })
  .handler(async ({ data }) => {
    const { requestTmdb } = await import("./tmdb-request.server");
    return requestTmdb(data);
  });
