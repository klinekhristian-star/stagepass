import { useEffect, useMemo, useRef, useState } from "react";
import {
  Maximize,
  MessageSquare,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Users,
} from "lucide-react";
import type { Show } from "@/data/mock";
import { getBand, getVenue } from "@/data/mock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDuration, formatViewers, cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

/** Demo concert ambient loop (Big Buck Bunny sample — reliable CDN) */
const DEMO_VIDEO =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

export function StreamPlayer({
  show,
  className,
}: {
  show: Show;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [elapsed, setElapsed] = useState(show.durationSec ?? 0);
  const isPremium = useAppStore((s) => s.isPremium);
  const liveViewers = useAppStore(
    (s) => s.shows.find((x) => x.id === show.id)?.viewers ?? show.viewers,
  );
  const liveStatus = useAppStore(
    (s) => s.shows.find((x) => x.id === show.id)?.status ?? show.status,
  );
  const venue = getVenue(show.venueId);
  const band = getBand(show.bandId);
  const isLive = liveStatus === "live";

  const qualityLabel = useMemo(() => {
    if (isPremium) return "1080p HD";
    return "720p";
  }, [isPremium]);

  useEffect(() => {
    if (!isLive) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [isLive]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) {
      void v.play().catch(() => setPlaying(false));
    } else {
      v.pause();
    }
  }, [playing]);

  const togglePlay = () => setPlaying((p) => !p);
  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };
  const toggleFs = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen();
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border bg-black aspect-video group",
        className,
      )}
    >
      <video
        ref={videoRef}
        src={DEMO_VIDEO}
        className="h-full w-full object-cover"
        playsInline
        loop
        muted={muted}
        autoPlay
        poster={show.coverImage}
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
      <div className="pointer-events-none absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {isLive ? (
            <Badge variant="live">
              <span className="size-1.5 rounded-full bg-live animate-pulse" />
              LIVE
            </Badge>
          ) : (
            <Badge variant="muted">ENDED</Badge>
          )}
          <Badge variant="default" className="bg-black/50 backdrop-blur-sm border-white/10">
            {qualityLabel}
          </Badge>
          {!isPremium && (
            <Badge
              variant="default"
              className="bg-black/50 backdrop-blur-sm border-white/10 hidden sm:inline-flex"
            >
              Ad-supported
            </Badge>
          )}
        </div>
        {isLive && (
          <Badge
            variant="default"
            className="bg-black/50 backdrop-blur-sm border-white/10 tabular"
          >
            <Users className="size-3" />
            {formatViewers(liveViewers)}
          </Badge>
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
        <div className="mb-3">
          <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white drop-shadow">
            {band?.name ?? show.title}
          </h2>
          <p className="text-sm text-white/75">
            {venue ? `${venue.name} · ${venue.city}, ${venue.state}` : show.title}
            {isLive && <span className="tabular"> · {formatDuration(elapsed)}</span>}
          </p>
        </div>

        <div className="flex items-center gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
          <Button
            size="icon-sm"
            variant="ghost"
            className="text-white hover:bg-white/15 hover:text-white"
            onClick={togglePlay}
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            className="text-white hover:bg-white/15 hover:text-white"
            onClick={toggleMute}
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </Button>
          <div className="flex-1" />
          <Button
            size="icon-sm"
            variant="ghost"
            className="text-white hover:bg-white/15 hover:text-white hidden sm:inline-flex"
            aria-label="Chat"
            asChild
          >
            <a href="#live-chat">
              <MessageSquare className="size-4" />
            </a>
          </Button>
          <Button
            size="icon-sm"
            variant="ghost"
            className="text-white hover:bg-white/15 hover:text-white"
            onClick={toggleFs}
            aria-label="Fullscreen"
          >
            <Maximize className="size-4" />
          </Button>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-16 right-4 text-[10px] font-medium tracking-widest text-white/40 uppercase">
        Music Venue Live
      </div>
    </div>
  );
}
