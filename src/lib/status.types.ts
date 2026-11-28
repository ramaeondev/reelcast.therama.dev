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

export type AnnouncementStats = {
  queue: AiQueue;
  analysedTodayUtc: { claude: number; deepseek: number };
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
