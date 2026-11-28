import { queryOptions } from "@tanstack/react-query";
import { getCities, getComingSoon, getNowShowing } from "./movies.functions";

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
