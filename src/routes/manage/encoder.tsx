import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Cable,
  CheckCircle2,
  Copy,
  ExternalLink,
  Radio,
  Save,
  Wifi,
} from "lucide-react";
import { ManageShell } from "@/components/layout/manage-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getVenue } from "@/data/mock";
import { useAppStore } from "@/store/app-store";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/manage/encoder")({
  component: EncoderConfigPage,
});

function EncoderConfigPage() {
  const streams = useAppStore((s) => s.managedStreams);
  const updateManagedStream = useAppStore((s) => s.updateManagedStream);

  const liveOrScheduled = useMemo(
    () =>
      streams.filter((s) => s.status === "live" || s.status === "scheduled"),
    [streams],
  );

  const [selectedId, setSelectedId] = useState(
    () => liveOrScheduled[0]?.id ?? streams[0]?.id ?? "",
  );
  const stream = streams.find((s) => s.id === selectedId) ?? streams[0];
  const venue = stream ? getVenue(stream.venueId) : undefined;

  const [rtmpUrl, setRtmpUrl] = useState(stream?.rtmpUrl ?? "rtmp://127.0.0.1/live");
  const [streamKey, setStreamKey] = useState(stream?.ingestKey ?? "");
  const [playbackUrl, setPlaybackUrl] = useState(stream?.playbackUrl ?? "");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!stream) return;
    setRtmpUrl(stream.rtmpUrl ?? "rtmp://127.0.0.1/live");
    setStreamKey(stream.ingestKey);
    setPlaybackUrl(stream.playbackUrl ?? "");
    setDirty(false);
  }, [stream?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const publicWatchId = stream?.showId ?? (stream ? `s-${stream.id}` : "");
  const audiencePath = publicWatchId ? `/watch/${publicWatchId}` : "";

  const copy = (label: string, value: string) => {
    void navigator.clipboard?.writeText(value);
    toast.success(`${label} copied`);
  };

  const save = () => {
    if (!stream) return;
    const url = playbackUrl.trim();
    if (url && !/^https?:\/\//i.test(url) && !url.endsWith(".m3u8")) {
      toast.error("Playback URL should be an https://…m3u8 (or http for local tools)");
      return;
    }
    updateManagedStream(stream.id, {
      rtmpUrl: rtmpUrl.trim() || "rtmp://127.0.0.1/live",
      playbackUrl: url || undefined,
    });
    setDirty(false);
    toast.success("Encoder config saved", {
      description: url
        ? "Audience player will load this HLS source automatically."
        : "Playback URL cleared — player uses demo until set.",
    });
  };

  return (
    <ManageShell
      title="Encoder setup"
      description="Configure OBS/RTMP ingest and the HLS playback URL. Audience only sees the clean player — no technical controls."
      actions={
        <Button asChild variant="secondary">
          <Link to="/manage/go-live">
            <Radio className="size-4" />
            Go live
          </Link>
        </Button>
      }
    >
      <Toaster theme="dark" position="bottom-right" />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Select stream</CardTitle>
              <CardDescription>
                Each room/show has its own ingest key and playback source.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Stream</Label>
                <Select
                  value={stream?.id}
                  onValueChange={(v) => {
                    setSelectedId(v);
                    setDirty(false);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a stream" />
                  </SelectTrigger>
                  <SelectContent>
                    {streams.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        {s.title} · {s.status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {stream && (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {stream.status === "live" ? (
                    <Badge variant="live">LIVE</Badge>
                  ) : (
                    <Badge variant="muted">{stream.status}</Badge>
                  )}
                  <span className="text-fg-muted">
                    {stream.bandName}
                    {venue ? ` · ${venue.name}` : ""}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Cable className="size-4" />
                OBS / encoder publish
              </CardTitle>
              <CardDescription>
                Paste these into OBS → Settings → Stream (Service: Custom). Not shown to fans.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="rtmp">RTMP server</Label>
                <div className="flex gap-2">
                  <Input
                    id="rtmp"
                    className="font-mono text-xs"
                    value={rtmpUrl}
                    onChange={(e) => {
                      setRtmpUrl(e.target.value);
                      setDirty(true);
                    }}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    onClick={() => copy("RTMP URL", rtmpUrl)}
                  >
                    <Copy className="size-4" />
                  </Button>
                </div>
                <p className="text-[11px] text-fg-subtle">
                  Local test: <code className="text-fg-muted">rtmp://127.0.0.1/live</code> (MediaMTX).
                  Production: your cloud ingest host.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="key">Stream key</Label>
                <div className="flex gap-2">
                  <Input
                    id="key"
                    className="font-mono text-xs"
                    value={streamKey}
                    readOnly
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    onClick={() => copy("Stream key", streamKey)}
                  >
                    <Copy className="size-4" />
                  </Button>
                </div>
                <p className="text-[11px] text-fg-subtle">
                  Local MediaMTX often uses key <code className="text-fg-muted">test</code>. Platform
                  keys are unique per room.
                </p>
              </div>

              <div className="rounded-lg border border-border bg-bg-elevated px-3 py-2.5 text-xs text-fg-muted leading-relaxed">
                <p className="font-medium text-fg mb-1">Recommended encode</p>
                4500–6000 kbps video · AAC 160 kbps · keyframe every 2s · 5–10 Mbps upload
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Wifi className="size-4" />
                Audience playback (HLS)
              </CardTitle>
              <CardDescription>
                After RTMP is transcoded, paste the HTTPS HLS (.m3u8) URL here. The public player
                loads it automatically — fans never see this field.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="hls">HLS playback URL</Label>
                <Input
                  id="hls"
                  className="font-mono text-xs"
                  placeholder="https://….trycloudflare.com/live/test/index.m3u8"
                  value={playbackUrl}
                  onChange={(e) => {
                    setPlaybackUrl(e.target.value);
                    setDirty(true);
                  }}
                />
              </div>

              <div className="rounded-lg border border-border bg-bg-elevated px-3 py-2.5 text-xs text-fg-muted space-y-1.5 leading-relaxed">
                <p className="font-medium text-fg">Local demo path (what you just tested)</p>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>MediaMTX running + OBS publishing</li>
                  <li>
                    <code className="text-fg">cloudflared tunnel --url http://127.0.0.1:8888</code>
                  </li>
                  <li>
                    Paste{" "}
                    <code className="text-fg">
                      https://…trycloudflare.com/live/test/index.m3u8
                    </code>
                  </li>
                  <li>Save — open audience link below</li>
                </ol>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={save} disabled={!stream}>
                  <Save className="size-4" />
                  Save for audience
                  {dirty ? " *" : ""}
                </Button>
                {audiencePath && (
                  <Button asChild type="button" variant="secondary">
                    <Link
                      to="/watch/$streamId"
                      params={{ streamId: publicWatchId }}
                      target="_blank"
                    >
                      <ExternalLink className="size-4" />
                      Open audience player
                    </Link>
                  </Button>
                )}
              </div>

              {stream?.playbackUrl && (
                <p className="text-xs text-emerald-400/90 flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 shrink-0" />
                  Playback configured — audience player will use this source.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">How it works</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-fg-muted space-y-3 leading-relaxed">
              <div className="rounded-lg border border-border bg-bg-elevated p-3 space-y-2">
                <p className="text-xs font-medium uppercase tracking-wider text-fg-subtle">
                  Venue (hidden)
                </p>
                <p>
                  Encoder → RTMP ingest → transcoder → HLS URL saved here
                </p>
              </div>
              <div className="rounded-lg border border-border bg-bg-elevated p-3 space-y-2">
                <p className="text-xs font-medium uppercase tracking-wider text-fg-subtle">
                  Audience (public)
                </p>
                <p>
                  Opens <code className="text-fg text-xs">/watch/…</code> and only sees video +
                  chat — no OBS, keys, or URLs.
                </p>
              </div>
              <p className="text-xs text-fg-subtle">
                Production venues will use managed cloud ingest (auto HLS). This page lets you
                wire any RTMP → HLS pipeline today.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Checklist</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-fg-muted">
                {[
                  "OBS Service: Custom",
                  "Server + stream key match this page",
                  "HLS URL is https:// (for the live site)",
                  "Save config before sharing the show link",
                  "Fans open Watch live / show card only",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1.5 size-1.5 rounded-full bg-fg-subtle shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </ManageShell>
  );
}
