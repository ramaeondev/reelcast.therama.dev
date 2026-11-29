import { createFileRoute, redirect, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { statusQuery, STATUS_REFRESH_MS } from "@/lib/queries";
import { aiHealth, ago, until, type IngestRun, type Tone } from "@/lib/status.types";
import { cn } from "@/lib/utils";
import { getAdminSession } from "@/lib/admin-auth.functions";
import { AdminSignOutButton } from "@/components/AdminSignOutButton";

/**
 * Hidden operations page for ott-api (AI queue, DeepSeek keys, feeds, movie ingest runs).
 * Not linked from the site, marked noindex, and gated by the server-verified admin session.
 */
export const Route = createFileRoute("/status")({
  beforeLoad: async ({ location }) => {
    const session = await getAdminSession();
    if (!session.authenticated) {
      throw redirect({ to: "/admin/login", search: { redirect: location.href } });
    }
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(statusQuery()),
  head: () => ({
    meta: [{ title: "Status — Reelcast" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: StatusPage,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <p className="p-12 text-center text-muted-foreground">
      {error instanceof Error ? error.message : "Something went wrong."}
    </p>
  ),
});

const toneCls: Record<Tone, string> = {
  ok: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  warn: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  bad: "border-red-500/30 bg-red-500/15 text-red-300",
};

function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        toneCls[tone],
      )}
    >
      {children}
    </span>
  );
}

function Tile({
  label,
  value,
  sub,
}: {
  label: string;
  value: ReactNode;
  sub?: string | undefined;
}) {
  return (
    <div className="rounded-lg border bg-background/40 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: string | undefined;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          {title}
          {note && <span className="ml-2 text-sm font-normal text-muted-foreground">{note}</span>}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function runTone(status: IngestRun["status"]): Tone {
  return status === "success" ? "ok" : status === "failed" ? "bad" : "warn";
}

/** Re-renders every few seconds so "3m ago" labels keep moving between refetches. */
function useNow(ms = 5000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

function StatusPage() {
  const { data, refetch, isFetching } = useSuspenseQuery(statusQuery());
  const now = useNow();
  const { stats, runs } = data;
  const q = stats?.queue;
  const health = q ? aiHealth(q, now) : null;
  const latestRun = runs[0];

  const overall: Tone =
    !stats || health?.tone === "bad" || latestRun?.status === "failed"
      ? "bad"
      : latestRun?.status === "partial"
        ? "warn"
        : "ok";
  const overallLabel = !stats
    ? "API unreachable"
    : overall === "ok"
      ? "All good"
      : overall === "warn"
        ? "Needs a look"
        : "Problem";

  const claudePct =
    stats && q?.claudeDailyLimit
      ? Math.min(100, Math.round((100 * stats.analysedTodayUtc.claude) / q.claudeDailyLimit))
      : 0;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-accent">
        Operations
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl font-bold">ott-api status</h1>
        <Pill tone={overall}>{overallLabel}</Pill>
        <span className="flex-1" />
        <span className="text-sm text-muted-foreground">
          Updated {ago(data.fetchedAt, now)} · refreshes every {STATUS_REFRESH_MS / 1000}s
        </span>
        <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw className={cn("size-4", isFetching && "animate-spin")} /> Refresh
        </Button>
        <AdminSignOutButton />
      </div>

      <div className="mt-6 space-y-4">
        {data.error && (
          <Alert variant="destructive">
            <AlertTitle>Could not load everything</AlertTitle>
            <AlertDescription>{data.error}</AlertDescription>
          </Alert>
        )}
        {health?.why && (
          <Alert variant="destructive">
            <AlertTitle>AI analysis is stuck</AlertTitle>
            <AlertDescription>{health.why}</AlertDescription>
          </Alert>
        )}
        {latestRun?.status === "failed" && (
          <Alert variant="destructive">
            <AlertTitle>The last movie ingest failed</AlertTitle>
            <AlertDescription>{latestRun.error ?? "No message."}</AlertDescription>
          </Alert>
        )}

        {stats && q && health && (
          <>
            <Section title="AI analysis queue">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <Tile
                  label="Status"
                  value={<Pill tone={health.tone}>{health.label}</Pill>}
                  sub={`checks every ${q.sweepIntervalSeconds}s`}
                />
                <Tile
                  label="Waiting now"
                  value={q.due}
                  sub={q.due ? `oldest since ${ago(q.oldestDueSince, now)}` : "nothing due"}
                />
                <Tile label="Retry scheduled" value={q.later} sub="paused key or earlier error" />
                <Tile label="Failed for good" value={q.failed} sub="after 4 attempts" />
                <Tile label="Analysed last hour" value={q.analysedLastHour} />
                <Tile
                  label="Last analysed"
                  value={ago(q.lastAnalysedAt, now)}
                  sub={q.lastAnalysedAt ? new Date(q.lastAnalysedAt).toLocaleString() : undefined}
                />
              </div>
            </Section>

            <div className="grid gap-4 md:grid-cols-2">
              <Section title="Analysed today" note="(UTC)">
                <div className="grid grid-cols-2 gap-3">
                  <Tile label="DeepSeek" value={stats.analysedTodayUtc.deepseek} />
                  <Tile
                    label="Claude (backup)"
                    value={stats.analysedTodayUtc.claude}
                    sub={`limit ${q.claudeDailyLimit}/day`}
                  />
                </div>
                <div className="mt-4 text-xs text-muted-foreground">
                  Claude daily budget used: {claudePct}%
                </div>
                <Progress value={claudePct} className="mt-2 h-2" />
              </Section>

              <Section title="DeepSeek keys today">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Key</TableHead>
                      <TableHead className="text-right">Today</TableHead>
                      <TableHead className="text-right">Last hour</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.deepseekKeysToday.map((k) => (
                      <TableRow key={k.key}>
                        <TableCell>{k.key}</TableCell>
                        <TableCell className="text-right tabular-nums">{k.n}</TableCell>
                        <TableCell className="text-right tabular-nums">{k.last_hour}</TableCell>
                        <TableCell>
                          <Pill tone={k.last_hour > 0 ? "ok" : q.due > 0 ? "warn" : "ok"}>
                            {k.last_hour > 0 ? "active" : "idle"}
                          </Pill>
                        </TableCell>
                      </TableRow>
                    ))}
                    {stats.deepseekKeysToday.length === 0 && (
                      <EmptyRow cols={4}>No DeepSeek key has analysed anything today.</EmptyRow>
                    )}
                  </TableBody>
                </Table>
              </Section>
            </div>

            <Section title="Recent AI errors" note="(items not yet done)">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Article</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Tries</TableHead>
                    <TableHead>Next try</TableHead>
                    <TableHead>Error</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.recentErrors.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell className="min-w-64">{e.title}</TableCell>
                      <TableCell>
                        <Pill tone={e.status === "failed" ? "bad" : "warn"}>{e.status}</Pill>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{e.attempts}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {e.status === "failed" ? "—" : until(e.nextAttemptAt, now)}
                      </TableCell>
                      <TableCell className="break-words font-mono text-xs">{e.error}</TableCell>
                    </TableRow>
                  ))}
                  {stats.recentErrors.length === 0 && <EmptyRow cols={5}>No errors.</EmptyRow>}
                </TableBody>
              </Table>
            </Section>
          </>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {stats && (
            <Section title="Feeds">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Source</TableHead>
                    <TableHead className="text-right">Articles</TableHead>
                    <TableHead>Newest</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.bySource.map((s) => {
                    const stale = !s.newest || now - Date.parse(s.newest) > 72 * 3600_000;
                    return (
                      <TableRow key={s.slug}>
                        <TableCell>{s.slug}</TableCell>
                        <TableCell className="text-right tabular-nums">{s.n}</TableCell>
                        <TableCell>
                          {stale ? (
                            <Pill tone="warn">{s.newest ? ago(s.newest, now) : "none yet"}</Pill>
                          ) : (
                            ago(s.newest, now)
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {stats.bySource.length === 0 && <EmptyRow cols={3}>No active feeds.</EmptyRow>}
                </TableBody>
              </Table>
            </Section>
          )}

          <Section title="Movie ingest runs" note="(PVR)">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Run</TableHead>
                  <TableHead>Trigger</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Took</TableHead>
                  <TableHead>Error</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {runs.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>#{r.id}</TableCell>
                    <TableCell>{r.trigger}</TableCell>
                    <TableCell>
                      <Pill tone={runTone(r.status)}>{r.status}</Pill>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{ago(r.startedAt, now)}</TableCell>
                    <TableCell className="tabular-nums">
                      {r.finishedAt
                        ? `${Math.round((Date.parse(r.finishedAt) - Date.parse(r.startedAt)) / 1000)}s`
                        : ""}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{r.error ?? ""}</TableCell>
                  </TableRow>
                ))}
                {runs.length === 0 && <EmptyRow cols={6}>No runs yet.</EmptyRow>}
              </TableBody>
            </Table>
          </Section>
        </div>
      </div>
    </main>
  );
}

function EmptyRow({ cols, children }: { cols: number; children: ReactNode }) {
  return (
    <TableRow>
      <TableCell colSpan={cols} className="text-muted-foreground">
        {children}
      </TableCell>
    </TableRow>
  );
}
