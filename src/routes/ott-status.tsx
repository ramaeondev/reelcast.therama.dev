import { createFileRoute, redirect } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { STATUS_REFRESH_MS, statusQuery } from "@/lib/queries";
import { ago, type OttReleaseScraperStatus, type Tone } from "@/lib/status.types";
import { cn } from "@/lib/utils";
import { getAdminSession } from "@/lib/admin-auth.functions";
import { AdminSignOutButton } from "@/components/AdminSignOutButton";

/** Unlinked, noindex operations page for OTT harvesting. */
export const Route = createFileRoute("/ott-status")({
  beforeLoad: async ({ location }) => {
    const session = await getAdminSession();
    if (!session.authenticated) {
      throw redirect({ to: "/admin/login", search: { redirect: location.href } });
    }
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(statusQuery()),
  head: () => ({
    meta: [
      { title: "OTT ingest status — Reelcast" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: OttStatusPage,
  errorComponent: ({ error }) => (
    <p className="p-12 text-center text-muted-foreground">
      {error instanceof Error ? error.message : "Could not load OTT status."}
    </p>
  ),
});

const toneClass: Record<Tone, string> = {
  ok: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
  warn: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  bad: "border-red-500/30 bg-red-500/15 text-red-300",
};

function Pill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        toneClass[tone],
      )}
    >
      {children}
    </span>
  );
}

function Tile({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="rounded-lg border bg-background/40 p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function toneForStatus(status: string): Tone {
  return status === "success" ? "ok" : status === "failed" ? "bad" : "warn";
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

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function OttStatusPage() {
  const { data, refetch, isFetching } = useSuspenseQuery(statusQuery());
  const now = useNow();
  const scraper: OttReleaseScraperStatus | null = data.stats?.ottReleaseScraper ?? null;
  const run = scraper?.latestRun ?? null;
  const overallTone: Tone = !data.stats || data.error || !run ? "bad" : toneForStatus(run.status);
  const overallLabel = !data.stats
    ? "API unreachable"
    : !run
      ? "No OTT run yet"
      : run.status === "success"
        ? "All good"
        : run.status === "failed"
          ? "Problem"
          : run.status === "running"
            ? "Running"
            : "Needs a look";

  const errors = new Map<string, string>();
  for (const [source, message] of Object.entries(run?.stats?.sourceErrors ?? {})) {
    errors.set(source, message);
  }
  for (const source of scraper?.sourceCoverage ?? []) {
    if (source.error) {
      const existing = errors.get(source.sourceName);
      errors.set(source.sourceName, existing ? `${existing}; ${source.error}` : source.error);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-accent">
        Operations
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl font-bold">OTT ingest status</h1>
        <Pill tone={overallTone}>{overallLabel}</Pill>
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
            <AlertTitle>Could not load all status data</AlertTitle>
            <AlertDescription>{data.error}</AlertDescription>
          </Alert>
        )}
        {!scraper && (
          <Alert variant="destructive">
            <AlertTitle>OTT scraper statistics unavailable</AlertTitle>
            <AlertDescription>
              The status API did not return OTT harvest statistics. Check the ott-api deployment.
            </AlertDescription>
          </Alert>
        )}
        {run?.error && (
          <Alert variant="destructive">
            <AlertTitle>Latest OTT harvest error</AlertTitle>
            <AlertDescription>{run.error}</AlertDescription>
          </Alert>
        )}

        {run && scraper && (
          <>
            <Section title={`Latest harvest · run #${run.id}`}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                <Tile
                  label="Status"
                  value={<Pill tone={toneForStatus(run.status)}>{run.status}</Pill>}
                  sub={`${run.trigger} · ${run.sourcesTotal} sources`}
                />
                <Tile
                  label="Date range"
                  value={`${run.fromDate ?? "—"} – ${run.toDate ?? "—"}`}
                  sub="release dates covered"
                />
                <Tile
                  label="Started"
                  value={ago(run.startedAt, now)}
                  sub={new Date(run.startedAt).toLocaleString()}
                />
                <Tile
                  label="Finished"
                  value={ago(run.finishedAt, now)}
                  sub={run.finishedAt ? new Date(run.finishedAt).toLocaleString() : "still running"}
                />
                <Tile
                  label="Run errors"
                  value={run.errors}
                  sub={`${run.conflicts} date conflicts`}
                />
              </div>
            </Section>

            <Section title="Harvest totals">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                <Tile label="Articles discovered" value={run.articlesDiscovered} />
                <Tile label="Articles scraped" value={run.articlesScraped} />
                <Tile label="Releases extracted" value={run.releasesExtracted} />
                <Tile label="Releases stored" value={run.releasesStored} />
                <Tile label="TMDB matches" value={run.tmdbMatched} />
                <Tile label="Ratings refreshed" value={run.stats?.ratingsRefreshed ?? 0} />
              </div>
            </Section>

            <div className="grid gap-4 md:grid-cols-2">
              <Section title="AI model usage · latest run">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Provider</TableHead>
                        <TableHead>Key</TableHead>
                        <TableHead className="text-right">Requests</TableHead>
                        <TableHead className="text-right">Retries</TableHead>
                        <TableHead className="text-right">Failures</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {scraper.modelUsageLatestRun.map((item) => (
                        <TableRow key={`${item.provider}-${item.key}`}>
                          <TableCell className="capitalize">{item.provider}</TableCell>
                          <TableCell>{item.key}</TableCell>
                          <TableCell className="text-right tabular-nums">{item.requests}</TableCell>
                          <TableCell className="text-right tabular-nums">{item.retries}</TableCell>
                          <TableCell className="text-right tabular-nums">{item.failures}</TableCell>
                        </TableRow>
                      ))}
                      {scraper.modelUsageLatestRun.length === 0 && (
                        <EmptyRow cols={5}>No model usage recorded for this run.</EmptyRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  DeepSeek: {run.deepseekRequests} requests · {run.deepseekRetries} retries · Claude
                  fallback: {run.claudeRequests} requests
                </p>
              </Section>

              <Section title="Rating coverage">
                <div className="grid grid-cols-2 gap-3">
                  <Tile label="TMDB matched titles" value={scraper.ratingCoverage.matchedTitles} />
                  <Tile label="Titles with ratings" value={scraper.ratingCoverage.ratedTitles} />
                  <Tile label="IMDb ratings" value={scraper.ratingCoverage.imdbRated} />
                  <Tile
                    label="Rotten Tomatoes ratings"
                    value={scraper.ratingCoverage.rottenTomatoesRated}
                  />
                </div>
              </Section>
            </div>

            <Section title="Source coverage">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Source</TableHead>
                      <TableHead>Authority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Found</TableHead>
                      <TableHead className="text-right">Scraped</TableHead>
                      <TableHead className="text-right">Extracted</TableHead>
                      <TableHead className="text-right">Stored</TableHead>
                      <TableHead className="text-right">Errors</TableHead>
                      <TableHead>Last error</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scraper.sourceCoverage.map((source) => (
                      <TableRow key={source.sourceKey}>
                        <TableCell className="whitespace-nowrap">{source.sourceName}</TableCell>
                        <TableCell className="capitalize">{source.authority}</TableCell>
                        <TableCell>
                          <Pill tone={toneForStatus(source.status)}>{source.status}</Pill>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {source.discovered}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{source.scraped}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {source.extracted}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{source.stored}</TableCell>
                        <TableCell className="text-right tabular-nums">{source.errors}</TableCell>
                        <TableCell className="min-w-56 break-words font-mono text-xs">
                          {source.error ?? "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                    {scraper.sourceCoverage.length === 0 && (
                      <EmptyRow cols={9}>No source coverage reported.</EmptyRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </Section>

            <Section title="Harvest errors">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Source</TableHead>
                    <TableHead>Error</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...errors.entries()].map(([source, message]) => (
                    <TableRow key={source}>
                      <TableCell>{source}</TableCell>
                      <TableCell className="break-words font-mono text-xs">{message}</TableCell>
                    </TableRow>
                  ))}
                  {errors.size === 0 && (
                    <EmptyRow cols={2}>No source errors reported for this run.</EmptyRow>
                  )}
                </TableBody>
              </Table>
            </Section>
          </>
        )}
      </div>
    </main>
  );
}
