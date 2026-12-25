import React, { useState } from 'react';
import {
  Copy,
  Check,
  Play,
  Plus,
  Loader2,
  AlertTriangle,
  Link2,
  HardDrive,
  Wifi,
  Smartphone,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Subtitles,
  Volume2,
} from 'lucide-react';
import { COLOR_TOKENS, SAMPLE_MEDIA } from '../../data/mockData';
import StreamBridgeLogo from '../shared/StreamBridgeLogo';
import QrPlaceholder from '../shared/QrPlaceholder';

export default function DesignSystemPage() {
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [activeSub, setActiveSub] = useState('English (CC)');

  const copyHex = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1200);
  };

  return (
    <div className="space-y-10 pb-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4DD6E8] mb-2">
            Page 02 · Design System &amp; Reusable Components
          </div>
          <h1 className="font-[var(--font-display)] text-3xl font-bold text-white">
            StreamBridge Visual Language
          </h1>
          <p className="text-sm text-[#B8BED5] mt-1 max-w-2xl">
            Cross-platform tokens, typography hierarchy, focus-ring standards, and interactive state matrices tailored for both 10-foot Google TV and touch-first mobile companions.
          </p>
        </div>
        <StreamBridgeLogo size="md" />
      </header>

      {/* Color Tokens */}
      <section className="space-y-4">
        <h2 className="font-[var(--font-display)] text-xl font-bold text-white">Color Tokens</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
          {COLOR_TOKENS.map((c) => (
            <button
              key={c.token}
              onClick={() => copyHex(c.hex)}
              className="group rounded-2xl bg-[#11152A] border border-white/10 hover:border-[#8B5CF6]/60 overflow-hidden text-left transition cursor-pointer"
            >
              <div className="h-20 w-full relative" style={{ backgroundColor: c.hex }}>
                <span className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-black/55 text-[10px] font-medium text-white opacity-0 group-hover:opacity-100 transition flex items-center gap-1">
                  {copiedHex === c.hex ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedHex === c.hex ? 'Copied' : 'Copy'}
                </span>
              </div>
              <div className="p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{c.name}</span>
                  <span className="font-[var(--font-mono)] text-[11px] text-[#4DD6E8]">{c.hex}</span>
                </div>
                <div className="text-[11px] text-[#B8BED5] leading-snug">{c.usage}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Typography Scale */}
      <section className="space-y-4">
        <h2 className="font-[var(--font-display)] text-xl font-bold text-white">Typography Scale</h2>
        <div className="rounded-2xl bg-[#11152A] border border-white/10 divide-y divide-white/8">
          {[
            { role: 'TV Hero Title', spec: 'Plus Jakarta Sans · 86px / Bold · -3%', sample: 'The Meridian Peaks', cls: 'font-[var(--font-display)] text-4xl font-bold tracking-tight' },
            { role: 'TV Section Title', spec: 'Plus Jakarta Sans · 34px / Bold', sample: 'Continue Watching', cls: 'font-[var(--font-display)] text-2xl font-bold' },
            { role: 'TV Body / Metadata', spec: 'Inter · 24–28px / Regular', sample: 'Play your files, supported streams and cloud videos.', cls: 'text-base text-[#B8BED5]' },
            { role: 'Phone Heading', spec: 'Plus Jakarta Sans · 24–32px / Bold', sample: 'Connected to Living Room TV', cls: 'font-[var(--font-display)] text-xl font-bold' },
            { role: 'Phone Body', spec: 'Inter · 14–15px / Regular', sample: 'Keep your phone available while streaming local files.', cls: 'text-sm text-[#B8BED5]' },
            { role: 'Monospace / URL / Code', spec: 'JetBrains Mono · 12–14px / Medium', sample: 'SB-4829 · https://media.example.com/master.m3u8', cls: 'font-[var(--font-mono)] text-xs text-[#4DD6E8]' },
          ].map((row) => (
            <div key={row.role} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="md:w-64 shrink-0">
                <div className="text-xs font-bold text-[#B29AFF] uppercase tracking-wider">{row.role}</div>
                <div className="text-[11px] text-[#7C84A6] mt-0.5">{row.spec}</div>
              </div>
              <div className={`flex-1 ${row.cls}`}>{row.sample}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Button & Interactive State Matrix */}
      <section className="space-y-4">
        <h2 className="font-[var(--font-display)] text-xl font-bold text-white">
          Button &amp; TV Focus State Matrix
        </h2>
        <div className="rounded-2xl bg-[#11152A] border border-white/10 p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4 items-center">
            {[
              { label: 'Default', el: <button className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-sm font-bold text-white flex items-center gap-2"><Play className="w-4 h-4 fill-white" /> Play</button> },
              { label: 'Hover', el: <button className="px-5 py-2.5 rounded-full bg-[#9B72FF] text-sm font-bold text-white flex items-center gap-2 shadow-[0_8px_24px_rgba(139,92,246,0.45)]"><Play className="w-4 h-4 fill-white" /> Play</button> },
              { label: 'TV Focused', el: <button className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-sm font-bold text-white flex items-center gap-2 sb-tv-focus"><Play className="w-4 h-4 fill-white" /> Play</button> },
              { label: 'Pressed', el: <button className="px-5 py-2.5 rounded-full bg-[#5B3BD6] text-sm font-bold text-white flex items-center gap-2 scale-95"><Play className="w-4 h-4 fill-white" /> Play</button> },
              { label: 'Disabled', el: <button disabled className="px-5 py-2.5 rounded-full bg-[#1A1F38] text-sm font-bold text-[#7C84A6] flex items-center gap-2 opacity-60 cursor-not-allowed"><Play className="w-4 h-4" /> Play</button> },
              { label: 'Loading', el: <button className="px-5 py-2.5 rounded-full bg-[#6D4AFF] text-sm font-bold text-white flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading</button> },
              { label: 'Error', el: <button className="px-5 py-2.5 rounded-full bg-[#F26A78]/20 border border-[#F26A78] text-sm font-bold text-[#F26A78] flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Retry</button> },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-2.5">
                {item.el}
                <span className="text-[11px] font-medium text-[#B8BED5]">{item.label}</span>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
            <button className="px-5 py-2.5 rounded-full bg-[#1A1F38] border border-white/25 text-sm font-semibold text-white flex items-center gap-2">
              <Plus className="w-4 h-4" /> Secondary Button
            </button>
            <button className="px-4 py-2 rounded-full text-sm font-semibold text-[#B29AFF] hover:bg-white/5">
              Tertiary Action
            </button>
            <span className="px-3 py-1 rounded-full bg-[#46D6A1]/15 border border-[#46D6A1]/40 text-[#46D6A1] text-xs font-semibold">
              Connected
            </span>
            <span className="px-3 py-1 rounded-full bg-[#4DD6E8]/15 border border-[#4DD6E8]/40 text-[#4DD6E8] text-xs font-semibold">
              Native Player
            </span>
            <span className="px-3 py-1 rounded-full bg-[#F5B84B]/15 border border-[#F5B84B]/40 text-[#F5B84B] text-xs font-semibold">
              Provider Web Player
            </span>
            <span className="px-3 py-1 rounded-full bg-[#F26A78]/15 border border-[#F26A78]/40 text-[#F26A78] text-xs font-semibold">
              Embed Blocked
            </span>
          </div>
        </div>
      </section>

      {/* Reusable UI Components Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Media Card */}
        <div className="rounded-2xl bg-[#11152A] border border-white/10 p-5 space-y-4">
          <h3 className="text-sm font-bold text-white">Continue Watching Card</h3>
          <div className="relative h-40 rounded-2xl overflow-hidden border-2 border-[#F7F7FF] shadow-[0_0_0_4px_rgba(139,92,246,0.5)]">
            <img src={SAMPLE_MEDIA[1].image} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090B18] via-transparent to-transparent" />
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-black/70 text-[10px] font-semibold text-[#4DD6E8]">
              Drive
            </span>
            <div className="absolute inset-x-0 bottom-0 p-3">
              <div className="flex justify-between text-xs font-semibold mb-1.5">
                <span>{SAMPLE_MEDIA[1].title}</span>
                <span className="text-[#B8BED5]">28m / 1h 48m</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/20 overflow-hidden">
                <div className="h-full w-1/3 bg-gradient-to-r from-[#6D4AFF] to-[#4DD6E8]" />
              </div>
            </div>
          </div>
          <p className="text-xs text-[#B8BED5]">Shown with active TV D-pad focus ring.</p>
        </div>

        {/* QR & Source Badges */}
        <div className="rounded-2xl bg-[#11152A] border border-white/10 p-5 flex flex-col items-center justify-between gap-4">
          <h3 className="text-sm font-bold text-white w-full text-left">QR Pairing Placeholder</h3>
          <QrPlaceholder size={150} showBadge label="Visual Placeholder Only" />
          <div className="w-full grid grid-cols-3 gap-2 text-[11px] font-medium">
            <div className="p-2 rounded-xl bg-[#1A1F38] flex flex-col items-center gap-1">
              <Link2 className="w-4 h-4 text-[#B29AFF]" /> URL
            </div>
            <div className="p-2 rounded-xl bg-[#1A1F38] flex flex-col items-center gap-1">
              <HardDrive className="w-4 h-4 text-[#46D6A1]" /> Drive
            </div>
            <div className="p-2 rounded-xl bg-[#1A1F38] flex flex-col items-center gap-1">
              <Wifi className="w-4 h-4 text-[#4DD6E8]" /> LAN
            </div>
          </div>
        </div>

        {/* Tactile D-Pad + Subtitle Selector */}
        <div className="rounded-2xl bg-[#11152A] border border-white/10 p-5 space-y-4">
          <h3 className="text-sm font-bold text-white">Remote D-Pad &amp; Track Selector</h3>
          <div className="flex items-center justify-around">
            <div className="relative w-32 h-32 rounded-full bg-gradient-to-b from-[#232846] to-[#13172C] border border-white/15 flex items-center justify-center">
              <ChevronUp className="w-4 h-4 absolute top-2.5 text-[#E6E8F6]" />
              <ChevronDown className="w-4 h-4 absolute bottom-2.5 text-[#E6E8F6]" />
              <ChevronLeft className="w-4 h-4 absolute left-2.5 text-[#E6E8F6]" />
              <ChevronRight className="w-4 h-4 absolute right-2.5 text-[#E6E8F6]" />
              <div className="w-12 h-12 rounded-full bg-[#1A1F38] border border-white/20 flex items-center justify-center text-[11px] font-bold">
                OK
              </div>
            </div>
            <div className="space-y-1.5 flex-1 ml-4">
              <div className="text-[11px] text-[#B8BED5] flex items-center gap-1 mb-1">
                <Subtitles className="w-3.5 h-3.5" /> Subtitles
              </div>
              {['Off', 'English (CC)', 'Spanish'].map((s) => (
                <button
                  key={s}
                  onClick={() => setActiveSub(s)}
                  className={`w-full px-3 py-1.5 rounded-lg text-xs font-medium text-left cursor-pointer ${
                    activeSub === s ? 'bg-[#8B5CF6] text-white' : 'bg-[#1A1F38] text-[#B8BED5]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#B8BED5] pt-2 border-t border-white/10">
            <span className="flex items-center gap-1"><Smartphone className="w-3.5 h-3.5 text-[#4DD6E8]" /> Touch target ≥ 48px</span>
            <span className="flex items-center gap-1"><Volume2 className="w-3.5 h-3.5 text-[#B29AFF]" /> Vol where supported</span>
          </div>
        </div>
      </section>
    </div>
  );
}
