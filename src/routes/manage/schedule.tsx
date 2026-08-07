import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarPlus } from "lucide-react";
import { ManageShell } from "@/components/layout/manage-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { VENUES } from "@/data/mock";
import { useAppStore } from "@/store/app-store";
import { formatDate, formatTime } from "@/lib/utils";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/manage/schedule")({
  component: ManageSchedulePage,
});

function ManageSchedulePage() {
  const scheduleStream = useAppStore((s) => s.scheduleStream);
  const streams = useAppStore((s) =>
    s.managedStreams
      .filter((m) => m.status === "scheduled")
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()),
  );

  const [title, setTitle] = useState("");
  const [bandName, setBandName] = useState("");
  const [venueId, setVenueId] = useState(VENUES[0]?.id ?? "");
  const [startsAt, setStartsAt] = useState("");

  const onSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !bandName.trim() || !startsAt) {
      toast.error("Fill in title, band, and start time");
      return;
    }
    scheduleStream({
      title: title.trim(),
      bandName: bandName.trim(),
      venueId,
      quality: "1080p",
      chatEnabled: true,
      multiCam: false,
      notes: "",
      startsAt: new Date(startsAt).toISOString(),
    });
    toast.success("Show scheduled");
    setTitle("");
    setBandName("");
    setStartsAt("");
  };

  return (
    <ManageShell
      title="Schedule"
      description="Plan upcoming club streams for the public calendar."
    >
      <Toaster theme="dark" position="bottom-right" />
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CalendarPlus className="size-4" />
              New scheduled stream
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSchedule} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="stitle">Title</Label>
                <Input
                  id="stitle"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Show title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sband">Band</Label>
                <Input
                  id="sband"
                  value={bandName}
                  onChange={(e) => setBandName(e.target.value)}
                  placeholder="Artist"
                />
              </div>
              <div className="space-y-2">
                <Label>Venue</Label>
                <Select value={venueId} onValueChange={setVenueId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VENUES.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="when">Starts at</Label>
                <Input
                  id="when"
                  type="datetime-local"
                  value={startsAt}
                  onChange={(e) => setStartsAt(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full">
                Schedule show
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-3">
          {streams.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-fg-muted">
                No scheduled streams yet.
              </CardContent>
            </Card>
          ) : (
            streams.map((s) => {
              const venue = VENUES.find((v) => v.id === s.venueId);
              return (
                <Card key={s.id}>
                  <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="default">Scheduled</Badge>
                        <span className="text-xs text-fg-subtle tabular">
                          {formatDate(s.startsAt)} · {formatTime(s.startsAt)}
                        </span>
                      </div>
                      <p className="font-medium">{s.title}</p>
                      <p className="text-sm text-fg-muted">
                        {s.bandName}
                        {venue ? ` · ${venue.name}` : ""}
                      </p>
                    </div>
                    <Badge variant="muted">{s.quality}</Badge>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </ManageShell>
  );
}
