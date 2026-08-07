import type { ReactNode } from "react";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { cn } from "@/lib/utils";

export function SiteShell({
  children,
  className,
  bare = false,
}: {
  children: ReactNode;
  className?: string;
  bare?: boolean;
}) {
  return (
    <div className="min-h-dvh flex flex-col stage-glow">
      {!bare && <SiteHeader />}
      <main className={cn("flex-1", className)}>{children}</main>
      {!bare && <SiteFooter />}
    </div>
  );
}
