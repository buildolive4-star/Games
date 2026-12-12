import React from 'react';
import { Crown, Maximize2, Minimize2, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import {
  exitFullscreenMode,
  requestFullscreenLandscape,
  useViewportState,
} from '../utils/orientation';
import { soundEngine } from '../utils/sound';
import { GoldenCasinoLogo } from './CasinoLogo';

const START_HERO_IMG = '/src/assets/images/casino_grand_start_hero_1797094596560.jpg';
const EMBLEM_IMG = '/src/assets/images/golden_casino_emblem_1797094599963.jpg';

interface StartScreenProps {
  hasSavedSession: boolean;
  savedRetailerCode: string;
  soundEnabled: boolean;
  onEnterCasino: () => void;
  onQuickPlayGame: (game: 'SPIN_2_WIN' | 'DOUBLE_CHANCE' | 'TRIPLE_CHANCE' | 'LUCKY_ABC') => void;
  onToggleSound: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  hasSavedSession,
  savedRetailerCode,
  soundEnabled,
  onEnterCasino,
  onQuickPlayGame,
  onToggleSound,
}) => {
  const { isFullscreen } = useViewportState();

  const handleStart = () => {
    soundEngine.playWinFanfare();
    void requestFullscreenLandscape();
    onEnterCasino();
  };

  return (
    <div className="w-[1280px] h-[720px] relative overflow-hidden select-none text-white bg-[#240307]">
      {/* Nano Banana Grand Royal Casino Entrance Backdrop */}
      <img
        src={START_HERO_IMG}
        alt="Grand Royal Casino Entrance"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover scale-[1.02]"
      />

      {/* Rich theatrical contrast scrim so typography & buttons pop with razor clarity */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(28, 3, 7, 0.24) 0%, rgba(16, 2, 5, 0.62) 60%, rgba(8, 1, 3, 0.88) 100%)',
        }}
      />

      {/* Subtle top golden spotlight beam sweep */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[140px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(251, 191, 36, 0.16) 0%, rgba(0, 0, 0, 0) 100%)',
        }}
      />

      {/* Top Controls Bar */}
      <header className="relative z-20 w-full px-[36px] pt-[18px] flex items-center justify-between">
        <div className="flex items-center gap-3 text-[13px] font-bold tracking-wider text-amber-200/95">
          <Crown className="w-5 h-5 text-amber-300" />
          <span>PLAY GOLDEN CASINO</span>
          <span className="text-amber-400/60">·</span>
          <span className="text-amber-100/80">STRICTLY FOR AMUSEMENT ONLY</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className="w-[38px] h-[38px] rounded-full bg-black/70 border border-amber-400/70 text-amber-300 flex items-center justify-center hover:bg-black/90 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => (isFullscreen ? exitFullscreenMode() : requestFullscreenLandscape())}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen landscape'}
            className="px-3.5 h-[38px] rounded-full bg-black/70 border border-amber-400/70 text-amber-200 text-xs font-bold flex items-center gap-1.5 hover:bg-black/90 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{isFullscreen ? 'EXIT FULLSCREEN' : 'FULLSCREEN 16:9'}</span>
          </button>
        </div>
      </header>

      {/* CENTER HERO SHOWCASE */}
      <main className="relative z-20 flex-1 h-[548px] flex flex-col items-center justify-center px-[60px] text-center">
        {/* Gleaming Nano Banana 3D Gold Crest + Play Golden Casino Marquee */}
        <div className="relative flex items-center justify-center mb-3">
          <div className="w-[154px] h-[154px] rounded-full p-[4px] bg-gradient-to-b from-[#fef08a] via-[#f59e0b] to-[#92400e] shadow-[0_0_48px_rgba(251,191,36,0.65)] overflow-hidden shrink-0 -mr-5 z-10">
            <img
              src={EMBLEM_IMG}
              alt="Golden Casino 3D Crest"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          <div className="pl-4">
            <GoldenCasinoLogo className="w-[330px] drop-shadow-[0_10px_28px_rgba(0,0,0,0.92)]" />
          </div>
        </div>

        {/* Royal Headline */}
        <h1
          className="font-casino text-[44px] font-black tracking-[0.06em] leading-none text-transparent bg-clip-text bg-gradient-to-b from-[#fffbeb] via-[#fde047] to-[#d97706] drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]"
        >
          ROYAL 3D ARCADE TERMINAL
        </h1>

        <p className="mt-2.5 text-[16px] font-semibold text-amber-100/95 tracking-wide drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
          Spin 2 Win Timer · Double Chance 00–99 · Triple Chance 000–999 · Lucky ABC · Andar Bahar
        </p>

        {/* Primary Grand Glowing Start Button */}
        <div className="mt-7 flex items-center gap-4">
          <button
            type="button"
            onClick={handleStart}
            className="group relative px-[54px] py-[18px] rounded-[16px] bg-gradient-to-b from-[#fff3b0] via-[#f59e0b] to-[#b45309] border-[3px] border-[#fef9c3] shadow-[0_0_38px_rgba(245,158,11,0.75),0_8px_0_#78350f,0_14px_28px_rgba(0,0,0,0.85)] hover:brightness-110 active:translate-y-[4px] transition-transform cursor-pointer"
          >
            <span className="flex items-center gap-3 font-arcade text-[34px] font-black tracking-[0.1em] text-[#2b0903]">
              <Play className="w-8 h-8 fill-current" />
              {hasSavedSession ? `ENTER TERMINAL (${savedRetailerCode})` : 'START ROYAL CASINO'}
              <Sparkles className="w-7 h-7" />
            </span>
          </button>
        </div>

        {/* 4 Instant-Jump Game Cards along Bottom of Start Stage */}
        <div className="mt-7 grid grid-cols-4 gap-3.5 w-full max-w-[960px]">
          {[
            {
              id: 'SPIN_2_WIN' as const,
              title: 'SPIN 2 WIN TIMER',
              sub: '3D Rainbow Wheel · 0–9 · 9X',
              gradient: 'from-[#1d4ed8]/90 via-[#1e3a8a]/92 to-[#0f172a]/95',
              border: 'border-[#60a5fa]',
            },
            {
              id: 'DOUBLE_CHANCE' as const,
              title: 'DOUBLE CHANCE',
              sub: '3D Dual Wheel · 00–99 · 90X',
              gradient: 'from-[#d97706]/90 via-[#9a3412]/92 to-[#451a03]/95',
              border: 'border-[#fde047]',
            },
            {
              id: 'TRIPLE_CHANCE' as const,
              title: 'TRIPLE CHANCE',
              sub: '3-Ring 3D Wheel · 000–999 · 900X',
              gradient: 'from-[#be123c]/90 via-[#881337]/92 to-[#3b0716]/95',
              border: 'border-[#fbbf24]',
            },
            {
              id: 'LUCKY_ABC' as const,
              title: 'LUCKY ABC SLOT',
              sub: 'A·B·C Reels + Jackpot · 9X–27X',
              gradient: 'from-[#0284c7]/90 via-[#0369a1]/92 to-[#082f49]/95',
              border: 'border-[#38bdf8]',
            },
          ].map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => {
                soundEngine.playWinFanfare();
                void requestFullscreenLandscape();
                onQuickPlayGame(g.id);
              }}
              className={`rounded-[12px] border-[2px] ${g.border} bg-gradient-to-b ${g.gradient} px-3.5 py-2.5 text-left shadow-[0_8px_22px_rgba(0,0,0,0.75)] hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer`}
            >
              <div className="font-arcade text-[20px] font-black tracking-wide text-amber-200 leading-tight">
                {g.title}
              </div>
              <div className="text-[11.5px] font-semibold text-white/90 mt-0.5">{g.sub}</div>
            </button>
          ))}
        </div>
      </main>

      {/* Quiet Bottom Amusement Notice */}
      <footer className="relative z-20 w-full px-[36px] pb-[14px] flex items-center justify-between text-[12px] font-semibold text-amber-200/80">
        <span>18+ Free Social Gaming · 100,000 Starting Virtual Points · No Real Money</span>
        <span>Auto 16:9 Landscape · Three.js 3D Wheels</span>
      </footer>
    </div>
  );
};
