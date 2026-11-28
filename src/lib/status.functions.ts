import { createServerFn } from "@tanstack/react-start";
import { apiGet } from "./movies.server";
import type { AnnouncementStats, IngestRun, StatusResult } from "./status.types";

/** ott-api health for the hidden /status page. Never throws: an unreachable API is itself the status. */
export const getStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<StatusResult> => {
    const fetchedAt = new Date().toISOString();
    const [stats, runs] = await Promise.allSettled([
      apiGet<AnnouncementStats>("/api/v1/announcements/stats"),
      apiGet<{ data: IngestRun[] }>("/api/v1/ingest/runs?limit=8"),
    ]);
    const failures = [stats, runs]
      .filter((r): r is PromiseRejectedResult => r.status === "rejected")
      .map((r) => (r.reason instanceof Error ? r.reason.message : String(r.reason)));
    if (failures.length) console.error("status:", failures);
    return {
      stats: stats.status === "fulfilled" ? stats.value : null,
      runs: runs.status === "fulfilled" ? runs.value.data : [],
      fetchedAt,
      ...(failures.length
        ? { error: `ott-api unreachable or failing: ${failures.join("; ")}` }
        : {}),
    };
  },
);
