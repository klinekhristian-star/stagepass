import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Plus } from "lucide-react";
import { ManageShell } from "@/components/layout/manage-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/store/app-store";
import { formatDate, formatDuration } from "@/lib/utils";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/manage/royalties")({
  component: ManageRoyaltiesPage,
});

function ManageRoyaltiesPage() {
  const reports = useAppStore((s) => s.songReports);
  const addSongReport = useAppStore((s) => s.addSongReport);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [composer, setComposer] = useState("");
  const [listeners, setListeners] = useState("1000");

  const totalPerformances = reports.reduce((n, r) => n + r.listeners, 0);
  const estSoundExchange = totalPerformances * 0.0025;

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !artist.trim()) {
      toast.error("Title and artist required");
      return;
    }
    addSongReport({
      title: title.trim(),
      artist: artist.trim(),
      composer: composer.trim() || "TBD",
      durationSec: 210,
      listeners: Number(listeners) || 0,
      showId: "manual",
      performedAt: new Date().toISOString(),
    });
    toast.success("Song logged for royalty report");
    setTitle("");
    setArtist("");
    setComposer("");
  };

  const exportCsv = () => {
    const header = "title,artist,composer,duration_sec,listeners,performed_at\n";
    const rows = reports
      .map(
        (r) =>
          `"${r.title}","${r.artist}","${r.composer}",${r.durationSec},${r.listeners},${r.performedAt}`,
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `musicvenuelive-royalty-report-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  return (
    <ManageShell
      title="Royalties"
      description="PRO song logs and SoundExchange-ready performance counts."
      actions={
        <Button variant="secondary" onClick={exportCsv}>
          <Download className="size-4" />
          Export CSV
        </Button>
      }
    >
      <Toaster theme="dark" position="bottom-right" />
      <div className="grid gap-3 sm:grid-cols-3 mb-6">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs uppercase tracking-wider text-fg-subtle">Songs logged</p>
            <p className="text-2xl font-semibold tabular mt-1">{reports.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs uppercase tracking-wider text-fg-subtle">
              Performances (listeners × songs)
            </p>
            <p className="text-2xl font-semibold tabular mt-1">
              {totalPerformances.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs uppercase tracking-wider text-fg-subtle">
              Est. SoundExchange @ $0.0025
            </p>
            <p className="text-2xl font-semibold tabular mt-1">
              ${estSoundExchange.toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Plus className="size-4" />
              Log a performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onAdd} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="song">Song title</Label>
                <Input
                  id="song"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="artist">Performing artist</Label>
                <Input
                  id="artist"
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                  placeholder="Band or cover credit"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="composer">Composer / writer</Label>
                <Input
                  id="composer"
                  value={composer}
                  onChange={(e) => setComposer(e.target.value)}
                  placeholder="For PRO distribution"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="listeners">Listeners (concurrent at play)</Label>
                <Input
                  id="listeners"
                  type="number"
                  min={0}
                  value={listeners}
                  onChange={(e) => setListeners(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full">
                Add to report
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-3 overflow-x-auto rounded-2xl border border-border">
          <table className="w-full text-sm min-w-[560px]">
            <thead className="bg-bg-elevated text-left text-xs uppercase tracking-wider text-fg-subtle">
              <tr>
                <th className="px-4 py-3 font-medium">Song</th>
                <th className="px-4 py-3 font-medium">Composer</th>
                <th className="px-4 py-3 font-medium">Duration</th>
                <th className="px-4 py-3 font-medium">Listeners</th>
                <th className="px-4 py-3 font-medium">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {reports.map((r) => (
                <tr key={r.id} className="bg-card">
                  <td className="px-4 py-3">
                    <p className="font-medium">{r.title}</p>
                    <p className="text-xs text-fg-muted">{r.artist}</p>
                  </td>
                  <td className="px-4 py-3 text-fg-muted">{r.composer}</td>
                  <td className="px-4 py-3 tabular text-fg-muted">
                    {formatDuration(r.durationSec)}
                  </td>
                  <td className="px-4 py-3 tabular">{r.listeners.toLocaleString()}</td>
                  <td className="px-4 py-3 text-fg-muted whitespace-nowrap">
                    {formatDate(r.performedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Card className="mt-6">
        <CardContent className="p-5 flex flex-wrap gap-2 items-center">
          <Badge variant="default">ASCAP</Badge>
          <Badge variant="default">BMI</Badge>
          <Badge variant="default">SESAC</Badge>
          <Badge variant="default">GMR</Badge>
          <Badge variant="success">SoundExchange</Badge>
          <p className="text-xs text-fg-subtle w-full sm:w-auto sm:ml-2">
            Blanket public performance licenses + statutory digital performance royalties for
            non-interactive live webcasts.
          </p>
        </CardContent>
      </Card>
    </ManageShell>
  );
}
