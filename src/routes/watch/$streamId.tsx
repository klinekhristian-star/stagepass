import { useEffect, useMemo } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Heart, ListMusic, MapPin, Share2 } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { StreamPlayer } from "@/components/player/stream-player";
import { LiveChat } from "@/components/player/live-chat";
import { ShowCard } from "@/components/shows/show-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getBand, getShow, getVenue } from "@/data/mock";
import { startViewerTick, useAppStore } from "@/store/app-store";
import { formatDate, formatTime, formatViewers } from "@/lib/utils";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/watch/$streamId")({
  component: WatchPage,
});

function WatchPage() {
  const { streamId } = Route.useParams();
  const storeShow = useAppStore((s) => s.shows.find((x) => x.id === streamId));
  const show = storeShow ?? getShow(streamId);
  if (!show) throw notFound();

  const isPremium = useAppStore((s) => s.isPremium);
  const followingBands = useAppStore((s) => s.followingBands);
  const toggleBand = useAppStore((s) => s.toggleFollowBand);
  const allShows = useAppStore((s) => s.shows);
  const managed = useAppStore((s) =>
    s.managedStreams.find(
      (m) => m.showId === streamId || m.title === show.title,
    ),
  );

  const venue = getVenue(show.venueId);
  const band = getBand(show.bandId);
  const followingBand = band ? followingBands.includes(band.id) : false;

  // Venue-configured HLS (encoder page) wins; never show setup UI to audience.
  const playbackSrc = managed?.playbackUrl || show.playbackUrl || null;

  const otherLive = useMemo(
    () => allShows.filter((x) => x.status === "live" && x.id !== show.id).slice(0, 3),
    [allShows, show.id],
  );

  useEffect(() => {
    startViewerTick();
  }, []);

  return (
    <SiteShell>
      <Toaster theme="dark" position="bottom-right" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_340px]">
          <div className="min-w-0 space-y-5">
            <StreamPlayer show={show} sourceUrl={playbackSrc} />

            {!isPremium && show.status === "live" && (
              <div className="rounded-xl border border-border bg-bg-elevated px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-sm text-fg-muted">
                  Free tier · short ads between songs. Upgrade for ad-free 1080p.
                </p>
                <Button asChild size="sm" className="shrink-0">
                  <Link to="/pricing">Get All-Access</Link>
                </Button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant={show.status === "live" ? "live" : "default"}>
                    {show.status === "live"
                      ? "Live"
                      : show.status === "scheduled"
                        ? "Upcoming"
                        : "Ended"}
                  </Badge>
                  <Badge variant="muted">{show.genre}</Badge>
                  <Badge variant="muted">{show.quality}</Badge>
                </div>
                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                  {show.title}
                </h1>
                <p className="mt-2 text-sm text-fg-muted flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {venue ? (
                    <Link
                      to="/venues/$venueId"
                      params={{ venueId: venue.id }}
                      className="hover:text-fg transition-colors"
                    >
                      {venue.name} · {venue.city}, {venue.state}
                    </Link>
                  ) : (
                    "Venue TBA"
                  )}
                </p>
                <p className="mt-3 text-sm text-fg-muted leading-relaxed max-w-2xl">
                  {show.description}
                </p>
                {show.status === "scheduled" && (
                  <p className="mt-2 text-sm text-fg">
                    Starts {formatDate(show.startsAt)} · {formatTime(show.startsAt)}
                  </p>
                )}
                {show.status === "live" && (
                  <p className="mt-2 text-sm text-fg-subtle tabular">
                    {formatViewers(show.viewers)} watching · peak{" "}
                    {formatViewers(show.peakViewers)}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2 shrink-0">
                {band && (
                  <Button
                    size="sm"
                    variant={followingBand ? "secondary" : "outline"}
                    onClick={() => toggleBand(band.id)}
                  >
                    <Heart
                      className="size-3.5"
                      fill={followingBand ? "currentColor" : "none"}
                    />
                    {followingBand ? "Following" : "Follow artist"}
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    void navigator.clipboard?.writeText(window.location.href);
                    toast.success("Link copied");
                  }}
                >
                  <Share2 className="size-3.5" />
                  Share
                </Button>
              </div>
            </div>

            {show.setlist && show.setlist.length > 0 && (
              <div className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center gap-2 mb-3">
                  <ListMusic className="size-4 text-fg-muted" />
                  <h2 className="text-sm font-semibold">Setlist / reporting</h2>
                </div>
                <ol className="space-y-2">
                  {show.setlist.map((song, i) => (
                    <li
                      key={song}
                      className="flex items-center gap-3 text-sm text-fg-muted"
                    >
                      <span className="tabular text-fg-subtle w-5">{i + 1}</span>
                      <span className="text-fg">{song}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 text-xs text-fg-subtle">
                  Song performances are logged for PRO and SoundExchange royalty reports.
                </p>
              </div>
            )}

            {band && (
              <div className="rounded-2xl border border-border bg-card p-5 flex gap-4">
                <img
                  src={band.image}
                  alt=""
                  className="size-16 sm:size-20 rounded-xl object-cover shrink-0"
                  crossOrigin="anonymous"
                />
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-fg-subtle">
                    Artist
                  </p>
                  <h2 className="text-lg font-semibold tracking-tight">{band.name}</h2>
                  <p className="text-sm text-fg-muted mt-1">
                    {band.genre} · {band.hometown}
                  </p>
                  <p className="text-sm text-fg-muted mt-2 leading-relaxed">{band.bio}</p>
                </div>
              </div>
            )}
          </div>

          <aside className="space-y-4">
            {show.chatEnabled && show.status === "live" ? (
              <div id="live-chat" className="lg:sticky lg:top-20 h-[min(70vh,560px)]">
                <LiveChat showId={show.id} />
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-card p-5 text-sm text-fg-muted">
                Chat opens when this show goes live.
              </div>
            )}

            {otherLive.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold mb-3">Also live</h3>
                <div className="space-y-3">
                  {otherLive.map((s) => (
                    <ShowCard key={s.id} show={s} compact />
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </SiteShell>
  );
}
