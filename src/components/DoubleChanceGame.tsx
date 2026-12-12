import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUp,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ActiveScreen,
  DoubleChanceBets,
  DoubleChanceHistoryItem,
  TicketBetEntry,
} from '../types';
import {
  DOUBLE_CHANCE_CHIPS,
  formatCountdown,
  formatDateTimeStamp,
  getFamilyNumbers,
} from '../utils/gameLogic';
import {
  exitFullscreenMode,
  requestFullscreenLandscape,
  useViewportState,
} from '../utils/orientation';
import { soundEngine } from '../utils/sound';
import { CasinoChip, MiniGameStrip } from './CasinoLogo';
import { Wheel3DCanvas } from './Wheel3DCanvas';

interface DoubleChanceGameProps {
  retailerCode: string;
  balance: number;
  drawId: number;
  drawTimeLabel: string;
  secondsLeft: number;
  isSpinning: boolean;
  winningAndar: number;
  winningBahar: number;
  spinNonce: number;
  lastWinAmount: number;
  history: DoubleChanceHistoryItem[];
  soundEnabled: boolean;
  onPlaceBet: (bets: TicketBetEntry[], totalPlay: number) => boolean;
  onOpenAdvance: (bets: TicketBetEntry[], totalPlay: number) => void;
  onClaimTicket: (ticketNo: string) => void;
  onSwitchScreen: (screen: ActiveScreen) => void;
  onToggleSound: () => void;
  onOpenReport: () => void;
  onOpenSettings: () => void;
  onTriggerInstantDraw: () => void;
  onLogout: () => void;
}

const EMPTY_DC_BETS: DoubleChanceBets = {
  jodi: {},
  andar: {},
  bahar: {},
};

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export const DoubleChanceGame: React.FC<DoubleChanceGameProps> = ({
  retailerCode,
  balance,
  drawId,
  drawTimeLabel,
  secondsLeft,
  isSpinning,
  winningAndar,
  winningBahar,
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
  const [selectedChip, setSelectedChip] = useState<number>(2);
  const [familyMode, setFamilyMode] = useState<boolean>(false);
  const [bets, setBets] = useState<DoubleChanceBets>(EMPTY_DC_BETS);
  const [lastBookedBets, setLastBookedBets] = useState<DoubleChanceBets>(EMPTY_DC_BETS);
  const [ticketInput, setTicketInput] = useState('');
  const [clockLabel, setClockLabel] = useState(() => formatDateTimeStamp(new Date()));
  const { isFullscreen } = useViewportState();

  const bettingLocked = isSpinning || secondsLeft <= 4;
  const shownJodi = `${winningAndar}${winningBahar}`;

  useEffect(() => {
    const id = window.setInterval(() => {
      setClockLabel(formatDateTimeStamp(new Date()));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const totalPlay = useMemo(() => {
    const jodiSum = Object.values(bets.jodi).reduce((a, b) => a + b, 0);
    const andarSum = Object.values(bets.andar).reduce((a, b) => a + b, 0);
    const baharSum = Object.values(bets.bahar).reduce((a, b) => a + b, 0);
    return jodiSum + andarSum + baharSum;
  }, [bets]);

  const handleJodiClick = (jodiKey: string) => {
    if (bettingLocked) {
      soundEngine.playError();
      return;
    }
    soundEngine.playChipClick();
    const targets = familyMode ? getFamilyNumbers(jodiKey) : [jodiKey];
    setBets((prev) => {
      const nextJodi = { ...prev.jodi };
      for (const k of targets) {
        nextJodi[k] = (nextJodi[k] || 0) + selectedChip;
      }
      return { ...prev, jodi: nextJodi };
    });
  };

  const handleJodiRightClick = (e: React.MouseEvent, jodiKey: string) => {
    e.preventDefault();
    if (bettingLocked) return;
    setBets((prev) => {
      const cur = prev.jodi[jodiKey] || 0;
      if (cur <= 0) return prev;
      soundEngine.playButtonClick();
      const nextJodi = { ...prev.jodi };
      const rem = cur - selectedChip;
      if (rem <= 0) delete nextJodi[jodiKey];
      else nextJodi[jodiKey] = rem;
      return { ...prev, jodi: nextJodi };
    });
  };

  const handleRowAll = (row: number) => {
    if (bettingLocked) {
      soundEngine.playError();
      return;
    }
    soundEngine.playChipClick();
    setBets((prev) => {
      const nextJodi = { ...prev.jodi };
      for (let col = 0; col <= 9; col++) {
        const key = `${row}${col}`;
        nextJodi[key] = (nextJodi[key] || 0) + selectedChip;
      }
      return { ...prev, jodi: nextJodi };
    });
  };

  const handleColAll = (col: number) => {
    if (bettingLocked) {
      soundEngine.playError();
      return;
    }
    soundEngine.playChipClick();
    setBets((prev) => {
      const nextJodi = { ...prev.jodi };
      for (let row = 0; row <= 9; row++) {
        const key = `${row}${col}`;
        nextJodi[key] = (nextJodi[key] || 0) + selectedChip;
      }
      return { ...prev, jodi: nextJodi };
    });
  };

  const handleSingleClick = (side: 'andar' | 'bahar', digit: number) => {
    if (bettingLocked) {
      soundEngine.playError();
      return;
    }
    soundEngine.playChipClick();
    setBets((prev) => ({
      ...prev,
      [side]: {
        ...prev[side],
        [digit]: (prev[side][digit] || 0) + selectedChip,
      },
    }));
  };

  const handleSingleRightClick = (e: React.MouseEvent, side: 'andar' | 'bahar', digit: number) => {
    e.preventDefault();
    if (bettingLocked) return;
    setBets((prev) => {
      const cur = prev[side][digit] || 0;
      if (cur <= 0) return prev;
      soundEngine.playButtonClick();
      const nextSide = { ...prev[side] };
      const rem = cur - selectedChip;
      if (rem <= 0) delete nextSide[digit];
      else nextSide[digit] = rem;
      return { ...prev, [side]: nextSide };
    });
  };

  const handleClear = () => {
    soundEngine.playButtonClick();
    setBets(EMPTY_DC_BETS);
  };

  const handleDoubleUp = () => {
    if (bettingLocked || totalPlay === 0) return;
    soundEngine.playButtonClick();
    setBets((prev) => {
      const jodi: Record<string, number> = {};
      const andar: Record<number, number> = {};
      const bahar: Record<number, number> = {};
      Object.entries(prev.jodi).forEach(([k, v]) => (jodi[k] = v * 2));
      Object.entries(prev.andar).forEach(([k, v]) => (andar[Number(k)] = v * 2));
      Object.entries(prev.bahar).forEach(([k, v]) => (bahar[Number(k)] = v * 2));
      return { jodi, andar, bahar };
    });
  };

  const handleRepeat = () => {
    const hasPrev =
      Object.keys(lastBookedBets.jodi).length > 0 ||
      Object.keys(lastBookedBets.andar).length > 0 ||
      Object.keys(lastBookedBets.bahar).length > 0;
    if (bettingLocked || !hasPrev) return;
    soundEngine.playButtonClick();
    setBets({
      jodi: { ...lastBookedBets.jodi },
      andar: { ...lastBookedBets.andar },
      bahar: { ...lastBookedBets.bahar },
    });
  };

  const buildTicketEntries = (): TicketBetEntry[] => {
    const list: TicketBetEntry[] = [];
    Object.entries(bets.jodi)
      .filter(([, amt]) => amt > 0)
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([k, amount]) => {
        list.push({ kind: 'JODI', label: `Jodi ${k}`, value: k, amount });
      });
    Object.entries(bets.andar)
      .filter(([, amt]) => amt > 0)
      .forEach(([k, amount]) => {
        list.push({ kind: 'ANDAR', label: `Andar ${k}`, value: k, amount });
      });
    Object.entries(bets.bahar)
      .filter(([, amt]) => amt > 0)
      .forEach(([k, amount]) => {
        list.push({ kind: 'BAHAR', label: `Bahar ${k}`, value: k, amount });
      });
    return list;
  };

  const handlePrintBet = () => {
    if (bettingLocked) {
      soundEngine.playError();
      return;
    }
    const entries = buildTicketEntries();
    if (entries.length === 0) {
      soundEngine.playError();
      return;
    }
    const ok = onPlaceBet(entries, totalPlay);
    if (ok) {
      setLastBookedBets({
        jodi: { ...bets.jodi },
        andar: { ...bets.andar },
        bahar: { ...bets.bahar },
      });
      setBets(EMPTY_DC_BETS);
    }
  };

  const handleAdvance = () => {
    const entries = buildTicketEntries();
    if (entries.length === 0) {
      soundEngine.playError();
      return;
    }
    soundEngine.playButtonClick();
    onOpenAdvance(entries, totalPlay);
  };

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketInput.trim()) return;
    onClaimTicket(ticketInput.trim());
    setTicketInput('');
  };

  const handleToggleFullscreen = () => {
    soundEngine.playButtonClick();
    if (isFullscreen) exitFullscreenMode();
    else requestFullscreenLandscape();
  };

  return (
    <div className="w-[1280px] h-[720px] bg-[#1a1a1a] flex flex-col select-none overflow-hidden">
      {/* TOP GLOSSY DARK HEADER BAR (Exact Screenshot 1 Match) */}
      <header className="h-[44px] shrink-0 w-full bg-gradient-to-b from-[#333333] via-[#1c1c1c] to-[#0a0a0a] px-2.5 flex items-center justify-between border-b border-black z-20">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchScreen('LOBBY')}
            className="w-[122px] h-[30px] rounded-t-[6px] bg-gradient-to-b from-[#464646] to-[#1a1a1a] border border-neutral-600 text-neutral-300 text-[12px] font-bold tracking-wider hover:text-white cursor-pointer"
          >
            LOBBY
          </button>

          <div className="w-[162px] h-[30px] rounded-t-[6px] bg-gradient-to-b from-[#d62828] via-[#a31212] to-[#5e0808] border border-red-400/75 px-3 flex items-center justify-between text-white text-[14px] font-bold shadow">
            <span>Double Chance</span>
            <button
              type="button"
              onClick={() => onSwitchScreen('LOBBY')}
              title="Close to Lobby"
              className="w-4 h-4 rounded-[2px] bg-black/75 border border-white/60 flex items-center justify-center text-white hover:bg-black cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          <form onSubmit={handleClaim} className="flex items-center gap-2 ml-1">
            <input
              type="text"
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              placeholder="Enter Ticket"
              className="w-[164px] h-[30px] px-3 rounded-[4px] bg-white border border-neutral-400 text-slate-900 placeholder:italic placeholder:text-slate-500 text-[14px] font-semibold focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
            <button
              type="submit"
              className="w-[120px] h-[30px] rounded-[4px] bg-black border-[2px] border-[#8c1d1d] text-white font-sans text-[14px] font-bold tracking-wide hover:bg-neutral-900 active:translate-y-[1px] cursor-pointer shadow-[0_0_8px_rgba(185,28,28,0.45)]"
            >
              CLAIM
            </button>
          </form>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-[15px] font-bold text-white whitespace-nowrap">
            Welcome, {retailerCode}
          </span>

          {/* POINTS BALANCE + Golden Gradient Readout */}
          <div className="h-[30px] rounded-[5px] overflow-hidden border border-amber-400/80 bg-black flex items-center shadow">
            <span className="px-2.5 text-[10px] font-extrabold tracking-wide text-white whitespace-nowrap">
              POINTS BALANCE
            </span>
            <span className="h-full min-w-[116px] px-3 surface-gold-bar text-black font-led text-[18px] font-black flex items-center justify-center">
              {balance.toLocaleString()}
            </span>
          </div>

          {/* Glossy Square-Rounded Utility Icons (Screenshot 1) */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Settings"
              title="Timer & Settings"
              className="w-[28px] h-[28px] rounded-[5px] bg-gradient-to-b from-[#fb923c] to-[#c2410c] border border-orange-200 flex items-center justify-center text-white shadow hover:brightness-110 cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label="Toggle Sound"
              title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
              className="w-[28px] h-[28px] rounded-[5px] bg-gradient-to-b from-[#a3e635] to-[#4d7c0f] border border-lime-200 flex items-center justify-center text-slate-950 shadow hover:brightness-110 cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label="Fullscreen"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              className="w-[28px] h-[28px] rounded-[5px] bg-gradient-to-b from-[#38bdf8] to-[#0369a1] border border-sky-200 flex items-center justify-center text-white shadow hover:brightness-110 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Logout"
              title="Logout"
              className="w-[28px] h-[28px] rounded-[5px] bg-gradient-to-b from-[#fb923c] to-[#b91c1c] border border-amber-200 flex items-center justify-center text-white shadow hover:brightness-110 cursor-pointer"
            >
              <X className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        </div>
      </header>

      {/* OUTER RED-AND-WHITE CANDY-STRIPE FRAME */}
      <div className="flex-1 min-h-0 border-arcade-stripe p-[7px] flex overflow-hidden">
        <div className="flex-1 min-h-0 bg-doublechance-gingham rounded-[2px] flex overflow-hidden shadow-inner">
          {/* LEFT ZONE: 00-99 JODI GRID + FAMILY/CHIPS + ANDAR/BAHAR + PLAY/WIN */}
          <section className="w-[774px] h-full p-[6px] flex flex-col justify-between shrink-0">
            {/* 10x10 JODI MATRIX (00-99) WITH LEFT & BOTTOM TEAL ALL BUTTONS */}
            <div className="h-[358px] w-full grid grid-cols-[28px_repeat(10,1fr)] grid-rows-[repeat(10,1fr)_24px] gap-[2px]">
              {DIGITS.map((row) => (
                <React.Fragment key={`r-${row}`}>
                  <button
                    type="button"
                    disabled={bettingLocked}
                    onClick={() => handleRowAll(row)}
                    className="bg-gradient-to-b from-[#10b981] to-[#0d9488] hover:brightness-105 active:scale-95 disabled:opacity-50 text-white font-arcade text-[12px] font-black rounded-[3px] flex items-center justify-center cursor-pointer shadow-sm"
                  >
                    ALL
                  </button>

                  {DIGITS.map((col) => {
                    const key = `${row}${col}`;
                    const isEven = (row + col) % 2 === 0;
                    const stake = bets.jodi[key] || 0;
                    const isWinner = !isSpinning && shownJodi === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={bettingLocked}
                        onClick={() => handleJodiClick(key)}
                        onContextMenu={(e) => handleJodiRightClick(e, key)}
                        className={`rounded-[3px] border-[1.5px] flex items-center justify-center leading-none transition-transform active:scale-95 cursor-pointer disabled:cursor-not-allowed ${
                          isWinner
                            ? 'bg-[#22c55e] border-[#14532d] text-white ring-2 ring-amber-300 z-10'
                            : stake > 0
                            ? 'bg-[#fef08a] border-[#b45309] text-[#b91c1c]'
                            : isEven
                            ? 'bg-[#dcfce7] hover:bg-[#bbf7d0] border-[#ca8a2e] text-[#14532d]'
                            : 'bg-[#fce7f3] hover:bg-[#fbcfe8] border-[#ca8a2e] text-[#831843]'
                        }`}
                      >
                        {stake > 0 ? (
                          <div className="flex flex-col items-center leading-none">
                            <span className="text-[10px] font-bold text-slate-700">{key}</span>
                            <span className="font-led text-[12px] font-black text-red-700">
                              {stake}
                            </span>
                          </div>
                        ) : (
                          <span className="font-sans text-[16px] font-black">{key}</span>
                        )}
                      </button>
                    );
                  })}
                </React.Fragment>
              ))}

              {/* Bottom Column ALL Row */}
              <div />
              {DIGITS.map((col) => (
                <button
                  key={`c-${col}`}
                  type="button"
                  disabled={bettingLocked}
                  onClick={() => handleColAll(col)}
                  className="bg-gradient-to-b from-[#10b981] to-[#0d9488] hover:brightness-105 active:scale-95 disabled:opacity-50 text-white font-arcade text-[13px] font-black rounded-[3px] flex items-center justify-center cursor-pointer shadow-sm"
                >
                  ALL
                </button>
              ))}
            </div>

            {/* FAMILY CHECKBOX + TEAL STATUS BAR + 8 GLOSSY CHIPS */}
            <div className="h-[46px] w-full flex items-center gap-2 px-1">
              <label className="inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={familyMode}
                  onChange={(e) => {
                    soundEngine.playButtonClick();
                    setFamilyMode(e.target.checked);
                  }}
                  className="w-[20px] h-[20px] rounded bg-white border-2 border-slate-500 accent-[#0d9488] cursor-pointer"
                />
                <span className="font-sans text-[15px] font-extrabold text-slate-900">
                  Family
                </span>
              </label>

              <div className="flex-1 h-[24px] rounded-[5px] bg-[#00a67e] border-[2px] border-white shadow-inner px-2.5 flex items-center justify-between text-[11px] font-extrabold text-white">
                <span>{familyMode ? 'FAMILY CUT + PALAT ON' : ''}</span>
                <span className="font-led">{selectedChip} PTS</span>
              </div>

              <div className="rounded-[6px] bg-[#141414] border border-amber-500/80 px-1.5 py-[3px] flex items-center gap-[4px] shadow">
                {DOUBLE_CHANCE_CHIPS.map((val) => (
                  <CasinoChip
                    key={val}
                    value={val}
                    size="xs"
                    selected={selectedChip === val}
                    onClick={() => {
                      soundEngine.playChipClick();
                      setSelectedChip(val);
                    }}
                  />
                ))}
              </div>
            </div>

            {/* GLOSSY SKY-BLUE ANDAR (0-9) ROW */}
            <div className="h-[78px] w-full flex items-stretch gap-1">
              <div className="w-[26px] rounded-[6px] bg-gradient-to-b from-[#fef08a] to-[#f59e0b] border-[2px] border-[#b45309] flex flex-col items-center justify-center leading-[1.05] font-sans text-[11px] font-black text-red-700 shrink-0 shadow">
                <span>A</span>
                <span>N</span>
                <span>D</span>
                <span>A</span>
                <span>R</span>
              </div>
              <div className="flex-1 grid grid-cols-10 gap-[5px]">
                {DIGITS.map((d) => {
                  const stake = bets.andar[d] || 0;
                  const isWin = !isSpinning && winningAndar === d;
                  return (
                    <button
                      key={`a-${d}`}
                      type="button"
                      disabled={bettingLocked}
                      onClick={() => handleSingleClick('andar', d)}
                      onContextMenu={(e) => handleSingleRightClick(e, 'andar', d)}
                      className={`rounded-[9px] border-[2px] bg-gradient-to-b from-[#38bdf8] via-[#0284c7] to-[#0369a1] p-[4px] flex flex-col items-center justify-between cursor-pointer active:scale-95 shadow-[inset_0_2px_2px_rgba(255,255,255,0.65),0_2px_4px_rgba(0,0,0,0.35)] ${
                        isWin ? 'border-amber-300 ring-2 ring-amber-300' : 'border-[#7dd3fc]'
                      }`}
                    >
                      <span className="font-sans text-[27px] font-black leading-none text-[#1e1b4b] drop-shadow-[0_1px_0_rgba(255,255,255,0.9)]">
                        {d}
                      </span>
                      <div className="w-full h-[23px] rounded-[4px] bg-gradient-to-b from-[#d9f99d] via-[#84cc16] to-[#4d7c0f] border border-[#365314] flex items-center justify-center font-led text-[12px] font-black text-slate-950">
                        {stake > 0 ? stake : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* GLOSSY AMBER-GOLD BAHAR (0-9) ROW */}
            <div className="h-[78px] w-full flex items-stretch gap-1">
              <div className="w-[26px] rounded-[6px] bg-gradient-to-b from-[#fef08a] to-[#f59e0b] border-[2px] border-[#b45309] flex flex-col items-center justify-center leading-[1.05] font-sans text-[11px] font-black text-sky-700 shrink-0 shadow">
                <span>B</span>
                <span>A</span>
                <span>H</span>
                <span>A</span>
                <span>R</span>
              </div>
              <div className="flex-1 grid grid-cols-10 gap-[5px]">
                {DIGITS.map((d) => {
                  const stake = bets.bahar[d] || 0;
                  const isWin = !isSpinning && winningBahar === d;
                  return (
                    <button
                      key={`b-${d}`}
                      type="button"
                      disabled={bettingLocked}
                      onClick={() => handleSingleClick('bahar', d)}
                      onContextMenu={(e) => handleSingleRightClick(e, 'bahar', d)}
                      className={`rounded-[9px] border-[2px] bg-gradient-to-b from-[#fde047] via-[#f59e0b] to-[#d97706] p-[4px] flex flex-col items-center justify-between cursor-pointer active:scale-95 shadow-[inset_0_2px_2px_rgba(255,255,255,0.7),0_2px_4px_rgba(0,0,0,0.35)] ${
                        isWin ? 'border-white ring-2 ring-emerald-400' : 'border-[#fef08a]'
                      }`}
                    >
                      <span className="font-sans text-[27px] font-black leading-none text-[#451a03] drop-shadow-[0_1px_0_rgba(255,255,255,0.85)]">
                        {d}
                      </span>
                      <div className="w-full h-[23px] rounded-[4px] bg-gradient-to-b from-[#d9f99d] via-[#84cc16] to-[#4d7c0f] border border-[#365314] flex items-center justify-center font-led text-[12px] font-black text-slate-950">
                        {stake > 0 ? stake : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* BOTTOM ROW: MINI GAME SWITCHER + TEAL PLAY / WIN COUNTERS */}
            <div className="h-[46px] w-full flex items-center justify-between gap-2 pt-0.5">
              <MiniGameStrip active="DOUBLE_CHANCE" onSelect={onSwitchScreen} size="xs" />

              {/* Bright Aqua-Teal PLAY & WIN : Counters (Exact Screenshot 1) */}
              <div className="flex items-center gap-2">
                <div className="min-w-[172px] h-[34px] rounded-[10px] border-[2px] border-white bg-gradient-to-b from-[#2dd4bf] to-[#0d9488] px-3 flex items-center justify-between shadow">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-pink-500 border-2 border-white inline-block" />
                    <span className="font-sans text-[14px] font-extrabold text-slate-900">PLAY</span>
                  </div>
                  <span className="font-led text-[17px] font-black text-slate-950">
                    {totalPlay.toLocaleString()}
                  </span>
                </div>

                <div className="min-w-[166px] h-[34px] rounded-[10px] border-[2px] border-white bg-gradient-to-b from-[#2dd4bf] to-[#0d9488] px-3 flex items-center justify-between shadow">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-amber-400 border-2 border-amber-900 inline-block" />
                    <span className="font-sans text-[14px] font-extrabold text-slate-900">WIN :</span>
                  </div>
                  <span className="font-led text-[17px] font-black text-slate-950">
                    {lastWinAmount > 0 ? lastWinAmount.toLocaleString() : ''}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* VERTICAL CANDY-STRIPE DIVIDER (Exact Screenshot 1) */}
          <div className="w-[9px] h-full border-arcade-stripe shrink-0" />

          {/* RIGHT ZONE: CLOCK · DRAW TIMERS · HERO 3D DUAL WHEEL · HISTORY TABLE · 6 CIRCULAR BUTTONS */}
          <aside className="flex-1 h-full p-[8px] flex flex-col justify-between min-w-0">
            {/* Top Clock & Big Lime-Green Draw Time / Seconds Left */}
            <div className="h-[88px] shrink-0 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[13px] font-extrabold text-slate-950 px-0.5">
                <span>Current Time : {clockLabel}</span>
                <span className="font-serif text-[16px] text-[#7f1d1d]">{drawId}</span>
              </div>

              <div className="flex items-end justify-between gap-1 px-0.5">
                <div>
                  <div className="font-sans text-[18px] font-extrabold text-[#dc2626] leading-tight">
                    Draw Time:
                  </div>
                  <div
                    className="font-arcade text-[34px] font-black text-[#4ade80] leading-none tracking-wide"
                    style={{
                      WebkitTextStroke: '1.3px #14532d',
                      textShadow: '0 2px 3px rgba(0,0,0,0.45)',
                    }}
                  >
                    {drawTimeLabel}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={onTriggerInstantDraw}
                  className="mb-1 surface-gold-bar px-2.5 py-1 rounded-[5px] border border-amber-900/50 text-slate-950 font-arcade text-[13px] font-black tracking-wider flex items-center gap-1 disabled:opacity-45 cursor-pointer shadow"
                >
                  <Play className="w-3 h-3 fill-current" />
                  SPIN
                </button>

                <div className="text-right">
                  <div className="font-sans text-[18px] font-extrabold text-[#dc2626] leading-tight">
                    Seconds Left
                  </div>
                  <div
                    className={`font-led text-[36px] font-black leading-none ${
                      secondsLeft <= 10 ? 'text-red-500' : 'text-[#4ade80]'
                    }`}
                    style={{
                      WebkitTextStroke: secondsLeft <= 10 ? '1px #450a0a' : '1.4px #14532d',
                      textShadow: '0 2px 3px rgba(0,0,0,0.45)',
                    }}
                  >
                    {formatCountdown(secondsLeft)}
                  </div>
                </div>
              </div>
            </div>

            {/* HERO FRONT-FACING 3D OAK-WOOD DUAL CONCENTRIC WHEEL */}
            <div className="h-[346px] w-full relative flex items-center justify-center">
              <div className="w-[346px] h-[346px] relative">
                <Wheel3DCanvas
                  mode="DOUBLE_CHANCE"
                  isSpinning={isSpinning}
                  spinNonce={spinNonce}
                  winningAndar={winningAndar}
                  winningBahar={winningBahar}
                  className="w-full h-full"
                />
              </div>
            </div>

            {/* 4-COLUMN WARM CREAM HISTORY TABLE (TIME / ANDAR / BAHAR / JODI) */}
            <div className="h-[108px] shrink-0 rounded-[14px] bg-[#fde2cf]/92 border-[2px] border-[#e6a47e] px-3 py-1.5 flex flex-col justify-center shadow-[inset_0_2px_8px_rgba(124,45,18,0.16)]">
              <div className="grid grid-cols-[64px_repeat(4,1fr)] text-center items-center leading-tight">
                {/* TIME ROW */}
                <div className="text-left font-sans text-[12px] font-black text-[#7c2d12]">TIME</div>
                {history.slice(0, 4).map((h, i) => (
                  <div
                    key={`t-${h.drawId}`}
                    className={`py-[2px] font-led text-[11px] font-extrabold ${
                      i === 0
                        ? 'bg-[#22c55e] text-white rounded-t-[4px] border-x border-t border-[#15803d]'
                        : 'text-[#7c2d12]'
                    }`}
                  >
                    {h.drawTime}
                  </div>
                ))}

                {/* ANDAR ROW */}
                <div className="text-left font-sans text-[12px] font-black text-[#7c2d12]">ANDAR</div>
                {history.slice(0, 4).map((h, i) => (
                  <div
                    key={`a-${h.drawId}`}
                    className={`py-[1px] font-sans text-[19px] font-black ${
                      i === 0
                        ? 'bg-[#22c55e] text-white border-x border-[#15803d]'
                        : 'text-[#7c2d12]'
                    }`}
                  >
                    {h.andar}
                  </div>
                ))}

                {/* BAHAR ROW */}
                <div className="text-left font-sans text-[12px] font-black text-[#7c2d12]">BAHAR</div>
                {history.slice(0, 4).map((h, i) => (
                  <div
                    key={`b-${h.drawId}`}
                    className={`py-[1px] font-sans text-[19px] font-black ${
                      i === 0
                        ? 'bg-[#22c55e] text-white border-x border-[#15803d]'
                        : 'text-[#7c2d12]'
                    }`}
                  >
                    {h.bahar}
                  </div>
                ))}

                {/* JODI ROW */}
                <div className="text-left font-sans text-[12px] font-black text-[#7c2d12]">JODI</div>
                {history.slice(0, 4).map((h, i) => (
                  <div
                    key={`j-${h.drawId}`}
                    className={`py-[1px] font-sans text-[19px] font-black ${
                      i === 0
                        ? 'bg-[#22c55e] text-white rounded-b-[4px] border-x border-b border-[#15803d]'
                        : 'text-[#5c1d0c]'
                    }`}
                  >
                    {h.jodi}
                  </div>
                ))}
              </div>
            </div>

            {/* 6 GLOSSY CIRCULAR ACTION BUTTONS (Exact Screenshot 1) */}
            <div className="h-[72px] shrink-0 grid grid-cols-6 gap-1 items-center pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonClick();
                  onOpenReport();
                }}
                className="flex flex-col items-center gap-0.5 group cursor-pointer"
              >
                <span className="w-[44px] h-[44px] rounded-full bg-gradient-to-b from-[#fdba74] via-[#ea580c] to-[#9a3412] border-[2.5px] border-white shadow-[0_3px_6px_rgba(0,0,0,0.45)] flex items-center justify-center font-serif italic text-[24px] font-black text-white group-active:scale-95">
                  i
                </span>
                <span className="font-arcade text-[12px] font-black text-[#c2410c] tracking-wide">
                  REPORT
                </span>
              </button>

              <button
                type="button"
                disabled={totalPlay === 0}
                onClick={handleAdvance}
                className="flex flex-col items-center gap-0.5 group disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="w-[44px] h-[44px] rounded-full bg-gradient-to-b from-[#f1f5f9] via-[#94a3b8] to-[#334155] border-[2.5px] border-white shadow-[0_3px_6px_rgba(0,0,0,0.45)] flex items-center justify-center text-white group-active:scale-95">
                  <ArrowUp className="w-6 h-6 stroke-[3]" />
                </span>
                <span className="font-arcade text-[12px] font-black text-slate-800 tracking-wide">
                  ADVANCE
                </span>
              </button>

              <button
                type="button"
                disabled={totalPlay === 0}
                onClick={handleClear}
                className="flex flex-col items-center gap-0.5 group disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="w-[44px] h-[44px] rounded-full bg-gradient-to-b from-[#f1f5f9] via-[#94a3b8] to-[#334155] border-[2.5px] border-white shadow-[0_3px_6px_rgba(0,0,0,0.45)] flex items-center justify-center text-white group-active:scale-95">
                  <RotateCcw className="w-5 h-5 stroke-[2.8]" />
                </span>
                <span className="font-arcade text-[12px] font-black text-slate-800 tracking-wide">
                  CLEAR
                </span>
              </button>

              <button
                type="button"
                disabled={bettingLocked}
                onClick={handleRepeat}
                className="flex flex-col items-center gap-0.5 group disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="w-[44px] h-[44px] rounded-full bg-gradient-to-b from-[#f1f5f9] via-[#94a3b8] to-[#334155] border-[2.5px] border-white shadow-[0_3px_6px_rgba(0,0,0,0.45)] flex items-center justify-center text-white group-active:scale-95">
                  <RefreshCw className="w-5 h-5 stroke-[2.8]" />
                </span>
                <span className="font-arcade text-[12px] font-black text-slate-800 tracking-wide">
                  REPEAT
                </span>
              </button>

              <button
                type="button"
                disabled={bettingLocked || totalPlay === 0}
                onClick={handleDoubleUp}
                className="flex flex-col items-center gap-0.5 group disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="w-[44px] h-[44px] rounded-full bg-gradient-to-b from-[#64748b] via-[#334155] to-[#0f172a] border-[2.5px] border-white shadow-[0_3px_6px_rgba(0,0,0,0.45)] flex items-center justify-center font-arcade text-[19px] font-black text-white group-active:scale-95">
                  2X
                </span>
                <span className="font-arcade text-[12px] font-black text-slate-900 tracking-wide whitespace-nowrap">
                  DOUBLE UP
                </span>
              </button>

              <button
                type="button"
                disabled={bettingLocked || totalPlay === 0}
                onClick={handlePrintBet}
                className="flex flex-col items-center gap-0.5 group disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="w-[44px] h-[44px] rounded-full bg-gradient-to-b from-[#4ade80] via-[#16a34a] to-[#14532d] border-[2.5px] border-white shadow-[0_3px_6px_rgba(0,0,0,0.45)] flex items-center justify-center group-active:scale-95">
                  <span className="w-[24px] h-[24px] rounded-full bg-white flex items-center justify-center">
                    <span className="w-[14px] h-[14px] rounded-full bg-[#dc2626]" />
                  </span>
                </span>
                <span className="font-arcade text-[13px] font-black text-[#15803d] tracking-wide">
                  PRINT
                </span>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
