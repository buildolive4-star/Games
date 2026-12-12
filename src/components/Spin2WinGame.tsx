import React, { useMemo, useState } from 'react';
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
  Spin2WinHistoryItem,
  TicketBetEntry,
} from '../types';
import {
  SPIN2WIN_CHIPS,
  SPIN2WIN_COLOR_MAP,
  formatCountdown,
} from '../utils/gameLogic';
import {
  exitFullscreenMode,
  requestFullscreenLandscape,
  useViewportState,
} from '../utils/orientation';
import { soundEngine } from '../utils/sound';
import {
  CasinoChip,
  GoldenCasinoLogo,
  MiniGameStrip,
  Spin2WinBadge,
} from './CasinoLogo';
import { Wheel3DCanvas } from './Wheel3DCanvas';

interface Spin2WinGameProps {
  retailerCode: string;
  balance: number;
  drawId: number;
  drawTimeLabel: string;
  secondsLeft: number;
  totalDuration: number;
  isSpinning: boolean;
  winningNumber: number;
  spinNonce: number;
  lastWinAmount: number;
  history: Spin2WinHistoryItem[];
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

const BOARD_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
const TOP_ROW_CHIPS = SPIN2WIN_CHIPS.slice(0, 4); // 1, 2, 5, 10
const BOTTOM_ROW_CHIPS = SPIN2WIN_CHIPS.slice(4, 8); // 20, 50, 100, 500

export const Spin2WinGame: React.FC<Spin2WinGameProps> = ({
  retailerCode,
  balance,
  drawId,
  drawTimeLabel,
  secondsLeft,
  totalDuration,
  isSpinning,
  winningNumber,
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
  const [bets, setBets] = useState<Record<number, number>>({});
  const [lastBookedBets, setLastBookedBets] = useState<Record<number, number>>({});
  const [ticketInput, setTicketInput] = useState('');
  const { isFullscreen } = useViewportState();

  const bettingLocked = isSpinning || secondsLeft <= 4;

  const totalPlay = useMemo(
    () => Object.values(bets).reduce((sum, amt) => sum + amt, 0),
    [bets]
  );

  const selectedCount = useMemo(
    () => Object.values(bets).filter((v) => v > 0).length,
    [bets]
  );

  const addBetToNumber = (num: number) => {
    if (bettingLocked) {
      soundEngine.playError();
      return;
    }
    soundEngine.playChipClick();
    setBets((prev) => ({
      ...prev,
      [num]: (prev[num] || 0) + selectedChip,
    }));
  };

  const removeBetFromNumber = (e: React.MouseEvent, num: number) => {
    e.preventDefault();
    if (bettingLocked) return;
    setBets((prev) => {
      const current = prev[num] || 0;
      if (current <= 0) return prev;
      soundEngine.playButtonClick();
      const next = current - selectedChip;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[num];
        return copy;
      }
      return { ...prev, [num]: next };
    });
  };

  const handleClear = () => {
    soundEngine.playButtonClick();
    setBets({});
  };

  const handleDouble = () => {
    if (bettingLocked || totalPlay === 0) return;
    soundEngine.playButtonClick();
    setBets((prev) => {
      const doubled: Record<number, number> = {};
      Object.entries(prev).forEach(([k, v]) => {
        doubled[Number(k)] = v * 2;
      });
      return doubled;
    });
  };

  const handleRepeat = () => {
    if (bettingLocked || Object.keys(lastBookedBets).length === 0) return;
    soundEngine.playButtonClick();
    setBets({ ...lastBookedBets });
  };

  const buildTicketEntries = (): TicketBetEntry[] => {
    return Object.entries(bets)
      .filter(([, amt]) => amt > 0)
      .map(([num, amount]) => ({
        kind: 'SINGLE' as const,
        label: `No. ${num}`,
        value: String(num),
        amount,
      }));
  };

  const handleConfirmBet = () => {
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
      setLastBookedBets({ ...bets });
      setBets({});
    }
  };

  const handleAdvanceClick = () => {
    const entries = buildTicketEntries();
    if (entries.length === 0) {
      soundEngine.playError();
      return;
    }
    soundEngine.playButtonClick();
    onOpenAdvance(entries, totalPlay);
  };

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketInput.trim()) return;
    onClaimTicket(ticketInput.trim());
    setTicketInput('');
  };

  const handleToggleFullscreen = () => {
    soundEngine.playButtonClick();
    if (isFullscreen) {
      exitFullscreenMode();
    } else {
      requestFullscreenLandscape();
    }
  };

  const progressPct = Math.max(
    0,
    Math.min(100, (secondsLeft / Math.max(1, totalDuration)) * 100)
  );

  return (
    <div className="w-[1280px] h-[720px] bg-spin2win-outer flex flex-col px-[20px] pb-[10px] pt-[2px] select-none overflow-hidden text-white">
      {/* TOP BLACK GLOSSY HEADER BAR (Exact Screenshot 3 Match) */}
      <header className="h-[44px] shrink-0 w-full flex items-center justify-between gap-2 px-1 z-20">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSwitchScreen('LOBBY')}
            title="Return to Lobby"
            className="cursor-pointer hover:brightness-110 -mb-2 z-30"
          >
            <GoldenCasinoLogo compact className="w-[96px] h-[44px] drop-shadow-[0_3px_6px_rgba(0,0,0,0.85)]" />
          </button>

          <span className="text-[14px] font-bold text-white tracking-tight whitespace-nowrap">
            For Amusement Only
          </span>

          <div className="min-w-[144px] h-[32px] px-3 rounded-[4px] bg-black border-[1.5px] border-[#b4832c] flex items-center text-[15px] font-bold text-white">
            {retailerCode}
          </div>

          <div className="min-w-[148px] h-[32px] px-3 rounded-[4px] bg-black border-[1.5px] border-[#b4832c] flex items-center text-[14px] font-bold text-white whitespace-nowrap">
            Game ID:{drawId}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <form onSubmit={handleClaimSubmit} className="flex items-center gap-1.5">
            <input
              type="text"
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              placeholder="Ticket No"
              className="w-[134px] h-[32px] px-2.5 rounded-[4px] bg-gradient-to-b from-[#d8dde6] via-white to-[#d8dde6] border-[2px] border-[#8894a6] text-slate-900 placeholder:text-slate-600 text-[14px] font-bold focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              className="surface-gold-bar w-[108px] h-[32px] rounded-[4px] border border-[#fef08a] text-black font-arcade text-[17px] font-black tracking-wider hover:brightness-105 active:translate-y-[1px] cursor-pointer"
            >
              CLAIM
            </button>
          </form>

          {/* BALANCE + Gold Embossed Bar */}
          <div className="h-[32px] rounded-[4px] overflow-hidden border-[1.5px] border-[#d9a441] bg-black flex items-center">
            <span className="px-2.5 text-[11px] font-bold tracking-wider text-white">
              BALANCE
            </span>
            <span className="h-full min-w-[78px] px-3 surface-gold-bar text-black font-led text-[17px] font-black flex items-center justify-center">
              {balance.toLocaleString()}
            </span>
          </div>

          {/* 4 Iconic Glossy Circular Buttons + Fullscreen */}
          <div className="flex items-center gap-1.5 ml-1">
            <button
              type="button"
              onClick={() => onSwitchScreen('LOBBY')}
              aria-label="Lobby"
              title="Lobby"
              className="w-[30px] h-[30px] rounded-full bg-gradient-to-b from-[#60a5fa] via-[#2563eb] to-[#1d4ed8] border-[2px] border-white shadow-[0_2px_6px_rgba(0,0,0,0.6)] flex items-center justify-center text-white hover:brightness-110 cursor-pointer"
            >
              <Home className="w-[15px] h-[15px]" />
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Settings"
              title="Timer & Settings"
              className="w-[30px] h-[30px] rounded-full bg-gradient-to-b from-[#fb923c] via-[#ea580c] to-[#9a3412] border-[2px] border-white shadow-[0_2px_6px_rgba(0,0,0,0.6)] flex items-center justify-center text-white hover:brightness-110 cursor-pointer"
            >
              <Settings className="w-[15px] h-[15px]" />
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
              title={soundEnabled ? 'Mute Sound' : 'Enable Sound'}
              className="w-[30px] h-[30px] rounded-full bg-gradient-to-b from-[#fde047] via-[#eab308] to-[#a16207] border-[2px] border-white shadow-[0_2px_6px_rgba(0,0,0,0.6)] flex items-center justify-center text-slate-950 hover:brightness-110 cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-[15px] h-[15px]" />
              ) : (
                <VolumeX className="w-[15px] h-[15px]" />
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              className="w-[30px] h-[30px] rounded-full bg-gradient-to-b from-[#4ade80] via-[#16a34a] to-[#14532d] border-[2px] border-white shadow-[0_2px_6px_rgba(0,0,0,0.6)] flex items-center justify-center text-white hover:brightness-110 cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="w-[14px] h-[14px]" />
              ) : (
                <Maximize2 className="w-[14px] h-[14px]" />
              )}
            </button>

            <button
              type="button"
              onClick={onLogout}
              aria-label="Logout"
              title="Logout"
              className="w-[30px] h-[30px] rounded-full bg-gradient-to-b from-[#f87171] via-[#dc2626] to-[#991b1b] border-[2px] border-white shadow-[0_2px_6px_rgba(0,0,0,0.6)] flex items-center justify-center text-white hover:brightness-110 cursor-pointer"
            >
              <X className="w-[16px] h-[16px] stroke-[3]" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN SILVER-BORDERED NAVY DIAMOND MESH PLAYFIELD */}
      <div className="flex-1 min-h-0 w-full rounded-[14px] border-[2.5px] border-[#9fb5d1] bg-spin2win-mesh px-[18px] pt-[12px] pb-[10px] flex flex-col justify-between shadow-[inset_0_0_24px_rgba(0,0,0,0.65)] overflow-hidden">
        {/* ROW 1: UPPER 3-COLUMN STAGE (LEFT HUD · CENTER HERO 3D WHEEL · RIGHT PLAQUE & CHIPS) */}
        <div className="h-[410px] w-full flex items-stretch justify-between gap-2">
          {/* LEFT COLUMN */}
          <aside className="w-[348px] flex flex-col justify-between py-[2px]">
            {/* PLAY / WIN Navy Silver-Bordered Box */}
            <div className="h-[64px] rounded-[10px] border-[2px] border-[#8aa2c0] bg-[#0a1a3d]/92 px-4 flex items-center justify-between shadow-[inset_0_2px_10px_rgba(0,0,0,0.75)]">
              <div className="flex items-baseline gap-2.5">
                <span className="font-casino italic text-[23px] font-bold text-[#4aa3f0] tracking-wide">
                  PLAY
                </span>
                <span className="font-led text-[21px] font-extrabold text-white">
                  {totalPlay > 0 ? totalPlay.toLocaleString() : '0'}
                </span>
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-casino italic text-[23px] font-bold text-[#4aa3f0] tracking-wide">
                  WIN
                </span>
                <span className="font-led text-[21px] font-extrabold text-amber-300">
                  {lastWinAmount > 0 ? lastWinAmount.toLocaleString() : '0'}
                </span>
              </div>
            </div>

            {/* Silver-Beveled LCD Countdown Timer + Green-Yellow-Red Bar */}
            <div className="h-[118px] rounded-[16px] border-[4px] border-[#b4beca] bg-gradient-to-b from-[#233248] via-[#121e33] to-[#0a1220] px-4 py-2.5 flex flex-col justify-between shadow-[0_6px_14px_rgba(0,0,0,0.65),inset_0_2px_6px_rgba(255,255,255,0.18)]">
              <div className="flex items-center justify-between">
                <span
                  className={`font-led text-[44px] font-extrabold tracking-[0.14em] leading-none mx-auto ${
                    secondsLeft <= 10 ? 'text-red-400' : 'text-white'
                  }`}
                >
                  {formatCountdown(secondsLeft)}
                </span>
                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={onTriggerInstantDraw}
                  title="Spin Wheel Now"
                  className="surface-gold-bar px-2.5 py-1 rounded-[5px] border border-amber-200 text-slate-950 font-arcade text-[13px] font-black tracking-wider flex items-center gap-1 disabled:opacity-45 cursor-pointer shrink-0"
                >
                  <Play className="w-3 h-3 fill-current" />
                  SPIN
                </button>
              </div>

              <div className="h-[24px] w-full rounded-full bg-[#060c18] border-[1.5px] border-[#7f8fa4] p-[2px] overflow-hidden shadow-inner">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progressPct}%`,
                    background:
                      'linear-gradient(90deg, #16a34a 0%, #65a30d 38%, #eab308 66%, #dc2626 100%)',
                  }}
                />
              </div>
            </div>

            {/* Silver Metallic HISTORY Card — Exact Single Horizontal Row of 8 Colored Tiles */}
            <div className="h-[124px] rounded-[12px] border-[3px] border-[#b7c4d6] bg-gradient-to-b from-[#d2dce8] via-[#a9b7c9] to-[#c7d3e2] px-2.5 py-1.5 flex flex-col justify-between shadow-[0_6px_14px_rgba(0,0,0,0.55)]">
              <div className="text-center font-sans text-[13px] font-extrabold tracking-widest text-slate-900 leading-none">
                HISTORY
              </div>

              <div className="grid grid-cols-8 gap-[4px]">
                {history.slice(0, 8).map((item, idx) => {
                  const palette = SPIN2WIN_COLOR_MAP[item.winningNumber] || {
                    bg: '#6d28d9',
                    text: '#ffffff',
                  };
                  return (
                    <div key={`${item.drawId}-${idx}`} className="flex flex-col items-center">
                      <span
                        className={`font-led text-[9.5px] font-bold leading-tight mb-[2px] ${
                          idx === 0 ? 'text-emerald-700' : 'text-slate-900'
                        }`}
                      >
                        {item.drawTime}
                      </span>
                      <div
                        className={`w-full h-[46px] rounded-[4px] border-[1.5px] flex items-center justify-center font-sans text-[26px] font-black leading-none shadow-[inset_0_5px_6px_rgba(0,0,0,0.35),inset_0_-3px_4px_rgba(0,0,0,0.35)] ${
                          idx === 0
                            ? 'border-white ring-2 ring-amber-400'
                            : 'border-slate-800'
                        }`}
                        style={{
                          backgroundColor: palette.bg,
                          color: '#0f172a',
                        }}
                      >
                        {item.winningNumber}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom teal/gold track bar matching Screenshot 3 */}
              <div className="h-[10px] w-full rounded-full bg-[#10b981] border border-slate-700 overflow-hidden flex">
                <div className="w-[24%] h-full bg-gradient-to-r from-[#eab308] to-[#a16207]" />
              </div>
            </div>

            {/* Dark Navy Rounded Status Trough */}
            <div className="h-[44px] rounded-full border-[2px] border-[#8aa2c0] bg-gradient-to-b from-[#061129] via-[#0d224b] to-[#1a3466] px-4 flex items-center justify-center shadow-[inset_0_2px_8px_rgba(0,0,0,0.85)]">
              <span className="text-[13px] font-bold tracking-wide text-sky-200 truncate">
                {isSpinning
                  ? 'Wheel Spinning · Good Luck!'
                  : bettingLocked
                  ? 'No More Bets · Spin Starting'
                  : totalPlay > 0
                  ? `${selectedCount} spot${selectedCount > 1 ? 's' : ''} · ${totalPlay.toLocaleString()} pts ready · Press BET`
                  : `Last Winner: ${winningNumber} · Select chip & tap 1–0`}
              </span>
            </div>
          </aside>

          {/* CENTER HERO FRONT-FACING 3D WEBGL WHEEL */}
          <section className="flex-1 h-full relative flex items-center justify-center">
            <div className="w-[416px] h-[416px] -my-[3px] relative">
              <Wheel3DCanvas
                mode="SPIN_2_WIN"
                isSpinning={isSpinning}
                spinNonce={spinNonce}
                winningNumber={winningNumber}
                className="w-full h-full"
              />
            </div>
          </section>

          {/* RIGHT COLUMN: SPIN 2 WIN TIMER PLAQUE · STAGGERED 2x4 CHIPS · DRAW TIME */}
          <aside className="w-[348px] flex flex-col justify-between items-center py-[2px]">
            {/* Gold-Framed SPIN 2 WIN TIMER Badge */}
            <div className="flex justify-center">
              <Spin2WinBadge className="w-[266px] h-[160px] drop-shadow-[0_8px_14px_rgba(0,0,0,0.65)]" />
            </div>

            {/* Silver-Bordered Chip Tray (2 staggered rows of 4 large chips) */}
            <div className="w-full h-[142px] rounded-[12px] border-[2px] border-[#9bb1cc] bg-[#0a1a3d]/92 px-4 py-2.5 flex flex-col justify-between shadow-[inset_0_2px_12px_rgba(0,0,0,0.75)]">
              <div className="flex items-center justify-between pr-6">
                {TOP_ROW_CHIPS.map((val) => (
                  <CasinoChip
                    key={val}
                    value={val}
                    size="lg"
                    selected={selectedChip === val}
                    onClick={() => {
                      soundEngine.playChipClick();
                      setSelectedChip(val);
                    }}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between pl-6">
                {BOTTOM_ROW_CHIPS.map((val) => (
                  <CasinoChip
                    key={val}
                    value={val}
                    size="lg"
                    selected={selectedChip === val}
                    onClick={() => {
                      soundEngine.playChipClick();
                      setSelectedChip(val);
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Silver-Bordered DRAW TIME LCD Plaque */}
            <div className="w-full h-[56px] rounded-[12px] border-[2px] border-[#9bb1cc] bg-gradient-to-b from-[#172c56] via-[#0d1f44] to-[#081530] px-4 flex items-center justify-between shadow-[inset_0_2px_8px_rgba(0,0,0,0.7)]">
              <span className="font-sans text-[18px] font-extrabold tracking-wide text-white">
                DRAW TIME :
              </span>
              <span className="font-led text-[22px] font-extrabold tracking-wider text-white">
                {drawTimeLabel}
              </span>
            </div>
          </aside>
        </div>

        {/* ROW 2: 10 LARGE CREAM-IVORY NUMBER TILES (1..9, 0) + RECESSED STAKE SLOTS */}
        <section aria-label="Number betting board" className="h-[146px] w-full pt-[4px]">
          <div className="h-full grid grid-cols-10 gap-[10px]">
            {BOARD_NUMBERS.map((num) => {
              const stake = bets[num] || 0;
              const isLastWinner = !isSpinning && winningNumber === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => addBetToNumber(num)}
                  onContextMenu={(e) => removeBetFromNumber(e, num)}
                  disabled={bettingLocked}
                  className={`h-full rounded-[10px] p-[5px] flex flex-col justify-between bg-[#0b1f48] border-[2px] transition-transform active:scale-[0.97] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shadow-[inset_0_2px_8px_rgba(0,0,0,0.7)] ${
                    isLastWinner
                      ? 'border-amber-300 ring-2 ring-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.75)]'
                      : stake > 0
                      ? 'border-emerald-400'
                      : 'border-[#294985] hover:border-[#60a5fa]'
                  }`}
                >
                  <div className="s2w-ivory-tile w-full flex-1 rounded-[7px] flex items-center justify-center">
                    <span className="font-casino text-[48px] font-bold text-[#4a6f9c] leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
                      {num}
                    </span>
                  </div>
                  <div
                    className={`w-full h-[34px] mt-[5px] rounded-[6px] border flex items-center justify-center font-led text-[17px] font-extrabold ${
                      stake > 0
                        ? 'bg-[#09291e] border-emerald-400 text-amber-300'
                        : 'bg-[#05122b] border-[#26447a] text-transparent'
                    }`}
                  >
                    {stake > 0 ? stake : '0'}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ROW 3: MINI GAME CARDS + 5 CHUNKY SILVER-CHROME BUTTONS + GREEN BET BUTTON */}
        <footer className="h-[74px] w-full flex items-center justify-between gap-3 pt-[4px]">
          {/* Authentic Photo 1 Mini Game Switcher Strip (All 5 Games + Lobby) */}
          <div className="pl-2">
            <MiniGameStrip active="SPIN_2_WIN" onSelect={onSwitchScreen} size="md" />
          </div>

          {/* 5 Chunky Glossy Silver-Chrome Buttons + Emerald Green BET Button */}
          <div className="flex items-center gap-[10px]">
            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonClick();
                onOpenReport();
              }}
              className="s2w-chrome-btn w-[124px] h-[64px] rounded-[14px] font-arcade text-[26px] font-black tracking-wide text-[#1f2937] cursor-pointer"
            >
              INFO
            </button>
            <button
              type="button"
              onClick={handleAdvanceClick}
              disabled={totalPlay === 0}
              className="s2w-chrome-btn w-[128px] h-[64px] rounded-[14px] font-arcade text-[25px] font-black tracking-wide text-[#1f2937] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              ADVANCE
            </button>
            <button
              type="button"
              onClick={handleDouble}
              disabled={bettingLocked || totalPlay === 0}
              className="s2w-chrome-btn w-[124px] h-[64px] rounded-[14px] font-arcade text-[25px] font-black tracking-wide text-[#1f2937] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              DOUBLE
            </button>
            <button
              type="button"
              onClick={handleRepeat}
              disabled={bettingLocked || Object.keys(lastBookedBets).length === 0}
              className="s2w-chrome-btn w-[124px] h-[64px] rounded-[14px] font-arcade text-[25px] font-black tracking-wide text-[#1f2937] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              REPEAT
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={totalPlay === 0}
              className="s2w-chrome-btn w-[124px] h-[64px] rounded-[14px] font-arcade text-[25px] font-black tracking-wide text-[#1f2937] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              CLEAR
            </button>
            <button
              type="button"
              onClick={handleConfirmBet}
              disabled={bettingLocked || totalPlay === 0}
              className="s2w-bet-btn w-[138px] h-[64px] rounded-[14px] font-arcade text-[28px] font-black tracking-wider text-[#143321] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              BET
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};
