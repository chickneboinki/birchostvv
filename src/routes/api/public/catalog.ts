import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { catalog } from "@/lib/catalog.server";
const headers = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Cache-Control": "public, max-age=300" };
export const Route = createFileRoute("/api/public/catalog")({
  server: { handlers: {
    GET: async ({ request }) => {
      try { return Response.json(await catalog(new URL(request.url).searchParams), { headers }); }
      catch (error) {
        const invalid = error instanceof z.ZodError;
        if (!invalid) console.error("Catalog request failed", error);
        return Response.json({ error: invalid ? "Invalid catalog parameters" : "Catalog temporarily unavailable" }, { status: invalid ? 400 : 502, headers: { ...headers, "Cache-Control": "no-store" } });
      }
    },
    OPTIONS: () => new Response(null, { status: 204, headers }),
  } },
});
