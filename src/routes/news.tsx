import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import type { ReactNode } from "react";
import { NewsCard } from "@/components/NewsCard";
import {
  announcementsQuery,
  announcementsTotalQuery,
  NEWS_DEFAULT_PER_PAGE,
  NEWS_PER_PAGE,
} from "@/lib/queries";
import { cn } from "@/lib/utils";

type NewsSearch = { page?: number; per?: number };

export const Route = createFileRoute("/news")({
  validateSearch: (s: Record<string, unknown>): NewsSearch => {
    const page = Math.floor(Number(s["page"]));
    const per = Number(s["per"]);
    return {
      ...(page > 1 ? { page } : {}),
      ...((NEWS_PER_PAGE as readonly number[]).includes(per) && per !== NEWS_DEFAULT_PER_PAGE
        ? { per }
        : {}),
    };
  },
  loaderDeps: ({ search }) => ({
    page: search.page ?? 1,
    per: search.per ?? NEWS_DEFAULT_PER_PAGE,
  }),
  loader: ({ context, deps }) => {
    // The total only feeds the "Last" button and page count, so don't block the page on it.
    void context.queryClient.prefetchQuery(announcementsTotalQuery());
    return context.queryClient.ensureQueryData(announcementsQuery(deps.page, deps.per));
  },
  head: () => ({
    meta: [
      { title: "OTT news and announcements — Reelcast" },
      {
        name: "description",
        content:
          "Latest streaming and film announcements gathered from entertainment news sources.",
      },
      { property: "og:title", content: "OTT news and announcements — Reelcast" },
      {
        property: "og:description",
        content: "Latest streaming and film announcements from around the web.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NewsPage,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <p className="p-12 text-center text-muted-foreground">
      {error instanceof Error ? error.message : "Something went wrong."}
    </p>
  ),
});

function NewsPage() {
  const search = Route.useSearch();
  const page = search.page ?? 1;
  const per = search.per ?? NEWS_DEFAULT_PER_PAGE;
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(announcementsQuery(page, per));
  const total = useQuery(announcementsTotalQuery()).data?.total ?? null;
  const lastPage = total != null ? Math.max(1, Math.ceil(total / per)) : null;
  const hasNext = lastPage != null ? page < lastPage : data.data.length === per;
  const first = (page - 1) * per + 1;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-accent">
        Announcements
      </p>
      <h1 className="font-display text-4xl font-bold sm:text-5xl">OTT news</h1>
      <p className="mt-2 text-muted-foreground">
        Fresh streaming and film headlines, with AI summaries as they're analysed.
      </p>

      <div className="mt-6 mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <p>
          {data.data.length > 0 && (
            <>
              Showing {first}–{first + data.data.length - 1}
              {total != null && <> of {total.toLocaleString("en-IN")}</>}
            </>
          )}
        </p>
        <label className="flex items-center gap-2">
          Articles per page
          <select
            value={per}
            onChange={(e) => navigate({ search: { per: Number(e.target.value) } })}
            className="rounded-md border bg-card px-2 py-1 text-foreground"
          >
            {NEWS_PER_PAGE.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      {data.error && (
        <p className="mb-6 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm">
          {data.error}
        </p>
      )}

      <div className="space-y-3">
        {data.data.map((a) => (
          <NewsCard key={a.id} item={a} />
        ))}
      </div>
      {data.data.length === 0 && !data.error && (
        <p className="py-16 text-center text-muted-foreground">No news on this page.</p>
      )}

      <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-1.5">
        <PageLink page={1} disabled={page <= 1} label="First page">
          <ChevronsLeft className="size-4" /> First
        </PageLink>
        <PageLink page={page - 1} disabled={page <= 1} label="Previous page">
          <ChevronLeft className="size-4" /> Previous
        </PageLink>
        <span className="px-3 text-sm text-muted-foreground" aria-current="page">
          Page {page}
          {lastPage != null && <> of {lastPage}</>}
        </span>
        <PageLink page={page + 1} disabled={!hasNext} label="Next page">
          Next <ChevronRight className="size-4" />
        </PageLink>
        <PageLink
          page={lastPage ?? page}
          disabled={lastPage == null || page >= lastPage}
          label="Last page"
        >
          Last <ChevronsRight className="size-4" />
        </PageLink>
      </nav>
    </main>
  );
}

function PageLink({
  page,
  disabled,
  label,
  children,
}: {
  page: number;
  disabled: boolean;
  label: string;
  children: ReactNode;
}) {
  const cls =
    "inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-sm font-medium transition-colors";
  if (disabled) {
    return (
      <span
        aria-disabled="true"
        aria-label={label}
        className={cn(cls, "cursor-not-allowed opacity-40")}
      >
        {children}
      </span>
    );
  }
  return (
    <Link
      to="/news"
      search={(prev: NewsSearch) => ({
        ...(prev.per ? { per: prev.per } : {}),
        ...(page > 1 ? { page } : {}),
      })}
      aria-label={label}
      className={cn(cls, "bg-card hover:bg-muted")}
      onClick={() => window.scrollTo({ top: 0 })}
    >
      {children}
    </Link>
  );
}
