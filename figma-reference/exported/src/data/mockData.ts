export type SourceKind =
  | 'direct-url'
  | 'embedded-web'
  | 'google-drive'
  | 'phone-file'
  | 'local-network';

export type PlayerType = 'native' | 'embedded';

export interface MediaItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  durationSec: number;
  durationLabel: string;
  watchedSec: number;
  watchedLabel: string;
  quality: string;
  audioFormat: string;
  codec: string;
  genres: string[];
  year: number;
  sourceKind: SourceKind;
  sourceLabel: string;
  playerType: PlayerType;
  externalUrl?: string;
  providerName?: string;
  fileSize?: string;
  audioTracks: string[];
  subtitleTracks: string[];
  saved: boolean;
  row: 'continue' | 'recent' | 'drive' | 'phone' | 'saved';
  sampleNote: string;
}

export interface SourceDef {
  id: SourceKind;
  title: string;
  description: string;
  shortLabel: string;
  status: 'Ready' | 'Connected' | 'Action needed' | 'Local LAN';
  statusTone: 'cyan' | 'success' | 'warning' | 'violet';
  playerType: PlayerType;
  detail: string;
}

export interface TvDevice {
  id: string;
  name: string;
  room: string;
  platform: string;
  ip: string;
  signal: 'Excellent' | 'Good' | 'Weak';
  status: 'connected' | 'available' | 'offline';
  supportsVolume: boolean;
  pairingCode: string;
}

export const SAMPLE_MEDIA: MediaItem[] = [
  {
    id: 'meridian-peaks',
    title: 'The Meridian Peaks',
    subtitle: 'Personal 4K Archive · Sample Entry',
    description:
      'A breathtaking expedition film following a high-altitude ridge where glacial waterfalls, twilight storms, and orbital reflections meet.',
    image: '/assets/hero-meridian.jpg',
    durationSec: 8040,
    durationLabel: '2h 14m',
    watchedSec: 3720,
    watchedLabel: '1h 02m',
    quality: '4K HDR',
    audioFormat: '5.1 Surround',
    codec: 'HEVC / MP4',
    genres: ['Sci-Fi', 'Adventure'],
    year: 2025,
    sourceKind: 'local-network',
    sourceLabel: 'Home NAS (SMB)',
    playerType: 'native',
    externalUrl: 'smb://home-nas.local/movies/meridian-peaks-4k.mp4',
    fileSize: '8.4 GB',
    audioTracks: ['English 5.1 (Original)', 'English Stereo', 'French 5.1'],
    subtitleTracks: ['Off', 'English (CC)', 'Spanish', 'French'],
    saved: true,
    row: 'continue',
    sampleNote: 'Sample personal media metadata for layout demonstration.',
  },
  {
    id: 'echoes-of-lyria',
    title: 'Echoes of Lyria',
    subtitle: 'Google Drive · Authorized File',
    description:
      'Field recordings and night-sky time lapses captured beneath shifting cyan auroras across a frozen northern fjord.',
    image: '/assets/art-aurora.jpg',
    durationSec: 6480,
    durationLabel: '1h 48m',
    watchedSec: 1680,
    watchedLabel: '28m',
    quality: '1080p',
    audioFormat: 'AAC Stereo',
    codec: 'H.264 / MP4',
    genres: ['Documentary', 'Nature'],
    year: 2024,
    sourceKind: 'google-drive',
    sourceLabel: 'Google Drive',
    playerType: 'native',
    fileSize: '2.1 GB',
    audioTracks: ['English Stereo', 'Ambient Score Only'],
    subtitleTracks: ['Off', 'English', 'German'],
    saved: true,
    row: 'continue',
    sampleNote: 'Placeholder Drive entry; no real account connected.',
  },
  {
    id: 'silent-expanse',
    title: 'The Silent Expanse',
    subtitle: 'Direct HLS Stream · Native Player',
    description:
      'An architectural meditation on monumental twilight rings rising from ancient salt basins beneath a pale crescent moon.',
    image: '/assets/art-arches.jpg',
    durationSec: 7560,
    durationLabel: '2h 06m',
    watchedSec: 4620,
    watchedLabel: '1h 17m',
    quality: '1080p',
    audioFormat: 'EAC3 5.1',
    codec: 'HLS (.m3u8)',
    genres: ['Sci-Fi', 'Mystery'],
    year: 2025,
    sourceKind: 'direct-url',
    sourceLabel: 'Direct URL (HLS)',
    playerType: 'native',
    externalUrl: 'https://media.example.com/streams/silent-expanse/master.m3u8',
    audioTracks: ['English 5.1', 'Director Commentary'],
    subtitleTracks: ['Off', 'English (SDH)', 'Portuguese'],
    saved: false,
    row: 'continue',
    sampleNote: 'Uses example.com placeholder URL.',
  },
  {
    id: 'valley-of-nyros',
    title: 'Valley of Nyros',
    subtitle: 'Phone Video · Local Wi-Fi Cast',
    description:
      'Golden-hour aerial showcase drifting between floating basalt arches and mist-wrapped canyon waterfalls.',
    image: '/assets/art-islands.jpg',
    durationSec: 6720,
    durationLabel: '1h 52m',
    watchedSec: 2040,
    watchedLabel: '34m',
    quality: '4K',
    audioFormat: 'Stereo',
    codec: 'MP4 (H.264)',
    genres: ['Fantasy', 'Visual Essay'],
    year: 2025,
    sourceKind: 'phone-file',
    sourceLabel: 'Pixel 9 Pro (Phone)',
    playerType: 'native',
    fileSize: '1.6 GB',
    audioTracks: ['Original Stereo'],
    subtitleTracks: ['Off', 'English'],
    saved: true,
    row: 'continue',
    sampleNote: 'Phone must stay active while streaming local files.',
  },
  {
    id: 'spire-of-solis',
    title: 'Spire of Solis',
    subtitle: 'Embedded Web Player · Provider Frame',
    description:
      'Dusk settles over a crystalline valley citadel in an authorized web screening hosted on an external provider player.',
    image: '/assets/art-citadel.jpg',
    durationSec: 5400,
    durationLabel: '1h 30m',
    watchedSec: 0,
    watchedLabel: '0m',
    quality: 'Provider Auto',
    audioFormat: 'Provider Web Audio',
    codec: 'Embedded HTML5',
    genres: ['Sci-Fi', 'Drama'],
    year: 2025,
    sourceKind: 'embedded-web',
    sourceLabel: 'Authorized Web Player',
    playerType: 'embedded',
    providerName: 'Example Screening Room',
    externalUrl: 'https://player.example.com/embed/spire-of-solis',
    audioTracks: ['Managed by website'],
    subtitleTracks: ['Managed by website'],
    saved: true,
    row: 'recent',
    sampleNote: 'Controls and compatibility depend on the external website.',
  },
  {
    id: 'blossom-archway',
    title: 'Blossom Archway',
    subtitle: 'Google Drive · Family Travel Reel',
    description:
      'Quiet dawn footage framing spring petals and reflective ridge lakes in ultra-wide cinema aspect ratio.',
    image: '/assets/art-blossom.jpg',
    durationSec: 2280,
    durationLabel: '38m',
    watchedSec: 0,
    watchedLabel: '0m',
    quality: '4K',
    audioFormat: 'AAC Stereo',
    codec: 'MP4 (HEVC)',
    genres: ['Travel', 'Ambient'],
    year: 2024,
    sourceKind: 'google-drive',
    sourceLabel: 'Google Drive',
    playerType: 'native',
    fileSize: '940 MB',
    audioTracks: ['Natural Audio'],
    subtitleTracks: ['Off', 'English Notes'],
    saved: false,
    row: 'drive',
    sampleNote: 'Sample authorized Google Drive clip.',
  },
];

export const SOURCES: SourceDef[] = [
  {
    id: 'direct-url',
    title: 'Direct Video URL',
    description: 'Play a supported MP4, HLS or DASH link.',
    shortLabel: 'Paste a Link',
    status: 'Ready',
    statusTone: 'cyan',
    playerType: 'native',
    detail: 'Uses StreamBridge native player with full seek, audio & subtitle controls.',
  },
  {
    id: 'embedded-web',
    title: 'Embedded Web Player',
    description: "Open a supported provider's player on your TV.",
    shortLabel: 'Web Player',
    status: 'Ready',
    statusTone: 'violet',
    playerType: 'embedded',
    detail: 'Opens inside a TV web frame; controls depend on the external website.',
  },
  {
    id: 'google-drive',
    title: 'Google Drive',
    description: 'Choose an authorized video from your Drive.',
    shortLabel: 'Google Drive',
    status: 'Connected',
    statusTone: 'success',
    playerType: 'native',
    detail: 'Uses read-only file picker permission. No real account is attached in this demo.',
  },
  {
    id: 'phone-file',
    title: 'Phone Files',
    description: 'Play a video selected on your phone.',
    shortLabel: 'Phone Files',
    status: 'Local LAN',
    statusTone: 'cyan',
    playerType: 'native',
    detail: 'Streamed directly over your Wi-Fi network; keep the phone active during playback.',
  },
  {
    id: 'local-network',
    title: 'Local Network',
    description: 'Browse media available on your home network.',
    shortLabel: 'Local Network',
    status: 'Local LAN',
    statusTone: 'success',
    playerType: 'native',
    detail: 'Supports SMB and DLNA media servers discovered on the same subnet.',
  },
];

export const TV_DEVICES: TvDevice[] = [
  {
    id: 'living-room',
    name: 'Living Room TV',
    room: 'Main Lounge',
    platform: 'Google TV · Android 14',
    ip: '192.168.1.42',
    signal: 'Excellent',
    status: 'connected',
    supportsVolume: true,
    pairingCode: 'SB-4829',
  },
  {
    id: 'bedroom-tv',
    name: 'Bedroom Google TV',
    room: 'Bedroom',
    platform: 'Chromecast with Google TV',
    ip: '192.168.1.57',
    signal: 'Good',
    status: 'available',
    supportsVolume: true,
    pairingCode: 'SB-7193',
  },
  {
    id: 'studio-display',
    name: 'Studio Shield TV',
    room: 'Office',
    platform: 'Android TV Box',
    ip: '192.168.1.81',
    signal: 'Weak',
    status: 'offline',
    supportsVolume: false,
    pairingCode: 'SB-2046',
  },
];

export const DRIVE_MOCK_ITEMS = [
  {
    id: 'f-1',
    kind: 'folder' as const,
    name: 'Travel Archives 2025',
    meta: '6 videos · Updated 2d ago',
  },
  {
    id: 'f-2',
    kind: 'folder' as const,
    name: 'Authorized Screenings',
    meta: '3 videos · Shared with you',
  },
  {
    id: 'v-1',
    kind: 'video' as const,
    name: 'echoes-of-lyria-1080p.mp4',
    meta: '1h 48m · 2.1 GB · H.264',
    mediaId: 'echoes-of-lyria',
  },
  {
    id: 'v-2',
    kind: 'video' as const,
    name: 'blossom-archway-4k.mp4',
    meta: '38m · 940 MB · HEVC',
    mediaId: 'blossom-archway',
  },
  {
    id: 'v-3',
    kind: 'video' as const,
    name: 'meridian-field-notes.mkv',
    meta: '24m · 1.2 GB · Audio check needed',
    mediaId: 'meridian-peaks',
  },
];

export const PHONE_MOCK_FILES = [
  {
    id: 'pf-1',
    name: 'Valley_of_Nyros_Cut.mp4',
    meta: '1h 52m · 1.6 GB · 4K H.264',
    location: 'On this phone · Movies',
    mediaId: 'valley-of-nyros',
  },
  {
    id: 'pf-2',
    name: 'Kyoto_Twilight_Walk.mov',
    meta: '18m · 680 MB · 1080p HDR',
    location: 'On this phone · Camera',
    mediaId: 'blossom-archway',
  },
  {
    id: 'pf-3',
    name: 'Northern_Fjord_Reel.mp4',
    meta: '42m · 1.1 GB · 1080p',
    location: 'On this phone · Downloads',
    mediaId: 'echoes-of-lyria',
  },
];

export const COLOR_TOKENS = [
  { name: 'Background', token: '--color-sb-bg', hex: '#090B18', usage: 'App & TV canvas base' },
  { name: 'Secondary BG', token: '--color-sb-bg-secondary', hex: '#11152A', usage: 'Nav bars, panels, sheets' },
  { name: 'Card Surface', token: '--color-sb-surface', hex: '#1A1F38', usage: 'Cards, inputs, pills' },
  { name: 'Elevated Surface', token: '--color-sb-elevated', hex: '#232948', usage: 'Modals, active tiles, remote keys' },
  { name: 'Primary Violet', token: '--color-sb-violet', hex: '#8B5CF6', usage: 'Primary CTAs, progress fills' },
  { name: 'Secondary Violet', token: '--color-sb-violet-deep', hex: '#6D4AFF', usage: 'Brand gradients, active glow' },
  { name: 'Violet Highlight', token: '--color-sb-violet-soft', hex: '#B29AFF', usage: 'Active icons, eyebrows' },
  { name: 'Cyan Accent', token: '--color-sb-cyan', hex: '#4DD6E8', usage: 'Connection status, pairing, focus' },
  { name: 'Primary Text', token: '--color-sb-text', hex: '#F7F7FF', usage: 'Headlines, key labels (17:1)' },
  { name: 'Secondary Text', token: '--color-sb-text-secondary', hex: '#B8BED5', usage: 'Body copy, metadata (9.8:1)' },
  { name: 'Success', token: '--color-sb-success', hex: '#46D6A1', usage: 'Connected TV, verified state' },
  { name: 'Warning', token: '--color-sb-warning', hex: '#F5B84B', usage: 'Limited controls, phone active note' },
  { name: 'Error', token: '--color-sb-error', hex: '#F26A78', usage: 'Invalid URL, blocked embed, offline' },
];

export const formatTime = (seconds: number): string => {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  return `${m}:${sec.toString().padStart(2, '0')}`;
};
