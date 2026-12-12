import React from 'react';
import { ActiveScreen } from '../types';

export const GoldenCasinoLogo: React.FC<{ className?: string; compact?: boolean }> = ({
  className = 'w-60',
  compact = false,
}) => {
  if (compact) {
    return (
      <svg viewBox="0 0 180 76" className={className} aria-label="Play Golden Casino">
        <defs>
          <linearGradient id="gcGoldCompact" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff3b0" />
            <stop offset="48%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="gcRedCompact" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </linearGradient>
        </defs>
        <path
          d="M22 44 L40 16 L90 8 L140 16 L158 44 L144 64 L90 68 L36 64 Z"
          fill="url(#gcRedCompact)"
          stroke="url(#gcGoldCompact)"
          strokeWidth="3.5"
        />
        <text
          x="90"
          y="29"
          textAnchor="middle"
          fill="#fef08a"
          fontSize="16"
          fontWeight="800"
          fontStyle="italic"
          fontFamily="Cinzel, Georgia, serif"
        >
          Play
        </text>
        <text
          x="90"
          y="50"
          textAnchor="middle"
          fill="url(#gcGoldCompact)"
          fontSize="24"
          fontWeight="900"
          fontFamily="Cinzel, Georgia, serif"
          stroke="#450a0a"
          strokeWidth="0.9"
        >
          GOLDEN
        </text>
        <rect x="44" y="54" width="92" height="16" rx="3" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
        <text
          x="90"
          y="66"
          textAnchor="middle"
          fill="#450a0a"
          fontSize="11.5"
          fontWeight="900"
          letterSpacing="1.8"
          fontFamily="Barlow Condensed, sans-serif"
        >
          CASINO
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 200" className={className} aria-label="Play Golden Casino">
      <defs>
        <linearGradient id="gcGold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="32%" stopColor="#fde047" />
          <stop offset="68%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <linearGradient id="gcRed" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#dc2626" />
          <stop offset="55%" stopColor="#991b1b" />
          <stop offset="100%" stopColor="#450a0a" />
        </linearGradient>
        <radialGradient id="gcWheel" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#b45309" />
          <stop offset="75%" stopColor="#1f2937" />
          <stop offset="100%" stopColor="#7c2d12" />
        </radialGradient>
        <filter id="gcShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.65" />
        </filter>
      </defs>

      {/* Back decorative roulette crown */}
      <g filter="url(#gcShadow)">
        <circle cx="180" cy="64" r="46" fill="url(#gcWheel)" stroke="#fbbf24" strokeWidth="4" />
        <circle cx="180" cy="64" r="32" fill="none" stroke="#ef4444" strokeWidth="6" strokeDasharray="7 7" />
        <circle cx="180" cy="64" r="14" fill="#fbbf24" stroke="#78350f" strokeWidth="2" />

        {/* Left & Right decorative cards */}
        <g transform="translate(86, 40) rotate(-18)">
          <rect width="38" height="52" rx="4" fill="#fffdf7" stroke="#d97706" strokeWidth="1.5" />
          <text x="10" y="18" fill="#dc2626" fontSize="14" fontWeight="800">A</text>
          <text x="19" y="37" textAnchor="middle" fill="#dc2626" fontSize="18">♥</text>
        </g>
        <g transform="translate(236, 30) rotate(18)">
          <rect width="38" height="52" rx="4" fill="#fffdf7" stroke="#d97706" strokeWidth="1.5" />
          <text x="10" y="18" fill="#111827" fontSize="14" fontWeight="800">A</text>
          <text x="19" y="37" textAnchor="middle" fill="#111827" fontSize="18">♠</text>
        </g>

        {/* Starburst accents */}
        <polygon points="48,96 55,112 72,114 59,124 63,140 48,131 33,140 37,124 24,114 41,112" fill="#ef4444" stroke="#fde047" strokeWidth="1.5" />
        <polygon points="312,96 319,112 336,114 323,124 327,140 312,131 297,140 301,124 288,114 305,112" fill="#ef4444" stroke="#fde047" strokeWidth="1.5" />

        {/* Main Marquee Shield */}
        <path
          d="M46 106 L82 68 L278 68 L314 106 L284 156 L76 156 Z"
          fill="url(#gcRed)"
          stroke="url(#gcGold)"
          strokeWidth="5"
        />

        {/* Marquee bulbs */}
        {[92, 126, 160, 194, 228, 262].map((cx) => (
          <circle key={`top-${cx}`} cx={cx} cy="73" r="3" fill="#fef9c3" />
        ))}
        {[86, 122, 158, 194, 230, 266].map((cx) => (
          <circle key={`bot-${cx}`} cx={cx} cy="151" r="3" fill="#fef9c3" />
        ))}

        {/* Brand Typography */}
        <text
          x="180"
          y="102"
          textAnchor="middle"
          fill="#fef08a"
          fontSize="30"
          fontWeight="800"
          fontStyle="italic"
          fontFamily="Cinzel, Georgia, serif"
          stroke="#450a0a"
          strokeWidth="1.2"
        >
          Play
        </text>
        <text
          x="180"
          y="141"
          textAnchor="middle"
          fill="url(#gcGold)"
          fontSize="44"
          fontWeight="900"
          fontFamily="Cinzel, Georgia, serif"
          stroke="#450a0a"
          strokeWidth="1.8"
        >
          GOLDEN
        </text>

        {/* Bottom Ribbon */}
        <path
          d="M78 152 L282 152 L294 176 L274 174 L268 186 L92 186 L86 174 L66 176 Z"
          fill="url(#gcGold)"
          stroke="#78350f"
          strokeWidth="2.5"
        />
        <text
          x="180"
          y="176"
          textAnchor="middle"
          fill="#450a0a"
          fontSize="24"
          fontWeight="900"
          letterSpacing="5"
          fontFamily="Barlow Condensed, sans-serif"
        >
          ★ CASINO ★
        </text>
      </g>
    </svg>
  );
};

export const Spin2WinBadge: React.FC<{ className?: string }> = ({ className = 'w-full max-w-[235px]' }) => (
  <svg viewBox="0 0 260 155" className={className} aria-label="Spin 2 Win Timer">
    <defs>
      <linearGradient id="s2wFrame" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
      <linearGradient id="s2wBg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#102a63" />
        <stop offset="100%" stopColor="#071330" />
      </linearGradient>
      <radialGradient id="s2wOrb" cx="50%" cy="40%" r="55%">
        <stop offset="0%" stopColor="#9333ea" />
        <stop offset="70%" stopColor="#4c1d95" />
        <stop offset="100%" stopColor="#1e1b4b" />
      </radialGradient>
    </defs>
    <rect x="6" y="6" width="248" height="143" rx="18" fill="url(#s2wBg)" stroke="url(#s2wFrame)" strokeWidth="6" />
    <circle cx="158" cy="68" r="46" fill="url(#s2wOrb)" stroke="#facc15" strokeWidth="4" />
    <text
      x="88"
      y="62"
      textAnchor="middle"
      fill="url(#s2wFrame)"
      fontSize="36"
      fontWeight="900"
      fontStyle="italic"
      fontFamily="Cinzel, Georgia, serif"
      stroke="#1e1b4b"
      strokeWidth="1.5"
    >
      SPIN
    </text>
    <text
      x="170"
      y="62"
      textAnchor="middle"
      fill="#fef08a"
      fontSize="44"
      fontWeight="900"
      fontFamily="Barlow Condensed, sans-serif"
      stroke="#3b0764"
      strokeWidth="2"
    >
      2
    </text>
    <text
      x="156"
      y="99"
      textAnchor="middle"
      fill="#fde047"
      fontSize="34"
      fontWeight="900"
      fontFamily="Cinzel, Georgia, serif"
      stroke="#1e1b4b"
      strokeWidth="1.5"
    >
      WIN
    </text>
    <text
      x="130"
      y="136"
      textAnchor="middle"
      fill="#38bdf8"
      fontSize="24"
      fontWeight="800"
      letterSpacing="3"
      fontFamily="Barlow Condensed, sans-serif"
      stroke="#0c4a6e"
      strokeWidth="0.9"
    >
      TIMER
    </text>
  </svg>
);

const CHIP_PALETTES: Record<number, { ring: string; center: string; text: string }> = {
  1: { ring: '#0ea5e9', center: '#0284c7', text: '#ffffff' },
  2: { ring: '#16a34a', center: '#15803d', text: '#ffffff' },
  5: { ring: '#c2410c', center: '#9a3412', text: '#ffffff' },
  10: { ring: '#1d4ed8', center: '#1e3a8a', text: '#ffffff' },
  11: { ring: '#0ea5e9', center: '#0369a1', text: '#ffffff' },
  20: { ring: '#be123c', center: '#9f1239', text: '#ffffff' },
  22: { ring: '#16a34a', center: '#15803d', text: '#ffffff' },
  50: { ring: '#9333ea', center: '#6b21a8', text: '#ffffff' },
  55: { ring: '#dc2626', center: '#991b1b', text: '#ffffff' },
  100: { ring: '#475569', center: '#1e293b', text: '#ffffff' },
  110: { ring: '#06b6d4', center: '#0e7490', text: '#ffffff' },
  200: { ring: '#7e22ce', center: '#581c87', text: '#ffffff' },
  500: { ring: '#dc2626', center: '#991b1b', text: '#ffffff' },
  550: { ring: '#c026d3', center: '#86198f', text: '#ffffff' },
  1000: { ring: '#0284c7', center: '#075985', text: '#ffffff' },
  1100: { ring: '#2563eb', center: '#1e40af', text: '#ffffff' },
};

export const CasinoChip: React.FC<{
  value: number;
  selected: boolean;
  onClick: () => void;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}> = ({ value, selected, onClick, size = 'md' }) => {
  const palette = CHIP_PALETTES[value] || CHIP_PALETTES[10];
  const dim =
    size === 'xs'
      ? 'w-[34px] h-[34px]'
      : size === 'sm'
      ? 'w-[40px] h-[40px]'
      : size === 'lg'
      ? 'w-[50px] h-[50px]'
      : size === 'xl'
      ? 'w-[58px] h-[58px]'
      : 'w-[44px] h-[44px]';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Select ${value} points chip`}
      aria-pressed={selected}
      className={`relative rounded-full transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-pointer ${dim} ${
        selected
          ? 'scale-115 -translate-y-0.5 ring-2 ring-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.85)]'
          : 'hover:scale-105 opacity-95 hover:opacity-100'
      }`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_3px_4px_rgba(0,0,0,0.55)]">
        <circle cx="32" cy="32" r="30" fill={palette.ring} stroke="#ffffff" strokeWidth="2" />
        {/* 8 white poker chip rim notches */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <rect
            key={deg}
            x="29"
            y="2.5"
            width="6"
            height="7"
            rx="1"
            fill="#f8fafc"
            transform={`rotate(${deg} 32 32)`}
          />
        ))}
        <circle cx="32" cy="32" r="21" fill={palette.center} stroke="#f8fafc" strokeWidth="1.5" strokeDasharray="4 3" />
        <text
          x="32"
          y="37"
          textAnchor="middle"
          fill={palette.text}
          fontSize={value >= 1000 ? '13' : value >= 100 ? '15' : '18'}
          fontWeight="800"
          fontFamily="Barlow Condensed, sans-serif"
        >
          {value}
        </text>
      </svg>
    </button>
  );
};

export const MiniGameStrip: React.FC<{
  active: ActiveScreen;
  onSelect: (screen: ActiveScreen) => void;
  size?: 'xs' | 'sm' | 'md';
}> = ({ active, onSelect, size = 'sm' }) => {
  const items: Array<{ id: ActiveScreen; label: string; sub: string; bg: string }> = [
    { id: 'LUCKY_ABC', label: 'LUCKY ABC', sub: 'A·B·C', bg: 'from-[#0ea5e9] via-[#1d4ed8] to-[#082f49]' },
    { id: 'SPIN_2_WIN', label: 'SPIN 2 WIN', sub: 'TIMER', bg: 'from-[#9333ea] via-[#4f46e5] to-[#1e1b4b]' },
    { id: 'ANDAR_BAHAR', label: 'ANDAR BAHAR', sub: 'CARDS', bg: 'from-[#10b981] via-[#047857] to-[#064e3b]' },
    { id: 'TRIPLE_CHANCE', label: 'TRIPLE CHANCE', sub: '000-999', bg: 'from-[#e11d48] via-[#9f1239] to-[#4c0519]' },
    { id: 'DOUBLE_CHANCE', label: 'DOUBLE CHANCE', sub: '00-99', bg: 'from-[#f59e0b] via-[#dc2626] to-[#7f1d1d]' },
    { id: 'LOBBY', label: 'GOLDEN CASINO', sub: 'LOBBY', bg: 'from-[#eab308] via-[#b45309] to-[#7c2d12]' },
  ];

  const cardSize =
    size === 'xs'
      ? 'w-[60px] h-[38px]'
      : size === 'md'
      ? 'w-[66px] h-[56px]'
      : 'w-[64px] h-[44px]';

  return (
    <div className="flex items-center gap-[5px]">
      {items.map((item) => {
        const isCurrent = active === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`${cardSize} rounded-[5px] border-[2px] overflow-hidden flex flex-col justify-between p-[2px] bg-gradient-to-b ${item.bg} cursor-pointer transition-transform hover:scale-105 ${
              isCurrent
                ? 'border-amber-300 ring-2 ring-amber-400/80 shadow-[0_0_10px_rgba(251,191,36,0.7)]'
                : 'border-amber-200/80 opacity-90 hover:opacity-100'
            }`}
          >
            <div className="w-full flex-1 rounded-[2px] bg-black/30 flex items-center justify-center font-arcade text-[9.5px] font-black text-amber-200 leading-none">
              {item.sub}
            </div>
            <div className="w-full bg-red-700 text-white font-arcade text-[8px] font-black tracking-tight text-center py-[1.5px] rounded-[2px] leading-none whitespace-nowrap overflow-hidden">
              {item.label}
            </div>
          </button>
        );
      })}
    </div>
  );
};

export const GameSwitcherBar: React.FC<{
  active: ActiveScreen;
  onSelect: (screen: ActiveScreen) => void;
  compact?: boolean;
}> = ({ active, onSelect, compact = false }) => {
  const items: Array<{ id: ActiveScreen; label: string; accent: string; sub: string }> = [
    { id: 'SPIN_2_WIN', label: 'SPIN 2 WIN', accent: 'from-blue-600 via-indigo-700 to-purple-800', sub: '0-9' },
    { id: 'DOUBLE_CHANCE', label: 'DOUBLE CHANCE', accent: 'from-amber-500 via-orange-600 to-red-700', sub: '00-99' },
    { id: 'TRIPLE_CHANCE', label: 'TRIPLE CHANCE', accent: 'from-rose-600 via-red-700 to-amber-800', sub: '000-999' },
    { id: 'LUCKY_ABC', label: 'LUCKY ABC', accent: 'from-sky-500 via-blue-700 to-indigo-900', sub: 'A·B·C' },
    { id: 'ANDAR_BAHAR', label: 'ANDAR BAHAR', accent: 'from-emerald-600 via-teal-700 to-cyan-900', sub: 'CARDS' },
    { id: 'LOBBY', label: 'GOLDEN LOBBY', accent: 'from-red-700 via-rose-800 to-amber-700', sub: 'ALL' },
  ];

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {items.map((item) => {
        const isCurrent = active === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`group relative overflow-hidden rounded border text-left transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 cursor-pointer ${
              compact ? 'px-2 py-1 min-w-[66px]' : 'px-2.5 py-1.5 min-w-[78px]'
            } ${
              isCurrent
                ? 'border-amber-300 ring-2 ring-amber-400/70 scale-[1.03]'
                : 'border-amber-600/60 hover:border-amber-300 opacity-85 hover:opacity-100'
            } bg-gradient-to-br ${item.accent}`}
          >
            <div className="font-arcade text-[10px] leading-none font-bold tracking-wide text-amber-200 whitespace-nowrap">
              {item.sub}
            </div>
            <div className="font-arcade text-[11px] leading-tight font-extrabold text-white whitespace-nowrap">
              {item.label}
            </div>
          </button>
        );
      })}
    </div>
  );
};
