const BASE = "https://ott-api.therama.dev";
// Give up on a hung API so pages show their fallback instead of loading forever.
const TIMEOUT_MS = 15_000;

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`ott-api ${path} -> HTTP ${res.status}`);
  return (await res.json()) as T;
}
