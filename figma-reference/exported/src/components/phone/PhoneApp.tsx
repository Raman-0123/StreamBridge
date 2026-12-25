import React, { useState } from 'react';
import {
  Home,
  Gamepad2,
  Library,
  Settings,
  Tv,
  Link2,
  HardDrive,
  FolderOpen,
  Wifi,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  Play,
  Pause,
  ArrowLeft,
  Cast,
  ListVideo,
  Volume2,
  VolumeX,
  Volume1,
  QrCode,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Camera,
  User,
  Clipboard,
  Smartphone,
  Globe,
  Search,
  Trash2,
  ShieldCheck,
  Subtitles,
  Info,
  Layers,
} from 'lucide-react';
import StreamBridgeLogo from '../shared/StreamBridgeLogo';
import {
  SAMPLE_MEDIA,
  TV_DEVICES,
  DRIVE_MOCK_ITEMS,
  PHONE_MOCK_FILES,
  formatTime,
} from '../../data/mockData';
import { SharedPrototypeState, PhoneScreenId } from '../../types/appState';

interface PhoneAppProps {
  state: SharedPrototypeState;
  compactRemoteMode?: boolean;
}

export default function PhoneApp({ state }: PhoneAppProps) {
  const {
    phoneScreen,
    setPhoneScreen,
    tvScreen,
    setTvScreen,
    connectedTv,
    setConnectedTv,
    isPaired,
    setIsPaired,
    selectedMedia,
    setSelectedMedia,
    isPlaying,
    setIsPlaying,
    playbackTime,
    setPlaybackTime,
    volume,
    setVolume,
    muted,
    setMuted,
    playMediaOnTv,
    showToast,
    triggerRemotePulse,
  } = state;

  const [discoverState, setDiscoverState] = useState<'list' | 'searching' | 'empty'>('list');
  const [cameraDenied, setCameraDenied] = useState(false);
  const [manualCode, setManualCode] = useState('SB-4829');
  const [manualIp, setManualIp] = useState('192.168.1.42');
  const [manualStatus, setManualStatus] = useState<'idle' | 'confirmed' | 'invalid'>('idle');
  const [linkInput, setLinkInput] = useState('https://media.example.com/streams/horizon-4k.m3u8');
  const [linkType, setLinkType] = useState<'direct' | 'embedded'>('direct');
  const [linkState, setLinkState] = useState<'idle' | 'sending' | 'invalid' | 'blocked'>('idle');
  const [driveConnected, setDriveConnected] = useState(true);
  const [driveError, setDriveError] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState(PHONE_MOCK_FILES[0].id);
  const [fileState, setFileState] = useState<'ready' | 'lost' | 'unavailable'>('ready');
  const [remoteEmbeddedOverride, setRemoteEmbeddedOverride] = useState(false);
  const [libSearch, setLibSearch] = useState('');
  const [libEmpty, setLibEmpty] = useState(false);
  const [clearConfirm, setClearConfirm] = useState(false);

  const isEmbeddedActive = remoteEmbeddedOverride || tvScreen === 'embedded-player';

  const renderHeader = (title?: string, backTo?: PhoneScreenId, rightAction?: React.ReactNode) => (
    <div className="px-5 pt-2 pb-3 flex items-center justify-between shrink-0">
      {backTo ? (
        <button
          onClick={() => setPhoneScreen(backTo)}
          className="flex items-center gap-1.5 text-[15px] font-semibold text-[#E6E8F6] hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{title || 'Back'}</span>
        </button>
      ) : (
        <StreamBridgeLogo size="sm" />
      )}
      {rightAction ?? (
        <button
          onClick={() => setPhoneScreen('settings')}
          aria-label="Profile and Settings"
          className="w-9 h-9 rounded-full bg-[#1A1F38] border border-white/15 flex items-center justify-center text-[#E6E8F6] hover:bg-[#232948] cursor-pointer"
        >
          <User className="w-4.5 h-4.5" />
        </button>
      )}
    </div>
  );

  const renderBottomNav = (active: 'home' | 'remote' | 'library' | 'settings') => (
    <nav
      className="shrink-0 px-3 pt-2 pb-2 bg-[#0E1122]/95 border-t border-white/10 grid grid-cols-4 gap-1"
      aria-label="Phone bottom navigation"
    >
      {[
        { id: 'home', label: 'Home', icon: Home, target: 'home' as PhoneScreenId },
        { id: 'remote', label: 'Remote', icon: Gamepad2, target: 'remote' as PhoneScreenId },
        { id: 'library', label: 'Library', icon: Library, target: 'library' as PhoneScreenId },
        { id: 'settings', label: 'Settings', icon: Settings, target: 'settings' as PhoneScreenId },
      ].map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setPhoneScreen(item.target)}
            className={`relative flex flex-col items-center justify-center gap-1 py-2 rounded-2xl transition cursor-pointer ${
              isActive
                ? 'text-[#F7F7FF] bg-[#8B5CF6]/18'
                : 'text-[#8C94B5] hover:text-[#E6E8F6]'
            }`}
          >
            {isActive && (
              <span className="absolute top-0 w-7 h-0.5 rounded-full bg-[#8B5CF6] shadow-[0_0_8px_#8B5CF6]" />
            )}
            <Icon className={`w-5 h-5 ${isActive ? 'text-[#B29AFF]' : ''}`} />
            <span className="text-[11px] font-semibold">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  const renderConnectedCard = () => (
    <button
      onClick={() => setPhoneScreen('discover')}
      className="w-full rounded-[18px] bg-gradient-to-r from-[#241B4D] via-[#1B1F3A] to-[#171C36] border border-[#8B5CF6]/45 p-3.5 flex items-center justify-between shadow-[0_8px_24px_rgba(109,74,255,0.2)] hover:border-[#8B5CF6] transition cursor-pointer text-left"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/35 flex items-center justify-center text-[#B29AFF] shrink-0">
          <Tv className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
            <span
              className={`w-2 h-2 rounded-full ${
                isPaired ? 'bg-[#46D6A1] shadow-[0_0_8px_#46D6A1]' : 'bg-[#F5B84B]'
              }`}
            />
            <span>{isPaired ? 'Connected to TV' : 'Connect to TV'}</span>
          </div>
          <div className="text-[12px] text-[#B8BED5] truncate">
            {isPaired ? connectedTv.name : 'Tap to discover or scan QR'}
          </div>
        </div>
      </div>
      <ChevronDown className="w-4 h-4 text-[#B8BED5] shrink-0" />
    </button>
  );

  // ================= PH 01: WELCOME =================
  if (phoneScreen === 'welcome') {
    return (
      <div className="flex-1 flex flex-col justify-between px-6 py-6 bg-gradient-to-b from-[#171535] via-[#0B0E1D] to-[#090B18]">
        <div className="flex items-center justify-between">
          <StreamBridgeLogo size="sm" />
          <button
            onClick={() => setPhoneScreen('home')}
            className="text-[13px] font-medium text-[#B8BED5] hover:text-white cursor-pointer"
          >
            Skip
          </button>
        </div>
        <div className="space-y-5 my-auto">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#6D4AFF] to-[#4DD6E8] flex items-center justify-center shadow-[0_12px_36px_rgba(109,74,255,0.4)]">
            <Tv className="w-10 h-10 text-white" />
          </div>
          <h1 className="font-[var(--font-display)] text-[32px] font-bold leading-[1.12] tracking-[-0.02em]">
            Control your TV &amp; send your media
          </h1>
          <p className="text-[15px] leading-[1.5] text-[#B8BED5]">
            StreamBridge pairs with Google TV over your local Wi-Fi network so you can paste links, browse Drive, cast phone videos, and navigate playback.
          </p>
          <div className="rounded-2xl bg-[#11152A] border border-white/10 p-3.5 flex items-start gap-3 text-[12px] text-[#B8BED5]">
            <Wifi className="w-4 h-4 text-[#4DD6E8] shrink-0 mt-0.5" />
            <span>Local Network permission is used only to discover paired TVs on the same Wi-Fi.</span>
          </div>
        </div>
        <div className="space-y-3">
          <button
            onClick={() => setPhoneScreen('discover')}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-[15px] font-bold text-white shadow-[0_8px_24px_rgba(139,92,246,0.4)] cursor-pointer"
          >
            Connect to TV
          </button>
          <button
            onClick={() => setPhoneScreen('home')}
            className="w-full py-3.5 rounded-full bg-[#1A1F38] border border-white/15 text-[15px] font-semibold text-[#F7F7FF] cursor-pointer"
          >
            Get Started
          </button>
        </div>
      </div>
    );
  }

  // ================= PH 02: HOME DASHBOARD =================
  if (phoneScreen === 'home') {
    return (
      <div className="flex-1 flex flex-col min-h-0">
        {renderHeader()}
        <div className="flex-1 overflow-y-auto sb-scroll-none px-5 pb-4 space-y-5">
          {renderConnectedCard()}

          {/* Quick Sources Grid */}
          <div>
            <h2 className="text-[14px] font-semibold text-[#B8BED5] mb-2.5">Send to TV</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Paste a Link', sub: 'URL or embed', icon: Link2, color: 'text-[#B29AFF]', target: 'play-link' as PhoneScreenId },
                { label: 'Google Drive', sub: 'Cloud videos', icon: HardDrive, color: 'text-[#46D6A1]', target: 'drive' as PhoneScreenId },
                { label: 'Phone Files', sub: 'Local Wi-Fi', icon: FolderOpen, color: 'text-[#4DD6E8]', target: 'phone-files' as PhoneScreenId },
                { label: 'Local Network', sub: 'SMB / DLNA', icon: Wifi, color: 'text-[#F5B84B]', target: 'library' as PhoneScreenId },
              ].map((qa) => {
                const Icon = qa.icon;
                return (
                  <button
                    key={qa.label}
                    onClick={() => setPhoneScreen(qa.target)}
                    className="rounded-2xl bg-[#1A1F38] hover:bg-[#232948] border border-white/10 p-3.5 text-left transition cursor-pointer"
                  >
                    <Icon className={`w-5 h-5 ${qa.color} mb-2`} />
                    <div className="text-[14px] font-semibold text-white">{qa.label}</div>
                    <div className="text-[11px] text-[#B8BED5]">{qa.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Continue Watching */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-[14px] font-semibold text-[#B8BED5]">Continue Watching</h2>
              <button
                onClick={() => setPhoneScreen('library')}
                className="text-[12px] text-[#B29AFF] font-medium cursor-pointer"
              >
                See all
              </button>
            </div>
            <div className="space-y-2.5">
              {SAMPLE_MEDIA.slice(0, 3).map((item) => {
                const pct = Math.round((item.watchedSec / item.durationSec) * 100);
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      playMediaOnTv(item);
                      setPhoneScreen('remote');
                    }}
                    className="w-full rounded-2xl bg-[#11152A] hover:bg-[#1A1F38] border border-white/10 p-2.5 flex items-center gap-3 text-left transition cursor-pointer"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-20 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-semibold text-white truncate">{item.title}</div>
                      <div className="text-[11px] text-[#B8BED5] mb-1.5">
                        {item.sourceLabel} · {item.watchedLabel}
                      </div>
                      <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
                        <div className="h-full bg-[#8B5CF6]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <Play className="w-4 h-4 text-[#B29AFF] shrink-0 mr-1" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        {renderBottomNav('home')}
      </div>
    );
  }

  // ================= PH 03: DISCOVER TVs =================
  if (phoneScreen === 'discover') {
    return (
      <div className="flex-1 flex flex-col min-h-0">
        {renderHeader('Discover TVs', 'home', (
          <button
            onClick={() => {
              setDiscoverState('searching');
              setTimeout(() => setDiscoverState('list'), 900);
            }}
            className="w-9 h-9 rounded-full bg-[#1A1F38] flex items-center justify-center cursor-pointer"
            aria-label="Refresh TVs"
          >
            <RefreshCw className={`w-4 h-4 text-[#4DD6E8] ${discoverState === 'searching' ? 'animate-spin' : ''}`} />
          </button>
        ))}
        <div className="flex-1 overflow-y-auto sb-scroll-none px-5 pb-4 space-y-4">
          <div className="flex gap-2">
            {(['list', 'searching', 'empty'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setDiscoverState(st)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold capitalize border cursor-pointer ${
                  discoverState === st
                    ? 'bg-[#8B5CF6] border-white text-white'
                    : 'bg-[#1A1F38] border-white/10 text-[#B8BED5]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {discoverState === 'searching' && (
            <div className="py-12 flex flex-col items-center text-center space-y-4">
              <div className="relative w-20 h-20 flex items-center justify-center">
                <span className="absolute inset-0 rounded-full border-2 border-[#4DD6E8] animate-sb-pulse-ring" />
                <Wifi className="w-9 h-9 text-[#4DD6E8]" />
              </div>
              <div className="text-[16px] font-semibold">Searching local network…</div>
              <p className="text-[13px] text-[#B8BED5]">
                Keep StreamBridge open on your Google TV.
              </p>
            </div>
          )}

          {discoverState === 'empty' && (
            <div className="rounded-2xl bg-[#11152A] border border-white/10 p-6 text-center space-y-3">
              <AlertTriangle className="w-10 h-10 text-[#F5B84B] mx-auto" />
              <div className="text-[16px] font-bold">No TVs found on this Wi-Fi</div>
              <p className="text-[12px] text-[#B8BED5] leading-relaxed">
                Make sure both devices are on the same network (avoid guest Wi-Fi / AP isolation), or enter the pairing code manually.
              </p>
            </div>
          )}

          {discoverState === 'list' && (
            <div className="space-y-2.5">
              {TV_DEVICES.map((tv) => {
                const selected = connectedTv.id === tv.id && isPaired;
                return (
                  <button
                    key={tv.id}
                    onClick={() => {
                      setConnectedTv(tv);
                      setIsPaired(true);
                      showToast(`Connected to ${tv.name}`, 'success');
                      setPhoneScreen('remote');
                    }}
                    className={`w-full rounded-2xl p-3.5 border text-left flex items-center justify-between transition cursor-pointer ${
                      selected
                        ? 'bg-[#241B4D] border-[#46D6A1]/60'
                        : 'bg-[#1A1F38] border-white/10 hover:border-[#8B5CF6]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Tv className={`w-6 h-6 ${selected ? 'text-[#46D6A1]' : 'text-[#B29AFF]'}`} />
                      <div>
                        <div className="text-[14px] font-semibold text-white">{tv.name}</div>
                        <div className="text-[11px] text-[#B8BED5]">
                          {tv.platform} · {tv.status === 'offline' ? 'Offline' : tv.ip}
                        </div>
                      </div>
                    </div>
                    {selected ? (
                      <CheckCircle2 className="w-5 h-5 text-[#46D6A1]" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#7C84A6]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              onClick={() => setPhoneScreen('scan-qr')}
              className="py-3 rounded-2xl bg-[#8B5CF6] text-[13px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              <QrCode className="w-4 h-4" /> Scan QR Code
            </button>
            <button
              onClick={() => setPhoneScreen('manual-pair')}
              className="py-3 rounded-2xl bg-[#1A1F38] border border-white/15 text-[13px] font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              Manual Code
            </button>
          </div>
        </div>
        {renderBottomNav('home')}
      </div>
    );
  }

  // ================= PH 04: SCAN QR =================
  if (phoneScreen === 'scan-qr') {
    return (
      <div className="flex-1 flex flex-col min-h-0">
        {renderHeader('Scan TV QR Code', 'discover', (
          <button
            onClick={() => setCameraDenied((v) => !v)}
            className="text-[11px] px-2.5 py-1 rounded-full bg-[#1A1F38] text-[#B8BED5] cursor-pointer"
          >
            {cameraDenied ? 'Allow Cam' : 'Deny State'}
          </button>
        ))}
        <div className="flex-1 px-5 pb-5 flex flex-col justify-between">
          {cameraDenied ? (
            <div className="my-auto rounded-3xl bg-[#11152A] border border-[#F26A78]/40 p-6 text-center space-y-4">
              <Camera className="w-12 h-12 text-[#F26A78] mx-auto" />
              <h2 className="text-[18px] font-bold">Camera access needed</h2>
              <p className="text-[13px] text-[#B8BED5]">
                Enable camera permission in system settings to scan the QR code on your TV, or enter the 6-character code manually.
              </p>
              <button
                onClick={() => setPhoneScreen('manual-pair')}
                className="w-full py-3 rounded-full bg-[#8B5CF6] text-[14px] font-bold cursor-pointer"
              >
                Enter Code Manually
              </button>
            </div>
          ) : (
            <>
              <div className="relative flex-1 my-4 rounded-3xl bg-[#05070E] border border-white/10 overflow-hidden flex flex-col items-center justify-center">
                <div className="w-56 h-56 relative">
                  <span className="absolute top-0 left-0 w-9 h-9 border-t-4 border-l-4 border-[#4DD6E8] rounded-tl-2xl" />
                  <span className="absolute top-0 right-0 w-9 h-9 border-t-4 border-r-4 border-[#4DD6E8] rounded-tr-2xl" />
                  <span className="absolute bottom-0 left-0 w-9 h-9 border-b-4 border-l-4 border-[#4DD6E8] rounded-bl-2xl" />
                  <span className="absolute bottom-0 right-0 w-9 h-9 border-b-4 border-r-4 border-[#4DD6E8] rounded-br-2xl" />
                  <div className="absolute inset-x-3 top-1/2 h-0.5 bg-gradient-to-r from-transparent via-[#8B5CF6] to-transparent shadow-[0_0_12px_#8B5CF6]" />
                </div>
                <p className="mt-6 text-[13px] text-[#B8BED5] px-8 text-center">
                  Camera preview placeholder · Point at the StreamBridge QR code on your TV.
                </p>
              </div>
              <div className="space-y-2.5">
                <button
                  onClick={() => {
                    setIsPaired(true);
                    setTvScreen('home');
                    showToast(`Paired with ${connectedTv.name}`, 'success');
                    setPhoneScreen('remote');
                  }}
                  className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-[14px] font-bold cursor-pointer"
                >
                  Simulate Successful Scan
                </button>
                <button
                  onClick={() => setPhoneScreen('manual-pair')}
                  className="w-full py-3 rounded-full bg-[#1A1F38] border border-white/15 text-[14px] font-semibold cursor-pointer"
                >
                  Enter Pairing Code Manually
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ================= PH 05: MANUAL PAIR =================
  if (phoneScreen === 'manual-pair') {
    return (
      <div className="flex-1 flex flex-col min-h-0">
        {renderHeader('Manual Pairing', 'discover')}
        <div className="flex-1 px-5 pb-5 space-y-4">
          <p className="text-[13px] text-[#B8BED5]">
            Enter the short code shown on your TV's Pair Phone screen.
          </p>
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-[#B8BED5]">Pairing Code</label>
            <input
              value={manualCode}
              onChange={(e) => {
                setManualCode(e.target.value.toUpperCase());
                setManualStatus('idle');
              }}
              className="w-full px-4 py-3.5 rounded-2xl bg-[#1A1F38] border border-[#8B5CF6] font-[var(--font-mono)] text-[22px] tracking-[0.2em] text-center text-[#4DD6E8] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[12px] font-semibold text-[#B8BED5]">TV IP Address (optional)</label>
            <input
              value={manualIp}
              onChange={(e) => setManualIp(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-[#1A1F38] border border-white/15 font-[var(--font-mono)] text-[14px] text-white focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setManualStatus('invalid')}
              className="px-3 py-1 rounded-full bg-[#F26A78]/20 text-[#F26A78] text-[11px] font-semibold cursor-pointer"
            >
              Preview Invalid
            </button>
            <button
              onClick={() => setManualStatus('confirmed')}
              className="px-3 py-1 rounded-full bg-[#46D6A1]/20 text-[#46D6A1] text-[11px] font-semibold cursor-pointer"
            >
              Preview Paired
            </button>
          </div>

          {manualStatus === 'invalid' && (
            <div className="rounded-2xl bg-[#F26A78]/15 border border-[#F26A78]/45 p-3.5 flex gap-2.5 text-[12px] text-[#F9C6CC]">
              <AlertTriangle className="w-4 h-4 text-[#F26A78] shrink-0 mt-0.5" />
              <span>Code invalid or expired. Check your TV screen and try again.</span>
            </div>
          )}
          {manualStatus === 'confirmed' && (
            <div className="rounded-2xl bg-[#46D6A1]/15 border border-[#46D6A1]/45 p-3.5 flex gap-2.5 text-[12px] text-[#46D6A1]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Paired with {connectedTv.name}!</span>
            </div>
          )}

          <button
            onClick={() => {
              if (manualCode.trim().length < 4) {
                setManualStatus('invalid');
                return;
              }
              setIsPaired(true);
              setManualStatus('confirmed');
              showToast(`Connected to ${connectedTv.name}`, 'success');
            }}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-[15px] font-bold cursor-pointer"
          >
            Connect
          </button>
        </div>
        {renderBottomNav('home')}
      </div>
    );
  }

  // ================= PH 06: PLAY FROM LINK =================
  if (phoneScreen === 'play-link') {
    return (
      <div className="flex-1 flex flex-col min-h-0">
        {renderHeader('Play from Link', 'home')}
        <div className="flex-1 overflow-y-auto sb-scroll-none px-5 pb-4 space-y-4">
          {renderConnectedCard()}

          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#11152A] border border-white/10">
            <button
              onClick={() => setLinkType('direct')}
              className={`py-2.5 rounded-xl text-[12px] font-semibold cursor-pointer ${
                linkType === 'direct' ? 'bg-[#8B5CF6] text-white' : 'text-[#B8BED5]'
              }`}
            >
              Direct Video / Stream
            </button>
            <button
              onClick={() => setLinkType('embedded')}
              className={`py-2.5 rounded-xl text-[12px] font-semibold cursor-pointer ${
                linkType === 'embedded' ? 'bg-[#8B5CF6] text-white' : 'text-[#B8BED5]'
              }`}
            >
              Embedded Web Player
            </button>
          </div>

          <div className="rounded-2xl bg-[#11152A] border border-white/10 p-3 text-[12px] text-[#B8BED5] flex gap-2.5">
            {linkType === 'direct' ? (
              <>
                <Info className="w-4 h-4 text-[#4DD6E8] shrink-0 mt-0.5" />
                <span>MP4, HLS (.m3u8), or DASH streams play in the full native TV player.</span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-[#F5B84B] shrink-0 mt-0.5" />
                <span>Embedded players depend on the website; some remote controls may be limited.</span>
              </>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-semibold text-[#B8BED5]">
                {linkType === 'direct' ? 'Video URL' : 'Embed URL or iframe code'}
              </label>
              <button
                onClick={() => {
                  setLinkInput(
                    linkType === 'direct'
                      ? 'https://media.example.com/streams/silent-expanse/master.m3u8'
                      : 'https://player.example.com/embed/spire-of-solis'
                  );
                  setLinkState('idle');
                }}
                className="flex items-center gap-1 text-[12px] font-semibold text-[#4DD6E8] cursor-pointer"
              >
                <Clipboard className="w-3.5 h-3.5" /> Paste Demo
              </button>
            </div>
            <textarea
              rows={3}
              value={linkInput}
              onChange={(e) => setLinkInput(e.target.value)}
              placeholder="https://example.com/video.mp4"
              className="w-full p-3.5 rounded-2xl bg-[#1A1F38] border border-white/15 font-[var(--font-mono)] text-[12px] text-white focus:border-[#8B5CF6] focus:outline-none resize-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setLinkState('invalid')}
              className="px-2.5 py-1 rounded-full bg-[#F26A78]/20 text-[#F26A78] text-[11px] font-semibold cursor-pointer"
            >
              Invalid URL
            </button>
            <button
              onClick={() => setLinkState('blocked')}
              className="px-2.5 py-1 rounded-full bg-[#F5B84B]/20 text-[#F5B84B] text-[11px] font-semibold cursor-pointer"
            >
              Embed Blocked
            </button>
          </div>

          {linkState === 'invalid' && (
            <div className="rounded-2xl bg-[#F26A78]/15 border border-[#F26A78]/45 p-3 text-[12px] text-[#F9C6CC]">
              This URL does not appear to be a valid direct video or stream link.
            </div>
          )}
          {linkState === 'blocked' && (
            <div className="rounded-2xl bg-[#F5B84B]/15 border border-[#F5B84B]/45 p-3 text-[12px] text-[#FCE6B8]">
              This website prevents embedding inside TV apps. StreamBridge cannot bypass provider restrictions.
            </div>
          )}

          <button
            onClick={() => {
              setLinkState('sending');
              setTimeout(() => {
                setLinkState('idle');
                playMediaOnTv(
                  linkType === 'embedded' ? SAMPLE_MEDIA[4] : SAMPLE_MEDIA[2],
                  linkType === 'embedded' ? 'embedded' : 'native'
                );
                setRemoteEmbeddedOverride(linkType === 'embedded');
                setPhoneScreen('remote');
              }, 550);
            }}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-[15px] font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            {linkState === 'sending' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Sending to TV…
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" /> Play on TV
              </>
            )}
          </button>
        </div>
        {renderBottomNav('home')}
      </div>
    );
  }

  // ================= PH 07: GOOGLE DRIVE =================
  if (phoneScreen === 'drive') {
    return (
      <div className="flex-1 flex flex-col min-h-0">
        {renderHeader('Google Drive', 'home', (
          <button
            onClick={() => setDriveError((v) => !v)}
            className="text-[11px] px-2.5 py-1 rounded-full bg-[#1A1F38] text-[#B8BED5] cursor-pointer"
          >
            {driveError ? 'Clear Err' : 'Access Err'}
          </button>
        ))}
        <div className="flex-1 overflow-y-auto sb-scroll-none px-5 pb-4 space-y-3.5">
          {!driveConnected ? (
            <div className="rounded-3xl bg-[#11152A] border border-white/10 p-6 text-center space-y-3">
              <HardDrive className="w-10 h-10 text-[#4DD6E8] mx-auto" />
              <h3 className="text-[17px] font-bold">Connect Google Drive</h3>
              <p className="text-[12px] text-[#B8BED5]">
                Read-only permission for videos you select. Demo uses fictional placeholder files.
              </p>
              <button
                onClick={() => setDriveConnected(true)}
                className="w-full py-3 rounded-full bg-[#8B5CF6] text-[14px] font-bold cursor-pointer"
              >
                Simulate Connect
              </button>
            </div>
          ) : driveError ? (
            <div className="rounded-3xl bg-[#F26A78]/12 border border-[#F26A78]/45 p-5 text-center space-y-3">
              <AlertTriangle className="w-10 h-10 text-[#F26A78] mx-auto" />
              <h3 className="text-[16px] font-bold">Permission expired</h3>
              <p className="text-[12px] text-[#B8BED5]">Reconnect read-only Drive access to browse your videos.</p>
              <button
                onClick={() => setDriveError(false)}
                className="px-6 py-2.5 rounded-full bg-[#8B5CF6] text-[13px] font-semibold cursor-pointer"
              >
                Reconnect
              </button>
            </div>
          ) : (
            <>
              <div className="text-[11px] text-[#46D6A1] flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" /> Connected (Simulated Demo Files)
              </div>
              {DRIVE_MOCK_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.kind === 'video' && item.mediaId) {
                      const m = SAMPLE_MEDIA.find((s) => s.id === item.mediaId);
                      if (m) {
                        playMediaOnTv(m);
                        setPhoneScreen('remote');
                      }
                    } else {
                      showToast(`Opened demo folder "${item.name}"`, 'info');
                    }
                  }}
                  className="w-full rounded-2xl bg-[#1A1F38] hover:bg-[#232948] border border-white/10 p-3.5 flex items-center gap-3 text-left cursor-pointer"
                >
                  {item.kind === 'folder' ? (
                    <FolderOpen className="w-6 h-6 text-[#4DD6E8] shrink-0" />
                  ) : (
                    <Play className="w-5 h-5 text-[#B29AFF] shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold text-white truncate">{item.name}</div>
                    <div className="text-[11px] text-[#B8BED5]">{item.meta}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#7C84A6]" />
                </button>
              ))}
            </>
          )}
        </div>
        {renderBottomNav('home')}
      </div>
    );
  }

  // ================= PH 08: PHONE FILES =================
  if (phoneScreen === 'phone-files') {
    const selectedFile = PHONE_MOCK_FILES.find((f) => f.id === selectedFileId) || PHONE_MOCK_FILES[0];
    return (
      <div className="flex-1 flex flex-col min-h-0">
        {renderHeader('Phone Files', 'home')}
        <div className="flex-1 overflow-y-auto sb-scroll-none px-5 pb-4 space-y-4">
          {renderConnectedCard()}

          <div className="rounded-2xl bg-[#F5B84B]/12 border border-[#F5B84B]/40 p-3.5 flex gap-2.5 text-[12px] text-[#FCE6B8]">
            <Smartphone className="w-4 h-4 text-[#F5B84B] shrink-0 mt-0.5" />
            <span>Keep your phone available while streaming this file over local Wi-Fi.</span>
          </div>

          <div className="space-y-2">
            {PHONE_MOCK_FILES.map((file) => {
              const active = file.id === selectedFile.id;
              return (
                <button
                  key={file.id}
                  onClick={() => setSelectedFileId(file.id)}
                  className={`w-full rounded-2xl p-3.5 border text-left transition cursor-pointer ${
                    active
                      ? 'bg-[#241B4D] border-[#8B5CF6]'
                      : 'bg-[#1A1F38] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="text-[13px] font-semibold text-white truncate">{file.name}</div>
                  <div className="text-[11px] text-[#B8BED5]">{file.meta}</div>
                  <div className="text-[10px] text-[#4DD6E8] mt-1">{file.location}</div>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            {(['ready', 'lost', 'unavailable'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setFileState(st)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize border cursor-pointer ${
                  fileState === st ? 'bg-[#8B5CF6] border-white text-white' : 'bg-[#1A1F38] border-white/10 text-[#B8BED5]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {fileState !== 'ready' && (
            <div className="rounded-2xl bg-[#F26A78]/15 border border-[#F26A78]/45 p-3 text-[12px] text-[#F9C6CC]">
              {fileState === 'lost'
                ? 'Connection to TV lost. Check Wi-Fi and tap retry.'
                : 'This file is no longer available on this device.'}
            </div>
          )}

          <button
            onClick={() => {
              const m = SAMPLE_MEDIA.find((s) => s.id === selectedFile.mediaId) || SAMPLE_MEDIA[3];
              playMediaOnTv(m, 'native');
              setPhoneScreen('remote');
            }}
            className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-[15px] font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" /> Play on TV
          </button>
        </div>
        {renderBottomNav('home')}
      </div>
    );
  }

  // ================= PH 09: TV REMOTE (Matches Attached Reference!) =================
  if (phoneScreen === 'remote') {
    return (
      <div className="flex-1 flex flex-col min-h-0">
        {renderHeader(undefined, undefined, (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRemoteEmbeddedOverride((v) => !v)}
              className={`px-2 py-1 rounded-full text-[10px] font-semibold border cursor-pointer ${
                isEmbeddedActive
                  ? 'bg-[#F5B84B]/20 border-[#F5B84B]/50 text-[#F5B84B]'
                  : 'bg-[#1A1F38] border-white/10 text-[#B8BED5]'
              }`}
              title="Toggle embedded web player limited-remote notice"
            >
              {isEmbeddedActive ? 'Web Player' : 'Native'}
            </button>
            <button
              onClick={() => setPhoneScreen('settings')}
              className="w-8 h-8 rounded-full bg-[#1A1F38] border border-white/15 flex items-center justify-center cursor-pointer"
              aria-label="Profile"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        ))}
        <div className="flex-1 overflow-y-auto sb-scroll-none px-5 pb-3 flex flex-col gap-3">
          {renderConnectedCard()}

          {/* Quick Source List (mirrors reference phone stack) */}
          <div className="space-y-2">
            {[
              { label: 'Paste a link', sub: 'Stream a video from a URL', icon: Link2, iconColor: 'text-[#B29AFF]', target: 'play-link' as PhoneScreenId },
              { label: 'Google Drive', sub: 'Browse and play your files', icon: HardDrive, iconColor: 'text-[#46D6A1]', target: 'drive' as PhoneScreenId },
              { label: 'Phone files', sub: 'Choose a video from this device', icon: FolderOpen, iconColor: 'text-[#E6E8F6]', target: 'phone-files' as PhoneScreenId },
            ].map((row) => {
              const Icon = row.icon;
              return (
                <button
                  key={row.label}
                  onClick={() => setPhoneScreen(row.target)}
                  className="w-full rounded-2xl bg-[#1A1F38]/90 hover:bg-[#232948] border border-white/10 px-3.5 py-2.5 flex items-center justify-between transition cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${row.iconColor}`} />
                    <div>
                      <div className="text-[13px] font-semibold text-white leading-tight">{row.label}</div>
                      <div className="text-[11px] text-[#B8BED5]">{row.sub}</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#7C84A6]" />
                </button>
              );
            })}
          </div>

          {/* Provider-dependent remote warning when embedded web player active */}
          {isEmbeddedActive && (
            <div className="rounded-xl bg-[#F5B84B]/12 border border-[#F5B84B]/40 px-3 py-2 flex items-center gap-2 text-[11px] text-[#FCE6B8]">
              <AlertTriangle className="w-4 h-4 text-[#F5B84B] shrink-0" />
              <span>Embedded website players may not support all remote controls.</span>
            </div>
          )}

          {/* D-Pad Control Deck */}
          <div className="flex items-center justify-between px-1 my-auto pt-1">
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setTvScreen('home');
                  triggerRemotePulse('Home');
                }}
                aria-label="TV Home"
                className="w-11 h-11 rounded-full bg-[#1A1F38] hover:bg-[#232948] border border-white/10 flex items-center justify-center cursor-pointer active:scale-95 transition"
              >
                <Home className="w-4.5 h-4.5 text-[#E6E8F6]" />
              </button>
              <button
                onClick={() => {
                  setTvScreen('home');
                  triggerRemotePulse('Back');
                }}
                aria-label="TV Back"
                className="w-11 h-11 rounded-full bg-[#1A1F38] hover:bg-[#232948] border border-white/10 flex items-center justify-center cursor-pointer active:scale-95 transition"
              >
                <ArrowLeft className="w-4.5 h-4.5 text-[#E6E8F6]" />
              </button>
            </div>

            {/* Circular Tactile D-Pad */}
            <div className="relative w-[176px] h-[176px] rounded-full bg-gradient-to-b from-[#232846] to-[#13172C] border border-white/12 shadow-[0_14px_36px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.12)] flex items-center justify-center">
              <button
                onClick={() => triggerRemotePulse('D-Pad Up')}
                aria-label="Up"
                className="absolute top-3 left-1/2 -translate-x-1/2 w-10 h-10 flex items-center justify-center text-[#E6E8F6] hover:text-white active:text-[#4DD6E8] cursor-pointer"
              >
                <ChevronUp className="w-6 h-6" />
              </button>
              <button
                onClick={() => triggerRemotePulse('D-Pad Down')}
                aria-label="Down"
                className="absolute bottom-3 left-1/2 -translate-x-1/2 w-10 h-10 flex items-center justify-center text-[#E6E8F6] hover:text-white active:text-[#4DD6E8] cursor-pointer"
              >
                <ChevronDown className="w-6 h-6" />
              </button>
              <button
                onClick={() => {
                  setPlaybackTime(Math.max(0, playbackTime - 10));
                  triggerRemotePulse('Rewind 10s');
                }}
                aria-label="Left / Rewind"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#E6E8F6] hover:text-white active:text-[#4DD6E8] cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={() => {
                  setPlaybackTime(Math.min(selectedMedia.durationSec, playbackTime + 10));
                  triggerRemotePulse('Forward 10s');
                }}
                aria-label="Right / Forward"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-[#E6E8F6] hover:text-white active:text-[#4DD6E8] cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
              <button
                onClick={() => {
                  setIsPlaying(!isPlaying);
                  if (tvScreen !== 'player' && tvScreen !== 'embedded-player') {
                    setTvScreen('player');
                  }
                  triggerRemotePulse(isPlaying ? 'Pause' : 'Play');
                }}
                aria-label="Play / Pause / Select"
                className="w-[70px] h-[70px] rounded-full bg-gradient-to-b from-[#2B3256] to-[#1A1F38] border border-white/20 shadow-[0_6px_18px_rgba(0,0,0,0.45),0_0_20px_rgba(139,92,246,0.25)] flex items-center justify-center text-white active:scale-95 transition cursor-pointer"
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
              </button>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setTvScreen('pair-phone');
                  triggerRemotePulse('Device Cast');
                }}
                aria-label="Cast / Device"
                className="w-11 h-11 rounded-full bg-[#1A1F38] hover:bg-[#232948] border border-white/10 flex items-center justify-center cursor-pointer active:scale-95 transition"
              >
                <Cast className="w-4.5 h-4.5 text-[#E6E8F6]" />
              </button>
              <button
                onClick={() => {
                  setTvScreen('details');
                  triggerRemotePulse('Audio & Subtitles');
                }}
                aria-label="Track Options"
                className="w-11 h-11 rounded-full bg-[#1A1F38] hover:bg-[#232948] border border-white/10 flex items-center justify-center cursor-pointer active:scale-95 transition"
              >
                <ListVideo className="w-4.5 h-4.5 text-[#E6E8F6]" />
              </button>
            </div>
          </div>

          {/* Now Playing Mini Bar */}
          <div className="px-3 py-2 rounded-xl bg-[#11152A] border border-white/8 flex items-center justify-between text-[11px]">
            <span className="truncate font-medium text-[#E6E8F6]">{selectedMedia.title}</span>
            <span className="font-[var(--font-mono)] text-[#4DD6E8] shrink-0 ml-2">
              {formatTime(playbackTime)}
            </span>
          </div>

          {/* Volume Slider */}
          <div className="flex items-center gap-3 px-2 py-2.5 rounded-2xl bg-[#1A1F38]/85 border border-white/10">
            <button
              onClick={() => {
                setMuted(!muted);
                triggerRemotePulse(muted ? 'Unmute' : 'Mute');
              }}
              className="cursor-pointer text-[#B8BED5] hover:text-white"
              aria-label="Toggle Mute"
            >
              {muted ? <VolumeX className="w-4.5 h-4.5 text-[#F26A78]" /> : <Volume1 className="w-4.5 h-4.5" />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={muted ? 0 : volume}
              onChange={(e) => {
                setMuted(false);
                setVolume(Number(e.target.value));
              }}
              aria-label="TV Volume"
              className="flex-1 accent-[#8B5CF6] h-1.5 bg-white/15 rounded-full cursor-pointer"
            />
            <Volume2 className="w-4.5 h-4.5 text-[#B8BED5]" />
          </div>
        </div>
        {renderBottomNav('remote')}
      </div>
    );
  }

  // ================= PH 10: LIBRARY & HISTORY =================
  if (phoneScreen === 'library') {
    const filtered = libEmpty
      ? []
      : SAMPLE_MEDIA.filter((m) => m.title.toLowerCase().includes(libSearch.toLowerCase()));
    return (
      <div className="flex-1 flex flex-col min-h-0">
        {renderHeader('Library & History', 'home', (
          <button
            onClick={() => setLibEmpty((v) => !v)}
            className="text-[11px] px-2.5 py-1 rounded-full bg-[#1A1F38] text-[#B8BED5] cursor-pointer"
          >
            {libEmpty ? 'Items' : 'Empty'}
          </button>
        ))}
        <div className="flex-1 overflow-y-auto sb-scroll-none px-5 pb-4 space-y-3.5">
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#1A1F38] border border-white/10">
            <Search className="w-4 h-4 text-[#7C84A6]" />
            <input
              value={libSearch}
              onChange={(e) => setLibSearch(e.target.value)}
              placeholder="Filter library & history…"
              className="w-full bg-transparent text-[13px] text-white placeholder-[#7C84A6] focus:outline-none"
            />
          </div>

          {filtered.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Layers className="w-10 h-10 text-[#7C84A6] mx-auto" />
              <div className="text-[15px] font-semibold">Your library is empty</div>
              <p className="text-[12px] text-[#B8BED5]">Items you watch or save appear here.</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedMedia(item);
                    playMediaOnTv(item);
                    setPhoneScreen('remote');
                  }}
                  className="w-full rounded-2xl bg-[#11152A] hover:bg-[#1A1F38] border border-white/10 p-2.5 flex items-center gap-3 text-left cursor-pointer"
                >
                  <img src={item.image} alt={item.title} className="w-16 h-12 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-semibold text-white truncate">{item.title}</div>
                    <div className="text-[11px] text-[#B8BED5]">{item.sourceLabel} · {item.durationLabel}</div>
                  </div>
                  <Play className="w-4 h-4 text-[#B29AFF]" />
                </button>
              ))}
            </div>
          )}

          {clearConfirm ? (
            <div className="rounded-2xl bg-[#F26A78]/15 border border-[#F26A78]/45 p-3.5 space-y-2.5">
              <p className="text-[12px] text-[#F9C6CC]">Clear simulated watch history?</p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setLibEmpty(true);
                    setClearConfirm(false);
                    showToast('History cleared', 'success');
                  }}
                  className="flex-1 py-2 rounded-full bg-[#F26A78] text-white text-[12px] font-bold cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  onClick={() => setClearConfirm(false)}
                  className="flex-1 py-2 rounded-full bg-[#1A1F38] text-[12px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setClearConfirm(true)}
              className="w-full py-2.5 rounded-full bg-[#1A1F38] border border-white/10 text-[12px] font-semibold text-[#F26A78] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear History
            </button>
          )}
        </div>
        {renderBottomNav('library')}
      </div>
    );
  }

  // ================= PH 11: SETTINGS & PRIVACY =================
  return (
    <div className="flex-1 flex flex-col min-h-0">
      {renderHeader('Settings & Privacy', 'home')}
      <div className="flex-1 overflow-y-auto sb-scroll-none px-5 pb-4 space-y-3">
        <div className="rounded-2xl bg-[#1A1F38] border border-white/10 p-3.5 space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#B8BED5]">Paired TV</div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[14px] font-semibold">{connectedTv.name}</div>
              <div className="text-[11px] text-[#46D6A1]">
                {isPaired ? `Connected · ${connectedTv.ip}` : 'Not connected'}
              </div>
            </div>
            <button
              onClick={() => {
                setIsPaired(!isPaired);
                showToast(isPaired ? 'Disconnected from TV' : `Reconnected to ${connectedTv.name}`, 'info');
              }}
              className="px-3.5 py-1.5 rounded-full bg-white/10 text-[12px] font-semibold cursor-pointer"
            >
              {isPaired ? 'Disconnect' : 'Reconnect'}
            </button>
          </div>
        </div>
        {[
          { label: 'Google Drive Connection', value: 'Demo (Read-only)', icon: HardDrive },
          { label: 'Local Network Permission', value: 'Allowed', icon: Wifi },
          { label: 'Preferred Subtitle Size', value: 'Medium', icon: Subtitles },
          { label: 'Embedded Player Notice', value: 'Always Show', icon: Globe },
          { label: 'Privacy & Data', value: 'Local-only', icon: ShieldCheck },
        ].map((row) => {
          const Icon = row.icon;
          return (
            <div
              key={row.label}
              className="rounded-2xl bg-[#11152A] border border-white/10 p-3.5 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4.5 h-4.5 text-[#B29AFF]" />
                <span className="text-[13px] font-medium">{row.label}</span>
              </div>
              <span className="text-[12px] text-[#4DD6E8] font-medium">{row.value}</span>
            </div>
          );
        })}
        <div className="text-center text-[11px] text-[#7C84A6] pt-2">
          StreamBridge UI/UX Prototype v1.0 · Simulated backend
        </div>
      </div>
      {renderBottomNav('settings')}
    </div>
  );
}
