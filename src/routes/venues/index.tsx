import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Users } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { VENUES } from "@/data/mock";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/venues/")({
  component: VenuesPage,
});

function VenuesPage() {
  const following = useAppStore((s) => s.followingVenues);
  const toggle = useAppStore((s) => s.toggleFollowVenue);

  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight">Partner venues</h1>
          <p className="mt-1 text-fg-muted text-sm sm:text-base">
            Independent clubs across the U.S. — follow a room to get notified when they go
            live.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {VENUES.map((venue) => {
            const isFollowing = following.includes(venue.id);
            return (
              <article
                key={venue.id}
                className="group overflow-hidden rounded-2xl border border-border bg-card"
              >
                <div className="relative aspect-[21/9] overflow-hidden">
                  <img
                    src={venue.image}
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    crossOrigin="anonymous"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                  {venue.partnered && (
                    <Badge variant="primary" className="absolute top-3 left-3">
                      Partner
                    </Badge>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold tracking-tight">{venue.name}</h2>
                      <p className="text-sm text-fg-muted flex items-center gap-1 mt-0.5">
                        <MapPin className="size-3.5" />
                        {venue.city}, {venue.state}
                      </p>
                    </div>
                    <span className="text-xs text-fg-subtle tabular flex items-center gap-1 shrink-0">
                      <Users className="size-3.5" />
                      {venue.capacity}
                    </span>
                  </div>
                  <p className="mt-3 text-sm text-fg-muted leading-relaxed line-clamp-2">
                    {venue.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {venue.genres.map((g) => (
                      <Badge key={g} variant="muted">
                        {g}
                      </Badge>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button asChild size="sm">
                      <Link to="/venues/$venueId" params={{ venueId: venue.id }}>
                        View venue
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      variant={isFollowing ? "secondary" : "outline"}
                      onClick={() => toggle(venue.id)}
                      className={cn(isFollowing && "border-border-strong")}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </SiteShell>
  );
}
