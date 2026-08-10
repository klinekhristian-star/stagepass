import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  Headphones,
  Radio,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { ShowCard } from "@/components/shows/show-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { VENUES, upcomingShows } from "@/data/mock";
import { formatViewers } from "@/lib/utils";
import { startViewerTick, useAppStore } from "@/store/app-store";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const shows = useAppStore((s) => s.shows);
  const live = shows.filter((s) => s.status === "live");
  const upcoming = upcomingShows().slice(0, 4);
  const totalViewers = live.reduce((n, s) => n + s.viewers, 0);
  const featured = live[0];

  useEffect(() => {
    startViewerTick();
  }, []);

  return (
    <SiteShell>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={
              featured?.coverImage ??
              "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1600&h=900&fit=crop&q=80"
            }
            alt=""
            className="h-full w-full object-cover opacity-40 noise-fade"
            crossOrigin="anonymous"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-bg/40 via-bg/80 to-bg" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-16 sm:pt-24 pb-14 sm:pb-20">
          <div className="max-w-2xl">
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <Badge variant="live">
                <span className="size-1.5 rounded-full bg-live animate-pulse" />
                {live.length} live now
              </Badge>
              <Badge variant="default">{formatViewers(totalViewers)} watching</Badge>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-semibold tracking-tight text-balance leading-[1.08]">
              Your local music scene,{" "}
              <span className="text-fg-muted">streamed live.</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg text-fg-muted max-w-xl leading-relaxed">
              Real-time concerts from independent U.S. clubs — multi-cam production,
              soundboard audio, and a community watching together. Free with ads, or go
              All-Access for ad-free HD.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {featured ? (
                <Button asChild size="lg">
                  <Link to="/watch/$streamId" params={{ streamId: featured.id }}>
                    Watch live
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              ) : (
                <Button asChild size="lg">
                  <Link to="/live">
                    Watch live
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              )}
              <Button asChild size="lg" variant="secondary">
                <Link to="/manage">Venue console</Link>
              </Button>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg-subtle">
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="size-3.5" />
                {VENUES.length} partner clubs
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="size-3.5" />
                Fully licensed streaming
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Headphones className="size-3.5" />
                Soundboard-quality audio
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">Live right now</h2>
            <p className="text-sm text-fg-muted mt-1">Drop into a club without leaving home</p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/live">
              See all <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {live.map((show) => (
            <ShowCard key={show.id} show={show} />
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-bg-elevated/50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: Radio,
                title: "Club-quality production",
                body: "Multi-cam, low-light cameras, and a direct soundboard feed — not a phone propped on a table.",
              },
              {
                icon: Users,
                title: "Watch with the room",
                body: "Live chat, artist shoutouts, and a shared audience that feels like the balcony at a packed show.",
              },
              {
                icon: Sparkles,
                title: "Built for venues",
                body: "We handle licensing, ingest, and the streaming stack so clubs can reach fans beyond capacity.",
              },
            ].map((item) => (
              <Card key={item.title} className="bg-card/80">
                <CardContent className="p-6">
                  <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-bg-subtle border border-border">
                    <item.icon className="size-5 text-fg" />
                  </div>
                  <h3 className="font-semibold tracking-tight">{item.title}</h3>
                  <p className="mt-2 text-sm text-fg-muted leading-relaxed">{item.body}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">Coming up</h2>
            <p className="text-sm text-fg-muted mt-1">Set a reminder — free and All-Access welcome</p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/schedule">
              Full schedule <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {upcoming.map((show) => (
            <ShowCard key={show.id} show={show} compact />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-10 sm:pb-14">
        <div className="rounded-2xl border border-border bg-card overflow-hidden">
          <div className="grid lg:grid-cols-2">
            <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
              <Badge variant="default" className="w-fit mb-4">
                For clubs & promoters
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
                Expand capacity without expanding the room.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-fg-muted leading-relaxed max-w-md">
                Partner venues get production gear, PRO-compliant licensing, and a
                dedicated streaming console — go live in minutes, report royalties
                automatically, and share analytics after every show.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild>
                  <Link to="/manage">Open console</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/venues">Browse partners</Link>
                </Button>
              </div>
            </div>
            <div className="relative min-h-[240px] lg:min-h-0">
              <img
                src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&h=900&fit=crop&q=80"
                alt="Club stage"
                className="absolute inset-0 h-full w-full object-cover"
                crossOrigin="anonymous"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-card via-transparent to-transparent lg:from-card/80" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-16 sm:pb-20">
        <div className="rounded-2xl border border-border bg-bg-elevated px-6 py-8 sm:px-10 sm:py-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
              All-Access Pass — $9.99/mo
            </h2>
            <p className="mt-1 text-sm text-fg-muted max-w-lg">
              Ad-free viewing, 1080p streams, and early access to exclusive sets. Less
              than a cover charge for unlimited clubs.
            </p>
          </div>
          <Button asChild size="lg" className="shrink-0">
            <Link to="/pricing">View plans</Link>
          </Button>
        </div>
      </section>
    </SiteShell>
  );
}
