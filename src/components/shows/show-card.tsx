import { Link } from "@tanstack/react-router";
import { MapPin, Users } from "lucide-react";
import type { Show } from "@/data/mock";
import { getBand, getVenue } from "@/data/mock";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatTime, formatViewers, cn } from "@/lib/utils";

export function ShowCard({
  show,
  compact = false,
}: {
  show: Show;
  compact?: boolean;
}) {
  const venue = getVenue(show.venueId);
  const band = getBand(show.bandId);
  const isLive = show.status === "live";

  return (
    <Link
      to="/watch/$streamId"
      params={{ streamId: show.id }}
      className={cn(
        "group block overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-border-strong",
        compact && "rounded-xl",
      )}
    >
      <div className={cn("relative overflow-hidden", compact ? "aspect-[16/10]" : "aspect-video")}>
        <img
          src={show.coverImage}
          alt=""
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          crossOrigin="anonymous"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/20 to-transparent" />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {isLive ? (
            <Badge variant="live" className="backdrop-blur-sm">
              <span className="size-1.5 rounded-full bg-live animate-pulse" />
              LIVE
            </Badge>
          ) : show.status === "scheduled" ? (
            <Badge variant="default" className="backdrop-blur-sm bg-bg/70">
              {formatDate(show.startsAt)} · {formatTime(show.startsAt)}
            </Badge>
          ) : (
            <Badge variant="muted">Ended</Badge>
          )}
        </div>
        {isLive && (
          <div className="absolute top-3 right-3">
            <Badge variant="default" className="backdrop-blur-sm bg-bg/70 tabular">
              <Users className="size-3" />
              {formatViewers(show.viewers)}
            </Badge>
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
          <p className="text-xs font-medium text-fg-muted mb-0.5">{show.genre}</p>
          <h3
            className={cn(
              "font-semibold tracking-tight text-fg line-clamp-2",
              compact ? "text-sm" : "text-base sm:text-lg",
            )}
          >
            {band?.name ?? show.title}
          </h3>
          {!compact && (
            <p className="mt-1 text-sm text-fg-muted line-clamp-1 flex items-center gap-1">
              <MapPin className="size-3.5 shrink-0" />
              {venue ? `${venue.name} · ${venue.city}, ${venue.state}` : "Venue TBA"}
            </p>
          )}
        </div>
      </div>
      {compact && (
        <div className="px-3 py-2.5">
          <p className="text-xs text-fg-muted truncate">
            {venue ? `${venue.name}, ${venue.city}` : "Venue TBA"}
          </p>
        </div>
      )}
    </Link>
  );
}
