export type Genre =
  | "Rock"
  | "Indie"
  | "Jazz"
  | "Hip-Hop"
  | "Country"
  | "Electronic"
  | "Blues"
  | "Metal"
  | "Folk"
  | "R&B";

export type Venue = {
  id: string;
  name: string;
  city: string;
  state: string;
  capacity: number;
  genres: Genre[];
  description: string;
  image: string;
  established: number;
  partnered: boolean;
};

export type Band = {
  id: string;
  name: string;
  genre: Genre;
  hometown: string;
  image: string;
  bio: string;
};

export type StreamStatus = "live" | "scheduled" | "ended" | "draft";

export type Show = {
  id: string;
  venueId: string;
  bandId: string;
  title: string;
  status: StreamStatus;
  startsAt: string;
  endsAt?: string;
  viewers: number;
  peakViewers: number;
  genre: Genre;
  coverImage: string;
  description: string;
  quality: "720p" | "1080p";
  chatEnabled: boolean;
  setlist?: string[];
  durationSec?: number;
  /** Optional HLS/MP4 playback URL after RTMP/SRT → transcoder. */
  playbackUrl?: string;
};

export type ChatMessage = {
  id: string;
  user: string;
  text: string;
  at: number;
  badge?: "mod" | "vip" | "artist";
};

export type AnalyticsPoint = {
  hour: string;
  viewers: number;
  free: number;
  premium: number;
};

export type SongReport = {
  id: string;
  title: string;
  artist: string;
  composer: string;
  durationSec: number;
  listeners: number;
  showId: string;
  performedAt: string;
};

/** Stable demo timestamps (avoid Date.now() hydration mismatches). */
const T = {
  live1: "2026-08-07T18:30:00.000Z",
  live2: "2026-08-07T19:00:00.000Z",
  live3: "2026-08-07T18:45:00.000Z",
  sched1: "2026-08-08T01:00:00.000Z",
  sched2: "2026-08-08T04:00:00.000Z",
  sched3: "2026-08-09T01:00:00.000Z",
  sched4: "2026-08-09T17:00:00.000Z",
  sched5: "2026-08-10T00:00:00.000Z",
  ended: "2026-08-06T23:00:00.000Z",
  endedEnd: "2026-08-07T01:00:00.000Z",
  report1: "2026-08-07T18:40:00.000Z",
  report2: "2026-08-07T18:55:00.000Z",
  report3: "2026-08-07T19:10:00.000Z",
  report4: "2026-08-07T18:50:00.000Z",
} as const;

const IMG = {
  crowd1:
    "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1400&h=900&fit=crop&q=80",
  crowd2:
    "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1400&h=900&fit=crop&q=80",
  stage1:
    "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1400&h=900&fit=crop&q=80",
  stage2:
    "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1400&h=900&fit=crop&q=80",
  stage3:
    "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1400&h=900&fit=crop&q=80",
  club1:
    "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?w=1400&h=900&fit=crop&q=80",
  jazz1:
    "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=1400&h=900&fit=crop&q=80",
  jazz2:
    "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=1400&h=900&fit=crop&q=80",
  artist1:
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&h=800&fit=crop&q=80",
  artist2:
    "https://images.unsplash.com/photo-1516280440614-6697288d5d38?w=800&h=800&fit=crop&q=80",
  artist3:
    "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=800&h=800&fit=crop&q=80",
  artist4:
    "https://images.unsplash.com/photo-1498038432885-c6f63faf6d4b?w=800&h=800&fit=crop&q=80",
  artist5:
    "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=800&h=800&fit=crop&q=80",
  artist6:
    "https://images.unsplash.com/photo-1571266028247-d2203d465d68?w=800&h=800&fit=crop&q=80",
} as const;

export const VENUES: Venue[] = [
  {
    id: "v-bluebird",
    name: "The Bluebird",
    city: "Nashville",
    state: "TN",
    capacity: 120,
    genres: ["Country", "Folk", "Indie"],
    description:
      "Intimate songwriting sanctuary on Music Row. World-famous for acoustic sets and industry nights.",
    image: IMG.stage1,
    established: 1982,
    partnered: true,
  },
  {
    id: "v-stubbs",
    name: "Stubb's BBQ",
    city: "Austin",
    state: "TX",
    capacity: 2200,
    genres: ["Rock", "Indie", "Hip-Hop", "Country"],
    description:
      "Outdoor amphitheater energy meets Texas BBQ. A SXSW and Red River staple for breakout acts.",
    image: IMG.crowd1,
    established: 1996,
    partnered: true,
  },
  {
    id: "v-troubadour",
    name: "The Troubadour",
    city: "West Hollywood",
    state: "CA",
    capacity: 500,
    genres: ["Rock", "Indie", "Folk", "R&B"],
    description:
      "Legendary LA room that launched careers. Tight sound, historic stage, unforgettable nights.",
    image: IMG.stage2,
    established: 1957,
    partnered: true,
  },
  {
    id: "v-bowery",
    name: "Bowery Ballroom",
    city: "New York",
    state: "NY",
    capacity: 575,
    genres: ["Indie", "Rock", "Electronic", "Hip-Hop"],
    description:
      "Downtown NYC institution with perfect sightlines and a balcony that feels like the best seat in the house.",
    image: IMG.crowd2,
    established: 1998,
    partnered: true,
  },
  {
    id: "v-green-mill",
    name: "Green Mill Cocktail Lounge",
    city: "Chicago",
    state: "IL",
    capacity: 150,
    genres: ["Jazz", "Blues", "R&B"],
    description:
      "Prohibition-era jazz club with continuous live music and a stage that still feels secret.",
    image: IMG.jazz2,
    established: 1907,
    partnered: true,
  },
  {
    id: "v-fillmore",
    name: "The Fillmore",
    city: "San Francisco",
    state: "CA",
    capacity: 1150,
    genres: ["Rock", "Metal", "Indie", "Electronic"],
    description:
      "Psychedelic posters, chandelier lobby, and a room that has hosted everyone who matters.",
    image: IMG.stage3,
    established: 1912,
    partnered: true,
  },
  {
    id: "v-exit-in",
    name: "Exit/In",
    city: "Nashville",
    state: "TN",
    capacity: 500,
    genres: ["Rock", "Indie", "Metal", "Hip-Hop"],
    description:
      "Elliston Place rock room known for loud, sweaty, career-defining nights.",
    image: IMG.club1,
    established: 1971,
    partnered: true,
  },
  {
    id: "v-blue-note",
    name: "Blue Note",
    city: "New York",
    state: "NY",
    capacity: 250,
    genres: ["Jazz", "R&B", "Blues"],
    description:
      "Global jazz destination with world-class players and an intimate tableside experience.",
    image: IMG.jazz1,
    established: 1981,
    partnered: true,
  },
];

export const BANDS: Band[] = [
  {
    id: "b-midnight-rails",
    name: "Midnight Rails",
    genre: "Rock",
    hometown: "Austin, TX",
    image: IMG.artist1,
    bio: "Four-piece bar-room rock with dual guitars and singalong choruses.",
  },
  {
    id: "b-lula-maye",
    name: "Lula Maye",
    genre: "Country",
    hometown: "Nashville, TN",
    image: IMG.artist2,
    bio: "Songwriter with dusty boots and sharp hooks — modern Nashville storytelling.",
  },
  {
    id: "b-neon-archives",
    name: "Neon Archives",
    genre: "Indie",
    hometown: "Los Angeles, CA",
    image: IMG.stage2,
    bio: "Synth-forward indie with late-night city energy and cinematic arrangements.",
  },
  {
    id: "b-quartet-north",
    name: "Quartet North",
    genre: "Jazz",
    hometown: "Chicago, IL",
    image: IMG.jazz2,
    bio: "Modern jazz quartet blending standards with original compositions.",
  },
  {
    id: "b-cipher-lane",
    name: "Cipher Lane",
    genre: "Hip-Hop",
    hometown: "Brooklyn, NY",
    image: IMG.artist3,
    bio: "Live-band hip-hop collective — boom-bap roots with a full rhythm section.",
  },
  {
    id: "b-iron-holler",
    name: "Iron Holler",
    genre: "Metal",
    hometown: "Detroit, MI",
    image: IMG.artist4,
    bio: "Riff-heavy metal with thrash energy and southern grit.",
  },
  {
    id: "b-river-saints",
    name: "River Saints",
    genre: "Folk",
    hometown: "Asheville, NC",
    image: IMG.artist5,
    bio: "Three-part harmonies, banjo, and Appalachian storytelling.",
  },
  {
    id: "b-pulse-room",
    name: "Pulse Room",
    genre: "Electronic",
    hometown: "San Francisco, CA",
    image: IMG.artist6,
    bio: "Live electronic duo with modular synths and visual-reactive sets.",
  },
];

export const SHOWS: Show[] = [
  {
    id: "s-live-1",
    venueId: "v-stubbs",
    bandId: "b-midnight-rails",
    title: "Midnight Rails — Outdoor Stage",
    status: "live",
    startsAt: T.live1,
    viewers: 1842,
    peakViewers: 2104,
    genre: "Rock",
    coverImage: IMG.crowd1,
    description: "Live from Stubb's BBQ under the Austin sky. Full set, multi-cam.",
    quality: "1080p",
    chatEnabled: true,
    setlist: [
      "Highway Lights",
      "Last Call Carolina",
      "Cover: Born to Run",
      "Static Heart",
      "Cover: Sweet Child O' Mine",
    ],
    durationSec: 2700,
  },
  {
    id: "s-live-2",
    venueId: "v-blue-note",
    bandId: "b-quartet-north",
    title: "Late Set with Quartet North",
    status: "live",
    startsAt: T.live2,
    viewers: 624,
    peakViewers: 701,
    genre: "Jazz",
    coverImage: IMG.jazz1,
    description: "Second set from Blue Note NYC — standards and originals.",
    quality: "1080p",
    chatEnabled: true,
    setlist: ["Blue in Green", "Original: Northbound", "So What", "My Funny Valentine"],
    durationSec: 1440,
  },
  {
    id: "s-live-3",
    venueId: "v-bowery",
    bandId: "b-cipher-lane",
    title: "Cipher Lane Live Band Night",
    status: "live",
    startsAt: T.live3,
    viewers: 1103,
    peakViewers: 1288,
    genre: "Hip-Hop",
    coverImage: IMG.crowd2,
    description: "Full live band hip-hop from the Bowery Ballroom balcony view.",
    quality: "1080p",
    chatEnabled: true,
    setlist: ["Cipher Code", "Block Party", "Cover: C.R.E.A.M.", "Night Train"],
    durationSec: 1980,
  },
  {
    id: "s-sched-1",
    venueId: "v-bluebird",
    bandId: "b-lula-maye",
    title: "Writers Night: Lula Maye",
    status: "scheduled",
    startsAt: T.sched1,
    viewers: 0,
    peakViewers: 0,
    genre: "Country",
    coverImage: IMG.stage1,
    description: "In-the-round acoustic set from Nashville's legendary Bluebird.",
    quality: "1080p",
    chatEnabled: true,
  },
  {
    id: "s-sched-2",
    venueId: "v-troubadour",
    bandId: "b-neon-archives",
    title: "Neon Archives Album Preview",
    status: "scheduled",
    startsAt: T.sched2,
    viewers: 0,
    peakViewers: 0,
    genre: "Indie",
    coverImage: IMG.stage2,
    description: "Exclusive first listen — full album played live before release.",
    quality: "1080p",
    chatEnabled: true,
  },
  {
    id: "s-sched-3",
    venueId: "v-fillmore",
    bandId: "b-iron-holler",
    title: "Iron Holler — Fillmore Night",
    status: "scheduled",
    startsAt: T.sched3,
    viewers: 0,
    peakViewers: 0,
    genre: "Metal",
    coverImage: IMG.stage3,
    description: "High-volume metal in a historic SF room. Multi-cam stream.",
    quality: "1080p",
    chatEnabled: true,
  },
  {
    id: "s-sched-4",
    venueId: "v-green-mill",
    bandId: "b-quartet-north",
    title: "Sunday Jazz Brunch Stream",
    status: "scheduled",
    startsAt: T.sched4,
    viewers: 0,
    peakViewers: 0,
    genre: "Jazz",
    coverImage: IMG.jazz2,
    description: "Afternoon jazz from Chicago's Green Mill — mimosas optional.",
    quality: "720p",
    chatEnabled: true,
  },
  {
    id: "s-sched-5",
    venueId: "v-exit-in",
    bandId: "b-river-saints",
    title: "River Saints — Acoustic Evening",
    status: "scheduled",
    startsAt: T.sched5,
    viewers: 0,
    peakViewers: 0,
    genre: "Folk",
    coverImage: IMG.club1,
    description: "Stripped-back folk set in Nashville's Exit/In.",
    quality: "1080p",
    chatEnabled: true,
  },
  {
    id: "s-ended-1",
    venueId: "v-troubadour",
    bandId: "b-neon-archives",
    title: "Neon Archives — Club Set (Ended)",
    status: "ended",
    startsAt: T.ended,
    endsAt: T.endedEnd,
    viewers: 0,
    peakViewers: 956,
    genre: "Indie",
    coverImage: IMG.stage2,
    description: "Last night's set — highlight clips available for All-Access.",
    quality: "1080p",
    chatEnabled: false,
    durationSec: 5400,
  },
];

export const SEED_CHAT: ChatMessage[] = [
  { id: "c1", user: "austin_amy", text: "That guitar tone is unreal", at: 1 },
  { id: "c2", user: "stagehand_j", text: "Watching from Denver — miss Stubb's", at: 2 },
  {
    id: "c3",
    user: "ModMaya",
    text: "Keep it civil folks — enjoy the set",
    at: 3,
    badge: "mod",
  },
  { id: "c4", user: "riffs_only", text: "COVER TIME??", at: 4 },
  {
    id: "c5",
    user: "LulaMaye",
    text: "Y'all sounding tight tonight",
    at: 5,
    badge: "artist",
  },
  { id: "c6", user: "vip_noah", text: "All-Access HD is so worth it", at: 6, badge: "vip" },
  { id: "c7", user: "club_kid_99", text: "Who's the drummer?", at: 7 },
];

export const ANALYTICS_SERIES: AnalyticsPoint[] = [
  { hour: "6p", viewers: 120, free: 98, premium: 22 },
  { hour: "7p", viewers: 340, free: 260, premium: 80 },
  { hour: "8p", viewers: 890, free: 640, premium: 250 },
  { hour: "9p", viewers: 1420, free: 980, premium: 440 },
  { hour: "10p", viewers: 2100, free: 1450, premium: 650 },
  { hour: "11p", viewers: 1860, free: 1280, premium: 580 },
  { hour: "12a", viewers: 920, free: 640, premium: 280 },
  { hour: "1a", viewers: 410, free: 300, premium: 110 },
];

export const SONG_REPORTS: SongReport[] = [
  {
    id: "r1",
    title: "Highway Lights",
    artist: "Midnight Rails",
    composer: "J. Mercer / A. Cole",
    durationSec: 214,
    listeners: 1842,
    showId: "s-live-1",
    performedAt: T.report1,
  },
  {
    id: "r2",
    title: "Born to Run",
    artist: "Bruce Springsteen (cover)",
    composer: "B. Springsteen",
    durationSec: 269,
    listeners: 1910,
    showId: "s-live-1",
    performedAt: T.report2,
  },
  {
    id: "r3",
    title: "Blue in Green",
    artist: "Miles Davis (cover)",
    composer: "M. Davis / B. Evans",
    durationSec: 332,
    listeners: 610,
    showId: "s-live-2",
    performedAt: T.report3,
  },
  {
    id: "r4",
    title: "Cipher Code",
    artist: "Cipher Lane",
    composer: "Cipher Lane",
    durationSec: 198,
    listeners: 1103,
    showId: "s-live-3",
    performedAt: T.report4,
  },
];

export function getVenue(id: string) {
  return VENUES.find((v) => v.id === id);
}

export function getBand(id: string) {
  return BANDS.find((b) => b.id === id);
}

export function getShow(id: string) {
  return SHOWS.find((s) => s.id === id);
}

export function liveShows() {
  return SHOWS.filter((s) => s.status === "live");
}

export function upcomingShows() {
  return SHOWS.filter((s) => s.status === "scheduled").sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
  );
}

export const GENRES: Genre[] = [
  "Rock",
  "Indie",
  "Jazz",
  "Hip-Hop",
  "Country",
  "Electronic",
  "Blues",
  "Metal",
  "Folk",
  "R&B",
];

export const CITIES = [
  "All cities",
  "Nashville",
  "Austin",
  "New York",
  "Los Angeles",
  "Chicago",
  "San Francisco",
];
