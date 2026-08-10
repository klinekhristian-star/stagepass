import { create } from "zustand";
import {
  ANALYTICS_SERIES,
  SEED_CHAT,
  SHOWS,
  SONG_REPORTS,
  type ChatMessage,
  type Show,
  type SongReport,
  type StreamStatus,
} from "@/data/mock";

export type ManagedStream = {
  id: string;
  title: string;
  venueId: string;
  bandName: string;
  status: StreamStatus;
  startsAt: string;
  viewers: number;
  peakViewers: number;
  bitrate: number;
  quality: "720p" | "1080p";
  ingestKey: string;
  /** Public watch page id (audience route /watch/$showId). */
  showId?: string;
  /** RTMP publish URL for OBS (venue encoder). */
  rtmpUrl?: string;
  /** HLS playback URL after transcoder / tunnel — what the audience player uses. */
  playbackUrl?: string;
  chatEnabled: boolean;
  multiCam: boolean;
  notes: string;
};

const DEFAULT_RTMP = "rtmp://127.0.0.1/live";
const PLAYBACK_STORAGE = "mvl-venue-playback";

function loadPlaybackMap(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(PLAYBACK_STORAGE);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function savePlaybackMap(map: Record<string, string>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PLAYBACK_STORAGE, JSON.stringify(map));
  } catch {
    /* ignore quota */
  }
}

function hydrateManaged(streams: ManagedStream[]): ManagedStream[] {
  const map = loadPlaybackMap();
  return streams.map((m) => {
    const saved = map[m.id];
    return {
      ...m,
      rtmpUrl: m.rtmpUrl ?? DEFAULT_RTMP,
      playbackUrl: saved || m.playbackUrl,
    };
  });
}

function hydrateShows(shows: Show[], streams: ManagedStream[]): Show[] {
  return shows.map((show) => {
    const linked = streams.find(
      (m) => m.showId === show.id || m.title === show.title,
    );
    if (linked?.playbackUrl) {
      return { ...show, playbackUrl: linked.playbackUrl };
    }
    return show;
  });
}

type AppState = {
  isPremium: boolean;
  followingVenues: string[];
  followingBands: string[];
  shows: Show[];
  chatByShow: Record<string, ChatMessage[]>;
  managedStreams: ManagedStream[];
  songReports: SongReport[];
  analytics: typeof ANALYTICS_SERIES;
  goLiveNow: (
    input: Omit<ManagedStream, "id" | "status" | "viewers" | "peakViewers" | "bitrate" | "ingestKey">,
  ) => string;
  endStream: (id: string) => void;
  updateManagedStream: (id: string, patch: Partial<ManagedStream>) => void;
  scheduleStream: (
    input: Omit<ManagedStream, "id" | "status" | "viewers" | "peakViewers" | "bitrate" | "ingestKey">,
  ) => string;
  deleteManagedStream: (id: string) => void;
  setPremium: (v: boolean) => void;
  toggleFollowVenue: (id: string) => void;
  toggleFollowBand: (id: string) => void;
  sendChat: (showId: string, user: string, text: string) => void;
  bumpViewers: () => void;
  addSongReport: (report: Omit<SongReport, "id">) => void;
};

function makeIngestKey(seed: string) {
  return `mvl_live_${seed}`;
}

const initialManaged: ManagedStream[] = [
  {
    id: "m-1",
    title: "Midnight Rails — Outdoor Stage",
    venueId: "v-stubbs",
    bandName: "Midnight Rails",
    status: "live",
    startsAt: "2026-08-07T18:30:00.000Z",
    viewers: 1842,
    peakViewers: 2104,
    bitrate: 5800,
    quality: "1080p",
    ingestKey: makeIngestKey("stubbs_primary"),
    showId: "s-live-1",
    rtmpUrl: DEFAULT_RTMP,
    chatEnabled: true,
    multiCam: true,
    notes: "Primary encoder on stage left. Backup cellular bonded.",
  },
  {
    id: "m-2",
    title: "Late Set with Quartet North",
    venueId: "v-blue-note",
    bandName: "Quartet North",
    status: "live",
    startsAt: "2026-08-07T19:00:00.000Z",
    viewers: 624,
    peakViewers: 701,
    bitrate: 4200,
    quality: "1080p",
    ingestKey: makeIngestKey("bluenote_a"),
    showId: "s-live-2",
    rtmpUrl: DEFAULT_RTMP,
    chatEnabled: true,
    multiCam: false,
    notes: "Single cam front-of-house + soundboard feed.",
  },
  {
    id: "m-3",
    title: "Writers Night: Lula Maye",
    venueId: "v-bluebird",
    bandName: "Lula Maye",
    status: "scheduled",
    startsAt: "2026-08-08T01:00:00.000Z",
    viewers: 0,
    peakViewers: 0,
    bitrate: 0,
    quality: "1080p",
    ingestKey: makeIngestKey("bluebird_writers"),
    showId: "s-sched-1",
    rtmpUrl: DEFAULT_RTMP,
    chatEnabled: true,
    multiCam: false,
    notes: "Confirm setlist for PRO reporting by 4pm.",
  },
];

export const useAppStore = create<AppState>()((set) => ({
  isPremium: false,
  followingVenues: ["v-stubbs", "v-bluebird"],
  followingBands: ["b-midnight-rails"],
  shows: hydrateShows(
    SHOWS.map((s) => ({ ...s })),
    hydrateManaged(initialManaged),
  ),
  chatByShow: {
    "s-live-1": [...SEED_CHAT],
    "s-live-2": SEED_CHAT.slice(0, 4).map((m, i) => ({
      ...m,
      id: `j${i}`,
      text: ["Beautiful tone", "Love this standard", "From Brooklyn!", "Encore?"][i] ?? m.text,
    })),
    "s-live-3": SEED_CHAT.slice(1, 5).map((m, i) => ({
      ...m,
      id: `h${i}`,
    })),
  },
  managedStreams: hydrateManaged(initialManaged),
  songReports: SONG_REPORTS,
  analytics: ANALYTICS_SERIES,

  setPremium: (v) => set({ isPremium: v }),

  toggleFollowVenue: (id) =>
    set((s) => ({
      followingVenues: s.followingVenues.includes(id)
        ? s.followingVenues.filter((x) => x !== id)
        : [...s.followingVenues, id],
    })),

  toggleFollowBand: (id) =>
    set((s) => ({
      followingBands: s.followingBands.includes(id)
        ? s.followingBands.filter((x) => x !== id)
        : [...s.followingBands, id],
    })),

  sendChat: (showId, user, text) => {
    const msg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      user,
      text,
      at: Date.now(),
    };
    set((s) => ({
      chatByShow: {
        ...s.chatByShow,
        [showId]: [...(s.chatByShow[showId] ?? []), msg].slice(-80),
      },
    }));
  },

  goLiveNow: (input) => {
    const id = `m-${Date.now()}`;
    const showId = `s-${id}`;
    const stream: ManagedStream = {
      ...input,
      id,
      status: "live",
      viewers: Math.floor(40 + Math.random() * 80),
      peakViewers: 0,
      bitrate: input.quality === "1080p" ? 5500 : 3500,
      ingestKey: makeIngestKey(id),
      showId,
      rtmpUrl: input.rtmpUrl ?? DEFAULT_RTMP,
      playbackUrl: input.playbackUrl,
    };
    stream.peakViewers = stream.viewers;

    const show: Show = {
      id: showId,
      venueId: input.venueId,
      bandId: "b-midnight-rails",
      title: input.title,
      status: "live",
      startsAt: new Date().toISOString(),
      viewers: stream.viewers,
      peakViewers: stream.viewers,
      genre: "Rock",
      coverImage:
        "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1400&h=900&fit=crop&q=80",
      description: input.notes || "Live now on Music Venue Live.",
      quality: input.quality,
      chatEnabled: input.chatEnabled,
      durationSec: 0,
      playbackUrl: input.playbackUrl,
    };

    set((s) => ({
      managedStreams: [stream, ...s.managedStreams],
      shows: [show, ...s.shows],
      chatByShow: {
        ...s.chatByShow,
        [show.id]: [
          {
            id: `welcome-${id}`,
            user: "MusicVenueLive",
            text: "Stream is live — say hello!",
            at: Date.now(),
            badge: "mod" as const,
          },
        ],
      },
    }));
    return id;
  },

  endStream: (id) => {
    set((s) => ({
      managedStreams: s.managedStreams.map((m) =>
        m.id === id ? { ...m, status: "ended" as const, bitrate: 0, viewers: 0 } : m,
      ),
      shows: s.shows.map((show) => {
        const managed = s.managedStreams.find((m) => m.id === id);
        if (!managed) return show;
        if (show.id === `s-${id}` || show.title === managed.title) {
          return {
            ...show,
            status: "ended" as const,
            endsAt: new Date().toISOString(),
            viewers: 0,
          };
        }
        return show;
      }),
    }));
  },

  updateManagedStream: (id, patch) =>
    set((s) => {
      const managedStreams = s.managedStreams.map((m) =>
        m.id === id ? { ...m, ...patch } : m,
      );
      const updated = managedStreams.find((m) => m.id === id);
      if (updated && "playbackUrl" in patch) {
        const map = loadPlaybackMap();
        if (updated.playbackUrl) map[id] = updated.playbackUrl;
        else delete map[id];
        savePlaybackMap(map);
      }
      const shows = s.shows.map((show) => {
        if (!updated) return show;
        const linked =
          (updated.showId && show.id === updated.showId) ||
          show.title === updated.title;
        if (!linked) return show;
        return {
          ...show,
          playbackUrl:
            patch.playbackUrl !== undefined
              ? patch.playbackUrl || undefined
              : show.playbackUrl,
        };
      });
      return { managedStreams, shows };
    }),

  scheduleStream: (input) => {
    const id = `m-${Date.now()}`;
    const stream: ManagedStream = {
      ...input,
      id,
      status: "scheduled",
      viewers: 0,
      peakViewers: 0,
      bitrate: 0,
      ingestKey: makeIngestKey(id),
      rtmpUrl: input.rtmpUrl ?? DEFAULT_RTMP,
    };
    set((s) => ({ managedStreams: [stream, ...s.managedStreams] }));
    return id;
  },

  deleteManagedStream: (id) =>
    set((s) => ({
      managedStreams: s.managedStreams.filter((m) => m.id !== id),
    })),

  bumpViewers: () => {
    set((s) => ({
      shows: s.shows.map((show) => {
        if (show.status !== "live") return show;
        const delta = Math.floor(Math.random() * 21) - 8;
        const viewers = Math.max(12, show.viewers + delta);
        return {
          ...show,
          viewers,
          peakViewers: Math.max(show.peakViewers, viewers),
          durationSec: (show.durationSec ?? 0) + 3,
        };
      }),
      managedStreams: s.managedStreams.map((m) => {
        if (m.status !== "live") return m;
        const delta = Math.floor(Math.random() * 17) - 6;
        const viewers = Math.max(8, m.viewers + delta);
        return {
          ...m,
          viewers,
          peakViewers: Math.max(m.peakViewers, viewers),
          bitrate: Math.max(
            2800,
            Math.min(6500, m.bitrate + Math.floor(Math.random() * 200) - 100),
          ),
        };
      }),
    }));
  },

  addSongReport: (report) =>
    set((s) => ({
      songReports: [{ ...report, id: `r-${Date.now()}` }, ...s.songReports],
    })),
}));

let viewerTickStarted = false;
export function startViewerTick() {
  if (typeof window === "undefined" || viewerTickStarted) return;
  viewerTickStarted = true;
  window.setInterval(() => {
    useAppStore.getState().bumpViewers();
  }, 4000);
}
