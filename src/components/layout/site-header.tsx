import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, Radio, X } from "lucide-react";
import { SignedIn, SignedOut, UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/app-store";
import { liveShows } from "@/data/mock";

const NAV = [
  { to: "/live", label: "Live now" },
  { to: "/schedule", label: "Schedule" },
  { to: "/venues", label: "Venues" },
  { to: "/pricing", label: "All-Access" },
  { to: "/manage", label: "Manage" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, isPending } = useCurrentUserState();
  const isPremium = useAppStore((s) => s.isPremium);
  const liveCount = liveShows().length;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-bg/85 backdrop-blur-md pt-[var(--grok-banner-h,0px)]">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 shrink-0 group min-w-0">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-fg shrink-0">
            <Radio className="size-4" strokeWidth={2.25} />
          </span>
          <span className="font-semibold tracking-tight text-fg group-hover:text-fg truncate">
            <span className="hidden sm:inline">Music Venue Live</span>
            <span className="sm:hidden">MVL</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 ml-2">
          {NAV.map((item) => {
            const active =
              pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-bg-subtle text-fg" : "text-fg-muted hover:text-fg hover:bg-bg-subtle/70",
                )}
              >
                <span className="inline-flex items-center gap-1.5">
                  {item.label}
                  {item.to === "/live" && liveCount > 0 && (
                    <Badge variant="live" className="h-5 px-1.5 py-0 text-[10px]">
                      {liveCount}
                    </Badge>
                  )}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {isPremium && (
            <Badge variant="primary" className="hidden sm:inline-flex">
              All-Access
            </Badge>
          )}
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link to="/manage/go-live">Go live</Link>
          </Button>
          {isPending ? (
            <div className="h-8 w-8 animate-pulse rounded-full bg-bg-subtle" />
          ) : user ? (
            <SignedIn>
              <UserButton />
            </SignedIn>
          ) : (
            <SignedOut>
              <Button asChild size="sm" variant="secondary">
                <Link to="/login">Sign in</Link>
              </Button>
            </SignedOut>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            className="md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-bg-elevated px-4 py-3 space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={cn(
                "block rounded-md px-3 py-2.5 text-sm font-medium",
                pathname === item.to || pathname.startsWith(`${item.to}/`)
                  ? "bg-bg-subtle text-fg"
                  : "text-fg-muted",
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/manage/go-live"
            onClick={() => setOpen(false)}
            className="block rounded-md px-3 py-2.5 text-sm font-medium text-fg-muted"
          >
            Go live
          </Link>
        </div>
      )}
    </header>
  );
}
