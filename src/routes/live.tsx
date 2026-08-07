import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { ShowCard } from "@/components/shows/show-card";
import { Button } from "@/components/ui/button";
import { CITIES, GENRES, getVenue } from "@/data/mock";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/live")({
  component: LivePage,
});

function LivePage() {
  const shows = useAppStore((s) => s.shows);
  const [genre, setGenre] = useState<string>("All");
  const [city, setCity] = useState("All cities");

  const live = useMemo(() => {
    return shows.filter((s) => {
      if (s.status !== "live") return false;
      if (genre !== "All" && s.genre !== genre) return false;
      if (city !== "All cities") {
        const v = getVenue(s.venueId);
        if (!v || v.city !== city) return false;
      }
      return true;
    });
  }, [shows, genre, city]);

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">Live now</h1>
          <p className="mt-1 text-fg-muted text-sm sm:text-base">
            Multi-venue concerts happening across partner clubs right now.
          </p>
        </div>

        <div className="flex flex-col gap-4 mb-8">
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            <FilterChip active={genre === "All"} onClick={() => setGenre("All")}>
              All genres
            </FilterChip>
            {GENRES.map((g) => (
              <FilterChip key={g} active={genre === g} onClick={() => setGenre(g)}>
                {g}
              </FilterChip>
            ))}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {CITIES.map((c) => (
              <FilterChip key={c} active={city === c} onClick={() => setCity(c)}>
                {c}
              </FilterChip>
            ))}
          </div>
        </div>

        {live.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <p className="text-fg-muted">No live shows match these filters.</p>
            <Button
              className="mt-4"
              variant="secondary"
              onClick={() => {
                setGenre("All");
                setCity("All cities");
              }}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {live.map((show) => (
              <ShowCard key={show.id} show={show} />
            ))}
          </div>
        )}
      </div>
    </SiteShell>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-fg"
          : "border-border bg-bg-elevated text-fg-muted hover:text-fg hover:border-border-strong",
      )}
    >
      {children}
    </button>
  );
}
