import { Link } from "@tanstack/react-router";
import { Clapperboard } from "lucide-react";

const linkCls =
  "rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";
const activeCls = "bg-secondary text-foreground";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground">
            <Clapperboard className="size-5" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight">Reelcast</span>
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            to="/"
            className={linkCls}
            activeProps={{ className: activeCls }}
            activeOptions={{ exact: true, includeSearch: false }}
          >
            Articles
          </Link>
          <Link to="/now-showing" className={linkCls} activeProps={{ className: activeCls }}>
            Now showing
          </Link>
          <Link to="/calendar" className={linkCls} activeProps={{ className: activeCls }}>
            Theatre calendar
          </Link>
          <Link to="/ott" className={linkCls} activeProps={{ className: activeCls }}>
            OTT releases
          </Link>
        </nav>
      </div>
    </header>
  );
}
