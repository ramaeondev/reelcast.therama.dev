import { apiGetAdmin } from "./movies.server";
import type {
  AnalyticsData,
  AnalyticsDays,
  AnalyticsResult,
  AnnouncementStats,
  IngestRun,
  StatusResult,
} from "./status.types";

/** Fetches the exact StatusResult payload rendered by /status?statusTab=service. */
export async function fetchStatusResult(): Promise<StatusResult> {
  const fetchedAt = new Date().toISOString();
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
}

/** Fetches the AnalyticsResult payload rendered by /status?statusTab=analytics. */
export async function fetchAnalyticsResult(days: AnalyticsDays): Promise<AnalyticsResult> {
  const fetchedAt = new Date().toISOString();
  try {
    const analytics = await apiGetAdmin<AnalyticsData>(`/api/v1/analytics?days=${days}`);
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
}
