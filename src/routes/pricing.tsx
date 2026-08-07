import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppStore } from "@/store/app-store";
import { toast, Toaster } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
});

const FREE = [
  "Watch all live club streams",
  "720p quality",
  "Live chat access",
  "Periodic pre-roll & mid-roll ads",
  "Follow venues & artists",
];

const PREMIUM = [
  "Everything in Free",
  "Ad-free viewing",
  "1080p HD streams",
  "Priority access during capacity spikes",
  "Limited-time show replays (when licensed)",
  "Support independent venues",
];

function PricingPage() {
  const isPremium = useAppStore((s) => s.isPremium);
  const setPremium = useAppStore((s) => s.setPremium);

  return (
    <SiteShell>
      <Toaster theme="dark" position="bottom-right" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14">
          <Badge variant="default" className="mb-4">
            Simple pricing
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
            Free to watch. Upgrade when you want more.
          </h1>
          <p className="mt-3 text-fg-muted text-sm sm:text-base">
            Hybrid model from the business plan — ad-supported free tier plus an
            affordable All-Access Pass under $10.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 max-w-3xl mx-auto">
          <Card className={cn(!isPremium && "ring-1 ring-border-strong")}>
            <CardHeader>
              <CardTitle>Free</CardTitle>
              <CardDescription>Ad-supported · unlimited free shows</CardDescription>
              <p className="pt-3">
                <span className="text-3xl font-semibold tracking-tight">$0</span>
                <span className="text-fg-muted text-sm"> / forever</span>
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2.5">
                {FREE.map((f) => (
                  <li key={f} className="flex gap-2 text-sm text-fg-muted">
                    <Check className="size-4 shrink-0 text-fg-subtle mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                variant="secondary"
                className="w-full"
                disabled={!isPremium}
                onClick={() => {
                  setPremium(false);
                  toast.message("Switched to Free tier");
                }}
              >
                {!isPremium ? "Current plan" : "Downgrade to Free"}
              </Button>
            </CardContent>
          </Card>

          <Card className={cn(isPremium && "ring-1 ring-primary")}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>All-Access Pass</CardTitle>
                <Badge variant="primary">Best value</Badge>
              </div>
              <CardDescription>Premium experience for dedicated fans</CardDescription>
              <p className="pt-3">
                <span className="text-3xl font-semibold tracking-tight">$9.99</span>
                <span className="text-fg-muted text-sm"> / month</span>
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2.5">
                {PREMIUM.map((f) => (
                  <li key={f} className="flex gap-2 text-sm text-fg-muted">
                    <Check className="size-4 shrink-0 text-success mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                className="w-full"
                disabled={isPremium}
                onClick={() => {
                  setPremium(true);
                  toast.success("All-Access unlocked", {
                    description: "Demo subscription — no payment charged.",
                  });
                }}
              >
                {isPremium ? "Current plan" : "Start All-Access"}
              </Button>
              <p className="text-xs text-fg-subtle text-center">
                Demo toggle only — no real billing in this preview.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-14 max-w-3xl mx-auto rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="text-lg font-semibold tracking-tight">For venues & partners</h2>
          <p className="mt-2 text-sm text-fg-muted leading-relaxed">
            Clubs partner free of charge for pilot programs. Revenue share on ads,
            ticketed special events, and sponsorships. Equipment packages run roughly
            $3k–$5k per room; we handle PRO licenses, SoundExchange reporting, and CDN
            delivery so you stay focused on the show.
          </p>
          <Button asChild className="mt-5" variant="secondary">
            <Link to="/manage">Open streaming console</Link>
          </Button>
        </div>
      </div>
    </SiteShell>
  );
}
