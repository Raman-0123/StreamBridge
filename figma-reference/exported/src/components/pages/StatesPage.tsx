import React from 'react';
import {
  AlertTriangle,
  WifiOff,
  HardDrive,
  Globe,
  CameraOff,
  FileWarning,
  Layers,
  CheckCircle2,
  Eye,
  Tv,
  Smartphone,
} from 'lucide-react';

export default function StatesPage() {
  const errorCards = [
    {
      title: 'Webpage entered as direct stream',
      badge: 'URL Validation',
      tone: 'error',
      icon: Globe,
      message: 'This looks like a webpage, not a direct video URL.',
      recovery: 'Switch to Embedded Web Player if authorized, or paste a direct .mp4 / .m3u8 link.',
    },
    {
      title: 'Embedded player blocked',
      badge: 'Provider Restriction',
      tone: 'warning',
      icon: AlertTriangle,
      message: 'This page could not be opened here.',
      recovery: 'StreamBridge cannot bypass provider X-Frame-Options or sign-in restrictions.',
    },
    {
      title: 'Google Drive permission expired',
      badge: 'Auth Scope',
      tone: 'warning',
      icon: HardDrive,
      message: 'Read-only access needs renewal to play Drive videos.',
      recovery: 'Reconnect permission or pick a file from the StreamBridge phone app.',
    },
    {
      title: 'No TV found / Wi-Fi isolation',
      badge: 'Local Network',
      tone: 'error',
      icon: WifiOff,
      message: 'No StreamBridge TV discovered on this subnet.',
      recovery: 'Connect both devices to the same Wi-Fi (avoid guest mode) or use manual pairing code.',
    },
    {
      title: 'Unsupported codec or container',
      badge: 'Native Player',
      tone: 'error',
      icon: FileWarning,
      message: 'Playback failed due to an unsupported audio or video codec.',
      recovery: 'Try an H.264/HEVC MP4 or HLS stream supported by your Android TV hardware.',
    },
    {
      title: 'Camera permission denied',
      badge: 'Phone QR Scan',
      tone: 'warning',
      icon: CameraOff,
      message: 'Camera access is disabled for QR scanning.',
      recovery: 'Enable camera in system settings or tap "Enter Pairing Code Manually".',
    },
  ];

  return (
    <div className="space-y-10 pb-12">
      <header className="border-b border-white/10 pb-6">
        <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4DD6E8] mb-2">
          Page 06 · Loading, Empty, Error &amp; Accessibility States
        </div>
        <h1 className="font-[var(--font-display)] text-3xl font-bold text-white">
          Resilient States &amp; 10-Foot Accessibility
        </h1>
        <p className="text-sm text-[#B8BED5] mt-1 max-w-2xl">
          Every failure mode gives honest feedback and a clear recovery action without implying unsupported capabilities.
        </p>
      </header>

      {/* Loading Skeletons */}
      <section className="space-y-4">
        <h2 className="font-[var(--font-display)] text-xl font-bold text-white">Loading Skeletons</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl bg-[#11152A] border border-white/10 overflow-hidden p-3 space-y-3 animate-pulse">
              <div className="h-32 rounded-xl bg-[#1A1F38]" />
              <div className="h-4 w-2/3 rounded bg-[#1A1F38]" />
              <div className="h-3 w-1/2 rounded bg-[#1A1F38]" />
              <div className="h-1.5 w-full rounded-full bg-[#1A1F38]" />
            </div>
          ))}
        </div>
      </section>

      {/* Empty State */}
      <section className="rounded-2xl bg-[#11152A] border border-white/10 p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-[#1A1F38] border border-white/10 flex items-center justify-center text-[#7C84A6]">
            <Layers className="w-8 h-8" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#4DD6E8] mb-1">Empty Library State</div>
            <h3 className="text-xl font-bold text-white">Your personal library is empty</h3>
            <p className="text-sm text-[#B8BED5]">
              StreamBridge never pre-loads commercial movies. Add a link, connect Drive, or stream a file from your phone.
            </p>
          </div>
        </div>
        <span className="px-5 py-2.5 rounded-full bg-[#8B5CF6] text-sm font-bold text-white shrink-0">
          Add First Source
        </span>
      </section>

      {/* Error & Recovery Matrix */}
      <section className="space-y-4">
        <h2 className="font-[var(--font-display)] text-xl font-bold text-white">Error &amp; Recovery States</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {errorCards.map((e) => {
            const Icon = e.icon;
            const isErr = e.tone === 'error';
            return (
              <div
                key={e.title}
                className={`rounded-2xl p-5 border space-y-3 ${
                  isErr ? 'bg-[#F26A78]/8 border-[#F26A78]/35' : 'bg-[#F5B84B]/8 border-[#F5B84B]/35'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Icon className={`w-6 h-6 ${isErr ? 'text-[#F26A78]' : 'text-[#F5B84B]'}`} />
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${isErr ? 'bg-[#F26A78]/20 text-[#F26A78]' : 'bg-[#F5B84B]/20 text-[#F5B84B]'}`}>
                    {e.badge}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white">{e.title}</h3>
                <p className="text-xs font-medium text-[#F7F7FF]/90">{e.message}</p>
                <p className="text-xs text-[#B8BED5] leading-relaxed">{e.recovery}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Accessibility Specs */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          {
            icon: Eye,
            title: 'Contrast Ratios (WCAG AA/AAA)',
            items: [
              'Primary text #F7F7FF on #090B18 ≈ 17.8:1 (AAA)',
              'Secondary #B8BED5 on #090B18 ≈ 10.1:1 (AAA)',
              'Cyan #4DD6E8 on #090B18 ≈ 11.4:1 (AAA)',
              'All focused TV controls use 3px white + 6px violet glow.',
            ],
          },
          {
            icon: Tv,
            title: 'Google TV 10-Foot Rules',
            items: [
              'Safe overscan margins: 96px H / 54px V (5% inset).',
              'Minimum body text 22–24px on 1920×1080 canvas.',
              'Zero hover-only or touch-only interactions.',
              'Predictable Up/Down/Left/Right/Select/Back focus order.',
            ],
          },
          {
            icon: Smartphone,
            title: 'Phone Touch & Motion Rules',
            items: [
              'Minimum touch target 48×48dp across remote & nav.',
              'Respects prefers-reduced-motion media query.',
              'Explicit safe-area padding for gesture bars & punch holes.',
              'Clear text labels alongside every status color dot.',
            ],
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="rounded-2xl bg-[#11152A] border border-white/10 p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-[#4DD6E8]">
                <Icon className="w-5 h-5" />
                <h3 className="text-sm font-bold text-white">{card.title}</h3>
              </div>
              <ul className="space-y-2">
                {card.items.map((it) => (
                  <li key={it} className="flex items-start gap-2 text-xs text-[#B8BED5]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#46D6A1] shrink-0 mt-0.5" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>
    </div>
  );
}
