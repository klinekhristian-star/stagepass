import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { MapPin, Users } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { ShowCard } from "@/components/shows/show-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getVenue } from "@/data/mock";
import { useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/venues/$venueId")({
  component: VenueDetailPage,
});

function VenueDetailPage() {
  const { venueId } = Route.useParams();
  const venue = getVenue(venueId);
  if (!venue) throw notFound();

  const shows = useAppStore((s) => s.shows.filter((x) => x.venueId === venueId));
  const following = useAppStore((s) => s.followingVenues.includes(venueId));
  const toggle = useAppStore((s) => s.toggleFollowVenue);

  return (
    <SiteShell>
      <div className="relative">
        <div className="h-48 sm:h-64 md:h-72 overflow-hidden">
          <img
            src={venue.image}
            alt=""
            className="h-full w-full object-cover"
            crossOrigin="anonymous"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-bg/20 via-bg/40 to-bg" />
        </div>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 -mt-20 relative pb-12 sm:pb-16">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div>
              <Badge variant="primary" className="mb-3">
                Partner since {venue.established}
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
                {venue.name}
              </h1>
              <p className="mt-2 text-fg-muted flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {venue.city}, {venue.state}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="size-3.5" />
                  Cap. {venue.capacity}
                </span>
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant={following ? "secondary" : "default"} onClick={() => toggle(venueId)}>
                {following ? "Following" : "Follow venue"}
              </Button>
              <Button asChild variant="outline">
                <Link to="/live">Live shows</Link>
              </Button>
            </div>
          </div>

          <p className="max-w-2xl text-fg-muted leading-relaxed mb-6">{venue.description}</p>
          <div className="flex flex-wrap gap-1.5 mb-10">
            {venue.genres.map((g) => (
              <Badge key={g} variant="default">
                {g}
              </Badge>
            ))}
          </div>

          <h2 className="text-xl font-semibold tracking-tight mb-4">Shows at this venue</h2>
          {shows.length === 0 ? (
            <p className="text-sm text-fg-muted">No shows scheduled yet.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {shows.map((show) => (
                <ShowCard key={show.id} show={show} />
              ))}
            </div>
          )}
        </div>
      </div>
    </SiteShell>
  );
}
