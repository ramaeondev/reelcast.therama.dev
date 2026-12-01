/** Shapes from ott-api's /api/v1/announcements/stats and /api/v1/ingest/runs (see ott-ingest's openapi.yaml). */

export type AiQueue = {
  due: number;
  later: number;
  failed: number;
  oldestDueSince: string | null;
  lastAnalysedAt: string | null;
  analysedLastHour: number;
  claudeDailyLimit: number;
  sweepIntervalSeconds: number;
};

export type DailyKeyMetric = {
  day: string;
  provider: "deepseek" | "gemini" | "claude" | string;
  key: string;
  tasksStarted: number;
  requests: number;
  errors: number;
  failures: number;
  errorPercent: number;
  failurePercent: number;
  pipelines: string[];
};

export type AnnouncementStats = {
  queue: AiQueue;
  analysedTodayUtc: { claude: number; gemini: number; deepseek: number };
  dailyKeyMetrics?: DailyKeyMetric[];
  deepseekKeysToday: { key: string; n: number; last_hour: number }[];
  bySource: { slug: string; n: number; newest: string | null }[];
  recentErrors: {
    id: string;
    title: string;
    status: "pending" | "failed";
    attempts: number;
    error: string;
    nextAttemptAt: string;
  }[];
  ottReleaseScraper?: OttReleaseScraperStatus | null;
};

export type OttReleaseScraperStatus = {
  latestRun: {
    id: string;
    trigger: string;
    status: "running" | "success" | "partial" | "failed" | string;
    startedAt: string;
    finishedAt: string | null;
    fromDate: string | null;
    toDate: string | null;
    sourcesTotal: number;
    articlesDiscovered: number;
    articlesScraped: number;
    releasesExtracted: number;
    releasesStored: number;
    tmdbMatched: number;
    conflicts: number;
    errors: number;
    deepseekRequests: number;
    deepseekRetries: number;
    claudeRequests: number;
    geminiRequests: number;
    error?: string | null;
    stats?: { sourceErrors?: Record<string, string>; ratingsRefreshed?: number } | null;
  } | null;
  sourceCoverage: {
    sourceKey: string;
    sourceName: string;
    authority: string;
    status: "running" | "success" | "partial" | "failed" | string;
    discovered: number;
    scraped: number;
    extracted: number;
    stored: number;
    tmdbMatched: number;
    conflicts: number;
    errors: number;
    error: string | null;
    finishedAt: string | null;
  }[];
  modelUsageLatestRun: {
    provider: string;
    key: string;
    requests: number;
    retries: number;
    failures: number;
  }[];
  ratingCoverage: {
    matchedTitles: number;
    ratedTitles: number;
    imdbRated: number;
    rottenTomatoesRated: number;
  };
};

export type IngestRun = {
  id: string;
  trigger: "cron" | "manual" | "cli";
  status: "running" | "success" | "partial" | "failed";
  startedAt: string;
  finishedAt: string | null;
  error: string | null;
};

export type StatusResult = {
  stats: AnnouncementStats | null;
  runs: IngestRun[];
  fetchedAt: string;
  error?: string;
};

export type Tone = "ok" | "warn" | "bad";

/** Working / idle / stuck. Stuck = items due while nothing was analysed for 15 min (or 3 sweeps, if longer). */
export function aiHealth(
  q: AiQueue,
  now = Date.now(),
): { label: string; tone: Tone; why?: string } {
  const stuckAfter = Math.max(15 * 60, 3 * (q.sweepIntervalSeconds || 120)) * 1000;
  const sinceLast = q.lastAnalysedAt ? now - Date.parse(q.lastAnalysedAt) : Infinity;
  const dueFor = q.oldestDueSince ? now - Date.parse(q.oldestDueSince) : 0;
  if (q.due > 0 && sinceLast > stuckAfter && dueFor > stuckAfter) {
    return {
      label: "Stuck",
      tone: "bad",
      why: `${q.due} articles are waiting and nothing has been analysed for ${
        q.lastAnalysedAt ? ago(q.lastAnalysedAt, now).replace(" ago", "") : "ever"
      }. Check the ott-ingest app logs or restart its container.`,
    };
  }
  if (q.due > 0) return { label: "Working", tone: "ok" };
  return { label: "Idle, queue empty", tone: "ok" };
}

export function ago(iso: string | null, now = Date.now()): string {
  if (!iso) return "never";
  const s = Math.round((now - Date.parse(iso)) / 1000);
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 172800) return `${(s / 3600).toFixed(1).replace(".0", "")}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

export function until(iso: string, now = Date.now()): string {
  const s = Math.round((Date.parse(iso) - now) / 1000);
  if (s <= 0) return "now";
  if (s < 3600) return `in ${Math.round(s / 60)}m`;
  return `in ${(s / 3600).toFixed(1).replace(".0", "")}h`;
}
