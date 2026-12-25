import { MediaItem, TvDevice } from '../data/mockData';

export type StudioPage =
  | 'overview'
  | 'design-system'
  | 'tv'
  | 'phone'
  | 'flows'
  | 'states'
  | 'handoff';

export type TvScreenId =
  | 'welcome'
  | 'home'
  | 'search'
  | 'details'
  | 'sources'
  | 'add-url'
  | 'embedded-player'
  | 'drive'
  | 'pair-phone'
  | 'player'
  | 'library'
  | 'account'
  | 'account-code'
  | 'account-entry'
  | 'settings';

export type PhoneScreenId =
  | 'welcome'
  | 'home'
  | 'discover'
  | 'scan-qr'
  | 'manual-pair'
  | 'play-link'
  | 'drive'
  | 'phone-files'
  | 'remote'
  | 'library'
  | 'account'
  | 'sign-in'
  | 'sign-up'
  | 'reset-password'
  | 'approve-tv'
  | 'settings';

export interface SharedPrototypeState {
  tvScreen: TvScreenId;
  setTvScreen: (s: TvScreenId) => void;
  phoneScreen: PhoneScreenId;
  setPhoneScreen: (s: PhoneScreenId) => void;
  connectedTv: TvDevice;
  setConnectedTv: (d: TvDevice) => void;
  isPaired: boolean;
  setIsPaired: (v: boolean) => void;
  selectedMedia: MediaItem;
  setSelectedMedia: (m: MediaItem) => void;
  isPlaying: boolean;
  setIsPlaying: (v: boolean) => void;
  playbackTime: number;
  setPlaybackTime: (t: number) => void;
  volume: number;
  setVolume: (v: number) => void;
  muted: boolean;
  setMuted: (v: boolean) => void;
  subtitleTrack: string;
  setSubtitleTrack: (t: string) => void;
  audioTrack: string;
  setAudioTrack: (t: string) => void;
  libraryIds: string[];
  toggleLibrary: (id: string) => void;
  playMediaOnTv: (m: MediaItem, mode?: 'native' | 'embedded') => void;
  showToast: (msg: string, tone?: 'info' | 'success' | 'warning' | 'error') => void;
  triggerRemotePulse: (label: string) => void;
  lastRemoteAction: string | null;
}

export const TV_SCREEN_LIST: { id: TvScreenId; code: string; label: string }[] = [
  { id: 'welcome', code: 'TV 01', label: 'Welcome' },
  { id: 'home', code: 'TV 02', label: 'Home' },
  { id: 'search', code: 'TV 03', label: 'Search' },
  { id: 'details', code: 'TV 04', label: 'Media Details' },
  { id: 'sources', code: 'TV 05', label: 'Sources' },
  { id: 'add-url', code: 'TV 06', label: 'Add Direct URL' },
  { id: 'embedded-player', code: 'TV 07', label: 'Embedded Player' },
  { id: 'drive', code: 'TV 08', label: 'Google Drive' },
  { id: 'pair-phone', code: 'TV 09', label: 'Pair Phone' },
  { id: 'player', code: 'TV 10', label: 'Native Player' },
  { id: 'library', code: 'TV 11', label: 'Library' },
  { id: 'settings', code: 'TV 12', label: 'Settings' },
];

export const PHONE_SCREEN_LIST: { id: PhoneScreenId; code: string; label: string }[] = [
  { id: 'welcome', code: 'PH 01', label: 'Welcome' },
  { id: 'home', code: 'PH 02', label: 'Home' },
  { id: 'discover', code: 'PH 03', label: 'Discover TVs' },
  { id: 'scan-qr', code: 'PH 04', label: 'Scan QR' },
  { id: 'manual-pair', code: 'PH 05', label: 'Manual Pair' },
  { id: 'play-link', code: 'PH 06', label: 'Play from Link' },
  { id: 'drive', code: 'PH 07', label: 'Google Drive' },
  { id: 'phone-files', code: 'PH 08', label: 'Phone Files' },
  { id: 'remote', code: 'PH 09', label: 'TV Remote' },
  { id: 'library', code: 'PH 10', label: 'Library' },
  { id: 'settings', code: 'PH 11', label: 'Settings' },
];
