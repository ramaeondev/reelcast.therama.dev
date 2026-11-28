// Same footer as apps.therama.dev (src/pages/Portfolio.tsx), in this site's theme colours.
const PROFILE = { name: "Rama Subba Reddy, therama.dev", website: "https://therama.dev" };

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-card">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">{PROFILE.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Built and maintained by{" "}
            <a href={PROFILE.website} className="text-primary hover:underline">
              therama.dev
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
