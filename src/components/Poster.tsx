import { useEffect, useRef, useState } from "react";
import { Film } from "lucide-react";
import { cn } from "@/lib/utils";

// PVR poster URLs can refuse to load outside India; fall back to a styled title card.
export function Poster({ src, title, className, priority }: { src: string | null | undefined; title: string; className?: string; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // An image that failed before the page became interactive never fires onError, so check once mounted.
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);
  if (!src || failed)
    return (
      <div className={cn("flex flex-col items-center justify-center gap-2 bg-linear-to-br from-secondary to-muted p-3 text-center", className)}>
        <Film className="size-6 text-primary/70" />
        <span className="line-clamp-3 font-display text-sm font-semibold leading-tight">{title}</span>
      </div>
    );
  return (
    <img ref={ref} src={src} alt={title} loading={priority ? "eager" : "lazy"} onError={() => setFailed(true)} className={cn("object-cover", className)} />
  );
}
