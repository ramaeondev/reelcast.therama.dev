import { createFileRoute } from "@tanstack/react-router";
import { parseISO } from "date-fns";
import { Construction } from "lucide-react";
import { ReleaseCalendar, type CalEvent } from "@/components/ReleaseCalendar";
import { parseDate, parseView, toKey, type CalView } from "@/lib/calendar-search";
import { OTT_PLATFORMS, OTT_SAMPLE } from "@/lib/ott-sample";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ott")({
  validateSearch: (s: Record<string, unknown>): { view?: CalView; date?: string; platform?: string | undefined } => ({
    ...(s["view"] ? { view: parseView(s["view"]) } : {}),
    ...(parseDate(s["date"]) ? { date: parseDate(s["date"]) } : {}),
    ...(typeof s["platform"] === "string" && s["platform"] ? { platform: s["platform"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "OTT release calendar — Reelcast" },
      { name: "description", content: "Which movies and shows arrive on which streaming platform, and when." },
      { property: "og:title", content: "OTT release calendar — Reelcast" },
      { property: "og:description", content: "Streaming release dates by platform in a calendar view." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OttPage,
});

function OttPage() {
  const search = Route.useSearch();
  const view = search.view ?? "month";
  const date = search.date ?? "";
  const platform = search.platform ?? "";
  const navigate = Route.useNavigate();
  const events: CalEvent[] = OTT_SAMPLE.filter((r) => !platform || r.platform === platform).map((r) => ({
    id: r.id,
    title: r.title,
    date: r.date,
    image: null,
    meta: `${r.platform} · ${r.kind === "movie" ? "Movie" : "Series"} · ${r.languages.join(", ")}${r.theatricalRelease ? ` · In theatres from ${r.theatricalRelease}` : ""}`,
    tags: [r.platform, r.dateStatus === "confirmed" ? "Confirmed date" : "Proposed date"],
    label: `${r.platform} · ${r.dateStatus === "confirmed" ? "Confirmed" : "Proposed"}`,
    tone: r.dateStatus === "confirmed" ? "accent" : "muted",
  }));

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-primary/40 bg-primary/10 p-4">
        <Construction className="mt-0.5 size-5 shrink-0 text-primary" />
        <div className="text-sm">
          <p className="font-semibold">Under development — sample data</p>
          <p className="text-muted-foreground">The OTT release feed isn't live yet. Titles and dates below are examples and will be replaced by real data.</p>
        </div>
      </div>
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-accent">Streaming</p>
      <h1 className="font-display text-4xl font-bold sm:text-5xl">OTT release calendar</h1>
      <p className="mt-2 text-muted-foreground">What lands on which platform, with confirmed and proposed streaming dates.</p>
      <div className="mt-6 mb-6 flex flex-wrap gap-2">
        {["", ...OTT_PLATFORMS].map((p) => (
          <button
            key={p || "all"}
            onClick={() => navigate({ search: (s) => ({ ...s, platform: p || undefined }) })}
            aria-pressed={platform === p}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              platform === p ? "border-accent bg-accent text-accent-foreground" : "bg-card/60 text-muted-foreground hover:text-foreground",
            )}
          >
            {p || "All platforms"}
          </button>
        ))}
      </div>
      <ReleaseCalendar
        events={events}
        view={view}
        date={date ? parseISO(date) : new Date()}
        onChange={(n) =>
          navigate({ search: (p) => ({ ...p, ...(n.view ? { view: n.view } : {}), ...(n.date ? { date: toKey(n.date) } : {}) }) })
        }
      />
    </main>
  );
}
