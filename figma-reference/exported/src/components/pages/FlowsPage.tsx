import React, { useState } from 'react';
import { CheckCircle2, ChevronRight, RotateCcw, ArrowRight } from 'lucide-react';
import { TvFrame, PhoneFrame } from '../shared/DeviceFrames';
import TvApp from '../tv/TvApp';
import PhoneApp from '../phone/PhoneApp';
import { SAMPLE_MEDIA } from '../../data/mockData';
import { SharedPrototypeState, TvScreenId, PhoneScreenId } from '../../types/appState';

interface FlowStep {
  title: string;
  detail: string;
  tv: TvScreenId;
  phone: PhoneScreenId;
  action?: (s: SharedPrototypeState) => void;
}

interface FlowDef {
  id: string;
  title: string;
  badge: string;
  steps: FlowStep[];
}

const FLOWS: FlowDef[] = [
  {
    id: 'pairing',
    title: 'Flow 1 · Phone Pairing',
    badge: 'QR & LAN',
    steps: [
      { title: 'TV Home', detail: 'User views the Connect Your Phone card with QR placeholder.', tv: 'home', phone: 'home', action: (s) => s.setIsPaired(false) },
      { title: 'TV Pair Screen', detail: 'TV displays large QR code placeholder and short code SB-4829.', tv: 'pair-phone', phone: 'discover' },
      { title: 'Scan QR on Phone', detail: 'Phone opens camera scan placeholder frame.', tv: 'pair-phone', phone: 'scan-qr' },
      { title: 'Connected State', detail: 'Both devices confirm local Wi-Fi pairing.', tv: 'home', phone: 'remote', action: (s) => { s.setIsPaired(true); s.showToast('Paired with Living Room TV', 'success'); } },
    ],
  },
  {
    id: 'direct-url',
    title: 'Flow 2 · Direct Video URL',
    badge: 'Native Player',
    steps: [
      { title: 'Paste URL', detail: 'Phone selects Direct Video / Stream (MP4/HLS/DASH).', tv: 'home', phone: 'play-link' },
      { title: 'Native Playback', detail: 'TV opens full native player with seek, audio & subtitles.', tv: 'player', phone: 'remote', action: (s) => s.playMediaOnTv(SAMPLE_MEDIA[2], 'native') },
      { title: 'Control from Phone', detail: 'Use D-pad or Play/Pause on the phone remote.', tv: 'player', phone: 'remote' },
    ],
  },
  {
    id: 'drive',
    title: 'Flow 3 · Google Drive Video',
    badge: 'Cloud File',
    steps: [
      { title: 'Browse Drive', detail: 'Select an authorized demo video from Google Drive.', tv: 'drive', phone: 'drive' },
      { title: 'Send to TV', detail: 'Stream starts in TV native player.', tv: 'player', phone: 'remote', action: (s) => s.playMediaOnTv(SAMPLE_MEDIA[1], 'native') },
    ],
  },
  {
    id: 'embedded',
    title: 'Flow 4 · Embedded Web Player',
    badge: 'Provider Frame',
    steps: [
      { title: 'Submit Web Player', detail: 'Phone highlights that controls depend on the website.', tv: 'sources', phone: 'play-link' },
      { title: 'TV Web Frame', detail: 'Provider player opens with notice banner & Back/Reload.', tv: 'embedded-player', phone: 'remote', action: (s) => s.setSelectedMedia(SAMPLE_MEDIA[4]) },
    ],
  },
  {
    id: 'phone-file',
    title: 'Flow 5 · Local Phone File',
    badge: 'Keep Active',
    steps: [
      { title: 'Select Video', detail: 'Phone displays clear notice to stay active while streaming.', tv: 'home', phone: 'phone-files' },
      { title: 'Local Wi-Fi Stream', detail: 'TV plays video directly from the phone over LAN.', tv: 'player', phone: 'remote', action: (s) => s.playMediaOnTv(SAMPLE_MEDIA[3], 'native') },
    ],
  },
  {
    id: 'recovery',
    title: 'Flow 6 · Connection Failure Recovery',
    badge: 'Fallback',
    steps: [
      { title: 'TV Not Found', detail: 'Phone explains guest Wi-Fi / AP isolation troubleshooting.', tv: 'pair-phone', phone: 'discover' },
      { title: 'Manual Code Entry', detail: 'User types short code SB-4829 shown on the TV.', tv: 'pair-phone', phone: 'manual-pair' },
      { title: 'Recovered', detail: 'Connection succeeds and remote is ready.', tv: 'home', phone: 'remote', action: (s) => s.setIsPaired(true) },
    ],
  },
];

export default function FlowsPage({ state }: { state: SharedPrototypeState }) {
  const [activeFlowId, setActiveFlowId] = useState(FLOWS[0].id);
  const [stepIdx, setStepIdx] = useState(0);

  const flow = FLOWS.find((f) => f.id === activeFlowId) || FLOWS[0];
  const step = flow.steps[stepIdx] || flow.steps[0];

  const applyStep = (f: FlowDef, idx: number) => {
    setActiveFlowId(f.id);
    setStepIdx(idx);
    const st = f.steps[idx];
    state.setTvScreen(st.tv);
    state.setPhoneScreen(st.phone);
    st.action?.(state);
  };

  return (
    <div className="space-y-6 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4DD6E8] mb-1">
            Page 05 · User Flows &amp; Interactive Prototype
          </div>
          <h1 className="font-[var(--font-display)] text-3xl font-bold text-white">
            Synchronized Cross-Device Flows
          </h1>
        </div>
        <button
          onClick={() => applyStep(flow, 0)}
          className="px-4 py-2 rounded-full bg-[#1A1F38] border border-white/15 text-xs font-semibold flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Restart Flow
        </button>
      </header>

      {/* Flow Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {FLOWS.map((f) => (
          <button
            key={f.id}
            onClick={() => applyStep(f, 0)}
            className={`px-4 py-2 rounded-full text-xs font-semibold border transition cursor-pointer flex items-center gap-2 ${
              f.id === activeFlowId
                ? 'bg-[#8B5CF6] border-white text-white shadow-[0_0_20px_rgba(139,92,246,0.4)]'
                : 'bg-[#11152A] border-white/12 text-[#B8BED5] hover:bg-[#1A1F38]'
            }`}
          >
            <span>{f.title}</span>
            <span className="px-1.5 py-0.5 rounded bg-black/25 text-[10px]">{f.badge}</span>
          </button>
        ))}
      </div>

      {/* Stepper Bar */}
      <div className="rounded-2xl bg-[#11152A] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {flow.steps.map((s, idx) => (
            <React.Fragment key={s.title}>
              <button
                onClick={() => applyStep(flow, idx)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer border ${
                  idx === stepIdx
                    ? 'bg-[#241B4D] border-[#4DD6E8] text-white'
                    : idx < stepIdx
                    ? 'bg-[#46D6A1]/15 border-[#46D6A1]/40 text-[#46D6A1]'
                    : 'bg-[#1A1F38] border-white/10 text-[#B8BED5]'
                }`}
              >
                {idx < stepIdx ? <CheckCircle2 className="w-3.5 h-3.5" /> : <span>{idx + 1}.</span>}
                {s.title}
              </button>
              {idx < flow.steps.length - 1 && <ChevronRight className="w-4 h-4 text-[#7C84A6]" />}
            </React.Fragment>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#B8BED5] hidden md:inline">{step.detail}</span>
          <button
            onClick={() => applyStep(flow, (stepIdx + 1) % flow.steps.length)}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-[#6D4AFF] to-[#8B5CF6] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            {stepIdx < flow.steps.length - 1 ? 'Next Step' : 'Replay'} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Synchronized Live Stage */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
        <div className="xl:col-span-9">
          <TvFrame showBezel>
            <TvApp state={state} />
          </TvFrame>
        </div>
        <div className="xl:col-span-3 flex justify-center">
          <PhoneFrame maxWidth={292}>
            <PhoneApp state={state} />
          </PhoneFrame>
        </div>
      </div>
    </div>
  );
}
