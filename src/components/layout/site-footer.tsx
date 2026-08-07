import { Link } from "@tanstack/react-router";
import { Radio } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border mt-auto">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-fg">
              <Radio className="size-3.5" />
            </span>
            <span className="font-semibold">Music Venue Live</span>
          </div>
          <p className="text-sm text-fg-muted max-w-xs leading-relaxed">
            Live club performances from across the U.S. — your local music scene, online.
          </p>
          <p className="text-xs text-fg-subtle">MusicVenueLive.com</p>
        </div>
        <div>
          <h4 className="text-sm font-medium mb-3">Watch</h4>
          <ul className="space-y-2 text-sm text-fg-muted">
            <li>
              <Link to="/live" className="hover:text-fg transition-colors">
                Live now
              </Link>
            </li>
            <li>
              <Link to="/schedule" className="hover:text-fg transition-colors">
                Schedule
              </Link>
            </li>
            <li>
              <Link to="/venues" className="hover:text-fg transition-colors">
                Partner venues
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-medium mb-3">For venues</h4>
          <ul className="space-y-2 text-sm text-fg-muted">
            <li>
              <Link to="/manage" className="hover:text-fg transition-colors">
                Streaming console
              </Link>
            </li>
            <li>
              <Link to="/manage/go-live" className="hover:text-fg transition-colors">
                Go live
              </Link>
            </li>
            <li>
              <Link to="/pricing" className="hover:text-fg transition-colors">
                Partnerships
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-medium mb-3">Platform</h4>
          <ul className="space-y-2 text-sm text-fg-muted">
            <li>
              <Link to="/pricing" className="hover:text-fg transition-colors">
                All-Access Pass
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-fg transition-colors">
                Sign in
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between text-xs text-fg-subtle">
          <p>Music licensing via ASCAP, BMI, SESAC, GMR & SoundExchange-ready reporting.</p>
          <p>© Music Venue Live · MusicVenueLive.com</p>
        </div>
      </div>
    </footer>
  );
}
