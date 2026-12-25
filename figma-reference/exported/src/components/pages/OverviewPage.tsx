import React from 'react';
import {
  Tv,
  Smartphone,
  Cloud,
  Layers,
  ArrowRight,
  Sparkles,
  Palette,
  GitBranch,
  ShieldAlert,
  Code2,
} from 'lucide-react';
import { TvFrame, PhoneFrame } from '../shared/DeviceFrames';
import TvApp from '../tv/TvApp';
import PhoneApp from '../phone/PhoneApp';
import StreamBridgeLogo from '../shared/StreamBridgeLogo';
import { SharedPrototypeState, StudioPage } from '../../types/appState';

interface OverviewPageProps {
  state: SharedPrototypeState;
  onNavigatePage: (page: StudioPage) => void;
}

export default function OverviewPage({ state, onNavigatePage }: OverviewPageProps) {
  const deliverables: {
    page: StudioPage;
    num: string;
    title: string;
    desc: string;
    icon: React.ElementType;
  }[] = [
    {
      page: 'design-system',
      num: 'Page 02',
      title: 'Design System & Components',
      desc: 'Tokens, typography, buttons, cards, focus rings, D-pad & state variants.',
      icon: Palette,
    },
    {
      page: 'tv',
      num: 'Page 03',
      title: 'Google TV / Android TV (12)',
      desc: 'Full 1920×1080 screens with D-pad focus order & safe margins.',
      icon: Tv,
    },
    {
      page: 'phone',
      num: 'Page 04',
      title: 'Phone Companion App (11)',
      desc: 'Touch-friendly 390×844 layouts, QR scan, remote & file casting.',
      icon: Smartphone,
    },
    {
      page: 'flows',
      num: 'Page 05',
      title: 'Interactive Prototype Flows',
      desc: '6 synchronized Phone → TV journeys including error recovery.',
      icon: GitBranch,
    },
    {
      page: 'states',
      num: 'Page 06',
      title: 'States & Accessibility',
      desc: 'Loading, empty, error, permission denied & 10-foot contrast specs.',
      icon: ShieldAlert,
    },
    {
      page: 'handoff',
      num: 'Page 07',
      title: 'Developer Handoff',
      desc: 'Compose for TV & Expo React Native mapping, tokens & annotations.',
      icon: Code2,
    },
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Live Side-by-Side Showcase (matches reference composition) */}
      <section className="relative rounded-[28px] border border-white/10 bg-[#0A0C1A]/60 p-4 md:p-7 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/4 w-[480px] h-[260px] rounded-full bg-[#6D4AFF]/20 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-24 right-1/6 w-[420px] h-[260px] rounded-full bg-[#4DD6E8]/15 blur-[90px]" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-[#B29AFF] text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Interactive Cross-Platform System
            </span>
            <span className="text-xs text-[#B8BED5]">
              Click controls on either device — TV &amp; Phone stay synchronized
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                state.setTvScreen('home');
                state.setPhoneScreen('remote');
              }}
              className="px-3 py-1.5 rounded-full bg-[#1A1F38] hover:bg-[#232948] border border-white/15 text-xs font-medium text-[#E6E8F6] cursor-pointer"
            >
              Reset View
            </button>
            <button
              onClick={() => {
                state.setTvScreen('pair-phone');
                state.setPhoneScreen('scan-qr');
              }}
              className="px-3 py-1.5 rounded-full bg-[#4DD6E8]/15 hover:bg-[#4DD6E8]/25 border border-[#4DD6E8]/40 text-xs font-semibold text-[#4DD6E8] cursor-pointer"
            >
              Try Pairing
            </button>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
          <div className="xl:col-span-9">
            <TvFrame showBezel showStand>
              <TvApp state={state} />
            </TvFrame>
          </div>
          <div className="xl:col-span-3 flex justify-center">
            <PhoneFrame maxWidth={292}>
              <PhoneApp state={state} />
            </PhoneFrame>
          </div>
        </div>

        {/* Brand Summary Strip (inspired by attached reference footer bar) */}
        <div className="relative z-10 mt-6 pt-5 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-4 flex items-center gap-4">
            <StreamBridgeLogo size="md" />
            <span className="h-6 w-px bg-white/15" />
            <span className="text-sm font-medium text-[#B8BED5]">
              Your Personal Video Streaming Hub
            </span>
          </div>
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Tv, label: 'Cinematic TV Experience' },
              { icon: Smartphone, label: 'Phone Companion & Remote' },
              { icon: Cloud, label: 'Your Sources (Links, Drive, Files)' },
              { icon: Layers, label: 'Build Your Own Library' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-2.5 text-[#E6E8F6]">
                  <Icon className="w-5 h-5 text-[#B29AFF] shrink-0" />
                  <span className="text-xs font-medium leading-tight text-[#D7DBEE]">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Product Distinction Notice */}
      <section className="rounded-2xl bg-[#11152A] border border-white/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-sm font-semibold text-white">
            Prototype Scope &amp; Transparent Mock Data
          </div>
          <p className="text-xs text-[#B8BED5]">
            StreamBridge does not bundle a commercial catalog. All titles, Drive files, pairing codes, QR placeholders, and example.com URLs are fictional UI demonstrations. Native playback, OAuth, and mDNS discovery are simulated.
          </p>
        </div>
        <button
          onClick={() => onNavigatePage('handoff')}
          className="shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4DD6E8] hover:text-white cursor-pointer"
        >
          Read Handoff Notes <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* 6 Deliverable Page Cards */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-[var(--font-display)] text-lg font-bold text-white">
            Explore System Deliverables
          </h2>
          <span className="text-xs text-[#7C84A6]">7 Organized Sections</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {deliverables.map((d) => {
            const Icon = d.icon;
            return (
              <button
                key={d.page}
                onClick={() => onNavigatePage(d.page)}
                className="group rounded-2xl bg-[#11152A] hover:bg-[#1A1F38] border border-white/10 hover:border-[#8B5CF6]/60 p-5 text-left transition cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#1A1F38] group-hover:bg-[#8B5CF6] border border-white/10 flex items-center justify-center text-[#B29AFF] group-hover:text-white transition">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4DD6E8]">
                      {d.num}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-white mb-1">{d.title}</h3>
                    <p className="text-xs text-[#B8BED5] leading-relaxed">{d.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#B29AFF] group-hover:translate-x-0.5 transition">
                  Open section <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
