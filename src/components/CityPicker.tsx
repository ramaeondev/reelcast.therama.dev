import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import type { City } from "@/lib/movies.types";

export function CityPicker({ cities, value, onChange }: { cities: City[]; value: string; onChange: (slug: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <MapPin className="size-4 text-primary" />
      {cities.map((c) => (
        <button
          key={c.slug}
          onClick={() => onChange(c.slug)}
          aria-pressed={value === c.slug}
          className={cn(
            "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
            value === c.slug ? "border-primary bg-primary text-primary-foreground" : "bg-card/60 text-muted-foreground hover:text-foreground",
          )}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
