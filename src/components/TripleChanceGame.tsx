import React, { useEffect, useMemo, useState } from 'react';
import {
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
  TicketBetEntry,
  TripleChanceBets,
  TripleChanceHistoryItem,
} from '../types';
import {
  TRIPLE_CHANCE_CHIPS,
  formatCountdown,
  formatDateTimeStamp,
} from '../utils/gameLogic';
import {
  exitFullscreenMode,
  requestFullscreenLandscape,
  useViewportState,
} from '../utils/orientation';
import { soundEngine } from '../utils/sound';
import { CasinoChip, MiniGameStrip } from './CasinoLogo';
import { Wheel3DCanvas } from './Wheel3DCanvas';

const VELVET_BG = '/src/assets/images/triple_chance_velvet_bg_1797094597392.jpg';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const CENTURIES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const DOUBLE_RANDOM_COUNTS = [5, 10, 15, 20, 25, 50, 75];
const TRIPLE_RANDOM_COUNTS = [5, 10, 15, 20, 25, 50, 100];

const EMPTY_BETS: TripleChanceBets = {
  singles: {},
  doubles: {},
  triples: {},
};

interface TripleChanceGameProps {
  retailerCode: string;
  balance: number;
  drawId: number;
  drawTimeLabel: string;
  secondsLeft: number;
  isSpinning: boolean;
  winningTriple: [number, number, number];
  spinNonce: number;
  lastWinAmount: number;
  history: TripleChanceHistoryItem[];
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

export const TripleChanceGame: React.FC<TripleChanceGameProps> = ({
  retailerCode,
  balance,
  drawTimeLabel,
  secondsLeft,
  isSpinning,
  winningTriple,
  spinNonce,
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
  const [selectedChip, setSelectedChip] = useState<number>(10);
  const [activeCentury, setActiveCentury] = useState<number>(0);
  const [bets, setBets] = useState<TripleChanceBets>(EMPTY_BETS);
  const [lastBookedBets, setLastBookedBets] = useState<TripleChanceBets>(EMPTY_BETS);
  const [ticketInput, setTicketInput] = useState('');
  const [clockLabel, setClockLabel] = useState(() => formatDateTimeStamp(new Date()));
  const { isFullscreen } = useViewportState();

  useEffect(() => {
    const id = window.setInterval(() => setClockLabel(formatDateTimeStamp(new Date())), 1000);
    return () => window.clearInterval(id);
  }, []);

  const bettingLocked = isSpinning || secondsLeft <= 3;
  const [w1, w2, w3] = winningTriple;
  const shownTriple = `${w1}${w2}${w3}`;
  const shownDouble = `${w2}${w3}`;
  const shownSingle = w3;

  const totalPlay = useMemo(() => {
    const s = Object.values(bets.singles).reduce((a, b) => a + b, 0);
    const d = Object.values(bets.doubles).reduce((a, b) => a + b, 0);
    const t = Object.values(bets.triples).reduce((a, b) => a + b, 0);
    return s + d + t;
  }, [bets]);

  const centuryTotals = useMemo(() => {
    const counts: Record<number, number> = {};
    Object.entries(bets.triples).forEach(([k, v]) => {
      if (v > 0) {
        const c = Number(k[0]);
        counts[c] = (counts[c] || 0) + v;
      }
    });
    return counts;
  }, [bets.triples]);

  const serializeBets = (): TicketBetEntry[] => {
    const entries: TicketBetEntry[] = [];
    Object.entries(bets.singles).forEach(([k, amt]) => {
      if (amt > 0) entries.push({ kind: 'TC_SINGLE', value: k, label: `Single ${k}`, amount: amt });
    });
    Object.entries(bets.doubles).forEach(([k, amt]) => {
      if (amt > 0) entries.push({ kind: 'TC_DOUBLE', value: k, label: `Double ${k}`, amount: amt });
    });
    Object.entries(bets.triples).forEach(([k, amt]) => {
      if (amt > 0) entries.push({ kind: 'TC_TRIPLE', value: k, label: `Triple ${k}`, amount: amt });
    });
    return entries;
  };

  const addSingle = (d: number) => {
    if (bettingLocked) return;
    soundEngine.playChipClick();
    setBets((prev) => ({
      ...prev,
      singles: { ...prev.singles, [d]: (prev.singles[d] || 0) + selectedChip },
    }));
  };

  const removeSingle = (e: React.MouseEvent, d: number) => {
    e.preventDefault();
    if (bettingLocked) return;
    setBets((prev) => {
      if (!prev.singles[d]) return prev;
      const next = { ...prev.singles };
      delete next[d];
      soundEngine.playClear();
      return { ...prev, singles: next };
    });
  };

  const addDouble = (key: string) => {
    if (bettingLocked) return;
    soundEngine.playChipClick();
    setBets((prev) => ({
      ...prev,
      doubles: { ...prev.doubles, [key]: (prev.doubles[key] || 0) + selectedChip },
    }));
  };

  const removeDouble = (e: React.MouseEvent, key: string) => {
    e.preventDefault();
    if (bettingLocked) return;
    setBets((prev) => {
      if (!prev.doubles[key]) return prev;
      const next = { ...prev.doubles };
      delete next[key];
      soundEngine.playClear();
      return { ...prev, doubles: next };
    });
  };

  const addDoubleRow = (row: number) => {
    if (bettingLocked) return;
    soundEngine.playChipClick();
    setBets((prev) => {
      const next = { ...prev.doubles };
      DIGITS.forEach((col) => {
        const key = `${row}${col}`;
        next[key] = (next[key] || 0) + selectedChip;
      });
      return { ...prev, doubles: next };
    });
  };

  const addDoubleCol = (col: number) => {
    if (bettingLocked) return;
    soundEngine.playChipClick();
    setBets((prev) => {
      const next = { ...prev.doubles };
      DIGITS.forEach((row) => {
        const key = `${row}${col}`;
        next[key] = (next[key] || 0) + selectedChip;
      });
      return { ...prev, doubles: next };
    });
  };

  const pickRandomDoubles = (count: number) => {
    if (bettingLocked) return;
    soundEngine.playChipClick();
    const pool = Array.from({ length: 100 }, (_, i) => String(i).padStart(2, '0'));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = pool.slice(0, count);
    setBets((prev) => {
      const next = { ...prev.doubles };
      chosen.forEach((k) => {
        next[k] = (next[k] || 0) + selectedChip;
      });
      return { ...prev, doubles: next };
    });
  };

  const addTriple = (key: string) => {
    if (bettingLocked) return;
    soundEngine.playChipClick();
    setBets((prev) => ({
      ...prev,
      triples: { ...prev.triples, [key]: (prev.triples[key] || 0) + selectedChip },
    }));
  };

  const removeTriple = (e: React.MouseEvent, key: string) => {
    e.preventDefault();
    if (bettingLocked) return;
    setBets((prev) => {
      if (!prev.triples[key]) return prev;
      const next = { ...prev.triples };
      delete next[key];
      soundEngine.playClear();
      return { ...prev, triples: next };
    });
  };

  const addTripleRow = (row: number) => {
    if (bettingLocked) return;
    soundEngine.playChipClick();
    setBets((prev) => {
      const next = { ...prev.triples };
      DIGITS.forEach((col) => {
        const key = `${activeCentury}${row}${col}`;
        next[key] = (next[key] || 0) + selectedChip;
      });
      return { ...prev, triples: next };
    });
  };

  const addTripleCol = (col: number) => {
    if (bettingLocked) return;
    soundEngine.playChipClick();
    setBets((prev) => {
      const next = { ...prev.triples };
      DIGITS.forEach((row) => {
        const key = `${activeCentury}${row}${col}`;
        next[key] = (next[key] || 0) + selectedChip;
      });
      return { ...prev, triples: next };
    });
  };

  const pickRandomTriples = (count: number) => {
    if (bettingLocked) return;
    soundEngine.playChipClick();
    const pool = Array.from({ length: 100 }, (_, i) => `${activeCentury}${String(i).padStart(2, '0')}`);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosen = pool.slice(0, Math.min(count, pool.length));
    setBets((prev) => {
      const next = { ...prev.triples };
      chosen.forEach((k) => {
        next[k] = (next[k] || 0) + selectedChip;
      });
      return { ...prev, triples: next };
    });
  };

  const handleClear = () => {
    if (totalPlay === 0) return;
    soundEngine.playClear();
    setBets(EMPTY_BETS);
  };

  const handleDoubleUp = () => {
    if (bettingLocked || totalPlay === 0) return;
    soundEngine.playButtonClick();
    setBets((prev) => {
      const nextSingles: Record<number, number> = {};
      Object.entries(prev.singles).forEach(([k, v]) => {
        nextSingles[Number(k)] = v * 2;
      });
      const nextDoubles: Record<string, number> = {};
      Object.entries(prev.doubles).forEach(([k, v]) => {
        nextDoubles[k] = v * 2;
      });
      const nextTriples: Record<string, number> = {};
      Object.entries(prev.triples).forEach(([k, v]) => {
        nextTriples[k] = v * 2;
      });
      return {
        singles: nextSingles,
        doubles: nextDoubles,
        triples: nextTriples,
      };
    });
  };

  const handleRepeat = () => {
    if (bettingLocked) return;
    const hasLast =
      Object.keys(lastBookedBets.singles).length > 0 ||
      Object.keys(lastBookedBets.doubles).length > 0 ||
      Object.keys(lastBookedBets.triples).length > 0;
    if (!hasLast) return;
    soundEngine.playButtonClick();
    setBets({
      singles: { ...lastBookedBets.singles },
      doubles: { ...lastBookedBets.doubles },
      triples: { ...lastBookedBets.triples },
    });
  };

  const handlePrintBet = () => {
    if (bettingLocked || totalPlay === 0) return;
    const entries = serializeBets();
    const ok = onPlaceBet(entries, totalPlay);
    if (ok) {
      setLastBookedBets({
        singles: { ...bets.singles },
        doubles: { ...bets.doubles },
        triples: { ...bets.triples },
      });
      setBets(EMPTY_BETS);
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

  return (
    <div className="w-[1280px] h-[720px] relative flex flex-col overflow-hidden select-none text-white bg-[#2c0309]">
      {/* Nano Banana Royal Crimson Velvet Curtain Backdrop */}
      <img
        src={VELVET_BG}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(68, 4, 15, 0.25) 0%, rgba(28, 2, 7, 0.62) 70%, rgba(12, 1, 4, 0.85) 100%)',
        }}
      />

      {/* TOP TERMINAL HEADER BAR (Exact Photo 2) */}
      <header className="relative z-20 h-[38px] shrink-0 w-full bg-gradient-to-b from-[#2c1518] via-[#1a080c] to-[#0c0204] border-b border-amber-500/70 px-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchScreen('LOBBY')}
            className="h-[24px] px-3 rounded-[4px] bg-[#2a1d1f] hover:bg-[#3f2a2d] border border-amber-500/40 text-amber-200 font-sans text-[11px] font-bold tracking-wider cursor-pointer"
          >
            LOBBY
          </button>

          <div className="h-[26px] min-w-[144px] px-3 rounded-t-[6px] bg-gradient-to-b from-[#dc2626] via-[#991b1b] to-[#58080e] border border-amber-400/80 flex items-center justify-between shadow-inner">
            <span className="font-sans text-[12px] font-extrabold text-amber-100">
              Triple Chance
            </span>
            <button
              type="button"
              onClick={() => onSwitchScreen('LOBBY')}
              aria-label="Return to Lobby"
              className="ml-2 w-4 h-4 rounded-[2px] bg-black/50 text-white flex items-center justify-center hover:bg-black/80 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Center Ticket Input + CLAIM + Welcome */}
        <div className="flex items-center gap-2.5">
          <form onSubmit={handleClaimSubmit} className="flex items-center gap-1.5">
            <input
              type="text"
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              placeholder="Enter Ticket"
              className="w-[152px] h-[25px] px-2.5 rounded-[5px] bg-white text-slate-900 placeholder:text-slate-400 text-[12px] font-bold italic focus:outline-none ring-1 ring-amber-300"
            />
            <button
              type="submit"
              className="h-[25px] px-5 rounded-[5px] bg-gradient-to-b from-[#2b1014] to-[#0c0204] hover:from-[#45141c] border border-amber-400/80 text-amber-100 font-sans text-[12px] font-extrabold tracking-widest cursor-pointer"
            >
              CLAIM
            </button>
          </form>

          <span className="font-sans text-[13px] font-bold text-amber-100 whitespace-nowrap">
            Welcome, {retailerCode}
          </span>
        </div>

        {/* Right Points Balance + System Controls */}
        <div className="flex items-center gap-2">
          <div className="h-[26px] flex items-center rounded-[5px] overflow-hidden border border-amber-400/90 bg-black shadow">
            <span className="px-2 text-[10px] font-extrabold text-amber-200 tracking-wide">
              POINTS BALANCE
            </span>
            <span className="h-full px-3 flex items-center bg-gradient-to-b from-[#fde047] via-[#f59e0b] to-[#b45309] text-slate-950 font-led text-[14px] font-black">
              {balance.toLocaleString()}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            className="w-[24px] h-[24px] rounded-[4px] bg-gradient-to-b from-[#fb923c] to-[#b91c1c] border border-amber-200 flex items-center justify-center text-white cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Toggle Sound"
            className="w-[24px] h-[24px] rounded-[4px] bg-gradient-to-b from-[#fde047] to-[#ca8a04] border border-amber-100 flex items-center justify-center text-slate-950 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label="Toggle Fullscreen"
            className="w-[24px] h-[24px] rounded-[4px] bg-gradient-to-b from-[#4ade80] to-[#15803d] border border-emerald-200 flex items-center justify-center text-white cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Logout"
            className="w-[24px] h-[24px] rounded-[4px] bg-gradient-to-b from-[#f87171] to-[#b91c1c] border border-red-200 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5 stroke-[3]" />
          </button>
        </div>
      </header>

      {/* MAIN 3-COLUMN STAGE (Exact Photo 2: LEFT DOUBLES · CENTER 3-RING WHEEL & SINGLES · RIGHT TRIPLES & BUTTONS) */}
      <main className="relative z-10 flex-1 min-h-0 w-full px-[12px] py-[7px] flex items-stretch gap-[10px] overflow-hidden">
        {/* ==================== LEFT COLUMN: DOUBLES 00-99 + RANDOM PICK + GOLDEN HISTORY + SWITCHER ==================== */}
        <section className="w-[412px] h-full flex flex-col justify-between shrink-0">
          {/* Current Time + DOUBLES Title */}
          <div className="h-[24px] flex items-center justify-between px-1">
            <span className="font-sans text-[11px] font-bold text-amber-200/95">
              Current Time: <span className="font-led text-white">{clockLabel}</span>
            </span>
            <span className="px-3 py-[1px] rounded-t-[6px] bg-gradient-to-b from-[#fde047] to-[#b45309] border border-amber-200 font-arcade text-[15px] font-black tracking-widest text-[#2b0903]">
              DOUBLES
            </span>
          </div>

          {/* Ornate Gold-Framed 10x10 DOUBLES (00-99) Grid with Left & Bottom Quick-Fill */}
          <div className="h-[374px] w-full rounded-[10px] border-[3px] border-[#facc15] bg-[#450712]/90 p-[5px] shadow-[0_6px_18px_rgba(0,0,0,0.7),inset_0_0_12px_rgba(250,204,21,0.3)] flex flex-col">
            <div className="flex-1 grid grid-cols-[16px_repeat(10,1fr)] grid-rows-[repeat(10,1fr)_16px] gap-[2.5px]">
              {DIGITS.map((row) => (
                <React.Fragment key={`dr-${row}`}>
                  <button
                    type="button"
                    disabled={bettingLocked}
                    onClick={() => addDoubleRow(row)}
                    title={`Bet Double Row ${row}0-${row}9`}
                    className="rounded-[2px] bg-gradient-to-b from-[#38bdf8] to-[#0369a1] hover:brightness-115 border border-sky-200/80 text-[8px] font-black text-white flex items-center justify-center cursor-pointer disabled:opacity-50"
                  >
                    »
                  </button>
                  {DIGITS.map((col) => {
                    const key = `${row}${col}`;
                    const isEven = (row + col) % 2 === 0;
                    const stake = bets.doubles[key] || 0;
                    const isWin = !isSpinning && shownDouble === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={bettingLocked}
                        onClick={() => addDouble(key)}
                        onContextMenu={(e) => removeDouble(e, key)}
                        className={`rounded-[3px] border flex items-center justify-center leading-none transition-transform active:scale-95 cursor-pointer disabled:cursor-not-allowed ${
                          isWin
                            ? 'bg-[#ef4444] border-[#fef08a] text-white ring-2 ring-amber-300 z-10'
                            : stake > 0
                            ? 'bg-[#fef08a] border-[#b45309] text-[#b91c1c]'
                            : isEven
                            ? 'bg-[#4ade80] hover:bg-[#86efac] border-[#166534] text-[#052e16]'
                            : 'bg-[#e9d5ff] hover:bg-[#f3e8ff] border-[#6b21a8] text-[#1e1b4b]'
                        }`}
                      >
                        {stake > 0 ? (
                          <div className="flex flex-col items-center leading-none">
                            <span className="text-[8.5px] font-bold text-slate-800">{key}</span>
                            <span className="font-led text-[10px] font-black text-red-700">
                              {stake}
                            </span>
                          </div>
                        ) : (
                          <span className="font-sans text-[13.5px] font-black">{key}</span>
                        )}
                      </button>
                    );
                  })}
                </React.Fragment>
              ))}

              {/* Bottom column selectors */}
              <div />
              {DIGITS.map((col) => (
                <button
                  key={`dc-${col}`}
                  type="button"
                  disabled={bettingLocked}
                  onClick={() => addDoubleCol(col)}
                  title={`Bet Double Col *${col}`}
                  className="rounded-[2px] bg-gradient-to-r from-[#38bdf8] to-[#0284c7] hover:brightness-115 border border-sky-200/80 text-[8px] font-black text-white flex items-center justify-center cursor-pointer disabled:opacity-50"
                >
                  ▲
                </button>
              ))}
            </div>
          </div>

          {/* RANDOM PICK Strip (5, 10, 15, 20, 25, 50, 75) */}
          <div className="h-[34px] rounded-[7px] border-[2px] border-[#facc15] bg-gradient-to-r from-[#fff7ed] via-[#fef3c7] to-[#fde68a] px-2 flex items-center justify-between shadow">
            <div className="flex items-center gap-[5px]">
              {DOUBLE_RANDOM_COUNTS.map((cnt) => (
                <button
                  key={`rd-${cnt}`}
                  type="button"
                  disabled={bettingLocked}
                  onClick={() => pickRandomDoubles(cnt)}
                  className="w-[26px] h-[26px] rounded-full bg-gradient-to-b from-[#ffffff] via-[#e2e8f0] to-[#94a3b8] border-[2px] border-[#dc2626] text-[#991b1b] font-arcade text-[12px] font-black flex items-center justify-center hover:scale-110 active:scale-95 shadow cursor-pointer disabled:opacity-50"
                >
                  {cnt}
                </button>
              ))}
            </div>
            <span className="font-sans text-[11px] font-black tracking-wide text-[#7f1d1d]">
              RANDOM PICK
            </span>
          </div>

          {/* GOLDEN 5-COLUMN HISTORY TABLE (Draw Time / Triple / Double / Single) */}
          <div className="h-[116px] rounded-[9px] border-[2.5px] border-[#facc15] bg-gradient-to-b from-[#fef08a] via-[#f59e0b] to-[#b45309] p-[4px] shadow-[0_6px_14px_rgba(0,0,0,0.65)]">
            <div className="w-full h-full rounded-[6px] bg-gradient-to-b from-[#fef9c3] via-[#fde047] to-[#facc15] px-1.5 py-1 grid grid-cols-[62px_repeat(5,1fr)] items-center text-center text-[#1e1b4b]">
              {/* Draw Time Row */}
              <div className="text-left font-sans text-[10.5px] font-black text-[#7f1d1d]">
                Draw Time
              </div>
              {history.slice(0, 5).map((h, i) => (
                <div
                  key={`t-${h.drawId}`}
                  className={`font-led text-[9px] font-extrabold leading-tight py-[2px] ${
                    i === 0 ? 'bg-[#16a34a] text-white rounded-t-[3px]' : 'text-[#451a03]'
                  }`}
                >
                  {h.drawTime}
                </div>
              ))}

              {/* Triple Row */}
              <div className="text-left font-sans text-[11px] font-black text-[#7f1d1d]">
                Triple
              </div>
              {history.slice(0, 5).map((h, i) => (
                <div
                  key={`tr-${h.drawId}`}
                  className={`font-sans text-[15px] font-black leading-tight ${
                    i === 0 ? 'bg-[#16a34a] text-white' : 'text-[#0c4a6e]'
                  }`}
                >
                  {h.triple}
                </div>
              ))}

              {/* Double Row */}
              <div className="text-left font-sans text-[11px] font-black text-[#7f1d1d]">
                Double
              </div>
              {history.slice(0, 5).map((h, i) => (
                <div
                  key={`db-${h.drawId}`}
                  className={`font-sans text-[15px] font-black leading-tight ${
                    i === 0 ? 'bg-[#16a34a] text-white' : 'text-[#1e3a8a]'
                  }`}
                >
                  {h.doubleNum}
                </div>
              ))}

              {/* Single Row */}
              <div className="text-left font-sans text-[11px] font-black text-[#7f1d1d]">
                Single
              </div>
              {history.slice(0, 5).map((h, i) => (
                <div
                  key={`sg-${h.drawId}`}
                  className={`font-sans text-[15px] font-black leading-tight ${
                    i === 0 ? 'bg-[#16a34a] text-white rounded-b-[3px]' : 'text-[#7f1d1d]'
                  }`}
                >
                  {h.singleNum}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Mini-Game Switcher */}
          <div className="h-[46px] flex items-center justify-center bg-black/45 rounded-[7px] border border-amber-500/50 px-1.5">
            <MiniGameStrip active="TRIPLE_CHANCE" onSelect={onSwitchScreen} size="xs" />
          </div>
        </section>

        {/* ==================== CENTER COLUMN: TIMER + 3-RING 3D WHEEL + SINGLES + CHIPS + PLAY/WIN ==================== */}
        <section className="w-[426px] h-full flex flex-col items-center justify-between shrink-0">
          {/* Seconds Left + Glowing Green Countdown + Instant SPIN */}
          <div className="w-full h-[58px] flex items-center justify-center relative">
            <div className="text-center">
              <div className="font-sans text-[14px] font-extrabold text-amber-200 tracking-wider leading-none">
                Seconds Left
              </div>
              <div
                className={`font-led text-[38px] font-black leading-none mt-[2px] ${
                  secondsLeft <= 10 ? 'text-red-400' : 'text-[#4ade80]'
                }`}
                style={{
                  textShadow: '0 0 14px rgba(74, 222, 128, 0.65), 0 3px 4px rgba(0,0,0,0.85)',
                }}
              >
                {formatCountdown(secondsLeft)}
              </div>
            </div>

            <button
              type="button"
              disabled={isSpinning}
              onClick={onTriggerInstantDraw}
              className="absolute right-1 top-2 surface-gold-bar px-2.5 py-1 rounded-[5px] border border-amber-100 text-slate-950 font-arcade text-[13px] font-black tracking-wider flex items-center gap-1 disabled:opacity-45 cursor-pointer shadow-lg"
            >
              <Play className="w-3 h-3 fill-current" />
              SPIN
            </button>
          </div>

          {/* HERO 3-RING CONCENTRIC 3D WHEEL (Outer Red · Middle Green · Inner Lavender · Fiery Center 799) */}
          <div className="w-[366px] h-[366px] relative flex items-center justify-center">
            {/* Ornate Golden Halo Ring */}
            <div
              className="pointer-events-none absolute inset-[8px] rounded-full border-[3px] border-amber-300/80 shadow-[0_0_32px_rgba(251,191,36,0.45)]"
            />
            <Wheel3DCanvas
              mode="TRIPLE_CHANCE"
              isSpinning={isSpinning}
              spinNonce={spinNonce}
              winningTriple={winningTriple}
              className="w-[362px] h-[362px]"
            />
          </div>

          {/* SINGLES (0–9) Row (Alternating White & Electric Cyan — Exact Photo 2) */}
          <div className="w-full flex flex-col items-center gap-[3px]">
            <div className="px-4 py-[1px] rounded-t-[6px] bg-gradient-to-b from-[#1e293b] to-[#0f172a] border border-amber-400 font-arcade text-[13px] font-black tracking-widest text-amber-300">
              SINGLES (9X)
            </div>
            <div className="w-full h-[54px] rounded-[8px] border-[2.5px] border-[#facc15] bg-[#3b0712] p-[4px] grid grid-cols-10 gap-[3px] shadow-lg">
              {DIGITS.map((d) => {
                const stake = bets.singles[d] || 0;
                const isWin = !isSpinning && shownSingle === d;
                const isOdd = d % 2 === 1;
                return (
                  <button
                    key={`sg-${d}`}
                    type="button"
                    disabled={bettingLocked}
                    onClick={() => addSingle(d)}
                    onContextMenu={(e) => removeSingle(e, d)}
                    className={`rounded-[5px] border flex flex-col items-center justify-center leading-none transition-transform active:scale-95 cursor-pointer disabled:cursor-not-allowed ${
                      isWin
                        ? 'bg-[#ef4444] border-[#fef08a] text-white ring-2 ring-amber-300'
                        : stake > 0
                        ? 'bg-[#fef08a] border-[#b45309] text-[#b91c1c]'
                        : isOdd
                        ? 'bg-[#67e8f9] hover:bg-[#a5f3fc] border-[#0284c7] text-[#082f49]'
                        : 'bg-[#f8fafc] hover:bg-[#e2e8f0] border-[#475569] text-[#0f172a]'
                    }`}
                  >
                    <span className="font-sans text-[17px] font-black">{d}</span>
                    {stake > 0 && (
                      <span className="font-led text-[9.5px] font-black text-red-700 mt-[1px]">
                        {stake}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ornate Gold-Framed Royal-Blue Chip Tray (1, 10, 20, 50, 100, 500, 1000) */}
          <div className="w-full h-[56px] rounded-[10px] border-[3px] border-[#facc15] bg-gradient-to-b from-[#1e40af] via-[#172554] to-[#0f172a] px-3 flex items-center justify-between shadow-[0_6px_16px_rgba(0,0,0,0.75)]">
            {TRIPLE_CHANCE_CHIPS.map((val) => (
              <CasinoChip
                key={val}
                value={val}
                size="sm"
                selected={selectedChip === val}
                onClick={() => {
                  soundEngine.playChipClick();
                  setSelectedChip(val);
                }}
              />
            ))}
          </div>

          {/* Royal-Blue PLAY : 0 / WIN 0 Bottom Bar (Exact Photo 2) */}
          <div className="w-full h-[38px] rounded-[8px] border-[2.5px] border-[#facc15] bg-gradient-to-b from-[#1d4ed8] via-[#1e3a8a] to-[#172554] px-6 flex items-center justify-around shadow-lg">
            <div className="flex items-center gap-2">
              <span className="font-sans text-[17px] font-black tracking-wider text-[#67e8f9]">
                PLAY :
              </span>
              <span className="font-led text-[20px] font-black text-white">
                {totalPlay.toLocaleString()}
              </span>
            </div>
            <div className="w-[2px] h-[22px] bg-amber-400/50" />
            <div className="flex items-center gap-2">
              <span className="font-sans text-[17px] font-black tracking-wider text-[#67e8f9]">
                WIN :
              </span>
              <span className="font-led text-[20px] font-black text-amber-300">
                {lastWinAmount.toLocaleString()}
              </span>
            </div>
          </div>
        </section>

        {/* ==================== RIGHT COLUMN: TRIPLES 000-999 + CENTURY TABS + RANDOM PICK + 2x3 BUTTONS ==================== */}
        <section className="flex-1 min-w-0 h-full flex flex-col justify-between">
          {/* TRIPLES Title + Draw Time */}
          <div className="h-[24px] flex items-center justify-between px-1">
            <span className="px-3 py-[1px] rounded-t-[6px] bg-gradient-to-b from-[#fde047] to-[#b45309] border border-amber-200 font-arcade text-[15px] font-black tracking-widest text-[#2b0903]">
              TRIPLES (900X)
            </span>
            <span className="font-sans text-[13px] font-extrabold text-amber-200">
              Draw Time <span className="font-led text-emerald-300">{drawTimeLabel}</span>
            </span>
          </div>

          {/* 10 Century Tabs (000, 100, 200 ... 900) */}
          <div className="h-[26px] grid grid-cols-10 gap-[3px]">
            {CENTURIES.map((c) => {
              const isSelected = activeCentury === c;
              const hasBets = (centuryTotals[c] || 0) > 0;
              return (
                <button
                  key={`cent-${c}`}
                  type="button"
                  onClick={() => {
                    soundEngine.playButtonClick();
                    setActiveCentury(c);
                  }}
                  className={`relative rounded-t-[5px] border font-led text-[12px] font-black transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-gradient-to-b from-[#fef08a] to-[#f59e0b] border-white text-slate-950 shadow-[0_0_10px_rgba(250,204,21,0.8)]'
                      : 'bg-gradient-to-b from-[#7f1d1d] to-[#450a0a] border-amber-500/70 text-amber-200 hover:brightness-125'
                  }`}
                >
                  {c}00
                  {hasBets && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 border border-slate-950" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Ornate Gold-Framed 10x10 TRIPLES Matrix (for active century) */}
          <div className="h-[346px] w-full rounded-[10px] border-[3px] border-[#facc15] bg-[#450712]/90 p-[5px] shadow-[0_6px_18px_rgba(0,0,0,0.7),inset_0_0_12px_rgba(250,204,21,0.3)] flex flex-col">
            <div className="flex-1 grid grid-cols-[repeat(10,1fr)_16px] grid-rows-[repeat(10,1fr)_16px] gap-[2.5px]">
              {DIGITS.map((row) => (
                <React.Fragment key={`tr-${row}`}>
                  {DIGITS.map((col) => {
                    const key = `${activeCentury}${row}${col}`;
                    const isEven = (row + col) % 2 === 0;
                    const stake = bets.triples[key] || 0;
                    const isWin = !isSpinning && shownTriple === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={bettingLocked}
                        onClick={() => addTriple(key)}
                        onContextMenu={(e) => removeTriple(e, key)}
                        className={`rounded-[3px] border flex items-center justify-center leading-none transition-transform active:scale-95 cursor-pointer disabled:cursor-not-allowed ${
                          isWin
                            ? 'bg-[#ef4444] border-[#fef08a] text-white ring-2 ring-amber-300 z-10'
                            : stake > 0
                            ? 'bg-[#fef08a] border-[#b45309] text-[#b91c1c]'
                            : isEven
                            ? 'bg-[#4ade80] hover:bg-[#86efac] border-[#166534] text-[#052e16]'
                            : 'bg-[#e9d5ff] hover:bg-[#f3e8ff] border-[#6b21a8] text-[#1e1b4b]'
                        }`}
                      >
                        {stake > 0 ? (
                          <div className="flex flex-col items-center leading-none">
                            <span className="text-[8px] font-bold text-slate-800">{key}</span>
                            <span className="font-led text-[9.5px] font-black text-red-700">
                              {stake}
                            </span>
                          </div>
                        ) : (
                          <span className="font-sans text-[12px] font-black">{key}</span>
                        )}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={bettingLocked}
                    onClick={() => addTripleRow(row)}
                    title={`Bet Triple Row ${activeCentury}${row}0-${activeCentury}${row}9`}
                    className="rounded-[2px] bg-gradient-to-b from-[#38bdf8] to-[#0369a1] hover:brightness-115 border border-sky-200/80 text-[8px] font-black text-white flex items-center justify-center cursor-pointer disabled:opacity-50"
                  >
                    «
                  </button>
                </React.Fragment>
              ))}

              {DIGITS.map((col) => (
                <button
                  key={`tc-${col}`}
                  type="button"
                  disabled={bettingLocked}
                  onClick={() => addTripleCol(col)}
                  title={`Bet Triple Col ${activeCentury}*${col}`}
                  className="rounded-[2px] bg-gradient-to-r from-[#38bdf8] to-[#0284c7] hover:brightness-115 border border-sky-200/80 text-[8px] font-black text-white flex items-center justify-center cursor-pointer disabled:opacity-50"
                >
                  ▲
                </button>
              ))}
              <div />
            </div>
          </div>

          {/* RANDOM PICK Strip (5, 10, 15, 20, 25, 50, 100) */}
          <div className="h-[34px] rounded-[7px] border-[2px] border-[#facc15] bg-gradient-to-r from-[#fff7ed] via-[#fef3c7] to-[#fde68a] px-2 flex items-center justify-between shadow">
            <span className="font-sans text-[11px] font-black tracking-wide text-[#7f1d1d]">
              RANDOM PICK
            </span>
            <div className="flex items-center gap-[5px]">
              {TRIPLE_RANDOM_COUNTS.map((cnt) => (
                <button
                  key={`rt-${cnt}`}
                  type="button"
                  disabled={bettingLocked}
                  onClick={() => pickRandomTriples(cnt)}
                  className="w-[26px] h-[26px] rounded-full bg-gradient-to-b from-[#ffffff] via-[#e2e8f0] to-[#94a3b8] border-[2px] border-[#dc2626] text-[#991b1b] font-arcade text-[11px] font-black flex items-center justify-center hover:scale-110 active:scale-95 shadow cursor-pointer disabled:opacity-50"
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          {/* Golden!!! Branding + 2x3 Bright Gold-Bordered Arcade Buttons (Exact Photo 2) */}
          <div className="h-[164px] flex flex-col justify-between">
            <div className="flex items-center justify-between px-1">
              <span className="font-casino text-[22px] font-black italic text-transparent bg-clip-text bg-gradient-to-b from-[#fef08a] via-[#f59e0b] to-[#ef4444] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                Golden!!!
              </span>
              <span className="text-[11px] font-bold text-amber-200/90">
                Last Result: <span className="font-led text-emerald-300 font-black">{shownTriple}</span>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-[8px] flex-1 pt-1">
              <button
                type="button"
                disabled={bettingLocked}
                onClick={handleRepeat}
                className="tc-btn-gold rounded-[9px] font-arcade text-[22px] font-black tracking-wider text-[#0f172a] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                REPEAT
              </button>
              <button
                type="button"
                disabled={bettingLocked || totalPlay === 0}
                onClick={handleDoubleUp}
                className="tc-btn-gold rounded-[9px] font-arcade text-[22px] font-black tracking-wider text-[#0f172a] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                DOUBLE
              </button>
              <button
                type="button"
                disabled={bettingLocked || totalPlay === 0}
                onClick={handlePrintBet}
                className="tc-btn-green rounded-[9px] font-arcade text-[24px] font-black tracking-wider text-[#052e16] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                PRINT
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonClick();
                  onOpenReport();
                }}
                className="tc-btn-gold rounded-[9px] font-arcade text-[22px] font-black tracking-wider text-[#0f172a] cursor-pointer"
              >
                REPORT
              </button>
              <button
                type="button"
                disabled={totalPlay === 0}
                onClick={handleAdvance}
                className="tc-btn-green rounded-[9px] font-arcade text-[22px] font-black tracking-wider text-[#052e16] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                ADVANCE
              </button>
              <button
                type="button"
                disabled={totalPlay === 0}
                onClick={handleClear}
                className="tc-btn-green rounded-[9px] font-arcade text-[22px] font-black tracking-wider text-[#052e16] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                CLEAR
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
