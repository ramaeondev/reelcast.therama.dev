import { createFileRoute } from "@tanstack/react-router";
import { authorizeAdminApiRequest } from "@/lib/admin-session.server";
import { fetchStatusResult } from "@/lib/status.server";

export const Route = createFileRoute("/api/status")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const denied = await authorizeAdminApiRequest(request);
        if (denied) return denied;
        const result = await fetchStatusResult();
        return Response.json(result, {
          status: result.stats ? 200 : 502,
          headers: { "cache-control": "no-store" },
        });
      },
    },
  },
});
