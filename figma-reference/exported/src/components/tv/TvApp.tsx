import React, { useState } from 'react';
import {
  Play,
  Pause,
  Plus,
  Search,
  Bell,
  User,
  Smartphone,
  Link2,
  Globe,
  HardDrive,
  FolderOpen,
  Wifi,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ArrowLeft,
  Volume2,
  VolumeX,
  Subtitles,
  Settings,
  SkipBack,
  SkipForward,
  Info,
  Trash2,
  ShieldCheck,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  Loader2,
  ExternalLink,
  Tv,
  Sliders,
  HelpCircle,
  Layers,
} from 'lucide-react';
import StreamBridgeLogo from '../shared/StreamBridgeLogo';
import QrPlaceholder from '../shared/QrPlaceholder';
import {
  SAMPLE_MEDIA,
  SOURCES,
  DRIVE_MOCK_ITEMS,
  formatTime,
  MediaItem,
  SourceKind,
} from '../../data/mockData';
import { SharedPrototypeState, TvScreenId } from '../../types/appState';

interface TvAppProps {
  state: SharedPrototypeState;
  focusHighlightIndex?: number;
  emptyHome?: boolean;
}

export default function TvApp({ state, emptyHome = false }: TvAppProps) {
  const {
    tvScreen,
    setTvScreen,
    isPaired,
    setIsPaired,
    connectedTv,
    selectedMedia,
    setSelectedMedia,
    isPlaying,
    setIsPlaying,
    playbackTime,
    setPlaybackTime,
    volume,
    muted,
    subtitleTrack,
    setSubtitleTrack,
    audioTrack,
    setAudioTrack,
    libraryIds,
    toggleLibrary,
    playMediaOnTv,
    showToast,
    lastRemoteAction,
  } = state;

  const [heroIdx, setHeroIdx] = useState(0);
  const [focusedId, setFocusedId] = useState<string>('hero-play');
  const [searchQuery, setSearchQuery] = useState('');
  const [urlInput, setUrlInput] = useState('https://media.example.com/streams/horizon-4k.m3u8');
  const [urlMode, setUrlMode] = useState<'direct' | 'embedded'>('direct');
  const [urlState, setUrlState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [embedError, setEmbedError] = useState(false);
  const [driveState, setDriveState] = useState<'connected' | 'disconnected' | 'expired' | 'empty'>('connected');
  const [pairState, setPairState] = useState<'qr' | 'discovering' | 'waiting' | 'connected'>('qr');
  const [playerState, setPlayerState] = useState<'controls' | 'hidden' | 'buffering' | 'error'>('controls');
  const [playerModal, setPlayerModal] = useState<'none' | 'subtitles' | 'audio' | 'quality'>('none');
  const [quality, setQuality] = useState('4K HDR (Auto)');
  const [libFilter, setLibFilter] = useState<'all' | SourceKind>('all');
  const [libEmpty, setLibEmpty] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'devices' | 'playback' | 'subtitles' | 'network' | 'privacy' | 'about'>('devices');

  const heroItems = [SAMPLE_MEDIA[0], SAMPLE_MEDIA[1], SAMPLE_MEDIA[2], SAMPLE_MEDIA[3]];
  const activeHero = heroItems[heroIdx];

  const navItems: { id: string; label: string; target: TvScreenId }[] = [
    { id: 'home', label: 'Home', target: 'home' },
    { id: 'discover', label: 'Discover', target: 'library' },
    { id: 'library', label: 'My Library', target: 'library' },
    { id: 'sources', label: 'Sources', target: 'sources' },
  ];

  const sourceIcon = (kind: SourceKind, className = 'w-7 h-7') => {
    switch (kind) {
      case 'direct-url':
        return <Link2 className={className} />;
      case 'embedded-web':
        return <Globe className={className} />;
      case 'google-drive':
        return <HardDrive className={className} />;
      case 'phone-file':
        return <Smartphone className={className} />;
      case 'local-network':
        return <Wifi className={className} />;
    }
  };

  const renderTopNav = (activeKey: string) => (
    <header className="relative z-30 flex items-center justify-between px-[96px] pt-[46px] pb-[20px]">
      <div className="flex items-center gap-[36px]">
        <button
          onClick={() => setTvScreen('home')}
          className="cursor-pointer focus:outline-none"
          title="StreamBridge Home"
        >
          <StreamBridgeLogo size="lg" />
        </button>
        <span className="h-[34px] w-[2px] bg-white/15 rounded-full" />
        <nav className="flex items-center gap-[14px]" aria-label="TV main navigation">
          {navItems.map((item) => {
            const isActive = activeKey === item.id;
            const isFocused = focusedId === `nav-${item.id}`;
            return (
              <button
                key={item.id}
                onFocus={() => setFocusedId(`nav-${item.id}`)}
                onClick={() => {
                  setFocusedId(`nav-${item.id}`);
                  setTvScreen(item.target);
                }}
                className={`px-[30px] py-[13px] rounded-full text-[26px] font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#6D4AFF]/90 text-white shadow-[0_0_28px_rgba(109,74,255,0.55)] ring-1 ring-white/25'
                    : 'text-[#B8BED5] hover:text-white hover:bg-white/8'
                } ${isFocused && !isActive ? 'ring-2 ring-white/70 bg-white/10 text-white' : ''}`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
      <div className="flex items-center gap-[22px]">
        {isPaired && (
          <button
            onClick={() => setTvScreen('pair-phone')}
            className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-[#46D6A1]/15 border border-[#46D6A1]/35 text-[#46D6A1] text-[20px] font-medium hover:bg-[#46D6A1]/25 transition cursor-pointer"
          >
            <span className="w-3 h-3 rounded-full bg-[#46D6A1] shadow-[0_0_10px_#46D6A1]" />
            Phone Connected
          </button>
        )}
        <button
          onClick={() => setTvScreen('search')}
          aria-label="Search"
          className={`w-[58px] h-[58px] rounded-full flex items-center justify-center transition cursor-pointer ${
            activeKey === 'search'
              ? 'bg-[#8B5CF6] text-white ring-2 ring-white'
              : 'bg-white/6 text-[#F7F7FF] hover:bg-white/15'
          }`}
        >
          <Search className="w-[28px] h-[28px]" />
        </button>
        <button
          onClick={() => showToast('All devices on local network are up to date.', 'info')}
          aria-label="Notifications"
          className="relative w-[58px] h-[58px] rounded-full flex items-center justify-center bg-white/6 text-[#F7F7FF] hover:bg-white/15 transition cursor-pointer"
        >
          <Bell className="w-[28px] h-[28px]" />
          <span className="absolute top-[11px] right-[12px] w-[13px] h-[13px] rounded-full bg-[#8B5CF6] ring-2 ring-[#090B18]" />
        </button>
        <button
          onClick={() => setTvScreen('settings')}
          aria-label="Settings and Profile"
          className={`w-[58px] h-[58px] rounded-full flex items-center justify-center transition cursor-pointer border ${
            activeKey === 'settings'
              ? 'bg-[#8B5CF6] text-white border-white'
              : 'bg-white/10 text-[#F7F7FF] border-white/20 hover:bg-white/20'
          }`}
        >
          <User className="w-[28px] h-[28px]" />
        </button>
      </div>
    </header>
  );

  // Remote action feedback pill
  const renderRemotePulse = () =>
    lastRemoteAction ? (
      <div className="pointer-events-none absolute top-[120px] left-1/2 -translate-x-1/2 z-50 px-6 py-2.5 rounded-full bg-[#11152A]/95 border border-[#4DD6E8]/60 shadow-[0_0_24px_rgba(77,214,232,0.4)] flex items-center gap-3 text-[22px] font-semibold text-[#F7F7FF]">
        <Smartphone className="w-6 h-6 text-[#4DD6E8]" />
        <span>Remote: {lastRemoteAction}</span>
      </div>
    ) : null;

  // ================= TV 01: WELCOME =================
  if (tvScreen === 'welcome') {
    return (
      <div className="relative w-[1920px] h-[1080px] bg-[#090B18] overflow-hidden text-[#F7F7FF]">
        <img
          src="/assets/hero-meridian.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090B18] via-[#090B18]/88 to-[#090B18]/65" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090B18] via-transparent to-[#090B18]/60" />

        <div className="relative z-10 h-full px-[96px] py-[72px] flex flex-col justify-between">
          <StreamBridgeLogo size="xl" />
          <div className="grid grid-cols-12 gap-[64px] items-center">
            <div className="col-span-7 space-y-[32px]">
              <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/45 text-[#B29AFF] text-[22px] font-semibold tracking-wider uppercase">
                Google TV &amp; Android TV Companion Hub
              </div>
              <h1 className="font-[var(--font-display)] text-[88px] leading-[1.03] font-bold tracking-[-0.03em]">
                Your personal media, on your TV.
              </h1>
              <p className="text-[32px] leading-[1.42] text-[#B8BED5] max-w-[780px]">
                Play your files, supported streams and cloud videos in one place. Connect your phone over local Wi-Fi or browse directly with your TV remote.
              </p>
              <div className="flex items-center gap-[28px] pt-[12px]">
                <button
                  onClick={() => setTvScreen('home')}
                  className="px-[52px] py-[24px] rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-[30px] font-bold text-white shadow-[0_12px_40px_rgba(139,92,246,0.5)] sb-tv-focus transition cursor-pointer"
                >
                  Get Started
                </button>
                <button
                  onClick={() => setTvScreen('pair-phone')}
                  className="px-[48px] py-[24px] rounded-full bg-white/10 hover:bg-white/15 border-2 border-white/25 text-[30px] font-semibold text-white flex items-center gap-4 transition cursor-pointer"
                >
                  <Smartphone className="w-8 h-8 text-[#4DD6E8]" />
                  Pair Phone
                </button>
              </div>
            </div>
            {/* Illustration: Phone & TV bridge */}
            <div className="col-span-5 flex items-center justify-center">
              <div className="relative w-full max-w-[620px] rounded-[36px] sb-glass p-[44px] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
                <div className="flex items-center justify-between gap-[24px]">
                  <div className="w-[150px] h-[250px] rounded-[28px] bg-[#11152A] border-2 border-[#4DD6E8]/60 flex flex-col items-center justify-center gap-4 shadow-[0_0_40px_rgba(77,214,232,0.2)]">
                    <Smartphone className="w-[56px] h-[56px] text-[#4DD6E8]" />
                    <span className="text-[20px] font-semibold text-[#F7F7FF]">Phone</span>
                    <span className="text-[16px] text-[#B8BED5]">Remote &amp; Files</span>
                  </div>
                  <div className="flex-1 flex flex-col items-center gap-3">
                    <div className="w-full h-[4px] rounded-full bg-gradient-to-r from-[#4DD6E8] via-[#8B5CF6] to-[#6D4AFF]" />
                    <div className="px-4 py-1.5 rounded-full bg-[#46D6A1]/15 border border-[#46D6A1]/40 text-[#46D6A1] text-[18px] font-semibold flex items-center gap-2">
                      <Wifi className="w-5 h-5" /> Same Wi-Fi
                    </div>
                    <div className="w-full h-[4px] rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#8B5CF6] to-[#4DD6E8]" />
                  </div>
                  <div className="w-[230px] h-[156px] rounded-[22px] bg-[#11152A] border-2 border-[#8B5CF6]/70 flex flex-col items-center justify-center gap-3 shadow-[0_0_40px_rgba(139,92,246,0.25)]">
                    <Tv className="w-[58px] h-[58px] text-[#B29AFF]" />
                    <span className="text-[20px] font-semibold text-[#F7F7FF]">Google TV</span>
                  </div>
                </div>
                <p className="mt-8 text-center text-[22px] text-[#B8BED5]">
                  No commercial catalog bundled. You bring your own media and authorized streams.
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[22px] text-[#B8BED5]/80">
            <span>Use D-pad arrows &amp; OK on your TV remote to navigate</span>
            <span>StreamBridge · TV 01 Welcome</span>
          </div>
        </div>
      </div>
    );
  }

  // ================= TV 02: HOME =================
  if (tvScreen === 'home') {
    const continueItems = SAMPLE_MEDIA.filter((m) => m.row === 'continue');
    return (
      <div className="relative w-[1920px] h-[1080px] bg-[#090B18] overflow-hidden text-[#F7F7FF] flex flex-col">
        {renderRemotePulse()}
        {/* Hero Background Artwork */}
        <div className="absolute top-0 inset-x-0 h-[690px]">
          <img
            src={activeHero.image}
            alt={activeHero.title}
            className="w-full h-full object-cover object-center transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090B18]/92 via-[#090B18]/52 to-[#090B18]/28" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090B18] via-[#090B18]/35 to-[#090B18]/55" />
        </div>

        {renderTopNav('home')}

        {/* Main Hero Row */}
        <div className="relative z-20 flex items-start justify-between px-[96px] pt-[56px] pb-[20px]">
          <div className="max-w-[920px]">
            <div className="text-[22px] font-semibold tracking-[0.18em] uppercase text-[#B29AFF] mb-[14px]">
              {activeHero.subtitle}
            </div>
            <h1 className="font-[var(--font-display)] text-[86px] font-bold leading-[1.04] tracking-[-0.03em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] mb-[18px]">
              {activeHero.title}
            </h1>
            <p className="text-[28px] leading-[1.4] text-[#E6E8F6]/90 max-w-[780px] mb-[24px]">
              {activeHero.description}
            </p>

            {/* Metadata badges */}
            <div className="flex items-center gap-[16px] text-[22px] font-medium text-[#E6E8F6] mb-[32px]">
              <span className="px-3.5 py-1 rounded-md border border-white/40 bg-black/25 font-semibold tracking-wide">
                {activeHero.quality}
              </span>
              <span className="px-3.5 py-1 rounded-md border border-white/30 bg-black/25">
                {activeHero.audioFormat}
              </span>
              <span className="text-white/35">|</span>
              <span>{activeHero.genres.join(' · ')}</span>
              <span className="text-white/35">·</span>
              <span>{activeHero.durationLabel}</span>
              <span className="text-white/35">·</span>
              <span className="text-[#4DD6E8]">{activeHero.sourceLabel}</span>
            </div>

            {/* Hero Actions */}
            <div className="flex items-center gap-[22px]">
              <button
                onFocus={() => setFocusedId('hero-play')}
                onClick={() => {
                  setFocusedId('hero-play');
                  playMediaOnTv(activeHero);
                }}
                className={`flex items-center gap-3.5 px-[50px] py-[20px] rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-[28px] font-bold text-white transition cursor-pointer ${
                  focusedId === 'hero-play'
                    ? 'sb-tv-focus'
                    : 'hover:brightness-110 shadow-[0_10px_32px_rgba(109,74,255,0.45)]'
                }`}
              >
                <Play className="w-[30px] h-[30px] fill-white" />
                Play
              </button>
              <button
                onFocus={() => setFocusedId('hero-source')}
                onClick={() => {
                  setFocusedId('hero-source');
                  setTvScreen('sources');
                }}
                className={`flex items-center gap-3 px-[40px] py-[20px] rounded-full bg-[#11152A]/70 backdrop-blur-md border-2 border-white/35 text-[28px] font-semibold text-white hover:bg-white/15 transition cursor-pointer ${
                  focusedId === 'hero-source' ? 'sb-tv-focus' : ''
                }`}
              >
                <Plus className="w-[28px] h-[28px]" />
                Add Source
              </button>
              <button
                onFocus={() => setFocusedId('hero-details')}
                onClick={() => {
                  setSelectedMedia(activeHero);
                  setTvScreen('details');
                }}
                className="flex items-center gap-2.5 px-[32px] py-[20px] rounded-full bg-white/8 hover:bg-white/16 border border-white/15 text-[25px] font-medium text-[#E6E8F6] transition cursor-pointer"
              >
                <Info className="w-[24px] h-[24px]" />
                View Details
              </button>
            </div>
          </div>

          {/* Floating Connect Your Phone Card (matches attached reference) */}
          <button
            onClick={() => setTvScreen('pair-phone')}
            className="w-[356px] rounded-[30px] sb-glass p-[30px] flex flex-col items-center text-center shadow-[0_24px_70px_rgba(0,0,0,0.6)] hover:border-[#4DD6E8]/60 transition cursor-pointer group"
          >
            <div className="text-[28px] font-bold text-white mb-[8px]">
              {isPaired ? 'Phone Connected' : 'Connect Your Phone'}
            </div>
            <p className="text-[19px] leading-[1.35] text-[#B8BED5] mb-[22px]">
              {isPaired
                ? `Paired with ${connectedTv.name}. Tap to manage pairing or show QR.`
                : 'Control playback, add links, and send files to this TV.'}
            </p>
            <QrPlaceholder size={198} />
            <div className="mt-[18px] flex items-center gap-2.5 text-[18px] font-medium text-[#E6E8F6]">
              <Smartphone className="w-5 h-5 text-[#4DD6E8]" />
              <span>{isPaired ? 'Placeholder QR · Manage Pairing' : 'Placeholder QR · Scan in App'}</span>
            </div>
          </button>
        </div>

        {/* Hero Carousel Indicators */}
        <div className="relative z-20 flex items-center justify-center gap-3 mt-[8px] mb-[18px]">
          {heroItems.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setHeroIdx(idx)}
              aria-label={`Show ${item.title}`}
              className={`h-[12px] rounded-full transition-all cursor-pointer ${
                idx === heroIdx
                  ? 'w-[34px] bg-[#8B5CF6] shadow-[0_0_12px_rgba(139,92,246,0.8)]'
                  : 'w-[12px] bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        {/* Content Rows */}
        <div className="relative z-20 px-[96px] flex-1 flex flex-col gap-[26px]">
          {emptyHome ? (
            <div className="rounded-[28px] bg-[#11152A]/85 border border-white/10 p-[48px] flex items-center justify-between">
              <div className="space-y-2">
                <h3 className="text-[36px] font-bold">Your library is empty</h3>
                <p className="text-[24px] text-[#B8BED5]">
                  Add a direct video link, connect Google Drive, or send a video from your phone to start watching.
                </p>
              </div>
              <button
                onClick={() => setTvScreen('sources')}
                className="px-[40px] py-[20px] rounded-full bg-[#8B5CF6] text-[26px] font-bold text-white cursor-pointer"
              >
                Add Your First Source
              </button>
            </div>
          ) : (
            <>
              {/* Continue Watching */}
              <div>
                <h2 className="font-[var(--font-display)] text-[34px] font-bold text-white mb-[16px]">
                  Continue Watching
                </h2>
                <div className="grid grid-cols-4 gap-[26px]">
                  {continueItems.map((item) => {
                    const pct = Math.round((item.watchedSec / item.durationSec) * 100);
                    const isCardFocused = focusedId === `cw-${item.id}`;
                    return (
                      <button
                        key={item.id}
                        onFocus={() => setFocusedId(`cw-${item.id}`)}
                        onClick={() => {
                          setSelectedMedia(item);
                          setTvScreen('details');
                        }}
                        className={`group relative h-[188px] rounded-[20px] overflow-hidden bg-[#1A1F38] text-left transition-all duration-200 cursor-pointer border border-white/10 ${
                          isCardFocused ? 'sb-tv-focus z-10' : 'hover:scale-[1.02] hover:border-white/35'
                        }`}
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#090B18]/95 via-[#090B18]/25 to-transparent" />
                        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-sm text-[15px] font-semibold text-[#4DD6E8]">
                          {item.sourceKind === 'google-drive'
                            ? 'Drive'
                            : item.sourceKind === 'phone-file'
                            ? 'Phone'
                            : item.sourceKind === 'direct-url'
                            ? 'HLS'
                            : 'LAN'}
                        </div>
                        <div className="absolute inset-x-0 bottom-0 p-[16px]">
                          <div className="flex items-center justify-between gap-2 mb-[10px]">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-[32px] h-[32px] rounded-full bg-white/15 backdrop-blur-sm border border-white/30 flex items-center justify-center shrink-0">
                                <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                              </span>
                              <span className="text-[22px] font-semibold text-white truncate">
                                {item.title}
                              </span>
                            </div>
                            <span className="text-[17px] text-[#B8BED5] shrink-0 font-medium">
                              {item.watchedLabel} / {item.durationLabel}
                            </span>
                          </div>
                          <div className="h-[6px] w-full rounded-full bg-white/20 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#8B5CF6] to-[#4DD6E8]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Peek Row: My Library & Saved Sources */}
              <div>
                <div className="flex items-center justify-between mb-[14px]">
                  <h2 className="font-[var(--font-display)] text-[32px] font-bold text-white">
                    My Drive &amp; Local Sources
                  </h2>
                  <button
                    onClick={() => setTvScreen('library')}
                    className="text-[21px] font-medium text-[#B29AFF] hover:text-white flex items-center gap-1 cursor-pointer"
                  >
                    Browse all <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid grid-cols-6 gap-[20px]">
                  {SAMPLE_MEDIA.map((item) => (
                    <button
                      key={`lib-${item.id}`}
                      onClick={() => {
                        setSelectedMedia(item);
                        setTvScreen('details');
                      }}
                      className="relative h-[126px] rounded-[16px] overflow-hidden border border-white/10 hover:border-[#8B5CF6] hover:scale-[1.03] transition cursor-pointer"
                    >
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090B18]/85 via-transparent to-transparent" />
                      <span className="absolute bottom-2.5 left-3 right-3 text-[17px] font-semibold text-white truncate text-left">
                        {item.title}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ================= TV 03: SEARCH =================
  if (tvScreen === 'search') {
    const filtered = SAMPLE_MEDIA.filter(
      (m) =>
        m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.sourceLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.genres.some((g) => g.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    const recents = ['Meridian Peaks', 'Google Drive', 'HLS', 'Aurora', '4K HDR'];

    return (
      <div className="w-[1920px] h-[1080px] bg-[#090B18] text-[#F7F7FF] flex flex-col">
        {renderTopNav('search')}
        <div className="px-[96px] pt-[30px] flex-1 flex flex-col gap-[32px]">
          <div className="flex items-center gap-[24px]">
            <div className="flex-1 flex items-center gap-5 px-[34px] py-[24px] rounded-[24px] bg-[#1A1F38] border-2 border-[#8B5CF6] shadow-[0_0_0_5px_rgba(139,92,246,0.28)]">
              <Search className="w-[34px] h-[34px] text-[#B29AFF]" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search your library, Drive files, or saved sources…"
                className="w-full bg-transparent text-[32px] text-white placeholder-[#7C84A6] focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 rounded-full bg-white/10 text-[20px] font-semibold cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <button
              onClick={() => setTvScreen('pair-phone')}
              className="px-[34px] py-[28px] rounded-[24px] bg-[#11152A] border border-white/15 hover:border-[#4DD6E8] text-[24px] font-semibold flex items-center gap-3 cursor-pointer"
            >
              <Smartphone className="w-7 h-7 text-[#4DD6E8]" />
              Type from Phone
            </button>
          </div>

          {/* Recent Searches */}
          <div className="flex items-center gap-4">
            <span className="text-[22px] text-[#B8BED5] font-medium mr-2">Recent:</span>
            {recents.map((r) => (
              <button
                key={r}
                onClick={() => setSearchQuery(r)}
                className="px-6 py-2.5 rounded-full bg-[#1A1F38] hover:bg-[#8B5CF6]/30 border border-white/10 text-[22px] font-medium transition cursor-pointer"
              >
                {r}
              </button>
            ))}
          </div>

          {/* Results */}
          {filtered.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center rounded-[30px] bg-[#11152A] border border-white/10 text-center">
              <Search className="w-[72px] h-[72px] text-[#7C84A6] mb-5" />
              <h3 className="text-[40px] font-bold mb-3">No matching media in your sources</h3>
              <p className="text-[26px] text-[#B8BED5] max-w-[700px] mb-8">
                StreamBridge only searches files you have added or connected. Try another keyword or add a new source.
              </p>
              <button
                onClick={() => setSearchQuery('')}
                className="px-10 py-4 rounded-full bg-[#8B5CF6] text-[26px] font-semibold cursor-pointer"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-[30px]">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedMedia(item);
                    setTvScreen('details');
                  }}
                  className="group rounded-[24px] bg-[#11152A] border border-white/10 hover:border-[#8B5CF6] overflow-hidden text-left transition hover:scale-[1.02] cursor-pointer"
                >
                  <div className="relative h-[220px]">
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    <span className="absolute top-4 right-4 px-3 py-1 rounded-lg bg-black/70 text-[18px] font-semibold text-[#4DD6E8]">
                      {item.sourceLabel}
                    </span>
                  </div>
                  <div className="p-[24px]">
                    <h3 className="text-[28px] font-bold text-white mb-1">{item.title}</h3>
                    <p className="text-[20px] text-[#B8BED5]">
                      {item.quality} · {item.durationLabel} · {item.genres.join(', ')}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ================= TV 04: MEDIA DETAILS =================
  if (tvScreen === 'details') {
    const isSaved = libraryIds.includes(selectedMedia.id);
    const isEmbedded = selectedMedia.playerType === 'embedded';
    return (
      <div className="relative w-[1920px] h-[1080px] bg-[#090B18] overflow-hidden text-[#F7F7FF]">
        <img
          src={selectedMedia.image}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090B18] via-[#090B18]/86 to-[#090B18]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090B18] via-transparent to-[#090B18]/75" />

        <div className="relative z-10 h-full px-[96px] py-[54px] flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setTvScreen('home')}
              className="flex items-center gap-3 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-[24px] font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-7 h-7" /> Back to Home
            </button>
            <div className="px-5 py-2.5 rounded-full bg-[#11152A]/85 border border-white/15 text-[20px] text-[#B8BED5]">
              {selectedMedia.sampleNote}
            </div>
          </div>

          <div className="max-w-[1040px] space-y-[26px]">
            <div className="flex items-center gap-4">
              <span className="px-4 py-1.5 rounded-full bg-[#8B5CF6]/25 border border-[#8B5CF6]/50 text-[#B29AFF] text-[20px] font-semibold">
                {selectedMedia.sourceLabel}
              </span>
              <span
                className={`px-4 py-1.5 rounded-full text-[20px] font-semibold border ${
                  isEmbedded
                    ? 'bg-[#F5B84B]/15 border-[#F5B84B]/45 text-[#F5B84B]'
                    : 'bg-[#46D6A1]/15 border-[#46D6A1]/45 text-[#46D6A1]'
                }`}
              >
                {isEmbedded ? 'External Provider Web Player' : 'StreamBridge Native Player'}
              </span>
            </div>
            <h1 className="font-[var(--font-display)] text-[88px] font-bold leading-[1.03] tracking-[-0.03em]">
              {selectedMedia.title}
            </h1>
            <p className="text-[30px] leading-[1.45] text-[#D7DBEE] max-w-[900px]">
              {selectedMedia.description}
            </p>
            <div className="flex items-center gap-5 text-[24px] text-[#B8BED5]">
              <span className="px-4 py-1 rounded border border-white/30 text-white font-semibold">
                {selectedMedia.quality}
              </span>
              <span>{selectedMedia.codec}</span>
              <span>·</span>
              <span>{selectedMedia.audioFormat}</span>
              <span>·</span>
              <span>{selectedMedia.durationLabel}</span>
              {selectedMedia.fileSize && (
                <>
                  <span>·</span>
                  <span>{selectedMedia.fileSize}</span>
                </>
              )}
            </div>

            {isEmbedded && (
              <div className="rounded-[20px] bg-[#F5B84B]/12 border border-[#F5B84B]/40 p-5 flex items-center gap-4 max-w-[860px]">
                <AlertTriangle className="w-8 h-8 text-[#F5B84B] shrink-0" />
                <p className="text-[22px] text-[#FCE6B8]">
                  This item opens in an external website player. Playback controls and remote shortcuts depend on the provider.
                </p>
              </div>
            )}

            <div className="flex items-center gap-[22px] pt-2">
              <button
                onClick={() => playMediaOnTv(selectedMedia, selectedMedia.playerType)}
                className="flex items-center gap-4 px-[52px] py-[22px] rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-[30px] font-bold text-white sb-tv-focus cursor-pointer"
              >
                <Play className="w-8 h-8 fill-white" />
                {selectedMedia.watchedSec > 0 ? `Resume (${selectedMedia.watchedLabel})` : 'Play'}
              </button>
              <button
                onClick={() => {
                  toggleLibrary(selectedMedia.id);
                  showToast(isSaved ? 'Removed from My Library' : 'Saved to My Library', 'success');
                }}
                className="flex items-center gap-3 px-[40px] py-[22px] rounded-full bg-[#1A1F38] hover:bg-[#232948] border border-white/25 text-[28px] font-semibold cursor-pointer"
              >
                {isSaved ? <BookmarkCheck className="w-7 h-7 text-[#46D6A1]" /> : <Bookmark className="w-7 h-7" />}
                {isSaved ? 'In My Library' : 'Add to Library'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-[26px]">
            <div className="rounded-[22px] sb-glass p-[26px]">
              <div className="text-[19px] text-[#B8BED5] uppercase tracking-wider mb-2">Available Source</div>
              <div className="text-[26px] font-semibold flex items-center gap-3">
                {sourceIcon(selectedMedia.sourceKind, 'w-7 h-7 text-[#4DD6E8]')}
                {selectedMedia.sourceLabel}
              </div>
            </div>
            <div className="rounded-[22px] sb-glass p-[26px]">
              <div className="text-[19px] text-[#B8BED5] uppercase tracking-wider mb-2">Audio Tracks</div>
              <div className="text-[24px] font-medium text-white truncate">
                {selectedMedia.audioTracks.join(' · ')}
              </div>
            </div>
            <div className="rounded-[22px] sb-glass p-[26px]">
              <div className="text-[19px] text-[#B8BED5] uppercase tracking-wider mb-2">Subtitles</div>
              <div className="text-[24px] font-medium text-white truncate">
                {selectedMedia.subtitleTracks.join(' · ')}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= TV 05: SOURCES =================
  if (tvScreen === 'sources') {
    const goSource = (id: SourceKind) => {
      if (id === 'direct-url') {
        setUrlMode('direct');
        setTvScreen('add-url');
      } else if (id === 'embedded-web') {
        setTvScreen('embedded-player');
      } else if (id === 'google-drive') {
        setTvScreen('drive');
      } else if (id === 'phone-file') {
        setTvScreen('pair-phone');
      } else {
        setTvScreen('library');
      }
    };
    return (
      <div className="w-[1920px] h-[1080px] bg-[#090B18] text-[#F7F7FF] flex flex-col">
        {renderTopNav('sources')}
        <div className="px-[96px] pt-[30px] flex-1 flex flex-col">
          <div className="mb-[36px]">
            <h1 className="font-[var(--font-display)] text-[56px] font-bold mb-2">Your Media Sources</h1>
            <p className="text-[28px] text-[#B8BED5]">
              StreamBridge plays your own files and authorized streams. Choose how you want to bring video to this TV.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-[30px]">
            {SOURCES.map((src, idx) => (
              <button
                key={src.id}
                onClick={() => goSource(src.id)}
                className={`group rounded-[28px] bg-[#11152A] border border-white/12 p-[38px] text-left flex flex-col justify-between min-h-[296px] hover:border-[#8B5CF6] transition cursor-pointer ${
                  idx === 0 ? 'sb-tv-focus-subtle' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-[24px]">
                    <div className="w-[74px] h-[74px] rounded-[20px] bg-[#1A1F38] border border-white/10 flex items-center justify-center text-[#B29AFF] group-hover:bg-[#8B5CF6] group-hover:text-white transition">
                      {sourceIcon(src.id, 'w-9 h-9')}
                    </div>
                    <span
                      className={`px-4 py-1.5 rounded-full text-[19px] font-semibold border ${
                        src.statusTone === 'success'
                          ? 'bg-[#46D6A1]/15 border-[#46D6A1]/40 text-[#46D6A1]'
                          : src.statusTone === 'cyan'
                          ? 'bg-[#4DD6E8]/15 border-[#4DD6E8]/40 text-[#4DD6E8]'
                          : 'bg-[#8B5CF6]/15 border-[#8B5CF6]/40 text-[#B29AFF]'
                      }`}
                    >
                      {src.status}
                    </span>
                  </div>
                  <h2 className="text-[34px] font-bold mb-2">{src.title}</h2>
                  <p className="text-[23px] text-[#B8BED5] leading-[1.4]">{src.description}</p>
                </div>
                <div className="flex items-center justify-between pt-[26px] mt-[16px] border-t border-white/10">
                  <span className="text-[19px] text-[#7C84A6]">
                    {src.playerType === 'native' ? 'Native Player' : 'Provider Web Player'}
                  </span>
                  <span className="text-[24px] font-semibold text-[#B29AFF] flex items-center gap-1">
                    Open <ChevronRight className="w-6 h-6" />
                  </span>
                </div>
              </button>
            ))}
            <div className="rounded-[28px] bg-[#11152A]/60 border border-dashed border-white/20 p-[38px] flex flex-col justify-center gap-4">
              <Info className="w-10 h-10 text-[#4DD6E8]" />
              <h3 className="text-[28px] font-bold">Native vs Embedded</h3>
              <p className="text-[22px] text-[#B8BED5] leading-[1.45]">
                Direct streams (MP4, HLS, DASH) use the full native player. Embedded website players rely on the provider's own controls.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= TV 06: ADD DIRECT URL =================
  if (tvScreen === 'add-url') {
    const keys = '1234567890QWERTYUIOPASDFGHJKLZXCVBNM./-:'.split('');
    return (
      <div className="w-[1920px] h-[1080px] bg-[#090B18] text-[#F7F7FF] flex flex-col">
        {renderTopNav('sources')}
        <div className="px-[96px] pt-[24px] flex-1 flex flex-col gap-[26px]">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-[var(--font-display)] text-[50px] font-bold">Add Direct Video URL</h1>
              <p className="text-[24px] text-[#B8BED5]">
                Enter a supported MP4, HLS (.m3u8), or DASH (.mpd) link—or paste from your phone.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {(['idle', 'loading', 'error'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setUrlState(st)}
                  className={`px-5 py-2 rounded-full text-[19px] font-semibold capitalize border cursor-pointer ${
                    urlState === st
                      ? 'bg-[#8B5CF6] border-white text-white'
                      : 'bg-[#1A1F38] border-white/15 text-[#B8BED5]'
                  }`}
                >
                  State: {st}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-12 gap-[36px] flex-1">
            <div className="col-span-8 flex flex-col gap-[22px]">
              <div className="flex gap-3 p-1.5 rounded-full bg-[#11152A] border border-white/10 w-fit">
                <button
                  onClick={() => setUrlMode('direct')}
                  className={`px-7 py-3 rounded-full text-[22px] font-semibold cursor-pointer ${
                    urlMode === 'direct' ? 'bg-[#8B5CF6] text-white' : 'text-[#B8BED5]'
                  }`}
                >
                  Direct Stream (Native)
                </button>
                <button
                  onClick={() => setUrlMode('embedded')}
                  className={`px-7 py-3 rounded-full text-[22px] font-semibold cursor-pointer ${
                    urlMode === 'embedded' ? 'bg-[#8B5CF6] text-white' : 'text-[#B8BED5]'
                  }`}
                >
                  Embedded Web Player
                </button>
              </div>

              <input
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  if (urlState === 'error') setUrlState('idle');
                }}
                placeholder="https://example.com/video.mp4"
                className={`w-full px-[30px] py-[24px] rounded-[22px] bg-[#1A1F38] font-[var(--font-mono)] text-[26px] text-white border-2 focus:outline-none ${
                  urlState === 'error' ? 'border-[#F26A78]' : 'border-[#8B5CF6]'
                }`}
              />

              {urlState === 'error' && (
                <div className="rounded-[20px] bg-[#F26A78]/15 border border-[#F26A78]/50 p-5 flex items-center gap-4">
                  <AlertTriangle className="w-8 h-8 text-[#F26A78] shrink-0" />
                  <div>
                    <div className="text-[24px] font-bold text-[#F7F7FF]">
                      This looks like a webpage, not a direct video stream.
                    </div>
                    <div className="text-[20px] text-[#F9C6CC]">
                      Switch to Embedded Web Player if the provider supports TV embedding, or enter a direct .mp4 / .m3u8 URL.
                    </div>
                  </div>
                </div>
              )}

              {/* TV-friendly On-screen Keyboard Concept */}
              <div className="rounded-[24px] bg-[#11152A] border border-white/10 p-[22px]">
                <div className="text-[18px] text-[#7C84A6] mb-3 uppercase tracking-wider">
                  TV Remote On-Screen Keyboard (Interactive Concept)
                </div>
                <div className="grid grid-cols-10 gap-[10px]">
                  {keys.map((k) => (
                    <button
                      key={k}
                      onClick={() => setUrlInput((prev) => prev + k.toLowerCase())}
                      className="h-[58px] rounded-[12px] bg-[#1A1F38] hover:bg-[#8B5CF6] text-[24px] font-semibold transition cursor-pointer"
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-[22px]">
                <button
                  onClick={() => {
                    setUrlState('loading');
                    setTimeout(() => {
                      setUrlState('idle');
                      playMediaOnTv(SAMPLE_MEDIA[2], urlMode === 'embedded' ? 'embedded' : 'native');
                    }, 600);
                  }}
                  className="px-[48px] py-[22px] rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-[28px] font-bold flex items-center gap-3 cursor-pointer"
                >
                  {urlState === 'loading' ? (
                    <Loader2 className="w-7 h-7 animate-spin" />
                  ) : (
                    <Play className="w-7 h-7 fill-white" />
                  )}
                  {urlState === 'loading' ? 'Checking Stream…' : 'Play Video'}
                </button>
                <button
                  onClick={() => setTvScreen('pair-phone')}
                  className="px-[40px] py-[22px] rounded-full bg-[#1A1F38] border border-white/25 text-[26px] font-semibold flex items-center gap-3 cursor-pointer"
                >
                  <Smartphone className="w-7 h-7 text-[#4DD6E8]" /> Send from Phone
                </button>
              </div>
            </div>

            <div className="col-span-4 rounded-[28px] sb-glass p-[32px] flex flex-col justify-between h-fit gap-6">
              <h3 className="text-[28px] font-bold">Faster on your phone</h3>
              <p className="text-[22px] text-[#B8BED5] leading-[1.45]">
                Typing long stream URLs with a TV remote is slow. Open StreamBridge on your phone to paste any link and send it straight here.
              </p>
              <div className="flex justify-center">
                <QrPlaceholder size={180} showBadge label="Placeholder QR" />
              </div>
              <div className="text-[19px] text-[#4DD6E8] text-center font-medium">
                Demo URLs use example.com placeholders
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= TV 07: EMBEDDED WEB PLAYER =================
  if (tvScreen === 'embedded-player') {
    return (
      <div className="w-[1920px] h-[1080px] bg-[#090B18] text-[#F7F7FF] flex flex-col p-[48px_96px] gap-[22px]">
        <div className="flex items-center justify-between gap-[20px]">
          <div className="flex items-center gap-[18px]">
            <button
              onClick={() => setTvScreen('sources')}
              className="flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#1A1F38] hover:bg-[#232948] border border-white/15 text-[23px] font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-6 h-6" /> Back
            </button>
            <button
              onClick={() => {
                setEmbedError(false);
                showToast('Reloaded external web player frame', 'info');
              }}
              className="flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#1A1F38] hover:bg-[#232948] border border-white/15 text-[23px] font-semibold cursor-pointer"
            >
              <RefreshCw className="w-6 h-6" /> Reload
            </button>
          </div>
          <div className="flex-1 max-w-[820px] px-6 py-3 rounded-full bg-[#11152A] border border-white/10 flex items-center gap-3 font-[var(--font-mono)] text-[20px] text-[#B8BED5] truncate">
            <Globe className="w-6 h-6 text-[#4DD6E8] shrink-0" />
            https://player.example.com/embed/spire-of-solis
          </div>
          <button
            onClick={() => setEmbedError((v) => !v)}
            className={`px-5 py-3 rounded-full text-[20px] font-semibold border cursor-pointer ${
              embedError
                ? 'bg-[#46D6A1]/20 border-[#46D6A1]/50 text-[#46D6A1]'
                : 'bg-[#F26A78]/20 border-[#F26A78]/50 text-[#F26A78]'
            }`}
          >
            {embedError ? 'Show Loaded State' : 'Preview Error State'}
          </button>
        </div>

        {/* Provider Controlled Notice Banner */}
        <div className="px-6 py-3 rounded-[18px] bg-[#F5B84B]/12 border border-[#F5B84B]/40 flex items-center justify-between text-[22px] text-[#FCE6B8]">
          <span className="flex items-center gap-3 font-medium">
            <AlertTriangle className="w-6 h-6 text-[#F5B84B]" />
            Controls and playback depend on the website.
          </span>
          <span className="text-[19px] text-[#F5B84B] font-semibold flex items-center gap-2">
            <ExternalLink className="w-5 h-5" /> Authorized Provider Frame
          </span>
        </div>

        {/* Main Embedded Frame Area */}
        <div className="relative flex-1 rounded-[28px] overflow-hidden border-2 border-white/15 bg-[#11152A]">
          {embedError ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-[60px]">
              <div className="w-[100px] h-[100px] rounded-full bg-[#F26A78]/15 border border-[#F26A78]/40 flex items-center justify-center mb-6">
                <AlertTriangle className="w-[50px] h-[50px] text-[#F26A78]" />
              </div>
              <h2 className="text-[48px] font-bold mb-3">This page could not be opened here.</h2>
              <p className="text-[26px] text-[#B8BED5] max-w-[780px] mb-8">
                The website may block TV embedding, require a sign-in session, or be temporarily unavailable. StreamBridge cannot bypass provider restrictions.
              </p>
              <div className="flex items-center gap-5">
                <button
                  onClick={() => setEmbedError(false)}
                  className="px-10 py-4 rounded-full bg-[#8B5CF6] text-[25px] font-bold cursor-pointer"
                >
                  Try Reloading
                </button>
                <button
                  onClick={() => setTvScreen('sources')}
                  className="px-10 py-4 rounded-full bg-[#1A1F38] border border-white/25 text-[25px] font-semibold cursor-pointer"
                >
                  Choose Another Source
                </button>
              </div>
            </div>
          ) : (
            <>
              <img
                src="/assets/art-citadel.jpg"
                alt="Spire of Solis embedded preview"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
              <div className="absolute top-6 left-6 px-5 py-2 rounded-full bg-black/70 backdrop-blur-md text-[20px] font-semibold text-white">
                Example Screening Room · External Player
              </div>
              <div className="absolute inset-x-0 bottom-0 p-[34px] flex items-center justify-between">
                <div>
                  <h3 className="text-[38px] font-bold">Spire of Solis (Provider Web Player)</h3>
                  <p className="text-[22px] text-[#D7DBEE]">
                    Use the provider's own controls below when supported by your TV cursor.
                  </p>
                </div>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-[82px] h-[82px] rounded-full bg-white/20 backdrop-blur-md border-2 border-white flex items-center justify-center cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-10 h-10" /> : <Play className="w-10 h-10 fill-white ml-1" />}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ================= TV 08: GOOGLE DRIVE =================
  if (tvScreen === 'drive') {
    return (
      <div className="w-[1920px] h-[1080px] bg-[#090B18] text-[#F7F7FF] flex flex-col">
        {renderTopNav('sources')}
        <div className="px-[96px] pt-[24px] flex-1 flex flex-col gap-[26px]">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-[var(--font-display)] text-[52px] font-bold">Google Drive Videos</h1>
              <p className="text-[24px] text-[#B8BED5]">
                Read-only placeholder preview · No real Google account or private files are connected.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {(['connected', 'disconnected', 'expired', 'empty'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setDriveState(st)}
                  className={`px-5 py-2.5 rounded-full text-[20px] font-semibold capitalize border cursor-pointer ${
                    driveState === st
                      ? 'bg-[#8B5CF6] border-white text-white'
                      : 'bg-[#1A1F38] border-white/15 text-[#B8BED5]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {driveState === 'disconnected' && (
            <div className="flex-1 rounded-[30px] bg-[#11152A] border border-white/10 flex flex-col items-center justify-center text-center p-[60px]">
              <HardDrive className="w-[82px] h-[82px] text-[#4DD6E8] mb-6" />
              <h2 className="text-[46px] font-bold mb-3">Connect Google Drive</h2>
              <p className="text-[26px] text-[#B8BED5] max-w-[760px] mb-8">
                StreamBridge requests read-only access only to video files you explicitly choose to play on your TV.
              </p>
              <div className="flex gap-5">
                <button
                  onClick={() => setDriveState('connected')}
                  className="px-12 py-5 rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-[26px] font-bold cursor-pointer"
                >
                  Simulate Connect Drive
                </button>
                <button
                  onClick={() => setTvScreen('pair-phone')}
                  className="px-10 py-5 rounded-full bg-[#1A1F38] border border-white/20 text-[26px] font-semibold cursor-pointer"
                >
                  Choose from Phone
                </button>
              </div>
            </div>
          )}

          {driveState === 'expired' && (
            <div className="flex-1 rounded-[30px] bg-[#F5B84B]/8 border border-[#F5B84B]/40 flex flex-col items-center justify-center text-center p-[60px]">
              <AlertTriangle className="w-[82px] h-[82px] text-[#F5B84B] mb-6" />
              <h2 className="text-[46px] font-bold mb-3">Drive permission expired</h2>
              <p className="text-[26px] text-[#B8BED5] max-w-[760px] mb-8">
                Your read-only Google Drive authorization needs to be refreshed before videos can play.
              </p>
              <button
                onClick={() => setDriveState('connected')}
                className="px-12 py-5 rounded-full bg-[#8B5CF6] text-[26px] font-bold cursor-pointer"
              >
                Reconnect Permission
              </button>
            </div>
          )}

          {driveState === 'empty' && (
            <div className="flex-1 rounded-[30px] bg-[#11152A] border border-white/10 flex flex-col items-center justify-center text-center p-[60px]">
              <FolderOpen className="w-[82px] h-[82px] text-[#7C84A6] mb-6" />
              <h2 className="text-[46px] font-bold mb-3">No shared videos found</h2>
              <p className="text-[26px] text-[#B8BED5] max-w-[760px]">
                Pick videos from your phone's Google Drive app to send them straight to this TV.
              </p>
            </div>
          )}

          {driveState === 'connected' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-6 py-4 rounded-[18px] bg-[#46D6A1]/12 border border-[#46D6A1]/35 text-[22px] text-[#46D6A1]">
                <span className="flex items-center gap-3 font-semibold">
                  <CheckCircle2 className="w-6 h-6" /> Connected (Simulated Demo Account) · Read-only file access
                </span>
                <button
                  onClick={() => setTvScreen('pair-phone')}
                  className="text-white bg-[#1A1F38] px-5 py-2 rounded-full text-[20px] font-semibold cursor-pointer"
                >
                  Choose Files on Phone
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {DRIVE_MOCK_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (item.kind === 'video' && item.mediaId) {
                        const found = SAMPLE_MEDIA.find((m) => m.id === item.mediaId);
                        if (found) playMediaOnTv(found);
                      } else {
                        showToast(`Opened demo folder "${item.name}"`, 'info');
                      }
                    }}
                    className="flex items-center justify-between px-[30px] py-[24px] rounded-[22px] bg-[#11152A] hover:bg-[#1A1F38] border border-white/10 hover:border-[#8B5CF6] transition text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-5">
                      <div
                        className={`w-[64px] h-[64px] rounded-[16px] flex items-center justify-center ${
                          item.kind === 'folder' ? 'bg-[#4DD6E8]/15 text-[#4DD6E8]' : 'bg-[#8B5CF6]/20 text-[#B29AFF]'
                        }`}
                      >
                        {item.kind === 'folder' ? (
                          <FolderOpen className="w-8 h-8" />
                        ) : (
                          <Play className="w-8 h-8 fill-current ml-1" />
                        )}
                      </div>
                      <div>
                        <div className="text-[28px] font-semibold text-white">{item.name}</div>
                        <div className="text-[21px] text-[#B8BED5]">{item.meta}</div>
                      </div>
                    </div>
                    <span className="text-[23px] font-semibold text-[#B29AFF]">
                      {item.kind === 'folder' ? 'Open Folder' : 'Play on TV'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ================= TV 09: PAIR PHONE =================
  if (tvScreen === 'pair-phone') {
    return (
      <div className="w-[1920px] h-[1080px] bg-[#090B18] text-[#F7F7FF] flex flex-col">
        {renderTopNav('home')}
        <div className="px-[96px] pt-[24px] flex-1 grid grid-cols-12 gap-[60px] items-center">
          <div className="col-span-6 space-y-[30px]">
            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-[#4DD6E8]/15 border border-[#4DD6E8]/40 text-[#4DD6E8] text-[21px] font-semibold">
              <Wifi className="w-6 h-6" /> Local Network Pairing · {connectedTv.name}
            </div>
            <h1 className="font-[var(--font-display)] text-[72px] font-bold leading-[1.05]">
              Pair your phone
            </h1>
            <ol className="space-y-[22px] text-[28px] text-[#E6E8F6]">
              {[
                'Open StreamBridge on your Android or iOS phone.',
                'Connect both devices to the same local Wi-Fi network.',
                'Scan the QR code or enter the pairing code below.',
              ].map((step, idx) => (
                <li key={step} className="flex items-start gap-5">
                  <span className="w-[46px] h-[46px] rounded-full bg-[#8B5CF6] text-[24px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="pt-1 text-[#B8BED5]">{step}</span>
                </li>
              ))}
            </ol>

            <div className="flex items-center gap-4 pt-2">
              {(['qr', 'discovering', 'waiting', 'connected'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => {
                    setPairState(st);
                    if (st === 'connected') setIsPaired(true);
                  }}
                  className={`px-5 py-2.5 rounded-full text-[20px] font-semibold capitalize border cursor-pointer ${
                    pairState === st
                      ? 'bg-[#8B5CF6] border-white text-white'
                      : 'bg-[#1A1F38] border-white/15 text-[#B8BED5]'
                  }`}
                >
                  {st === 'qr' ? 'QR Code' : st}
                </button>
              ))}
            </div>
          </div>

          <div className="col-span-6 flex justify-center">
            <div className="w-[560px] rounded-[36px] sb-glass p-[48px] flex flex-col items-center text-center">
              {pairState === 'connected' ? (
                <>
                  <div className="w-[120px] h-[120px] rounded-full bg-[#46D6A1]/20 border-2 border-[#46D6A1] flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-[64px] h-[64px] text-[#46D6A1]" />
                  </div>
                  <h2 className="text-[42px] font-bold mb-2">Phone Connected!</h2>
                  <p className="text-[24px] text-[#B8BED5] mb-8">
                    You can now control playback, paste URLs, and stream phone videos directly to {connectedTv.name}.
                  </p>
                  <button
                    onClick={() => setTvScreen('home')}
                    className="px-12 py-4 rounded-full bg-[#8B5CF6] text-[26px] font-bold cursor-pointer"
                  >
                    Return to Home
                  </button>
                </>
              ) : (
                <>
                  <QrPlaceholder size={280} showBadge label="Visual Placeholder QR — Not Scannable" />
                  <div className="mt-[28px] w-full rounded-[20px] bg-[#090B18]/80 border border-white/15 py-[18px] px-[24px]">
                    <div className="text-[18px] uppercase tracking-widest text-[#B8BED5] mb-1">
                      Manual Pairing Code (Demo)
                    </div>
                    <div className="font-[var(--font-mono)] text-[52px] font-bold tracking-[0.18em] text-[#4DD6E8]">
                      {connectedTv.pairingCode}
                    </div>
                  </div>
                  <div className="mt-5 flex items-center gap-3 text-[21px] text-[#B8BED5]">
                    {pairState === 'discovering' && (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin text-[#4DD6E8]" /> Searching local network…
                      </>
                    )}
                    {pairState === 'waiting' && (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin text-[#8B5CF6]" /> Waiting for phone confirmation…
                      </>
                    )}
                    {pairState === 'qr' && (
                      <button
                        onClick={() => showToast('Ensure both devices share the same Wi-Fi and disable AP isolation.', 'info')}
                        className="underline hover:text-white cursor-pointer"
                      >
                        Connection troubleshooting
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= TV 10: NATIVE VIDEO PLAYER =================
  if (tvScreen === 'player') {
    const progressPct = Math.min(100, Math.round((playbackTime / Math.max(1, selectedMedia.durationSec)) * 100));
    return (
      <div className="relative w-[1920px] h-[1080px] bg-black overflow-hidden text-[#F7F7FF]">
        <img
          src={selectedMedia.image}
          alt={selectedMedia.title}
          className={`w-full h-full object-cover transition duration-500 ${
            playerState === 'hidden' ? 'brightness-95' : 'brightness-65'
          }`}
        />
        {renderRemotePulse()}

        {/* State Switcher Pill (Prototype Inspector) */}
        <div className="absolute top-[28px] right-[96px] z-50 flex items-center gap-2 bg-black/65 backdrop-blur-md px-3 py-2 rounded-full border border-white/15">
          {(['controls', 'hidden', 'buffering', 'error'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setPlayerState(st)}
              className={`px-4 py-1.5 rounded-full text-[17px] font-semibold capitalize cursor-pointer ${
                playerState === st ? 'bg-[#8B5CF6] text-white' : 'text-[#B8BED5] hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {playerState === 'buffering' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35">
            <Loader2 className="w-[96px] h-[96px] text-[#4DD6E8] animate-spin mb-5" />
            <span className="text-[32px] font-semibold">Buffering stream…</span>
          </div>
        )}

        {playerState === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#090B18]/88 text-center p-[80px]">
            <AlertTriangle className="w-[96px] h-[96px] text-[#F26A78] mb-6" />
            <h2 className="text-[52px] font-bold mb-3">Playback failed (Unsupported codec or link expired)</h2>
            <p className="text-[26px] text-[#B8BED5] max-w-[780px] mb-10">
              Verify that the stream is accessible on your network or try sending a different format from your phone.
            </p>
            <div className="flex gap-6">
              <button
                onClick={() => setPlayerState('controls')}
                className="px-12 py-5 rounded-full bg-[#8B5CF6] text-[26px] font-bold cursor-pointer"
              >
                Retry Playback
              </button>
              <button
                onClick={() => setTvScreen('home')}
                className="px-10 py-5 rounded-full bg-[#1A1F38] border border-white/25 text-[26px] font-semibold cursor-pointer"
              >
                Back to Library
              </button>
            </div>
          </div>
        )}

        {playerState !== 'hidden' && playerState !== 'error' && (
          <>
            {/* Top Player Bar */}
            <div className="absolute inset-x-0 top-0 p-[48px_96px] bg-gradient-to-b from-black/85 to-transparent flex items-center justify-between">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => setTvScreen('details')}
                  className="w-[64px] h-[64px] rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft className="w-8 h-8" />
                </button>
                <div>
                  <div className="text-[20px] text-[#4DD6E8] font-semibold">
                    {selectedMedia.sourceLabel} · Native Player · {quality}
                  </div>
                  <h1 className="text-[40px] font-bold">{selectedMedia.title}</h1>
                </div>
              </div>
              {isPaired && (
                <div className="mr-[340px] flex items-center gap-3 px-5 py-2.5 rounded-full bg-[#46D6A1]/20 border border-[#46D6A1]/40 text-[#46D6A1] text-[20px] font-semibold">
                  <Smartphone className="w-5 h-5" /> Phone Remote Ready
                </div>
              )}
            </div>

            {/* Bottom HUD */}
            <div className="absolute inset-x-0 bottom-0 p-[56px_96px] bg-gradient-to-t from-black/95 via-black/75 to-transparent space-y-[26px]">
              {/* Seek Bar */}
              <div className="space-y-3">
                <div className="relative h-[12px] w-full rounded-full bg-white/25">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#6D4AFF] via-[#8B5CF6] to-[#4DD6E8]"
                    style={{ width: `${progressPct}%` }}
                  />
                  <span
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[28px] h-[28px] rounded-full bg-white ring-4 ring-[#8B5CF6]"
                    style={{ left: `${progressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[24px] font-[var(--font-mono)] text-[#E6E8F6]">
                  <span>{formatTime(playbackTime)}</span>
                  <span>{formatTime(selectedMedia.durationSec)}</span>
                </div>
              </div>

              {/* Controls Row */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[22px]">
                  <button
                    onClick={() => setPlaybackTime(Math.max(0, playbackTime - 15))}
                    className="w-[72px] h-[72px] rounded-full bg-white/12 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                    aria-label="Rewind 15 seconds"
                  >
                    <SkipBack className="w-8 h-8" />
                  </button>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-[92px] h-[92px] rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] flex items-center justify-center sb-tv-focus cursor-pointer"
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? <Pause className="w-11 h-11 fill-white" /> : <Play className="w-11 h-11 fill-white ml-1" />}
                  </button>
                  <button
                    onClick={() => setPlaybackTime(Math.min(selectedMedia.durationSec, playbackTime + 15))}
                    className="w-[72px] h-[72px] rounded-full bg-white/12 hover:bg-white/25 flex items-center justify-center cursor-pointer"
                    aria-label="Forward 15 seconds"
                  >
                    <SkipForward className="w-8 h-8" />
                  </button>
                  <div className="flex items-center gap-3 ml-4 px-5 py-3 rounded-full bg-white/10 text-[22px]">
                    {muted ? <VolumeX className="w-7 h-7 text-[#F26A78]" /> : <Volume2 className="w-7 h-7 text-[#4DD6E8]" />}
                    <span>{muted ? 'Muted' : `${volume}%`}</span>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setPlayerModal(playerModal === 'audio' ? 'none' : 'audio')}
                    className={`px-6 py-3.5 rounded-full text-[23px] font-semibold flex items-center gap-2.5 cursor-pointer border ${
                      playerModal === 'audio' ? 'bg-[#8B5CF6] border-white' : 'bg-white/12 border-white/15'
                    }`}
                  >
                    <Volume2 className="w-6 h-6" /> Audio: {audioTrack.split(' ')[0]}
                  </button>
                  <button
                    onClick={() => setPlayerModal(playerModal === 'subtitles' ? 'none' : 'subtitles')}
                    className={`px-6 py-3.5 rounded-full text-[23px] font-semibold flex items-center gap-2.5 cursor-pointer border ${
                      playerModal === 'subtitles' ? 'bg-[#8B5CF6] border-white' : 'bg-white/12 border-white/15'
                    }`}
                  >
                    <Subtitles className="w-6 h-6" /> Subtitles: {subtitleTrack}
                  </button>
                  <button
                    onClick={() => setPlayerModal(playerModal === 'quality' ? 'none' : 'quality')}
                    className={`px-6 py-3.5 rounded-full text-[23px] font-semibold flex items-center gap-2.5 cursor-pointer border ${
                      playerModal === 'quality' ? 'bg-[#8B5CF6] border-white' : 'bg-white/12 border-white/15'
                    }`}
                  >
                    <Settings className="w-6 h-6" /> {quality}
                  </button>
                </div>
              </div>
            </div>

            {/* Popover Menus */}
            {playerModal !== 'none' && (
              <div className="absolute right-[96px] bottom-[230px] w-[420px] rounded-[28px] sb-glass p-[28px] z-40 shadow-2xl">
                <h3 className="text-[28px] font-bold mb-4 capitalize">{playerModal}</h3>
                <div className="space-y-2.5">
                  {(playerModal === 'subtitles'
                    ? selectedMedia.subtitleTracks
                    : playerModal === 'audio'
                    ? selectedMedia.audioTracks
                    : ['4K HDR (Auto)', '1080p High', '720p Data Saver']
                  ).map((opt) => {
                    const active =
                      (playerModal === 'subtitles' && subtitleTrack === opt) ||
                      (playerModal === 'audio' && audioTrack === opt) ||
                      (playerModal === 'quality' && quality === opt);
                    return (
                      <button
                        key={opt}
                        onClick={() => {
                          if (playerModal === 'subtitles') setSubtitleTrack(opt);
                          if (playerModal === 'audio') setAudioTrack(opt);
                          if (playerModal === 'quality') setQuality(opt);
                          setPlayerModal('none');
                        }}
                        className={`w-full px-5 py-4 rounded-[16px] text-left text-[23px] font-medium flex items-center justify-between cursor-pointer ${
                          active ? 'bg-[#8B5CF6] text-white' : 'bg-white/5 hover:bg-white/15 text-[#E6E8F6]'
                        }`}
                      >
                        <span>{opt}</span>
                        {active && <CheckCircle2 className="w-6 h-6" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  // ================= TV 11: LIBRARY =================
  if (tvScreen === 'library') {
    const items = libEmpty
      ? []
      : SAMPLE_MEDIA.filter((m) => (libFilter === 'all' ? true : m.sourceKind === libFilter));
    return (
      <div className="w-[1920px] h-[1080px] bg-[#090B18] text-[#F7F7FF] flex flex-col">
        {renderTopNav('library')}
        <div className="px-[96px] pt-[24px] flex-1 flex flex-col gap-[26px]">
          <div className="flex items-center justify-between">
            <h1 className="font-[var(--font-display)] text-[52px] font-bold">My Library</h1>
            <button
              onClick={() => setLibEmpty((v) => !v)}
              className="px-6 py-2.5 rounded-full bg-[#1A1F38] border border-white/15 text-[20px] font-semibold cursor-pointer"
            >
              {libEmpty ? 'Show Sample Items' : 'Preview Empty State'}
            </button>
          </div>
          <div className="flex items-center gap-3">
            {[
              { id: 'all', label: 'All Sources' },
              { id: 'local-network', label: 'Local Network' },
              { id: 'google-drive', label: 'Google Drive' },
              { id: 'direct-url', label: 'Direct URLs' },
              { id: 'phone-file', label: 'Phone Files' },
              { id: 'embedded-web', label: 'Web Players' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setLibFilter(f.id as 'all' | SourceKind)}
                className={`px-6 py-2.5 rounded-full text-[22px] font-semibold border transition cursor-pointer ${
                  libFilter === f.id
                    ? 'bg-[#8B5CF6] border-white text-white'
                    : 'bg-[#1A1F38] border-white/10 text-[#B8BED5]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {items.length === 0 ? (
            <div className="flex-1 rounded-[30px] bg-[#11152A] border border-white/10 flex flex-col items-center justify-center text-center">
              <Layers className="w-[82px] h-[82px] text-[#7C84A6] mb-5" />
              <h2 className="text-[44px] font-bold mb-2">Nothing saved here yet</h2>
              <p className="text-[25px] text-[#B8BED5] mb-8">
                Add a direct stream URL, connect Drive, or cast a file from your phone.
              </p>
              <button
                onClick={() => setTvScreen('sources')}
                className="px-10 py-4 rounded-full bg-[#8B5CF6] text-[26px] font-bold cursor-pointer"
              >
                Explore Sources
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-[28px]">
              {items.map((item) => {
                const pct = Math.round((item.watchedSec / item.durationSec) * 100);
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedMedia(item);
                      setTvScreen('details');
                    }}
                    className="rounded-[24px] bg-[#11152A] border border-white/10 hover:border-[#8B5CF6] overflow-hidden text-left transition hover:scale-[1.02] cursor-pointer"
                  >
                    <div className="relative h-[220px]">
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                      <span className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-black/70 text-[18px] font-semibold text-[#4DD6E8]">
                        {item.sourceLabel}
                      </span>
                      {pct > 0 && (
                        <div className="absolute inset-x-0 bottom-0 h-[7px] bg-white/25">
                          <div className="h-full bg-[#8B5CF6]" style={{ width: `${pct}%` }} />
                        </div>
                      )}
                    </div>
                    <div className="p-[22px]">
                      <h3 className="text-[28px] font-bold mb-1">{item.title}</h3>
                      <p className="text-[21px] text-[#B8BED5]">
                        {item.quality} · {item.durationLabel} · {item.codec}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ================= TV 12: SETTINGS =================
  return (
    <div className="w-[1920px] h-[1080px] bg-[#090B18] text-[#F7F7FF] flex flex-col">
      {renderTopNav('settings')}
      <div className="px-[96px] pt-[24px] flex-1 grid grid-cols-12 gap-[40px]">
        <div className="col-span-4 space-y-3">
          <h1 className="font-[var(--font-display)] text-[50px] font-bold mb-6">Settings</h1>
          {[
            { id: 'devices', label: 'Connected Devices', icon: Smartphone },
            { id: 'playback', label: 'Playback Settings', icon: Sliders },
            { id: 'subtitles', label: 'Subtitle Preferences', icon: Subtitles },
            { id: 'network', label: 'Network & Connection', icon: Wifi },
            { id: 'privacy', label: 'Privacy & History', icon: ShieldCheck },
            { id: 'about', label: 'About & Help', icon: HelpCircle },
          ].map((item) => {
            const Icon = item.icon;
            const active = settingsTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSettingsTab(item.id as typeof settingsTab)}
                className={`w-full flex items-center gap-4 px-[28px] py-[22px] rounded-[20px] text-[26px] font-semibold transition cursor-pointer ${
                  active ? 'bg-[#8B5CF6] text-white' : 'bg-[#11152A] text-[#B8BED5] hover:bg-[#1A1F38]'
                }`}
              >
                <Icon className="w-7 h-7" />
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="col-span-8 rounded-[30px] bg-[#11152A] border border-white/10 p-[48px] space-y-[26px] h-fit">
          <h2 className="text-[40px] font-bold capitalize">{settingsTab}</h2>
          {settingsTab === 'devices' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-[26px] rounded-[22px] bg-[#1A1F38] border border-[#46D6A1]/35">
                <div>
                  <div className="text-[28px] font-bold">{connectedTv.name} (This TV)</div>
                  <div className="text-[21px] text-[#46D6A1]">
                    {isPaired ? 'Paired with Pixel 9 Pro · Local Wi-Fi' : 'No phone paired yet'}
                  </div>
                </div>
                <button
                  onClick={() => setTvScreen('pair-phone')}
                  className="px-8 py-3.5 rounded-full bg-[#8B5CF6] text-[23px] font-semibold cursor-pointer"
                >
                  {isPaired ? 'Manage' : 'Pair Phone'}
                </button>
              </div>
              <div className="p-[26px] rounded-[22px] bg-[#1A1F38] border border-white/10 text-[22px] text-[#B8BED5]">
                Pairing IP: <span className="font-[var(--font-mono)] text-white">{connectedTv.ip}</span> · Code:{' '}
                <span className="font-[var(--font-mono)] text-[#4DD6E8]">{connectedTv.pairingCode}</span>
              </div>
            </div>
          )}
          {settingsTab !== 'devices' && (
            <div className="space-y-4">
              {[
                { title: 'Hardware Video Decoding', val: 'Enabled (Recommended)' },
                { title: 'Default Subtitle Size', val: 'Large (TV 10-ft)' },
                { title: 'Local Network Discovery', val: 'mDNS / SSDP Active' },
              ].map((row) => (
                <div
                  key={row.title}
                  className="flex items-center justify-between p-[24px] rounded-[20px] bg-[#1A1F38] border border-white/10"
                >
                  <span className="text-[26px] font-medium">{row.title}</span>
                  <span className="text-[22px] text-[#4DD6E8] font-semibold">{row.val}</span>
                </div>
              ))}
              {settingsTab === 'privacy' && (
                <button
                  onClick={() => showToast('Simulated playback history cleared.', 'success')}
                  className="flex items-center gap-3 px-8 py-4 rounded-full bg-[#F26A78]/20 border border-[#F26A78]/50 text-[#F26A78] text-[24px] font-semibold cursor-pointer"
                >
                  <Trash2 className="w-6 h-6" /> Clear Playback History
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
