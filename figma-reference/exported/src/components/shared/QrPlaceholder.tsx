import React from 'react';

interface QrPlaceholderProps {
  size?: number;
  label?: string;
  showBadge?: boolean;
  className?: string;
}

// Deterministic geometric QR-like pattern (strictly a layout placeholder, never a scannable secret)
const QR_MATRIX: string[] = [
  '111111101010101111111',
  '100000100101101000001',
  '101110101110001011101',
  '101110100100101011101',
  '101110101011001011101',
  '100000101101001000001',
  '111111101010101111111',
  '000000001100100000000',
  '101101110011010110101',
  '010010001101011001010',
  '110111101010101110111',
  '001001010110010010100',
  '101110111001101101011',
  '000000001011010100101',
  '111111100100101011010',
  '100000101110110110101',
  '101110101001010011011',
  '101110100110111101001',
  '101110101011000110110',
  '100000101100101001010',
  '111111101011011110101',
];

export default function QrPlaceholder({
  size = 148,
  label = 'Placeholder QR',
  showBadge = false,
  className = '',
}: QrPlaceholderProps) {
  const cells = QR_MATRIX.length;
  const pad = 2;
  const view = cells + pad * 2;

  return (
    <div className={`inline-flex flex-col items-center gap-1.5 ${className}`}>
      <div
        className="relative rounded-2xl bg-[#F7F7FF] p-2 shadow-[0_8px_28px_rgba(9,11,24,0.55)]"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox={`0 0 ${view} ${view}`}
          className="w-full h-full"
          role="img"
          aria-label="Visual placeholder QR code for layout demonstration"
        >
          <rect width={view} height={view} fill="#F7F7FF" />
          {QR_MATRIX.map((row, y) =>
            row.split('').map((cell, x) =>
              cell === '1' ? (
                <rect
                  key={`${x}-${y}`}
                  x={x + pad}
                  y={y + pad}
                  width={0.94}
                  height={0.94}
                  rx={0.18}
                  fill="#090B18"
                />
              ) : null
            )
          )}
          {/* Subtle StreamBridge violet center badge */}
          <rect x={10.2} y={10.2} width={4.6} height={4.6} rx={1.1} fill="#F7F7FF" />
          <rect x={10.8} y={10.8} width={3.4} height={3.4} rx={0.8} fill="#6D4AFF" />
          <path d="M12.0 11.7L13.5 12.5L12.0 13.3V11.7Z" fill="#4DD6E8" />
        </svg>
      </div>
      {showBadge && (
        <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#B8BED5]/80">
          {label}
        </span>
      )}
    </div>
  );
}
