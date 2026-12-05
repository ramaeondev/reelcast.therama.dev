import { createServerFn } from "@tanstack/react-start";
import { apiGetAdmin } from "./movies.server";
import { isAdminSessionValid } from "./admin-session.server";
import { fetchAnalyticsResult, fetchStatusResult } from "./status.server";
import type {
  AnalyticsData,
  AnalyticsDays,
  AnalyticsResult,
  PublicStatsResult,
  StatusResult,
} from "./status.types";

/** ott-api health for the hidden /status page. Never throws: an unreachable API is itself the status. */
export const getStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<StatusResult> => {
    if (!(await isAdminSessionValid())) {
      return { stats: null, runs: [], fetchedAt: new Date().toISOString(), error: "Admin login required." };
    }
    return fetchStatusResult();
  },
);

export const getAnalytics = createServerFn({ method: "GET" })
  .inputValidator((data: { days?: AnalyticsDays } | undefined) => ({
    days: data?.days ?? "30",
  }))
  .handler(async ({ data }): Promise<AnalyticsResult> => {
    if (!(await isAdminSessionValid())) {
      return { analytics: null, fetchedAt: new Date().toISOString(), error: "Admin login required." };
    }
    return fetchAnalyticsResult(data.days);
  });

/** Public-facing content statistics: strictly excludes AI tokens, keys, providers, strategies, and internal errors. */
export const getPublicStats = createServerFn({ method: "GET" })
  .inputValidator((data: { days?: AnalyticsDays } | undefined) => ({
    days: data?.days ?? "30",
  }))
  .handler(async ({ data }): Promise<PublicStatsResult> => {
    const fetchedAt = new Date().toISOString();
    try {
      const a = await apiGetAdmin<AnalyticsData>(`/api/v1/analytics?days=${data.days}`);
      return {
        fetchedAt,
        stats: {
          windowDays: a.windowDays,
          overview: {
            totalArticles: a.overview.totalAnnouncements,
            ottRelevantArticles: a.overview.ottAnnouncements,
            totalOttReleases: a.overview.totalOttReleases,
            ottMovies: a.overview.ottMovies,
            ottTv: a.overview.ottTv,
            ottUpcoming: a.overview.ottUpcoming,
            nowShowingFilms: a.overview.nowShowingFilms,
            upcomingMovies: a.overview.upcomingMovies,
            activeCities: a.overview.activeCities,
            totalRatedTitles: a.overview.totalRatedTitles,
          },
          ottReleases: {
            byPlatform: a.ottReleases.byPlatform.map((p) => ({
              platformKey: p.platformKey,
              platformName: p.platformName,
              total: p.total,
              movies: p.movies,
              tv: p.tv,
              upcoming: p.upcoming,
            })),
            byLanguage: a.ottReleases.byLanguage,
          },
          theatrical: {
            byCity: a.theatrical.byCity,
            byLanguage: a.theatrical.byLanguage,
            byGenre: a.theatrical.byGenre,
          },
          news: {
            dailyTrend: a.announcements.dailyTrend.map((d) => ({
              day: d.day,
              total: d.total,
              ott: d.ott,
            })),
            byCategory: a.announcements.byCategory,
            byPublisher: a.announcements.bySource
              .filter((s) => s.isActive && s.total > 0)
              .map((s) => ({
                slug: s.slug,
                name: s.name,
                publisher: s.publisher,
                total: s.total,
                newest: s.newest,
              })),
          },
          upcomingTimeline: a.timeAnalytics.upcomingTimeline,
          ratings: {
            movieRated: a.enrichment.ratingsSummary.movieRated,
            movieAvgImdb: a.enrichment.ratingsSummary.movieAvgImdb,
            movieAvgRt: a.enrichment.ratingsSummary.movieAvgRt,
            tvRated: a.enrichment.ratingsSummary.tvRated,
            tvAvgImdb: a.enrichment.ratingsSummary.tvAvgImdb,
            tvAvgRt: a.enrichment.ratingsSummary.tvAvgRt,
            topRatedMovies: a.enrichment.topRatedMovies,
          },
        },
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("public-stats:", message);
      return {
        stats: null,
        fetchedAt,
        error: "Statistics are temporarily unavailable.",
      };
    }
  });
