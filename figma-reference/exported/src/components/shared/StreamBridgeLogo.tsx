import React from 'react';

interface StreamBridgeLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  className?: string;
}

export default function StreamBridgeLogo({
  size = 'md',
  showWordmark = true,
  className = '',
}: StreamBridgeLogoProps) {
  const dims = {
    sm: { icon: 24, text: 'text-[15px]' },
    md: { icon: 32, text: 'text-[19px]' },
    lg: { icon: 44, text: 'text-[28px]' },
    xl: { icon: 60, text: 'text-[40px]' },
  }[size];

  const gradId = `sb-grad-${size}`;
  const glowId = `sb-glow-${size}`;

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={dims.icon}
        height={dims.icon}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={gradId} x1="4" y1="6" x2="44" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6D4AFF" />
            <stop offset="52%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#4DD6E8" />
          </linearGradient>
          <linearGradient id={glowId} x1="12" y1="12" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#D8F6FB" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        {/* Outer rounded play silhouette */}
        <path
          d="M11.5 7.4C8.8 5.9 5.5 7.8 5.5 10.9V37.1C5.5 40.2 8.8 42.1 11.5 40.6L38.2 27.5C41 26 41 22 38.2 20.5L11.5 7.4Z"
          fill={`url(#${gradId})`}
        />
        {/* Inner device-bridge curves */}
        <path
          d="M14 15.5L29.5 24L14 32.5V15.5Z"
          fill={`url(#${glowId})`}
          fillOpacity="0.96"
        />
        <path
          d="M11.5 20.5C15.2 20.5 18.2 22.1 20.4 24C18.2 25.9 15.2 27.5 11.5 27.5"
          stroke="#6D4AFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="10.2" cy="24" r="2.2" fill="#4DD6E8" />
      </svg>
      {showWordmark && (
        <span
          className={`font-[var(--font-display)] font-bold tracking-[-0.025em] text-[#F7F7FF] leading-none ${dims.text}`}
        >
          Stream<span className="text-[#F7F7FF]">Bridge</span>
        </span>
      )}
    </div>
  );
}
