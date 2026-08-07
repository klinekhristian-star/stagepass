import { createFileRoute } from "@tanstack/react-router";
import { ManageShell } from "@/components/layout/manage-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast, Toaster } from "sonner";
import { useState } from "react";

export const Route = createFileRoute("/manage/settings")({
  component: ManageSettingsPage,
});

function ManageSettingsPage() {
  const [org, setOrg] = useState("Music Venue Live");
  const [email, setEmail] = useState("ops@musicvenuelive.com");
  const [drm, setDrm] = useState(true);
  const [watermark, setWatermark] = useState(true);
  const [delay, setDelay] = useState(true);
  const [simulcast, setSimulcast] = useState(false);

  return (
    <ManageShell
      title="Settings"
      description="Organization defaults for production, safety, and distribution."
    >
      <Toaster theme="dark" position="bottom-right" />
      <div className="space-y-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Organization</CardTitle>
            <CardDescription>Shown on partner contracts and royalty exports.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="org">Display name</Label>
              <Input id="org" value={org} onChange={(e) => setOrg(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Ops email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Stream protection</CardTitle>
            <CardDescription>
              Aligns with the technical plan: DRM, watermarking, and broadcast delay.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-center justify-between gap-4 text-sm">
              <span>
                <span className="font-medium block">Tokenized DRM for subscribers</span>
                <span className="text-fg-muted text-xs">
                  Restrict high-quality pulls to authorized sessions
                </span>
              </span>
              <Switch checked={drm} onCheckedChange={setDrm} />
            </label>
            <label className="flex items-center justify-between gap-4 text-sm">
              <span>
                <span className="font-medium block">On-screen watermark</span>
                <span className="text-fg-muted text-xs">Deter unauthorized re-streams</span>
              </span>
              <Switch checked={watermark} onCheckedChange={setWatermark} />
            </label>
            <label className="flex items-center justify-between gap-4 text-sm">
              <span>
                <span className="font-medium block">30-second safety delay</span>
                <span className="text-fg-muted text-xs">
                  Allows moderators to cut egregious on-stage incidents
                </span>
              </span>
              <Switch checked={delay} onCheckedChange={setDelay} />
            </label>
            <label className="flex items-center justify-between gap-4 text-sm">
              <span>
                <span className="font-medium block">Social simulcast (FB / YT)</span>
                <span className="text-fg-muted text-xs">
                  Optional delayed push for marketing — full experience stays on Music Venue Live
                </span>
              </span>
              <Switch checked={simulcast} onCheckedChange={setSimulcast} />
            </label>
          </CardContent>
        </Card>

        <Button
          onClick={() => toast.success("Settings saved", { description: "Demo — local only." })}
        >
          Save settings
        </Button>
      </div>
    </ManageShell>
  );
}
