import { useEffect, useMemo, useRef, useState } from "react";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  Radio,
  Volume2,
  VolumeX,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import type { Show } from "@/data/mock";
import { getBand, getVenue } from "@/data/mock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDuration, formatViewers, cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";

/** Fallback when no live HLS source is set. */
const DEMO_VIDEO =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

function isHlsUrl(url: string) {
  return /\.m3u8($|\?)/i.test(url) || url.includes("application/vnd.apple.mpegurl");
}

export function StreamPlayer({
  show,
  className,
  sourceUrl,
  onSourceStatus,
}: {
  show: Show;
  className?: string;
  /** HLS (.m3u8) or progressive MP4 URL from OBS → RTMP → transcoder. */
  sourceUrl?: string | null;
  onSourceStatus?: (
    status: "idle" | "connecting" | "live" | "error",
    detail?: string,
  ) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<{ destroy: () => void } | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [elapsed, setElapsed] = useState(show.durationSec ?? 0);
  const [fullscreen, setFullscreen] = useState(false);
  const [signal, setSignal] = useState<"idle" | "connecting" | "live" | "error">("idle");
  const [signalDetail, setSignalDetail] = useState("");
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

  const resolvedUrl = (sourceUrl || show.playbackUrl || "").trim();
  const mode = !resolvedUrl ? "none" : isHlsUrl(resolvedUrl) ? "hls" : "mp4";

  const qualityLabel = useMemo(() => {
    if (mode === "hls") return isPremium ? "ABR · up to 1080p" : "ABR · 720p";
    if (isPremium) return "1080p HD";
    return "720p";
  }, [isPremium, mode]);

  useEffect(() => {
    if (!isLive) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [isLive]);

  useEffect(() => {
    const onFs = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    const report = (
      s: "idle" | "connecting" | "live" | "error",
      detail = "",
    ) => {
      if (cancelled) return;
      setSignal(s);
      setSignalDetail(detail);
      onSourceStatus?.(s, detail);
    };

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }
    video.removeAttribute("src");
    video.load();

    const url = resolvedUrl || DEMO_VIDEO;
    const useHls = resolvedUrl ? isHlsUrl(resolvedUrl) : false;
    report("connecting", useHls ? "Opening HLS from transcoder…" : "Loading stream…");

    const startPlayback = () => {
      if (cancelled) return;
      if (playing) void video.play().catch(() => setPlaying(false));
    };

    (async () => {
      try {
        if (useHls) {
          // HTTPS page cannot load http://127.0.0.1 (mixed content) — fail clearly.
          if (
            typeof window !== "undefined" &&
            window.location.protocol === "https:" &&
            url.startsWith("http://")
          ) {
            report(
              "error",
              "Blocked: site is HTTPS, stream is HTTP. Use an https:// HLS URL (cloudflared tunnel) or a cloud provider.",
            );
            return;
          }

          const Hls = (await import("hls.js")).default;
          if (cancelled) return;

          // Prefer hls.js (Chrome/Edge). Native only as last resort (Safari).
          if (Hls.isSupported()) {
            const hls = new Hls({
              enableWorker: true,
              lowLatencyMode: true,
              backBufferLength: 30,
              xhrSetup: (xhr) => {
                // Helpful when MediaMTX is local; harmless elsewhere.
                try {
                  xhr.withCredentials = false;
                } catch {
                  /* ignore */
                }
              },
            });
            hlsRef.current = hls;
            hls.loadSource(url);
            hls.attachMedia(video);
            hls.on(Hls.Events.MANIFEST_PARSED, () => {
              report("live", "HLS · adaptive");
              startPlayback();
            });
            hls.on(Hls.Events.ERROR, (_e, data) => {
              if (!data.fatal) return;
              const detail =
                data.type === Hls.ErrorTypes.NETWORK_ERROR
                  ? "Network / CORS / stream offline"
                  : data.type === Hls.ErrorTypes.MEDIA_ERROR
                    ? "Media decode error"
                    : data.type || "HLS error";
              report("error", detail);
              if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
              else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
            });
            return;
          }

          if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = url;
            video.addEventListener(
              "loadedmetadata",
              () => {
                report("live", "Native HLS");
                startPlayback();
              },
              { once: true },
            );
            video.addEventListener(
              "error",
              () => report("error", "Native HLS failed — check stream URL"),
              { once: true },
            );
            return;
          }

          report("error", "HLS not supported in this browser");
        } else {
          video.src = url;
          video.loop = !resolvedUrl;
          video.addEventListener(
            "loadeddata",
            () => {
              report(
                resolvedUrl ? "live" : "idle",
                resolvedUrl ? "Progressive" : "Demo loop",
              );
              startPlayback();
            },
            { once: true },
          );
          video.addEventListener(
            "error",
            () => report("error", "Media failed to load"),
            { once: true },
          );
        }
      } catch (err) {
        report("error", err instanceof Error ? err.message : "Player init failed");
      }
    })();

    return () => {
      cancelled = true;
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedUrl]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing) void v.play().catch(() => setPlaying(false));
    else v.pause();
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
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen();
  };

  const signalBadge = {
    idle: { label: "Demo", icon: Radio, cls: "text-white/70" },
    connecting: { label: "Connecting", icon: Wifi, cls: "text-amber-300" },
    live: {
      label: mode === "hls" ? "Live feed" : "Playing",
      icon: Wifi,
      cls: "text-emerald-300",
    },
    error: { label: "No signal", icon: WifiOff, cls: "text-red-300" },
  }[signal];

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border bg-black aspect-video group shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_20px_50px_-20px_rgba(0,0,0,0.8)]",
        className,
      )}
    >
      <video
        ref={videoRef}
        className="h-full w-full object-cover"
        playsInline
        muted={muted}
        autoPlay
        poster={show.coverImage}
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/40" />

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
          <Badge variant="default" className="bg-black/55 backdrop-blur-sm border-white/10">
            {qualityLabel}
          </Badge>
          <Badge
            variant="default"
            className={cn(
              "bg-black/55 backdrop-blur-sm border-white/10 gap-1.5",
              signalBadge.cls,
            )}
          >
            <signalBadge.icon className="size-3" />
            {signalBadge.label}
          </Badge>
        </div>
        {isLive && (
          <Badge
            variant="default"
            className="bg-black/55 backdrop-blur-sm border-white/10 tabular"
          >
            <Users className="size-3" />
            {formatViewers(liveViewers)}
          </Badge>
        )}
      </div>

      {!playing && (
        <button
          type="button"
          onClick={togglePlay}
          className="absolute inset-0 z-10 flex items-center justify-center"
          aria-label="Play"
        >
          <span className="flex size-16 sm:size-20 items-center justify-center rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white shadow-xl transition hover:bg-white/25">
            <Play className="size-7 sm:size-8 fill-white ml-1" />
          </span>
        </button>
      )}

      <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 z-20">
        <div className="mb-3">
          <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white drop-shadow">
            {band?.name ?? show.title}
          </h2>
          <p className="text-sm text-white/75">
            {venue ? `${venue.name} · ${venue.city}, ${venue.state}` : show.title}
            {isLive && <span className="tabular"> · {formatDuration(elapsed)}</span>}
            {signalDetail && <span className="text-white/45"> · {signalDetail}</span>}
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
          <div className="flex-1 h-1 rounded-full bg-white/15 overflow-hidden mx-2">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                signal === "live"
                  ? "w-full bg-live/80"
                  : signal === "connecting"
                    ? "w-1/3 bg-amber-400/80 animate-pulse"
                    : "w-1/4 bg-white/40",
              )}
            />
          </div>
          <Button
            size="icon-sm"
            variant="ghost"
            className="text-white hover:bg-white/15 hover:text-white"
            onClick={toggleFs}
            aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"}
          >
            {fullscreen ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
          </Button>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-16 right-4 text-[10px] font-medium tracking-widest text-white/35 uppercase">
        Music Venue Live
      </div>
    </div>
  );
}
