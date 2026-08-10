import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  Cable,
  Heart,
  ListMusic,
  MapPin,
  Radio,
  Share2,
  Signal,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { StreamPlayer } from "@/components/player/stream-player";
import { LiveChat } from "@/components/player/live-chat";
import { ShowCard } from "@/components/shows/show-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getBand, getShow, getVenue } from "@/data/mock";
import { startViewerTick, useAppStore } from "@/store/app-store";
import { formatDate, formatTime, formatViewers } from "@/lib/utils";
import { toast, Toaster } from "sonner";

const STORAGE_KEY = "mvl-test-hls-url";

export const Route = createFileRoute("/watch/$streamId")({
  component: WatchPage,
  validateSearch: (search: Record<string, unknown>): { src?: string } => {
    if (typeof search.src === "string" && search.src.length > 0) {
      return { src: search.src };
    }
    return {};
  },
});

function WatchPage() {
  const { streamId } = Route.useParams();
  const { src: srcParam } = Route.useSearch();
  const storeShow = useAppStore((s) => s.shows.find((x) => x.id === streamId));
  const show = storeShow ?? getShow(streamId);
  if (!show) throw notFound();

  const isPremium = useAppStore((s) => s.isPremium);
  const followingBands = useAppStore((s) => s.followingBands);
  const toggleBand = useAppStore((s) => s.toggleFollowBand);
  const allShows = useAppStore((s) => s.shows);

  const venue = getVenue(show.venueId);
  const band = getBand(show.bandId);
  const followingBand = band ? followingBands.includes(band.id) : false;

  const [draftSrc, setDraftSrc] = useState("");
  const [activeSrc, setActiveSrc] = useState<string | null>(null);
  const [signal, setSignal] = useState<"idle" | "connecting" | "live" | "error">("idle");

  const otherLive = useMemo(
    () => allShows.filter((x) => x.status === "live" && x.id !== show.id).slice(0, 3),
    [allShows, show.id],
  );

  useEffect(() => {
    startViewerTick();
  }, []);

  useEffect(() => {
    const fromQuery = srcParam?.trim();
    const fromStorage =
      typeof window !== "undefined" ? localStorage.getItem(STORAGE_KEY)?.trim() : null;
    const initial = fromQuery || fromStorage || show.playbackUrl || null;
    setActiveSrc(initial);
    setDraftSrc(initial ?? "");
  }, [srcParam, show.playbackUrl, show.id]);

  const applySource = () => {
    const url = draftSrc.trim();
    setActiveSrc(url || null);
    if (url) {
      localStorage.setItem(STORAGE_KEY, url);
      toast.success("Playback source set", {
        description: "Player will load this HLS/MP4 after OBS → RTMP → transcoder.",
      });
    } else {
      localStorage.removeItem(STORAGE_KEY);
      toast.message("Using demo loop");
    }
  };

  const clearSource = () => {
    setDraftSrc("");
    setActiveSrc(null);
    localStorage.removeItem(STORAGE_KEY);
    toast.message("Cleared — demo loop restored");
  };

  return (
    <SiteShell>
      <Toaster theme="dark" position="bottom-right" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_340px]">
          <div className="min-w-0 space-y-5">
            <StreamPlayer
              show={show}
              sourceUrl={activeSrc}
              onSourceStatus={(s) => setSignal(s)}
            />

            <div className="rounded-2xl border border-border bg-card/80 p-4 sm:p-5">
              <div className="flex items-start gap-3 mb-3">
                <div className="flex size-9 items-center justify-center rounded-lg bg-bg-subtle border border-border shrink-0">
                  <Cable className="size-4 text-fg" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold tracking-tight flex items-center gap-2">
                    OBS / live source test
                    <Badge variant="muted" className="font-normal">
                      RTMP → HLS
                    </Badge>
                  </h2>
                  <p className="text-xs text-fg-muted mt-1 leading-relaxed">
                    Browsers play <strong className="font-medium text-fg-muted">HLS</strong> (.m3u8),
                    not raw RTMP. This site is <strong className="text-fg-muted">HTTPS</strong>, so
                    plain <code className="text-[11px]">http://127.0.0.1</code> is blocked — use a
                    free HTTPS tunnel (below) or a cloud HLS URL.
                  </p>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                <Input
                  value={draftSrc}
                  onChange={(e) => setDraftSrc(e.target.value)}
                  placeholder="https://….trycloudflare.com/live/test/index.m3u8"
                  className="font-mono text-xs"
                />
                <Button type="button" onClick={applySource}>
                  Load in player
                </Button>
                <Button type="button" variant="outline" onClick={clearSource}>
                  Clear
                </Button>
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const demo =
                      "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8";
                    setDraftSrc(demo);
                    setActiveSrc(demo);
                    localStorage.setItem(STORAGE_KEY, demo);
                    toast.success("Loaded public demo HLS", {
                      description: "Confirms the player works — then swap in your tunnel URL.",
                    });
                  }}
                >
                  Try public demo HLS
                </Button>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2 text-xs text-fg-subtle">
                <div className="rounded-lg border border-border bg-bg-elevated px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-fg-subtle mb-1 flex items-center gap-1">
                    <Radio className="size-3" /> OBS + MediaMTX (local)
                  </p>
                  <p className="text-[11px] text-fg-muted">
                    Service: <span className="text-fg">Custom…</span>
                  </p>
                  <p className="text-[11px] text-fg-muted break-all">
                    Server: <code className="text-fg">rtmp://127.0.0.1/live</code>
                  </p>
                  <p className="text-[11px] text-fg-muted">
                    Stream key: <code className="text-fg">test</code>
                  </p>
                  <p className="mt-2 text-[11px] leading-relaxed text-fg-muted">
                    <span className="text-fg font-medium">HTTPS tunnel (required for this site):</span>{" "}
                    install{" "}
                    <a
                      className="text-fg underline underline-offset-2"
                      href="https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      cloudflared
                    </a>
                    , then run{" "}
                    <code className="text-fg">cloudflared tunnel --url http://127.0.0.1:8888</code>
                    . Paste the printed{" "}
                    <code className="text-fg">https://….trycloudflare.com/live/test/index.m3u8</code>
                  </p>
                </div>
                <div className="rounded-lg border border-border bg-bg-elevated px-3 py-2">
                  <p className="text-[10px] uppercase tracking-wider text-fg-subtle mb-1 flex items-center gap-1">
                    <Signal className="size-3" /> Player status
                  </p>
                  <p className="text-[11px] text-fg">
                    {signal === "live" && "Receiving feed"}
                    {signal === "connecting" && "Connecting…"}
                    {signal === "error" &&
                      "No signal — need https:// HLS (not http://127.0.0.1 on this site)"}
                    {signal === "idle" && "Demo loop (no custom source)"}
                    {activeSrc ? (
                      <span className="block mt-0.5 text-fg-subtle truncate" title={activeSrc}>
                        {activeSrc}
                      </span>
                    ) : null}
                  </p>
                </div>
              </div>

              <details className="mt-3 text-xs text-fg-muted">
                <summary className="cursor-pointer text-fg font-medium">
                  Full OBS → player setup steps
                </summary>
                <ol className="mt-2 list-decimal pl-4 space-y-1.5 leading-relaxed">
                  <li>
                    Keep{" "}
                    <a
                      className="text-fg underline underline-offset-2"
                      href="https://github.com/bluenviron/mediamtx/releases"
                      target="_blank"
                      rel="noreferrer"
                    >
                      MediaMTX
                    </a>{" "}
                    running (RTMP :1935, HLS :8888).
                  </li>
                  <li>
                    OBS → Settings → Stream: Service <strong>Custom</strong>, Server{" "}
                    <code className="text-fg">rtmp://127.0.0.1/live</code>, Stream Key{" "}
                    <code className="text-fg">test</code>. Start Streaming.
                  </li>
                  <li>
                    Confirm local HLS in a new browser tab:{" "}
                    <code className="text-fg">http://127.0.0.1:8888/live/test/index.m3u8</code>{" "}
                    (should download/show playlist text).
                  </li>
                  <li>
                    Open a second terminal and run:{" "}
                    <code className="text-fg">
                      cloudflared tunnel --url http://127.0.0.1:8888
                    </code>
                    . Copy the <code className="text-fg">https://….trycloudflare.com</code> URL.
                  </li>
                  <li>
                    Paste{" "}
                    <code className="text-fg">
                      https://YOUR-SUBDOMAIN.trycloudflare.com/live/test/index.m3u8
                    </code>{" "}
                    above → <strong>Load in player</strong>.
                  </li>
                  <li>
                    Or skip the tunnel: use Cloudflare Stream / Mux RTMP + their https playback
                    URL.
                  </li>
                </ol>
              </details>
            </div>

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
