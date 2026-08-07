import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, MapPin } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getBand, getVenue, upcomingShows } from "@/data/mock";
import { formatDate, formatTime } from "@/lib/utils";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/schedule")({
  component: SchedulePage,
});

function SchedulePage() {
  const upcoming = upcomingShows();

  // Group by date label
  const groups = upcoming.reduce<Record<string, typeof upcoming>>((acc, show) => {
    const key = formatDate(show.startsAt);
    (acc[key] ??= []).push(show);
    return acc;
  }, {});

  return (
    <SiteShell>
      <Toaster theme="dark" position="bottom-right" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Schedule</h1>
            <p className="mt-1 text-fg-muted text-sm sm:text-base">
              Upcoming streams from partner venues. Free viewers welcome.
            </p>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link to="/live">Jump to live</Link>
          </Button>
        </div>

        <div className="space-y-10">
          {Object.entries(groups).map(([day, shows]) => (
            <section key={day}>
              <h2 className="text-sm font-medium uppercase tracking-wider text-fg-subtle mb-4">
                {day}
              </h2>
              <ul className="space-y-3">
                {shows.map((show) => {
                  const venue = getVenue(show.venueId);
                  const band = getBand(show.bandId);
                  return (
                    <li
                      key={show.id}
                      className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5"
                    >
                      <div className="sm:w-28 shrink-0">
                        <p className="text-lg font-semibold tabular tracking-tight">
                          {formatTime(show.startsAt).replace(/ [A-Z]{2,5}$/, "")}
                        </p>
                        <p className="text-xs text-fg-subtle">{show.genre}</p>
                      </div>
                      <img
                        src={show.coverImage}
                        alt=""
                        className="hidden sm:block size-16 rounded-lg object-cover shrink-0"
                        crossOrigin="anonymous"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold tracking-tight truncate">
                          {band?.name ?? show.title}
                        </h3>
                        <p className="text-sm text-fg-muted flex items-center gap-1 mt-0.5">
                          <MapPin className="size-3.5 shrink-0" />
                          <span className="truncate">
                            {venue
                              ? `${venue.name} · ${venue.city}, ${venue.state}`
                              : "Venue TBA"}
                          </span>
                        </p>
                        <p className="text-sm text-fg-subtle mt-1 line-clamp-1">
                          {show.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant="default">{show.quality}</Badge>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() =>
                            toast.success("Reminder saved", {
                              description: `We'll notify you before ${band?.name ?? "the show"}.`,
                            })
                          }
                        >
                          <Bell className="size-3.5" />
                          Remind me
                        </Button>
                        <Button asChild size="sm">
                          <Link to="/watch/$streamId" params={{ streamId: show.id }}>
                            Details
                          </Link>
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
