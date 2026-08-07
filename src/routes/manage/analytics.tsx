import { createFileRoute } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ManageShell } from "@/components/layout/manage-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppStore } from "@/store/app-store";
import { formatViewers } from "@/lib/utils";

export const Route = createFileRoute("/manage/analytics")({
  component: ManageAnalyticsPage,
});

function ManageAnalyticsPage() {
  const analytics = useAppStore((s) => s.analytics);
  const streams = useAppStore((s) => s.managedStreams);
  const live = streams.filter((s) => s.status === "live");
  const totalPeak = streams.reduce((n, s) => n + s.peakViewers, 0);
  const freeShare = 68;
  const premiumShare = 32;

  return (
    <ManageShell
      title="Analytics"
      description="Audience, free vs premium mix, and per-stream performance."
    >
      <div className="grid gap-3 sm:grid-cols-3 mb-6">
        {[
          {
            label: "Tonight peak",
            value: formatViewers(Math.max(...analytics.map((a) => a.viewers), 0)),
          },
          { label: "Lifetime streams", value: String(live.length) },
          {
            label: "Historical peak sum",
            value: formatViewers(totalPeak),
          },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <p className="text-xs uppercase tracking-wider text-fg-subtle">{s.label}</p>
              <p className="text-2xl font-semibold tabular mt-1">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Free vs premium viewers</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics}>
                <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="hour" tick={{ fill: "#71717a", fontSize: 12 }} />
                <YAxis tick={{ fill: "#71717a", fontSize: 12 }} width={40} />
                <Tooltip
                  contentStyle={{
                    background: "#121214",
                    border: "1px solid #27272a",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend />
                <Bar dataKey="free" name="Free" fill="#52525b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="premium" name="Premium" fill="#e4e4e7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Concurrent trend</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics}>
                <CartesianGrid stroke="#27272a" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="hour" tick={{ fill: "#71717a", fontSize: 12 }} />
                <YAxis tick={{ fill: "#71717a", fontSize: 12 }} width={40} />
                <Tooltip
                  contentStyle={{
                    background: "#121214",
                    border: "1px solid #27272a",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="viewers"
                  stroke="#a1a1aa"
                  strokeWidth={2}
                  dot={false}
                  name="Viewers"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Audience mix (est.)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-3 overflow-hidden rounded-full bg-bg-muted">
            <div className="bg-fg-subtle" style={{ width: `${freeShare}%` }} />
            <div className="bg-primary" style={{ width: `${premiumShare}%` }} />
          </div>
          <div className="mt-3 flex gap-6 text-sm text-fg-muted">
            <span>Free {freeShare}%</span>
            <span>All-Access {premiumShare}%</span>
          </div>
          <p className="mt-4 text-xs text-fg-subtle leading-relaxed max-w-2xl">
            Share these metrics with partner clubs after each show. Ad CPM inventory
            scales with free concurrent viewers; subscription conversion improves with
            multi-genre scheduling density.
          </p>
        </CardContent>
      </Card>
    </ManageShell>
  );
}
