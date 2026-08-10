import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  CalendarClock,
  Cable,
  LayoutDashboard,
  ListMusic,
  Radio,
  Settings2,
  Video,
} from "lucide-react";
import { SiteHeader } from "./site-header";
import { cn } from "@/lib/utils";

const LINKS: Array<{
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
}> = [
  { to: "/manage", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/manage/streams", label: "Streams", icon: Video },
  { to: "/manage/go-live", label: "Go live", icon: Radio },
  { to: "/manage/encoder", label: "Encoder", icon: Cable },
  { to: "/manage/schedule", label: "Schedule", icon: CalendarClock },
  { to: "/manage/analytics", label: "Analytics", icon: Activity },
  { to: "/manage/royalties", label: "Royalties", icon: ListMusic },
  { to: "/manage/settings", label: "Settings", icon: Settings2 },
];

export function ManageShell({
  children,
  title,
  description,
  actions,
}: {
  children: ReactNode;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-dvh flex flex-col bg-bg">
      <SiteHeader />
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-6 lg:py-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          <aside className="lg:w-52 shrink-0">
            <p className="text-xs font-medium uppercase tracking-wider text-fg-subtle mb-3 px-2">
              Streaming console
            </p>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0 -mx-1 px-1">
              {LINKS.map((link) => {
                const active = link.exact
                  ? pathname === link.to
                  : pathname === link.to || pathname.startsWith(`${link.to}/`);
                const Icon = link.icon;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors",
                      active
                        ? "bg-bg-subtle text-fg"
                        : "text-fg-muted hover:text-fg hover:bg-bg-subtle/60",
                    )}
                  >
                    <Icon className="size-4 shrink-0 opacity-80" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
          <div className="flex-1 min-w-0">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                {description && (
                  <p className="mt-1 text-sm text-fg-muted max-w-xl">{description}</p>
                )}
              </div>
              {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
