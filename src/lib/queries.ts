import { queryOptions } from "@tanstack/react-query";
import {
  getAnnouncements,
  getAnnouncementsTotal,
  getCities,
  getComingSoon,
  getNowShowing,
} from "./movies.functions";
import { getStatus } from "./status.functions";

const STALE = 1000 * 60 * 30;

export const citiesQuery = () =>
  queryOptions({ queryKey: ["cities"], queryFn: () => getCities(), staleTime: STALE });

export const nowShowingQuery = (city: string) =>
  queryOptions({
    queryKey: ["now-showing", city],
    queryFn: () => getNowShowing({ data: { city } }),
    staleTime: STALE,
  });

export const comingSoonQuery = (city: string) =>
  queryOptions({
    queryKey: ["coming-soon", city],
    queryFn: () => getComingSoon({ data: { city } }),
    staleTime: STALE,
  });

export const NEWS_PER_PAGE = [12, 24, 48, 96] as const;
export const NEWS_DEFAULT_PER_PAGE = 24;

export const announcementsQuery = (page: number, perPage: number) =>
  queryOptions({
    queryKey: ["announcements", page, perPage],
    queryFn: () => getAnnouncements({ data: { limit: perPage, offset: (page - 1) * perPage } }),
    // Don't hold onto the fallback for long when the API failed.
    staleTime: (q) => (q.state.data?.error ? 0 : 1000 * 60 * 5),
  });

export const STATUS_REFRESH_MS = 30_000;

/** Hidden /status page: always fresh, refetched every 30 seconds while open. */
export const statusQuery = () =>
  queryOptions({
    queryKey: ["status"],
    queryFn: () => getStatus(),
    staleTime: 0,
    refetchInterval: STATUS_REFRESH_MS,
  });

export const announcementsTotalQuery = () =>
  queryOptions({
    queryKey: ["announcements-total"],
    queryFn: () => getAnnouncementsTotal(),
    staleTime: (q) => (q.state.data?.total == null ? 0 : 1000 * 60 * 5),
  });
