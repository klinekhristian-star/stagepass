import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Activity,
  Eye,
  Radio,
  Signal,
  Users,
  Video,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ManageShell } from "@/components/layout/manage-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVenue } from "@/data/mock";
import { useAppStore } from "@/store/app-store";
import { formatViewers } from "@/lib/utils";

export const Route = createFileRoute("/manage/")({
  component: ManageOverviewPage,
});

function ManageOverviewPage() {
  const streams = useAppStore((s) => s.managedStreams);
  const analytics = useAppStore((s) => s.analytics);
  const live = streams.filter((s) => s.status === "live");
  const scheduled = streams.filter((s) => s.status === "scheduled");
  const totalViewers = live.reduce((n, s) => n + s.viewers, 0);
  const peak = live.reduce((n, s) => Math.max(n, s.peakViewers), 0);
  const avgBitrate =
    live.length > 0
      ? Math.round(live.reduce((n, s) => n + s.bitrate, 0) / live.length)
      : 0;

  const stats = [
    {
      label: "Live streams",
      value: String(live.length),
      icon: Radio,
      hint: `${scheduled.length} scheduled`,
    },
    {
      label: "Concurrent viewers",
      value: formatViewers(totalViewers),
      icon: Users,
      hint: `Peak ${formatViewers(peak)}`,
    },
    {
      label: "Avg bitrate",
      value: avgBitrate ? `${(avgBitrate / 1000).toFixed(1)} Mbps` : "—",
      icon: Signal,
      hint: "Multi-bitrate ladder",
    },
    {
      label: "Active ingest",
      value: String(live.length),
      icon: Video,
      hint: "RTMP / SRT ready",
    },
  ];

  return (
    <ManageShell
      title="Overview"
      description="Real-time health of your multi-venue streaming network."
      actions={
        <Button asChild>
          <Link to="/manage/go-live">
            <Radio className="size-4" />
            Go live
          </Link>
        </Button>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 mb-6">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium uppercase tracking-wider text-fg-subtle">
                  {s.label}
                </p>
                <s.icon className="size-4 text-fg-subtle" />
              </div>
              <p className="text-2xl font-semibold tracking-tight tabular">{s.value}</p>
              <p className="text-xs text-fg-muted mt-1">{s.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5 mb-6">
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="size-4 text-fg-muted" />
              Viewership tonight
            </CardTitle>
          </CardHeader>
          <CardContent className="h-64 pl-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="viewersFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a1a1aa" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#a1a1aa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="hour"
                  tick={{ fill: "#71717a", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#71717a", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                />
                <Tooltip
                  contentStyle={{
                    background: "#121214",
                    border: "1px solid #27272a",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="viewers"
                  stroke="#e4e4e7"
                  fill="url(#viewersFill)"
                  strokeWidth={2}
                  name="Viewers"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Live streams</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {live.length === 0 ? (
              <p className="text-sm text-fg-muted py-6 text-center">No streams live.</p>
            ) : (
              live.map((stream) => {
                const venue = getVenue(stream.venueId);
                return (
                  <div
                    key={stream.id}
                    className="rounded-xl border border-border bg-bg-elevated p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{stream.title}</p>
                        <p className="text-xs text-fg-muted truncate">
                          {venue?.name ?? "Venue"} · {stream.bandName}
                        </p>
                      </div>
                      <Badge variant="live">LIVE</Badge>
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-xs text-fg-subtle tabular">
                      <span className="inline-flex items-center gap-1">
                        <Eye className="size-3" />
                        {formatViewers(stream.viewers)}
                      </span>
                      <span>{(stream.bitrate / 1000).toFixed(1)} Mbps</span>
                      <span>{stream.quality}</span>
                    </div>
                  </div>
                );
              })
            )}
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link to="/manage/streams">Manage all streams</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Quick actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          {[
            {
              to: "/manage/go-live" as const,
              title: "Start a stream",
              body: "Generate ingest key and go live from any partner room.",
            },
            {
              to: "/manage/schedule" as const,
              title: "Schedule show",
              body: "Publish upcoming sets to the public calendar.",
            },
            {
              to: "/manage/royalties" as const,
              title: "Export royalties",
              body: "Song reports ready for PROs and SoundExchange.",
            },
          ].map((a) => (
            <Link
              key={a.to}
              to={a.to}
              className="rounded-xl border border-border bg-bg-elevated p-4 hover:border-border-strong transition-colors"
            >
              <p className="text-sm font-medium">{a.title}</p>
              <p className="text-xs text-fg-muted mt-1 leading-relaxed">{a.body}</p>
            </Link>
          ))}
        </CardContent>
      </Card>
    </ManageShell>
  );
}
