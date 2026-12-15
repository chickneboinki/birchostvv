import { createFileRoute, notFound, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/$legacy")({
  beforeLoad: ({ params }) => {
    if (params.legacy === "index") throw redirect({ to: "/", replace: true });
    throw notFound();
  },
});