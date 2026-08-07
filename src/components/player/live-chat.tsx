import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAppStore } from "@/store/app-store";
import { useCurrentUser } from "@/lib/auth/use-current-user";
import { cn } from "@/lib/utils";

const FAKE_USERS = [
  "setlist_sam",
  "amp_city",
  "front_row_faye",
  "bassline_ben",
  "tour_van",
  "soundcheck_",
];
const FAKE_LINES = [
  "This mix is so clean",
  "Anyone else watching from the road?",
  "That solo!!",
  "Need this on vinyl",
  "Third stream tonight — obsessed",
  "Shoutout from Phoenix",
  "Drummer is killing it",
  "Is All-Access worth it? (yes)",
];

export function LiveChat({ showId }: { showId: string }) {
  const messages = useAppStore((s) => s.chatByShow[showId] ?? []);
  const sendChat = useAppStore((s) => s.sendChat);
  const user = useCurrentUser();
  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // Occasional ambient chat for live feel
  useEffect(() => {
    const t = setInterval(() => {
      if (Math.random() > 0.45) return;
      const u = FAKE_USERS[Math.floor(Math.random() * FAKE_USERS.length)]!;
      const line = FAKE_LINES[Math.floor(Math.random() * FAKE_LINES.length)]!;
      sendChat(showId, u, line);
    }, 8000);
    return () => clearInterval(t);
  }, [showId, sendChat]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    sendChat(showId, user?.displayName ?? "You", trimmed);
    setText("");
  };

  return (
    <div
      id="live-chat"
      className="flex h-full min-h-[320px] flex-col rounded-2xl border border-border bg-card overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold">Live chat</h3>
          <p className="text-xs text-fg-subtle">Room reactions · keep it kind</p>
        </div>
        <Badge variant="default">{messages.length}</Badge>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5 max-h-[420px] lg:max-h-none">
        {messages.map((m) => (
          <div key={m.id} className="text-sm leading-snug">
            <span
              className={cn(
                "font-medium mr-1.5",
                m.badge === "mod" && "text-success",
                m.badge === "vip" && "text-accent",
                m.badge === "artist" && "text-warning",
                !m.badge && "text-fg-muted",
              )}
            >
              {m.user}
              {m.badge && (
                <span className="ml-1 text-[10px] uppercase tracking-wide opacity-80">
                  {m.badge}
                </span>
              )}
            </span>
            <span className="text-fg/90">{m.text}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={onSubmit} className="border-t border-border p-3 flex gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Say something…"
          maxLength={200}
          className="h-9"
        />
        <Button type="submit" size="icon-sm" disabled={!text.trim()} aria-label="Send">
          <Send className="size-4" />
        </Button>
      </form>
    </div>
  );
}
