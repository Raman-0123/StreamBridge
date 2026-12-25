import React, { useEffect, useState, useCallback } from 'react';
import {
  Tv,
  Smartphone,
  Palette,
  GitBranch,
  ShieldAlert,
  Code2,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import StreamBridgeLogo from './components/shared/StreamBridgeLogo';
import { TvFrame, PhoneFrame } from './components/shared/DeviceFrames';
import TvApp from './components/tv/TvApp';
import PhoneApp from './components/phone/PhoneApp';
import OverviewPage from './components/pages/OverviewPage';
import DesignSystemPage from './components/pages/DesignSystemPage';
import FlowsPage from './components/pages/FlowsPage';
import StatesPage from './components/pages/StatesPage';
import HandoffPage from './components/pages/HandoffPage';
import { SAMPLE_MEDIA, TV_DEVICES, MediaItem, TvDevice } from './data/mockData';
import {
  StudioPage,
  TvScreenId,
  PhoneScreenId,
  SharedPrototypeState,
  TV_SCREEN_LIST,
  PHONE_SCREEN_LIST,
} from './types/appState';

interface ToastState {
  msg: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}

export default function Studio() {
  const [activePage, setActivePage] = useState<StudioPage>('handoff');
  const [tvScreen, setTvScreen] = useState<TvScreenId>('home');
  const [phoneScreen, setPhoneScreen] = useState<PhoneScreenId>('remote');
  const [connectedTv, setConnectedTv] = useState<TvDevice>(TV_DEVICES[0]);
  const [isPaired, setIsPaired] = useState<boolean>(true);
  const [selectedMedia, setSelectedMedia] = useState<MediaItem>(SAMPLE_MEDIA[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [playbackTime, setPlaybackTime] = useState<number>(SAMPLE_MEDIA[0].watchedSec);
  const [volume, setVolume] = useState<number>(68);
  const [muted, setMuted] = useState<boolean>(false);
  const [subtitleTrack, setSubtitleTrack] = useState<string>('English (CC)');
  const [audioTrack, setAudioTrack] = useState<string>(SAMPLE_MEDIA[0].audioTracks[0]);
  const [libraryIds, setLibraryIds] = useState<string[]>(
    SAMPLE_MEDIA.filter((m) => m.saved).map((m) => m.id)
  );
  const [toast, setToast] = useState<ToastState | null>(null);
  const [lastRemoteAction, setLastRemoteAction] = useState<string | null>(null);
  const [showSafeMargins, setShowSafeMargins] = useState<boolean>(false);
  const [emptyHome, setEmptyHome] = useState<boolean>(false);

  const showToast = useCallback(
    (msg: string, tone: 'info' | 'success' | 'warning' | 'error' = 'info') => {
      setToast({ msg, tone });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const triggerRemotePulse = useCallback((label: string) => {
    setLastRemoteAction(label);
    setTimeout(() => setLastRemoteAction(null), 1500);
  }, []);

  // Simulated playback clock when Native Player is active
  useEffect(() => {
    if (!isPlaying || tvScreen !== 'player') return;
    const interval = setInterval(() => {
      setPlaybackTime((prev) => (prev + 1 >= selectedMedia.durationSec ? 0 : prev + 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, tvScreen, selectedMedia.durationSec]);

  const toggleLibrary = useCallback((id: string) => {
    setLibraryIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const playMediaOnTv = useCallback(
    (m: MediaItem, mode?: 'native' | 'embedded') => {
      setSelectedMedia(m);
      setPlaybackTime(m.watchedSec);
      setAudioTrack(m.audioTracks[0] || 'Default');
      setSubtitleTrack(m.subtitleTracks[0] || 'Off');
      setIsPlaying(true);
      const target = (mode ?? m.playerType) === 'embedded' ? 'embedded-player' : 'player';
      setTvScreen(target);
      showToast(
        target === 'embedded-player'
          ? `Opened "${m.title}" in external web player`
          : `Playing "${m.title}" on ${connectedTv.name}`,
        'success'
      );
    },
    [connectedTv.name, showToast]
  );

  const sharedState: SharedPrototypeState = {
    tvScreen,
    setTvScreen,
    phoneScreen,
    setPhoneScreen,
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
    subtitleTrack,
    setSubtitleTrack,
    audioTrack,
    setAudioTrack,
    libraryIds,
    toggleLibrary,
    playMediaOnTv,
    showToast,
    triggerRemotePulse,
    lastRemoteAction,
  };

  const navTabs: { id: StudioPage; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Overview', icon: Sparkles },
    { id: 'design-system', label: 'Design System', icon: Palette },
    { id: 'tv', label: 'TV App (12)', icon: Tv },
    { id: 'phone', label: 'Phone App (11)', icon: Smartphone },
    { id: 'flows', label: 'Flows', icon: GitBranch },
    { id: 'states', label: 'States & A11y', icon: ShieldAlert },
    { id: 'handoff', label: 'Handoff', icon: Code2 },
  ];

  return (
    <div className="min-h-screen sb-studio-bg text-[#F7F7FF] flex flex-col">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-50 bg-[#070914]/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => setActivePage('overview')}
            className="flex items-center gap-3 shrink-0 cursor-pointer"
          >
            <StreamBridgeLogo size="sm" />
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-[#1A1F38] border border-white/10 text-[10px] font-semibold uppercase tracking-wider text-[#B29AFF]">
              UI/UX System
            </span>
          </button>

          <nav
            className="flex items-center gap-1 overflow-x-auto sb-scroll-none py-1"
            aria-label="StreamBridge system pages"
          >
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activePage === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActivePage(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#6D4AFF] text-white shadow-[0_0_20px_rgba(109,74,255,0.45)]'
                      : 'text-[#B8BED5] hover:text-white hover:bg-white/6'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <span
              className={`w-2 h-2 rounded-full ${
                isPaired ? 'bg-[#46D6A1] shadow-[0_0_8px_#46D6A1]' : 'bg-[#F5B84B]'
              }`}
            />
            <span className="text-[11px] font-medium text-[#B8BED5]">
              {isPaired ? `${connectedTv.name} Paired` : 'TV Unpaired'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 md:px-6 pt-6">
        {activePage === 'overview' && (
          <OverviewPage state={sharedState} onNavigatePage={setActivePage} />
        )}

        {activePage === 'design-system' && <DesignSystemPage />}

        {activePage === 'tv' && (
          <div className="space-y-5 pb-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4DD6E8]">
                  Page 03 · Google TV / Android TV (1920×1080)
                </div>
                <h1 className="font-[var(--font-display)] text-2xl font-bold text-white">
                  TV Application Screens
                </h1>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowSafeMargins((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                    showSafeMargins
                      ? 'bg-[#4DD6E8]/20 border-[#4DD6E8] text-[#4DD6E8]'
                      : 'bg-[#1A1F38] border-white/15 text-[#B8BED5]'
                  }`}
                >
                  {showSafeMargins ? 'Hide Safe Margins' : 'Show Safe Margins'}
                </button>
                {tvScreen === 'home' && (
                  <button
                    onClick={() => setEmptyHome((v) => !v)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                      emptyHome
                        ? 'bg-[#8B5CF6] border-white text-white'
                        : 'bg-[#1A1F38] border-white/15 text-[#B8BED5]'
                    }`}
                  >
                    {emptyHome ? 'Show Populated Home' : 'Empty New-User Home'}
                  </button>
                )}
              </div>
            </div>

            {/* 12 TV Screen Pills */}
            <div className="flex flex-wrap gap-2">
              {TV_SCREEN_LIST.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setTvScreen(s.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    tvScreen === s.id
                      ? 'bg-[#8B5CF6] border-white text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
                      : 'bg-[#11152A] border-white/12 text-[#B8BED5] hover:bg-[#1A1F38]'
                  }`}
                >
                  <span className="opacity-70 mr-1.5">{s.code}</span>
                  {s.label}
                </button>
              ))}
            </div>

            <TvFrame showBezel showStand showSafeMargins={showSafeMargins}>
              <TvApp state={sharedState} emptyHome={emptyHome} />
            </TvFrame>
          </div>
        )}

        {activePage === 'phone' && (
          <div className="space-y-5 pb-12">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4DD6E8]">
                Page 04 · Android / iOS Companion App (390×844)
              </div>
              <h1 className="font-[var(--font-display)] text-2xl font-bold text-white">
                Phone Companion Screens
              </h1>
            </div>

            {/* 11 Phone Screen Pills */}
            <div className="flex flex-wrap gap-2">
              {PHONE_SCREEN_LIST.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setPhoneScreen(s.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    phoneScreen === s.id
                      ? 'bg-[#8B5CF6] border-white text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]'
                      : 'bg-[#11152A] border-white/12 text-[#B8BED5] hover:bg-[#1A1F38]'
                  }`}
                >
                  <span className="opacity-70 mr-1.5">{s.code}</span>
                  {s.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
              <div className="lg:col-span-5 flex justify-center">
                <PhoneFrame maxWidth={390}>
                  <PhoneApp state={sharedState} />
                </PhoneFrame>
              </div>
              <div className="lg:col-span-7 space-y-4">
                <div className="rounded-2xl bg-[#11152A] border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#B29AFF]">
                      Live Paired TV Monitor ({connectedTv.name})
                    </span>
                    <button
                      onClick={() => setActivePage('tv')}
                      className="text-xs text-[#4DD6E8] hover:underline cursor-pointer"
                    >
                      Expand TV View
                    </button>
                  </div>
                  <TvFrame showBezel>
                    <TvApp state={sharedState} />
                  </TvFrame>
                  <p className="text-xs text-[#B8BED5]">
                    Interactions on the phone remote, Play from Link, Drive picker, or Phone Files immediately update the paired TV screen above.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activePage === 'flows' && <FlowsPage state={sharedState} />}
        {activePage === 'states' && <StatesPage />}
        {activePage === 'handoff' && <HandoffPage />}
      </main>

      {/* Live Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[100] px-4 py-3 rounded-2xl sb-glass shadow-2xl flex items-center gap-2.5 text-xs font-semibold text-white border border-white/15">
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#46D6A1]" />
          ) : toast.tone === 'warning' || toast.tone === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-[#F5B84B]" />
          ) : (
            <Info className="w-4 h-4 text-[#4DD6E8]" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
