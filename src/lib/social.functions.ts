import { createServerFn } from "@tanstack/react-start";

export type SocialLink = { platform: string; url: string; label: string };

const API = "https://apps-api.therama.dev/v1/social-links";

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
      const res = await fetch(API, { signal: AbortSignal.timeout(5_000) });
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
