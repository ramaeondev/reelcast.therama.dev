import { createServerFn } from "@tanstack/react-start";

export type SocialLink = { platform: string; url: string; label: string };

// Shared therama.dev social links (static.social_links), read the same way news.therama.dev and
// apps.therama.dev do. The key is Supabase's publishable key, meant for public clients.
const API = "https://api-v3.therama.dev/rest/v1/social_links";
const PUBLISHABLE_KEY = "sb_publishable_TvfycUXoZ1whU1e-L8qhH-_PwN2YmxB";

/** Used when the shared API is down, so the footer always shows the profiles. */
export const FALLBACK_SOCIAL_LINKS: SocialLink[] = [
  { platform: "github", url: "https://github.com/ramaeon", label: "GitHub" },
  { platform: "linkedin", url: "https://www.linkedin.com/in/ramaeon/", label: "LinkedIn" },
  { platform: "twitter", url: "https://twitter.com/ramaeon", label: "X (Twitter)" },
  { platform: "npm", url: "https://www.npmjs.com/~ramaeon", label: "npm" },
];

export const getSocialLinks = createServerFn({ method: "GET" }).handler(
  async (): Promise<SocialLink[]> => {
    try {
      const res = await fetch(
        `${API}?select=platform,url,display_name&is_active=eq.true&order=sort_order.asc`,
        {
          headers: { apikey: PUBLISHABLE_KEY, "Accept-Profile": "static" },
          signal: AbortSignal.timeout(5_000),
        },
      );
      if (!res.ok) throw new Error(`social_links -> HTTP ${res.status}`);
      const rows = (await res.json()) as { platform: string; url: string; display_name: string }[];
      const links = rows
        .filter((r) => /^https?:\/\//i.test(r.url))
        .map((r) => ({ platform: r.platform, url: r.url, label: r.display_name }));
      return links.length ? links : FALLBACK_SOCIAL_LINKS;
    } catch (e) {
      console.error(e);
      return FALLBACK_SOCIAL_LINKS;
    }
  },
);
