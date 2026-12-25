import React, { useEffect, useRef, useState } from 'react';
import { Wifi, BatteryCharging, Signal } from 'lucide-react';

interface TvFrameProps {
  children: React.ReactNode;
  showBezel?: boolean;
  showStand?: boolean;
  showSafeMargins?: boolean;
  className?: string;
}

export function TvFrame({
  children,
  showBezel = true,
  showStand = false,
  showSafeMargins = false,
  className = '',
}: TvFrameProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / 1920);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className={`flex flex-col items-center w-full ${className}`}>
      <div
        className={`relative w-full ${
          showBezel
            ? 'rounded-[16px] md:rounded-[22px] p-[7px] md:p-[11px] bg-[#0B0D18] border border-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.75),0_0_60px_rgba(109,74,255,0.18)]'
            : 'rounded-[14px]'
        }`}
      >
        <div
          ref={outerRef}
          className="relative w-full aspect-video overflow-hidden rounded-[9px] md:rounded-[12px] bg-[#090B18]"
        >
          <div
            style={{
              width: 1920,
              height: 1080,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
            className="absolute top-0 left-0 select-none"
          >
            {children}
            {showSafeMargins && (
              <div
                className="pointer-events-none absolute inset-[54px_96px] border-2 border-dashed border-[#4DD6E8]/70 rounded-xl z-[90]"
                aria-hidden="true"
              >
                <span className="absolute -top-8 left-0 px-2.5 py-1 rounded bg-[#4DD6E8] text-[#090B18] text-sm font-bold tracking-wider uppercase">
                  TV Safe Margin (96px H · 54px V / 5%)
                </span>
              </div>
            )}
          </div>
        </div>
        {showBezel && (
          <div className="pointer-events-none flex justify-center mt-1">
            <span className="w-8 h-0.5 rounded-full bg-white/15" />
          </div>
        )}
      </div>
      {showStand && (
        <div className="w-[82%] flex justify-between items-start px-8 -mt-0.5" aria-hidden="true">
          <div className="w-12 h-3 bg-gradient-to-b from-[#1A1F38] to-[#0A0C16] skew-x-[-28deg] rounded-b-sm shadow-lg" />
          <div className="w-24 h-2 bg-[#0D1020] rounded-b-md" />
          <div className="w-12 h-3 bg-gradient-to-b from-[#1A1F38] to-[#0A0C16] skew-x-[28deg] rounded-b-sm shadow-lg" />
        </div>
      )}
    </div>
  );
}

interface PhoneFrameProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: number;
}

export function PhoneFrame({ children, className = '', maxWidth = 390 }: PhoneFrameProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(Math.min(1.08, w / 390));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      className={`w-full rounded-[44px] p-[9px] bg-gradient-to-b from-[#2A304E] via-[#121629] to-[#0B0E1D] border border-white/15 shadow-[0_32px_80px_rgba(0,0,0,0.75),0_0_48px_rgba(139,92,246,0.16)] ${className}`}
      style={{ maxWidth }}
    >
      <div
        ref={outerRef}
        className="relative w-full aspect-[390/844] overflow-hidden rounded-[36px] bg-[#090B18]"
      >
        <div
          style={{
            width: 390,
            height: 844,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
          className="absolute top-0 left-0 flex flex-col bg-[#090B18] text-[#F7F7FF]"
        >
          {/* Phone Status Bar */}
          <div className="relative z-40 flex items-center justify-between px-7 pt-3 pb-2 text-[13px] font-semibold text-[#F7F7FF]/95 shrink-0">
            <span>10:24</span>
            {/* Camera punch hole */}
            <span className="absolute left-1/2 -translate-x-1/2 top-2.5 w-3.5 h-3.5 rounded-full bg-black ring-1 ring-white/10" />
            <div className="flex items-center gap-1.5">
              <Signal className="w-3.5 h-3.5" />
              <Wifi className="w-3.5 h-3.5" />
              <BatteryCharging className="w-4 h-4" />
            </div>
          </div>
          {/* Screen Body */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">{children}</div>
          {/* Safe-area gesture bar */}
          <div className="relative z-40 h-5 flex items-center justify-center shrink-0 bg-transparent pointer-events-none">
            <span className="w-28 h-1 rounded-full bg-white/30" />
          </div>
        </div>
      </div>
    </div>
  );
}
