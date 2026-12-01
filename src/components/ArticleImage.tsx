import { useEffect, useRef, useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";

function resolveImageUrl(src: string | null | undefined, sourceUrl: string): string | null {
  const value = src?.trim();
  if (!value) return null;
  try {
    const url = new URL(value, sourceUrl);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export function ArticleImage({
  src,
  sourceUrl,
  title,
  className,
  priority = false,
}: {
  src: string | null | undefined;
  sourceUrl: string;
  title: string;
  className?: string;
  priority?: boolean;
}) {
  const imageUrl = resolveImageUrl(src, sourceUrl);
  const [failed, setFailed] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setFailed(false);
    const image = imageRef.current;
    if (image && image.complete && image.naturalWidth === 0) setFailed(true);
  }, [imageUrl]);

  const frameClass = cn(
    "flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-linear-to-br from-secondary to-muted",
    className,
  );

  if (!imageUrl || failed) {
    return (
      <div className={frameClass} role="img" aria-label={`No image available for ${title}`}>
        <ImageOff className="size-6 text-muted-foreground/60" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className={frameClass}>
      <img
        ref={imageRef}
        src={imageUrl}
        alt={title}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        referrerPolicy="strict-origin-when-cross-origin"
        onError={() => setFailed(true)}
        className="size-full object-cover"
      />
    </div>
  );
}
