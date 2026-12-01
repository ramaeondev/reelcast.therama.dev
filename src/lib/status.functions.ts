import { createServerFn } from "@tanstack/react-start";
import { apiGetAdmin } from "./movies.server";
import { isAdminSessionValid } from "./admin-session.server";
import type {
  AnalyticsData,
  AnalyticsDays,
  AnalyticsResult,
  AnnouncementStats,
  IngestRun,
  StatusResult,
} from "./status.types";

/** ott-api health for the hidden /status page. Never throws: an unreachable API is itself the status. */
export const getStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<StatusResult> => {
    const fetchedAt = new Date().toISOString();
    if (!(await isAdminSessionValid())) {
      return { stats: null, runs: [], fetchedAt, error: "Admin login required." };
    }
    const [stats, runs] = await Promise.allSettled([
      apiGetAdmin<AnnouncementStats>("/api/v1/announcements/stats"),
      apiGetAdmin<{ data: IngestRun[] }>("/api/v1/ingest/runs?limit=8"),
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

export const getAnalytics = createServerFn({ method: "GET" })
  .inputValidator((data: { days?: AnalyticsDays } | undefined) => ({
    days: data?.days ?? "30",
  }))
  .handler(async ({ data }): Promise<AnalyticsResult> => {
    const fetchedAt = new Date().toISOString();
    if (!(await isAdminSessionValid())) {
      return { analytics: null, fetchedAt, error: "Admin login required." };
    }
    try {
      const analytics = await apiGetAdmin<AnalyticsData>(`/api/v1/analytics?days=${data.days}`);
      return { analytics, fetchedAt };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("analytics:", message);
      return {
        analytics: null,
        fetchedAt,
        error: `ott-api analytics unreachable or failing: ${message}`,
      };
    }
  });
