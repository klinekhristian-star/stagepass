import { useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { Copy, Radio } from "lucide-react";
import { ManageShell } from "@/components/layout/manage-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VENUES } from "@/data/mock";
import { useAppStore } from "@/store/app-store";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/manage/go-live")({
  component: GoLivePage,
});

function GoLivePage() {
  const navigate = useNavigate();
  const goLiveNow = useAppStore((s) => s.goLiveNow);
  const [title, setTitle] = useState("");
  const [bandName, setBandName] = useState("");
  const [venueId, setVenueId] = useState(VENUES[0]?.id ?? "");
  const [quality, setQuality] = useState<"720p" | "1080p">("1080p");
  const [chatEnabled, setChatEnabled] = useState(true);
  const [multiCam, setMultiCam] = useState(true);
  const [notes, setNotes] = useState("");
  const [lastKey, setLastKey] = useState<string | null>(null);

  const onGoLive = () => {
    if (!title.trim() || !bandName.trim() || !venueId) {
      toast.error("Add a title, band, and venue");
      return;
    }
    const id = goLiveNow({
      title: title.trim(),
      bandName: bandName.trim(),
      venueId,
      quality,
      chatEnabled,
      multiCam,
      notes: notes.trim(),
      startsAt: new Date().toISOString(),
    });
    const stream = useAppStore.getState().managedStreams.find((m) => m.id === id);
    setLastKey(stream?.ingestKey ?? null);
    toast.success("You are live", {
      description: "Ingest is open — push RTMP from your encoder.",
    });
    setTimeout(() => navigate({ to: "/manage/streams" }), 900);
  };

  return (
    <ManageShell
      title="Go live"
      description="Configure the room, grab an ingest key, and start broadcasting."
    >
      <Toaster theme="dark" position="bottom-right" />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Stream setup</CardTitle>
            <CardDescription>
              Encoder pushes to our cloud ingest (RTMP or SRT). Multi-bitrate
              transcoding runs automatically.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title">Show title</Label>
              <Input
                id="title"
                placeholder="e.g. Midnight Rails — Outdoor Stage"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="band">Band / artist</Label>
                <Input
                  id="band"
                  placeholder="Artist name"
                  value={bandName}
                  onChange={(e) => setBandName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Venue</Label>
                <Select value={venueId} onValueChange={setVenueId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select venue" />
                  </SelectTrigger>
                  <SelectContent>
                    {VENUES.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.name} — {v.city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Max quality</Label>
              <Select
                value={quality}
                onValueChange={(v) => setQuality(v as "720p" | "1080p")}
              >
                <SelectTrigger className="max-w-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1080p">1080p (recommended)</SelectItem>
                  <SelectItem value="720p">720p</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:gap-8">
              <label className="flex items-center gap-3 text-sm">
                <Switch checked={chatEnabled} onCheckedChange={setChatEnabled} />
                Live chat enabled
              </label>
              <label className="flex items-center gap-3 text-sm">
                <Switch checked={multiCam} onCheckedChange={setMultiCam} />
                Multi-camera production
              </label>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Ops notes</Label>
              <Textarea
                id="notes"
                placeholder="Encoder location, backup path, lighting notes…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <Button type="button" size="lg" onClick={onGoLive}>
              <Radio className="size-4" />
              Start live stream
            </Button>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ingest endpoints</CardTitle>
              <CardDescription>
                Paste into OBS → Settings → Stream (Service: Custom).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-fg-subtle mb-1">RTMP URL (platform)</p>
                <code className="block rounded-lg bg-bg-elevated border border-border px-3 py-2 text-xs break-all text-fg-muted">
                  rtmp://ingest.musicvenuelive.com/live
                </code>
              </div>
              <div>
                <p className="text-xs text-fg-subtle mb-1">Stream key</p>
                <div className="flex gap-2">
                  <code className="flex-1 block rounded-lg bg-bg-elevated border border-border px-3 py-2 text-xs break-all text-fg-muted">
                    {lastKey ?? "Generated when you go live"}
                  </code>
                  {lastKey && (
                    <Button
                      size="icon-sm"
                      variant="secondary"
                      onClick={() => {
                        void navigator.clipboard?.writeText(lastKey);
                        toast.success("Copied");
                      }}
                    >
                      <Copy className="size-3.5" />
                    </Button>
                  )}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-bg-elevated px-3 py-2.5 space-y-1.5">
                <p className="text-xs font-medium text-fg">Test locally with OBS (recommended)</p>
                <p className="text-[11px] text-fg-muted leading-relaxed">
                  Run{" "}
                  <a
                    className="text-fg underline underline-offset-2"
                    href="https://github.com/bluenviron/mediamtx/releases"
                    target="_blank"
                    rel="noreferrer"
                  >
                    MediaMTX
                  </a>{" "}
                  on your machine, then in OBS use Server{" "}
                  <code className="text-fg">rtmp://127.0.0.1/live</code> and Stream Key{" "}
                  <code className="text-fg">test</code>. Open any live show player and paste HLS{" "}
                  <code className="text-fg">http://127.0.0.1:8888/live/test/index.m3u8</code>.
                </p>
                <Button asChild size="sm" variant="secondary" className="mt-1">
                  <Link to="/watch/$streamId" params={{ streamId: "s-live-1" }}>
                    Open player to paste HLS
                  </Link>
                </Button>
              </div>
              <p className="text-xs text-fg-subtle leading-relaxed">
                Recommended: 4500–6000 kbps video, AAC 160 kbps audio, keyframe every 2s.
                Upload bandwidth 5–10 Mbps dedicated. Browsers play HLS, not raw RTMP.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pre-flight checklist</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-fg-muted">
                {[
                  "Soundboard feed + ambient mics connected",
                  "Cameras white-balanced for club lighting",
                  "Encoder multi-bitrate ladder enabled",
                  "Setlist logged for royalty reporting",
                  "Moderator online for live chat",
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
