import { createFileRoute, Link } from "@tanstack/react-router";
import { Cable, Copy, ExternalLink, Radio, Square } from "lucide-react";
import { ManageShell } from "@/components/layout/manage-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getVenue } from "@/data/mock";
import { useAppStore } from "@/store/app-store";
import { formatDate, formatTime, formatViewers } from "@/lib/utils";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/manage/streams")({
  component: ManageStreamsPage,
});

function statusBadge(status: string) {
  if (status === "live") return <Badge variant="live">LIVE</Badge>;
  if (status === "scheduled") return <Badge variant="default">Scheduled</Badge>;
  if (status === "ended") return <Badge variant="muted">Ended</Badge>;
  return <Badge variant="outline">Draft</Badge>;
}

function ManageStreamsPage() {
  const streams = useAppStore((s) => s.managedStreams);
  const endStream = useAppStore((s) => s.endStream);
  const deleteManagedStream = useAppStore((s) => s.deleteManagedStream);

  return (
    <ManageShell
      title="Streams"
      description="All live, scheduled, and ended broadcasts across partner venues."
      actions={
        <div className="flex gap-2">
          <Button asChild variant="secondary">
            <Link to="/manage/encoder">
              <Cable className="size-4" />
              Encoder
            </Link>
          </Button>
          <Button asChild>
            <Link to="/manage/go-live">
              <Radio className="size-4" />
              Go live
            </Link>
          </Button>
        </div>
      }
    >
      <Toaster theme="dark" position="bottom-right" />
      <div className="overflow-x-auto rounded-2xl border border-border">
        <table className="w-full text-sm min-w-[720px]">
          <thead className="bg-bg-elevated text-left text-xs uppercase tracking-wider text-fg-subtle">
            <tr>
              <th className="px-4 py-3 font-medium">Stream</th>
              <th className="px-4 py-3 font-medium">Venue</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Playback</th>
              <th className="px-4 py-3 font-medium">Viewers</th>
              <th className="px-4 py-3 font-medium">Start</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {streams.map((stream) => {
              const venue = getVenue(stream.venueId);
              const watchId = stream.showId ?? `s-${stream.id}`;
              return (
                <tr key={stream.id} className="bg-card hover:bg-bg-elevated/50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-fg">{stream.title}</p>
                    <p className="text-xs text-fg-muted">{stream.bandName}</p>
                  </td>
                  <td className="px-4 py-3 text-fg-muted">
                    {venue ? `${venue.name}` : "—"}
                    <span className="block text-xs text-fg-subtle">
                      {venue ? `${venue.city}, ${venue.state}` : ""}
                    </span>
                  </td>
                  <td className="px-4 py-3">{statusBadge(stream.status)}</td>
                  <td className="px-4 py-3">
                    {stream.playbackUrl ? (
                      <Badge variant="default" className="font-normal">
                        HLS set
                      </Badge>
                    ) : (
                      <span className="text-xs text-fg-subtle">Not configured</span>
                    )}
                  </td>
                  <td className="px-4 py-3 tabular text-fg-muted">
                    {stream.status === "live" ? formatViewers(stream.viewers) : "—"}
                  </td>
                  <td className="px-4 py-3 text-fg-muted whitespace-nowrap">
                    <span className="block text-xs">{formatDate(stream.startsAt)}</span>
                    {formatTime(stream.startsAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Button asChild size="icon-sm" variant="ghost" title="Encoder setup">
                        <Link to="/manage/encoder">
                          <Cable className="size-3.5" />
                        </Link>
                      </Button>
                      {stream.status === "live" && (
                        <Button asChild size="icon-sm" variant="ghost" title="Audience player">
                          <Link to="/watch/$streamId" params={{ streamId: watchId }}>
                            <ExternalLink className="size-3.5" />
                          </Link>
                        </Button>
                      )}
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        title="Copy ingest key"
                        onClick={() => {
                          void navigator.clipboard?.writeText(stream.ingestKey);
                          toast.success("Ingest key copied");
                        }}
                      >
                        <Copy className="size-3.5" />
                      </Button>
                      {stream.status === "live" && (
                        <Button
                          size="icon-sm"
                          variant="destructive"
                          title="End stream"
                          onClick={() => {
                            endStream(stream.id);
                            toast.message("Stream ended");
                          }}
                        >
                          <Square className="size-3.5" />
                        </Button>
                      )}
                      {stream.status !== "live" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteManagedStream(stream.id)}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </ManageShell>
  );
}
