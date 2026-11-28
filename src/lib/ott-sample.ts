// SAMPLE DATA: the OTT release API is still under development. Replace with the live API once it ships.
export type OttRelease = {
  id: string;
  title: string;
  platform: string;
  date: string;
  dateStatus: "confirmed" | "proposed";
  kind: "movie" | "series";
  languages: string[];
  theatricalRelease?: string;
};

export const OTT_PLATFORMS = [
  "Netflix India",
  "Amazon Prime Video India",
  "JioHotstar",
  "ZEE5",
  "SonyLIV",
  "Aha",
  "Sun NXT",
  "Apple TV+",
] as const;

export const OTT_SAMPLE: OttRelease[] = [
  { id: "o1", title: "Lakshmiputhra", platform: "ZEE5", date: "2026-12-26", dateStatus: "proposed", kind: "movie", languages: ["Kannada"], theatricalRelease: "2026-11-27" },
  { id: "o2", title: "The Murder of JonBenét Ramsey", platform: "Netflix India", date: "2026-12-10", dateStatus: "confirmed", kind: "series", languages: ["English"] },
  { id: "o3", title: "Blade Runner 2099", platform: "Amazon Prime Video India", date: "2026-12-04", dateStatus: "confirmed", kind: "series", languages: ["English", "Hindi"] },
  { id: "o4", title: "Mayan Chapter 1", platform: "Sun NXT", date: "2027-01-02", dateStatus: "proposed", kind: "movie", languages: ["Malayalam"], theatricalRelease: "2026-12-03" },
  { id: "o5", title: "KPop Demon Hunters 2", platform: "Netflix India", date: "2026-12-18", dateStatus: "proposed", kind: "movie", languages: ["English", "Hindi"] },
  { id: "o6", title: "Tokyo Taxi", platform: "Amazon Prime Video India", date: "2026-12-29", dateStatus: "proposed", kind: "movie", languages: ["Japanese"], theatricalRelease: "2026-11-29" },
  { id: "o7", title: "Foundation S4", platform: "Apple TV+", date: "2026-12-05", dateStatus: "confirmed", kind: "series", languages: ["English"] },
  { id: "o8", title: "Pushpa Diaries", platform: "Aha", date: "2026-11-28", dateStatus: "confirmed", kind: "series", languages: ["Telugu"] },
  { id: "o9", title: "Mumbai Monsoon", platform: "JioHotstar", date: "2026-11-30", dateStatus: "confirmed", kind: "movie", languages: ["Hindi", "Marathi"] },
  { id: "o10", title: "Scam 2010", platform: "SonyLIV", date: "2026-12-12", dateStatus: "confirmed", kind: "series", languages: ["Hindi"] },
  { id: "o11", title: "Chennai Express Lane", platform: "Sun NXT", date: "2026-12-12", dateStatus: "proposed", kind: "movie", languages: ["Tamil"] },
  { id: "o12", title: "The Railway Men 2", platform: "Netflix India", date: "2026-12-12", dateStatus: "confirmed", kind: "series", languages: ["Hindi"] },
  { id: "o13", title: "Paatal Lok S3", platform: "Amazon Prime Video India", date: "2026-12-19", dateStatus: "proposed", kind: "series", languages: ["Hindi"] },
  { id: "o14", title: "Kantara Legends", platform: "Amazon Prime Video India", date: "2026-11-24", dateStatus: "confirmed", kind: "movie", languages: ["Kannada", "Hindi", "Telugu"], theatricalRelease: "2026-10-02" },
  { id: "o15", title: "Panchayat S5", platform: "Amazon Prime Video India", date: "2027-01-08", dateStatus: "proposed", kind: "series", languages: ["Hindi"] },
  { id: "o16", title: "Hyderabad Blues Redux", platform: "Aha", date: "2026-12-24", dateStatus: "proposed", kind: "movie", languages: ["Telugu"] },
  { id: "o17", title: "Delhi Crime S4", platform: "Netflix India", date: "2026-12-01", dateStatus: "confirmed", kind: "series", languages: ["Hindi", "English"] },
  { id: "o18", title: "Kota Factory S4", platform: "Netflix India", date: "2026-12-31", dateStatus: "proposed", kind: "series", languages: ["Hindi"] },
  { id: "o19", title: "Sita Ramam 2", platform: "JioHotstar", date: "2026-12-20", dateStatus: "proposed", kind: "movie", languages: ["Telugu", "Tamil"] },
  { id: "o20", title: "Mismatched S4", platform: "Netflix India", date: "2026-11-21", dateStatus: "confirmed", kind: "series", languages: ["Hindi"] },
];
