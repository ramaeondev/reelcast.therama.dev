import { format } from "date-fns";

export type CalView = "day" | "week" | "month";

export function parseView(v: unknown): CalView {
  return v === "day" || v === "week" || v === "month" ? v : "month";
}

export function parseDate(v: unknown): string {
  return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "";
}

export const toKey = (d: Date) => format(d, "yyyy-MM-dd");
