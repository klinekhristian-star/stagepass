import { createFileRoute, Link } from "@tanstack/react-router";
import { Radio } from "lucide-react";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SiteShell } from "@/components/layout/site-shell";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  return (
    <SiteShell className="flex items-center justify-center px-4 py-16">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-xl bg-primary text-primary-fg">
            <Radio className="size-5" />
          </div>
          <CardTitle className="text-xl">Sign in to Music Venue Live</CardTitle>
          <CardDescription>
            Save favorites, unlock All-Access, and manage venue streams on MusicVenueLive.com.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 pt-4">
          {authEnabled ? (
            GROK_PROVIDERS.map((p) => (
              <Button
                key={p.providerId}
                type="button"
                variant="secondary"
                className="w-full h-11"
                onClick={() => signIn(p.providerId, { callbackURL: "/" })}
              >
                Continue with {p.label}
              </Button>
            ))
          ) : (
            <p className="text-sm text-fg-muted text-center py-4">Sign-in is disabled.</p>
          )}
          <p className="text-center text-xs text-fg-subtle pt-2">
            By continuing you agree to our terms and content policies.
          </p>
          <Button asChild variant="ghost" className="w-full">
            <Link to="/">Back to home</Link>
          </Button>
        </CardContent>
      </Card>
    </SiteShell>
  );
}
