import React, { useEffect, useMemo, useState } from 'react';
import {
  Home,
  Maximize2,
  Minimize2,
  Play,
  Settings,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ActiveScreen,
  LuckyAbcBets,
  LuckyAbcHistoryItem,
  TicketBetEntry,
} from '../types';
import {
  LUCKY_ABC_CHIPS,
  formatCountdown,
  formatDateTimeStamp,
} from '../utils/gameLogic';
import {
  exitFullscreenMode,
  requestFullscreenLandscape,
  useViewportState,
} from '../utils/orientation';
import { soundEngine } from '../utils/sound';
import { CasinoChip, GoldenCasinoLogo, MiniGameStrip } from './CasinoLogo';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const ROWS: Array<{ key: 'a' | 'b' | 'c'; label: 'A' | 'B' | 'C'; kind: 'ABC_A' | 'ABC_B' | 'ABC_C' }> = [
  { key: 'a', label: 'A', kind: 'ABC_A' },
  { key: 'b', label: 'B', kind: 'ABC_B' },
  { key: 'c', label: 'C', kind: 'ABC_C' },
];

// Exact Photo 4 column color palette across columns 0..9
const COLUMN_COLORS: Array<{ top: string; bot: string; border: string }> = [
  { top: '#14b8a6', bot: '#0f766e', border: '#5eead4' }, // 0: Teal
  { top: '#ef4444', bot: '#991b1b', border: '#fca5a5' }, // 1: Crimson Red
  { top: '#d97706', bot: '#92400e', border: '#fcd34d' }, // 2: Warm Amber-Brown
  { top: '#3b82f6', bot: '#1d4ed8', border: '#93c5fd' }, // 3: Royal Blue
  { top: '#10b981', bot: '#047857', border: '#6ee7b7' }, // 4: Bright Teal-Green
  { top: '#1d4ed8', bot: '#1e3a8a', border: '#60a5fa' }, // 5: Deep Navy-Blue
  { top: '#a3a615', bot: '#65680b', border: '#e4e76c' }, // 6: Olive Gold
  { top: '#22c55e', bot: '#15803d', border: '#86efac' }, // 7: Vibrant Green
  { top: '#06b6d4', bot: '#0369a1', border: '#67e8f9' }, // 8: Electric Cyan
  { top: '#9333ea', bot: '#581c87', border: '#d8b4fe' }, // 9: Royal Purple
];

const EMPTY_ABC_BETS: LuckyAbcBets = { a: {}, b: {}, c: {} };

interface LuckyAbcGameProps {
  retailerCode: string;
  balance: number;
  drawId: number;
  drawTimeLabel: string;
  secondsLeft: number;
  isSpinning: boolean;
  winningA: number;
  winningB: number;
  winningC: number;
  winningJackpot: string;
  lastWinAmount: number;
  history: LuckyAbcHistoryItem[];
  soundEnabled: boolean;
  onPlaceBet: (bets: TicketBetEntry[], totalPlay: number) => boolean;
  onOpenAdvance: (bets: TicketBetEntry[], playPerDraw: number) => void;
  onClaimTicket: (ticketNo: string) => void;
  onSwitchScreen: (screen: ActiveScreen) => void;
  onToggleSound: () => void;
  onOpenReport: () => void;
  onOpenSettings: () => void;
  onTriggerInstantDraw: () => void;
  onLogout: () => void;
}

export const LuckyAbcGame: React.FC<LuckyAbcGameProps> = ({
  retailerCode,
  balance,
  drawId,
  drawTimeLabel,
  secondsLeft,
  isSpinning,
  winningA,
  winningB,
  winningC,
  winningJackpot,
  lastWinAmount,
  history,
  soundEnabled,
  onPlaceBet,
  onOpenAdvance,
  onClaimTicket,
  onSwitchScreen,
  onToggleSound,
  onOpenReport,
  onOpenSettings,
  onTriggerInstantDraw,
  onLogout,
}) => {
  const [selectedChip, setSelectedChip] = useState<number>(11);
  const [bets, setBets] = useState<LuckyAbcBets>(EMPTY_ABC_BETS);
  const [lastBookedBets, setLastBookedBets] = useState<LuckyAbcBets>(EMPTY_ABC_BETS);
  const [ticketInput, setTicketInput] = useState('');
  const [clockLabel, setClockLabel] = useState(() => formatDateTimeStamp(new Date()));
  const { isFullscreen } = useViewportState();

  // Animated 4-reel display during slot spin (staggered lock-in like a real cabinet!)
  const [reelA, setReelA] = useState<number>(winningA);
  const [reelB, setReelB] = useState<number>(winningB);
  const [reelC, setReelC] = useState<number>(winningC);
  const [reelJp, setReelJp] = useState<string>(winningJackpot);

  useEffect(() => {
    const id = window.setInterval(() => setClockLabel(formatDateTimeStamp(new Date())), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!isSpinning) {
      setReelA(winningA);
      setReelB(winningB);
      setReelC(winningC);
      setReelJp(winningJackpot);
      return;
    }

    const start = Date.now();
    const jpChoices: string[] = ['n', 'n', '2X', 'n', '3X', 'n'];
    let tickCount = 0;

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - start;
      tickCount += 1;
      if (tickCount % 2 === 0) soundEngine.playWheelTick(Math.max(0, 240 - elapsed / 14));

      if (elapsed < 1600) {
        setReelA(Math.floor(Math.random() * 10));
      } else {
        setReelA(winningA);
      }

      if (elapsed < 2300) {
        setReelB(Math.floor(Math.random() * 10));
      } else {
        setReelB(winningB);
      }

      if (elapsed < 2950) {
        setReelC(Math.floor(Math.random() * 10));
      } else {
        setReelC(winningC);
      }

      if (elapsed < 3400) {
        setReelJp(jpChoices[tickCount % jpChoices.length]);
      } else {
        setReelJp(winningJackpot);
      }
    }, 75);

    return () => window.clearInterval(interval);
  }, [isSpinning, winningA, winningB, winningC, winningJackpot]);

  const bettingLocked = isSpinning || secondsLeft <= 3;

  const totalPlay = useMemo(() => {
    const sum = (r: Record<number, number>) => Object.values(r).reduce((a, b) => a + b, 0);
    return sum(bets.a) + sum(bets.b) + sum(bets.c);
  }, [bets]);

  const selectedCount = useMemo(() => {
    const cnt = (r: Record<number, number>) => Object.values(r).filter((v) => v > 0).length;
    return cnt(bets.a) + cnt(bets.b) + cnt(bets.c);
  }, [bets]);

  const serializeBets = (): TicketBetEntry[] => {
    const entries: TicketBetEntry[] = [];
    ROWS.forEach((row) => {
      Object.entries(bets[row.key]).forEach(([d, amt]) => {
        if (amt > 0) {
          entries.push({ kind: row.kind, value: d, label: `${row.label}${d}`, amount: amt });
        }
      });
    });
    return entries;
  };

  const handleCellClick = (rowKey: 'a' | 'b' | 'c', d: number) => {
    if (bettingLocked) return;
    soundEngine.playChipClick();
    setBets((prev) => ({
      ...prev,
      [rowKey]: { ...prev[rowKey], [d]: (prev[rowKey][d] || 0) + selectedChip },
    }));
  };

  const handleCellRightClick = (e: React.MouseEvent, rowKey: 'a' | 'b' | 'c', d: number) => {
    e.preventDefault();
    if (bettingLocked) return;
    setBets((prev) => {
      if (!prev[rowKey][d]) return prev;
      const nextRow = { ...prev[rowKey] };
      delete nextRow[d];
      soundEngine.playClear();
      return { ...prev, [rowKey]: nextRow };
    });
  };

  const handleRowAll = (rowKey: 'a' | 'b' | 'c') => {
    if (bettingLocked) return;
    soundEngine.playChipClick();
    setBets((prev) => {
      const nextRow = { ...prev[rowKey] };
      DIGITS.forEach((d) => {
        nextRow[d] = (nextRow[d] || 0) + selectedChip;
      });
      return { ...prev, [rowKey]: nextRow };
    });
  };

  const handleClear = () => {
    if (totalPlay === 0) return;
    soundEngine.playClear();
    setBets(EMPTY_ABC_BETS);
  };

  const handleDouble = () => {
    if (bettingLocked || totalPlay === 0) return;
    soundEngine.playButtonClick();
    setBets((prev) => {
      const mult = (r: Record<number, number>) => {
        const out: Record<number, number> = {};
        Object.entries(r).forEach(([k, v]) => {
          out[Number(k)] = v * 2;
        });
        return out;
      };
      return { a: mult(prev.a), b: mult(prev.b), c: mult(prev.c) };
    });
  };

  const handleRepeat = () => {
    if (bettingLocked) return;
    const hasLast =
      Object.keys(lastBookedBets.a).length > 0 ||
      Object.keys(lastBookedBets.b).length > 0 ||
      Object.keys(lastBookedBets.c).length > 0;
    if (!hasLast) return;
    soundEngine.playButtonClick();
    setBets({
      a: { ...lastBookedBets.a },
      b: { ...lastBookedBets.b },
      c: { ...lastBookedBets.c },
    });
  };

  const handlePrint = () => {
    if (bettingLocked || totalPlay === 0) return;
    const entries = serializeBets();
    const ok = onPlaceBet(entries, totalPlay);
    if (ok) {
      setLastBookedBets({
        a: { ...bets.a },
        b: { ...bets.b },
        c: { ...bets.c },
      });
      setBets(EMPTY_ABC_BETS);
    }
  };

  const handleAdvance = () => {
    if (totalPlay === 0) return;
    soundEngine.playButtonClick();
    onOpenAdvance(serializeBets(), totalPlay);
  };

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketInput.trim()) return;
    onClaimTicket(ticketInput.trim());
    setTicketInput('');
  };

  const handleToggleFullscreen = () => {
    soundEngine.playButtonClick();
    if (isFullscreen) void exitFullscreenMode();
    else void requestFullscreenLandscape();
  };

  const winByRow: Record<'a' | 'b' | 'c', number> = {
    a: winningA,
    b: winningB,
    c: winningC,
  };

  return (
    <div className="w-[1280px] h-[720px] bg-lucky-abc flex flex-col overflow-hidden select-none text-white">
      {/* TOP DARK SLATE TERMINAL BAR (Exact Photo 4) */}
      <header className="h-[42px] shrink-0 w-full bg-gradient-to-b from-[#1e293b] via-[#0f172a] to-[#020617] border-b-[2px] border-sky-400/60 px-4 flex items-center justify-between gap-2 shadow-lg">
        <div className="flex items-center gap-5 text-[14px] font-bold">
          <span className="text-sky-100">Hi, {retailerCode}</span>
          <span className="text-slate-400 text-[13px] font-semibold">For Amusement Only</span>
        </div>

        {/* Orange Cancel + White Ticket No + Red Claim */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleClear}
            className="h-[28px] px-3.5 rounded-[5px] bg-gradient-to-b from-[#fbbf24] via-[#d97706] to-[#92400e] border border-amber-200 text-slate-950 font-sans text-[13px] font-extrabold hover:brightness-110 cursor-pointer shadow"
          >
            Cancel
          </button>

          <form onSubmit={handleClaimSubmit} className="flex items-center">
            <input
              type="text"
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              placeholder="Ticket No"
              className="w-[138px] h-[28px] px-2.5 rounded-l-[5px] bg-white text-slate-900 placeholder:text-slate-500 text-[13px] font-bold focus:outline-none"
            />
            <button
              type="submit"
              className="h-[28px] px-4 rounded-r-[5px] bg-gradient-to-b from-[#ef4444] via-[#dc2626] to-[#991b1b] border border-red-300 text-white font-sans text-[13px] font-extrabold hover:brightness-110 cursor-pointer shadow"
            >
              Claim
            </button>
          </form>

          {/* Balance | 57090 */}
          <div className="ml-2 h-[28px] px-3.5 rounded-[5px] bg-[#0b1325] border border-sky-400/70 flex items-center gap-2 font-sans text-[14px] font-extrabold shadow-inner">
            <span className="text-sky-200">Balance</span>
            <span className="text-sky-500">|</span>
            <span className="font-led text-[15px] text-amber-300">
              {balance.toLocaleString()}
            </span>
          </div>
        </div>

        {/* 4 Glossy Round System Buttons (Exact Photo 4) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSwitchScreen('LOBBY')}
            aria-label="Lobby"
            title="Casino Lobby"
            className="w-[29px] h-[29px] rounded-full bg-gradient-to-b from-[#38bdf8] to-[#0369a1] border-[2px] border-white flex items-center justify-center text-white cursor-pointer hover:brightness-110"
          >
            <Home className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            className="w-[29px] h-[29px] rounded-full bg-gradient-to-b from-[#fb923c] to-[#c2410c] border-[2px] border-white flex items-center justify-center text-white cursor-pointer hover:brightness-110"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Toggle Sound"
            className="w-[29px] h-[29px] rounded-full bg-gradient-to-b from-[#fde047] to-[#ca8a04] border-[2px] border-white flex items-center justify-center text-slate-950 cursor-pointer hover:brightness-110"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label="Fullscreen"
            className="w-[29px] h-[29px] rounded-full bg-gradient-to-b from-[#4ade80] to-[#15803d] border-[2px] border-white flex items-center justify-center text-white cursor-pointer hover:brightness-110"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Logout"
            className="w-[29px] h-[29px] rounded-full bg-gradient-to-b from-[#f87171] to-[#b91c1c] border-[2px] border-white flex items-center justify-center text-white cursor-pointer hover:brightness-110"
          >
            <X className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      </header>

      {/* MAIN 2-COLUMN PLAYFIELD (Exact Photo 4) */}
      <main className="flex-1 min-h-0 w-full px-[16px] py-[10px] flex items-stretch gap-[14px] overflow-hidden">
        {/* ==================== LEFT COLUMN: MARQUEE ARCH + 4-REEL SLOT MACHINE + LED TIMER + SWITCHER ==================== */}
        <section className="w-[468px] h-full flex flex-col justify-between shrink-0">
          {/* Golden-Red Bulb Marquee Arch + Play Golden Casino + Big Gold ABC */}
          <div className="h-[222px] w-full flex flex-col items-center justify-end relative">
            <div className="w-[348px] h-[212px] rounded-t-[175px] border-[7px] border-[#b91c1c] outline outline-[3px] outline-[#fde047] bg-gradient-to-b from-[#7f1d1d] via-[#450a0a] to-[#1c0408] shadow-[0_10px_28px_rgba(0,0,0,0.7),inset_0_0_24px_rgba(251,191,36,0.3)] flex flex-col items-center justify-between pt-2 pb-2.5 relative overflow-hidden">
              {/* Decorative Gold Marquee Rim Bulbs */}
              <div className="pointer-events-none absolute inset-x-3 top-2 flex justify-between opacity-90">
                {[0, 1, 2, 3, 4, 5, 6].map((b) => (
                  <span
                    key={b}
                    className="w-[8px] h-[8px] rounded-full bg-[#fef08a] shadow-[0_0_8px_#fde047]"
                  />
                ))}
              </div>

              <GoldenCasinoLogo compact className="w-[162px] h-[68px] mt-1 drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)]" />

              <div
                className="font-casino text-[54px] font-black tracking-[0.12em] leading-none text-transparent bg-clip-text bg-gradient-to-b from-[#fffbeb] via-[#fde047] to-[#b45309] drop-shadow-[0_4px_8px_rgba(0,0,0,0.95)]"
              >
                ABC
              </div>

              <div className="px-4 py-[3px] rounded-full bg-[#061433] border-[2px] border-[#38bdf8] font-led text-[13px] font-extrabold text-white tracking-wider shadow">
                {clockLabel}
              </div>
            </div>
          </div>

          {/* 4-REEL METALLIC SLOT MACHINE (A | B | C | JACKPOT) — Exact Photo 4 */}
          <div className="w-full flex flex-col gap-[8px]">
            <div className="w-full rounded-[14px] border-[4px] border-[#facc15] bg-gradient-to-b from-[#78350f] via-[#451a03] to-[#1c0a00] p-[8px] shadow-[0_10px_24px_rgba(0,0,0,0.7)]">
              {/* 4 Gold Header Tabs */}
              <div className="grid grid-cols-4 gap-[8px] mb-[6px]">
                {['A', 'B', 'C', 'JACKPOT'].map((hdr) => (
                  <div
                    key={hdr}
                    className="h-[24px] rounded-t-[6px] bg-gradient-to-b from-[#fef08a] via-[#f59e0b] to-[#b45309] border border-amber-100 flex items-center justify-center font-sans text-[14px] font-black text-[#450a0a] tracking-wider"
                  >
                    {hdr}
                  </div>
                ))}
              </div>

              {/* 4 Metallic Chrome Recessed Slot Drums */}
              <div className="grid grid-cols-4 gap-[8px]">
                {[
                  { label: `A${reelA}`, isJp: false },
                  { label: `B${reelB}`, isJp: false },
                  { label: `C${reelC}`, isJp: false },
                  { label: reelJp, isJp: true },
                ].map((reel, idx) => (
                  <div
                    key={idx}
                    className={`h-[96px] rounded-[8px] border-[3px] border-[#94a3b8] flex items-center justify-center shadow-[inset_0_14px_18px_rgba(0,0,0,0.35),inset_0_-14px_18px_rgba(0,0,0,0.35)] ${
                      isSpinning ? 'animate-pulse' : ''
                    }`}
                    style={{
                      background:
                        'linear-gradient(180deg, #cbd5e1 0%, #ffffff 22%, #f8fafc 50%, #ffffff 78%, #94a3b8 100%)',
                    }}
                  >
                    <span
                      className={`font-casino font-black leading-none tracking-tight ${
                        reel.isJp && reel.label !== 'n'
                          ? 'text-[44px] text-[#d97706]'
                          : 'text-[48px] text-[#dc2626]'
                      }`}
                      style={{ textShadow: '0 2px 3px rgba(0,0,0,0.22)' }}
                    >
                      {reel.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bright Lime-Green Result Mirror Bar (Exact Photo 4: A6 B7 C2 n) */}
            <div className="h-[52px] w-full rounded-[10px] border-[3px] border-[#0f172a] bg-gradient-to-b from-[#a3e635] via-[#4ade80] to-[#16a34a] px-6 flex items-center justify-around shadow-[inset_0_2px_4px_rgba(255,255,255,0.6),0_5px_12px_rgba(0,0,0,0.5)]">
              <span className="font-casino text-[30px] font-black text-[#052e16]">A{reelA}</span>
              <span className="font-casino text-[30px] font-black text-[#052e16]">B{reelB}</span>
              <span className="font-casino text-[30px] font-black text-[#052e16]">C{reelC}</span>
              <span className="font-casino text-[32px] font-black text-[#dc2626]">{reelJp}</span>
            </div>

            {/* Electric Cyan Status Pill */}
            <div className="h-[34px] w-full rounded-[8px] border-[2px] border-white/80 bg-gradient-to-b from-[#67e8f9] via-[#22d3ee] to-[#0891b2] px-4 flex items-center justify-center shadow-inner">
              <span className="font-sans text-[13px] font-black text-[#082f49] truncate">
                {isSpinning
                  ? 'Reels Spinning · Good Luck!'
                  : bettingLocked
                  ? 'No More Bets · Spin Starting'
                  : totalPlay > 0
                  ? `${selectedCount} spot${selectedCount > 1 ? 's' : ''} · ${totalPlay.toLocaleString()} pts ready · Press Print`
                  : `Select chip (${selectedChip}) & tap A0–C9 or row «`}
              </span>
            </div>
          </div>

          {/* LED TIMER (Black Screen, Glowing Green 03:43) + Play/Win & Draw Time/ID Pills */}
          <div className="h-[78px] w-full flex items-stretch gap-2.5">
            <div className="w-[186px] rounded-[10px] border-[3px] border-[#e2e8f0] bg-[#020617] px-2.5 py-1.5 flex items-center justify-between shadow-[inset_0_0_16px_rgba(34,197,94,0.22),0_4px_12px_rgba(0,0,0,0.65)]">
              <span
                className={`font-led text-[34px] font-black tracking-widest leading-none ${
                  secondsLeft <= 10 ? 'text-red-400' : 'text-[#4ade80]'
                }`}
                style={{ textShadow: '0 0 12px rgba(74, 222, 128, 0.7)' }}
              >
                {formatCountdown(secondsLeft)}
              </span>
              <button
                type="button"
                disabled={isSpinning}
                onClick={onTriggerInstantDraw}
                className="surface-gold-bar px-2 py-1 rounded-[5px] text-slate-950 font-arcade text-[12px] font-black flex items-center gap-0.5 disabled:opacity-45 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                SPIN
              </button>
            </div>

            <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-[6px]">
              <div className="rounded-full border-[2px] border-white bg-gradient-to-b from-[#2563eb] to-[#1e3a8a] px-3 flex items-center justify-between shadow">
                <span className="font-sans text-[13px] font-extrabold text-sky-200">Play</span>
                <span className="font-led text-[14px] font-black text-white">
                  {totalPlay.toLocaleString()}
                </span>
              </div>
              <div className="rounded-full border-[2px] border-white bg-gradient-to-b from-[#1e40af] to-[#0f172a] px-3 flex items-center justify-center font-led text-[13.5px] font-black text-amber-300 shadow">
                {drawTimeLabel}
              </div>
              <div className="rounded-full border-[2px] border-white bg-gradient-to-b from-[#22d3ee] to-[#0284c7] px-3 flex items-center justify-between shadow">
                <span className="font-sans text-[13px] font-extrabold text-slate-950">Win</span>
                <span className="font-led text-[14px] font-black text-slate-950">
                  {lastWinAmount.toLocaleString()}
                </span>
              </div>
              <div className="rounded-full border-[2px] border-white bg-gradient-to-b from-[#1e40af] to-[#0f172a] px-3 flex items-center justify-center font-led text-[13.5px] font-black text-white shadow">
                {drawId}
              </div>
            </div>
          </div>

          {/* Bottom Mini-Game Switcher Strip */}
          <div className="h-[46px] flex items-center justify-center rounded-[7px] bg-white/15 border border-sky-200/70 px-2">
            <MiniGameStrip active="LUCKY_ABC" onSelect={onSwitchScreen} size="xs" />
          </div>
        </section>

        {/* ==================== RIGHT COLUMN: HISTORY STRIP + 3x10 COLOR-CODED A/B/C BOARD + CHIPS + 6 BUTTONS ==================== */}
        <section className="flex-1 min-w-0 h-full flex flex-col justify-between">
          {/* TOP ROW: Play/Win Mini Box + 8-Column Draw History Strip (Exact Photo 4) */}
          <div className="h-[92px] w-full flex items-stretch gap-2">
            {/* Compact Play / Win Ratio Plaque */}
            <div className="w-[82px] shrink-0 rounded-[8px] border-[2px] border-white bg-gradient-to-b from-[#f8fafc] to-[#cbd5e1] overflow-hidden flex flex-col shadow">
              <div className="h-[26px] bg-gradient-to-b from-[#e2e8f0] to-[#94a3b8] grid grid-cols-2 items-center text-center text-[11px] font-black text-slate-900 border-b border-slate-400">
                <span>Play</span>
                <span>Win</span>
              </div>
              <div className="flex-1 grid grid-cols-2 items-center text-center font-led text-[14px] font-black">
                <span className="text-[#b91c1c]">{selectedChip}</span>
                <span className="text-[#0369a1]">{selectedChip * 9}</span>
              </div>
            </div>

            {/* 8-Column History Cards (Newest Emerald-Green, Older Crisp White) */}
            <div className="flex-1 grid grid-cols-8 gap-[5px]">
              {history.slice(0, 8).map((item, idx) => (
                <div
                  key={`${item.drawId}-${idx}`}
                  className={`rounded-[7px] border-[2px] overflow-hidden flex flex-col shadow ${
                    idx === 0
                      ? 'border-white bg-gradient-to-b from-[#4ade80] to-[#16a34a] text-[#052e16]'
                      : 'border-sky-200 bg-gradient-to-b from-[#f8fafc] to-[#dbeafe] text-slate-900'
                  }`}
                >
                  <div
                    className={`h-[24px] flex items-center justify-center font-led text-[10px] font-black border-b ${
                      idx === 0
                        ? 'bg-[#15803d] text-white border-emerald-200'
                        : 'bg-[#1e3a8a] text-white border-sky-300'
                    }`}
                  >
                    {item.drawTime}
                  </div>
                  <div className="grid grid-cols-3 text-center text-[10px] font-black pt-0.5 opacity-80">
                    <span>A</span>
                    <span>B</span>
                    <span>C</span>
                  </div>
                  <div className="flex-1 grid grid-cols-3 items-center text-center font-sans text-[19px] font-black leading-none pb-1">
                    <span>{item.a}</span>
                    <span>{item.b}</span>
                    <span>{item.c}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* DARK MAROON GOLD-BORDERED 3x10 COLOR-CODED A0-A9 / B0-B9 / C0-C9 BOARD (Exact Photo 4) */}
          <div className="h-[348px] w-full rounded-[14px] border-[4px] border-[#facc15] bg-gradient-to-b from-[#58111a] via-[#3b0710] to-[#230308] px-2.5 py-3 flex flex-col justify-between shadow-[0_10px_24px_rgba(0,0,0,0.65),inset_0_0_20px_rgba(0,0,0,0.7)]">
            {ROWS.map((row) => (
              <div key={row.key} className="h-[98px] flex items-stretch gap-[5px]">
                {/* Left Yellow Row Badge (A / B / C) */}
                <div className="w-[30px] shrink-0 flex items-center justify-center font-casino text-[26px] font-black text-[#fde047] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
                  {row.label}
                </div>

                {/* 10 Color-Coded Cells (A0..A9 / B0..B9 / C0..C9) */}
                <div className="flex-1 grid grid-cols-10 gap-[5px]">
                  {DIGITS.map((d) => {
                    const col = COLUMN_COLORS[d];
                    const stake = bets[row.key][d] || 0;
                    const isWin = !isSpinning && winByRow[row.key] === d;
                    return (
                      <button
                        key={`${row.label}${d}`}
                        type="button"
                        disabled={bettingLocked}
                        onClick={() => handleCellClick(row.key, d)}
                        onContextMenu={(e) => handleCellRightClick(e, row.key, d)}
                        className={`rounded-[7px] overflow-hidden border-[2px] flex flex-col transition-transform active:scale-95 cursor-pointer disabled:cursor-not-allowed shadow-[0_4px_8px_rgba(0,0,0,0.5)] ${
                          isWin
                            ? 'border-[#fef08a] ring-2 ring-amber-300 scale-[1.03] z-10'
                            : stake > 0
                            ? 'border-white'
                            : 'border-white/70 hover:brightness-110'
                        }`}
                      >
                        <div
                          className="flex-1 w-full flex items-center justify-center"
                          style={{
                            background: `linear-gradient(180deg, ${col.top} 0%, ${col.bot} 100%)`,
                          }}
                        >
                          <span className="font-casino text-[24px] font-black text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.75)]">
                            {row.label}
                            {d}
                          </span>
                        </div>
                        <div
                          className={`h-[30px] w-full flex items-center justify-center font-led text-[14px] font-black border-t border-slate-400 ${
                            stake > 0
                              ? 'bg-[#fef08a] text-[#b91c1c]'
                              : 'bg-white text-transparent'
                          }`}
                        >
                          {stake > 0 ? stake : '0'}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Right Orange « Row-ALL Button (Exact Photo 4) */}
                <button
                  type="button"
                  disabled={bettingLocked}
                  onClick={() => handleRowAll(row.key)}
                  title={`Bet all ${row.label}0–${row.label}9`}
                  className="w-[34px] shrink-0 rounded-[7px] bg-gradient-to-b from-[#fbbf24] via-[#f97316] to-[#c2410c] border-[2px] border-amber-100 text-white font-arcade text-[22px] font-black flex items-center justify-center hover:brightness-110 active:scale-95 shadow cursor-pointer disabled:opacity-50"
                >
                  «
                </button>
              </div>
            ))}
          </div>

          {/* GLOSSY SILVER-BLUE CHIP TRAY (11, 22, 55, 110, 550, 1100) */}
          <div className="h-[92px] w-full rounded-[14px] border-[3px] border-[#e2e8f0] bg-gradient-to-b from-[#e2e8f0] via-[#94a3b8] to-[#475569] px-7 flex items-center justify-between shadow-[0_8px_18px_rgba(0,0,0,0.55),inset_0_2px_4px_rgba(255,255,255,0.8)]">
            {LUCKY_ABC_CHIPS.map((val) => (
              <CasinoChip
                key={val}
                value={val}
                size="xl"
                selected={selectedChip === val}
                onClick={() => {
                  soundEngine.playChipClick();
                  setSelectedChip(val);
                }}
              />
            ))}
          </div>

          {/* BOTTOM 6 GLOSSY PILL ACTION BUTTONS (Report · Advance · Clear · Repeat · Double · Print) */}
          <div className="h-[64px] w-full grid grid-cols-6 gap-[10px]">
            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                onOpenReport();
              }}
              className="rounded-[12px] border-[2.5px] border-amber-100 bg-gradient-to-b from-[#fb923c] via-[#ea580c] to-[#9a3412] font-sans text-[20px] font-extrabold text-white shadow-[0_5px_0_#7c2d12,0_8px_14px_rgba(0,0,0,0.5)] hover:brightness-110 active:translate-y-[2px] cursor-pointer"
            >
              Report
            </button>
            <button
              type="button"
              disabled={totalPlay === 0}
              onClick={handleAdvance}
              className="rounded-[12px] border-[2.5px] border-amber-100 bg-gradient-to-b from-[#fb923c] via-[#ea580c] to-[#9a3412] font-sans text-[20px] font-extrabold text-white shadow-[0_5px_0_#7c2d12,0_8px_14px_rgba(0,0,0,0.5)] hover:brightness-110 active:translate-y-[2px] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              Advance
            </button>
            <button
              type="button"
              disabled={totalPlay === 0}
              onClick={handleClear}
              className="rounded-[12px] border-[2.5px] border-amber-100 bg-gradient-to-b from-[#fb923c] via-[#ea580c] to-[#9a3412] font-sans text-[20px] font-extrabold text-white shadow-[0_5px_0_#7c2d12,0_8px_14px_rgba(0,0,0,0.5)] hover:brightness-110 active:translate-y-[2px] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={bettingLocked}
              onClick={handleRepeat}
              className="rounded-[12px] border-[2.5px] border-amber-100 bg-gradient-to-b from-[#fb923c] via-[#ea580c] to-[#9a3412] font-sans text-[20px] font-extrabold text-white shadow-[0_5px_0_#7c2d12,0_8px_14px_rgba(0,0,0,0.5)] hover:brightness-110 active:translate-y-[2px] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              Repeat
            </button>
            <button
              type="button"
              disabled={bettingLocked || totalPlay === 0}
              onClick={handleDouble}
              className="rounded-[12px] border-[2.5px] border-amber-100 bg-gradient-to-b from-[#fb923c] via-[#ea580c] to-[#9a3412] font-sans text-[20px] font-extrabold text-white shadow-[0_5px_0_#7c2d12,0_8px_14px_rgba(0,0,0,0.5)] hover:brightness-110 active:translate-y-[2px] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              Double
            </button>
            <button
              type="button"
              disabled={bettingLocked || totalPlay === 0}
              onClick={handlePrint}
              className="rounded-[12px] border-[2.5px] border-emerald-100 bg-gradient-to-b from-[#4ade80] via-[#10b981] to-[#047857] font-sans text-[22px] font-black text-slate-950 shadow-[0_5px_0_#064e3b,0_8px_14px_rgba(0,0,0,0.5)] hover:brightness-110 active:translate-y-[2px] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              Print
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
