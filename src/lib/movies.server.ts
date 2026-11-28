const BASE = "https://ott-api.therama.dev";

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`ott-api ${path} -> HTTP ${res.status}`);
  return (await res.json()) as T;
}
