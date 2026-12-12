import React, { useState } from 'react';
import {
  Home,
  LogOut,
  Maximize2,
  Minimize2,
  Play,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ActiveScreen,
  AndarBaharHistoryItem,
  TicketBetEntry,
} from '../types';
import { SPIN2WIN_CHIPS, formatCountdown } from '../utils/gameLogic';
import {
  exitFullscreenMode,
  requestFullscreenLandscape,
  useViewportState,
} from '../utils/orientation';
import { soundEngine } from '../utils/sound';
import { CasinoChip, GameSwitcherBar, GoldenCasinoLogo } from './CasinoLogo';

interface AndarBaharGameProps {
  retailerCode: string;
  balance: number;
  drawId: number;
  drawTimeLabel: string;
  secondsLeft: number;
  isDealing: boolean;
  currentJoker: string;
  lastWinner: 'ANDAR' | 'BAHAR';
  lastWinAmount: number;
  history: AndarBaharHistoryItem[];
  soundEnabled: boolean;
  onPlaceBet: (bets: TicketBetEntry[], totalPlay: number) => boolean;
  onClaimTicket: (ticketNo: string) => void;
  onSwitchScreen: (screen: ActiveScreen) => void;
  onToggleSound: () => void;
  onOpenReport: () => void;
  onOpenSettings: () => void;
  onTriggerInstantDraw: () => void;
  onLogout: () => void;
}

export const AndarBaharGame: React.FC<AndarBaharGameProps> = ({
  retailerCode,
  balance,
  drawId,
  drawTimeLabel,
  secondsLeft,
  isDealing,
  currentJoker,
  lastWinner,
  lastWinAmount,
  history,
  soundEnabled,
  onPlaceBet,
  onClaimTicket,
  onSwitchScreen,
  onToggleSound,
  onOpenReport,
  onOpenSettings,
  onTriggerInstantDraw,
  onLogout,
}) => {
  const [selectedChip, setSelectedChip] = useState<number>(10);
  const [andarStake, setAndarStake] = useState(0);
  const [baharStake, setBaharStake] = useState(0);
  const [ticketInput, setTicketInput] = useState('');
  const { isFullscreen } = useViewportState();

  const bettingLocked = isDealing || secondsLeft <= 3;
  const totalPlay = andarStake + baharStake;
  const isRedCard = currentJoker.includes('♥') || currentJoker.includes('♦');

  const handleConfirm = () => {
    if (bettingLocked || totalPlay === 0) {
      soundEngine.playError();
      return;
    }
    const entries: TicketBetEntry[] = [];
    if (andarStake > 0) {
      entries.push({ kind: 'AB_SIDE', label: 'ANDAR', value: 'ANDAR', amount: andarStake });
    }
    if (baharStake > 0) {
      entries.push({ kind: 'AB_SIDE', label: 'BAHAR', value: 'BAHAR', amount: baharStake });
    }
    if (onPlaceBet(entries, totalPlay)) {
      setAndarStake(0);
      setBaharStake(0);
    }
  };

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketInput.trim()) return;
    onClaimTicket(ticketInput.trim());
    setTicketInput('');
  };

  return (
      <div className="w-full h-full flex flex-col justify-between select-none overflow-hidden text-white">
        {/* Top Bar */}
        <header className="shrink-0 w-full bg-[#061712] border-b border-amber-500/50 px-3 py-1 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSwitchScreen('LOBBY')}
              className="cursor-pointer hover:brightness-110"
            >
              <GoldenCasinoLogo compact className="w-22 h-8" />
            </button>
            <span className="font-casino text-sm font-extrabold text-amber-300 tracking-wider">
              ANDAR BAHAR
            </span>
            <span className="panel-3d-vault px-2 py-0.5 rounded font-led text-[11px]">
              {retailerCode} · #{drawId}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <form onSubmit={handleClaim} className="flex items-center gap-1">
              <input
                type="text"
                value={ticketInput}
                onChange={(e) => setTicketInput(e.target.value)}
                placeholder="Ticket No"
                className="w-24 sm:w-32 px-2 py-1 rounded bg-[#04100c] border border-amber-500/50 text-amber-100 font-led text-[11px] font-bold focus:outline-none"
              />
              <button
                type="submit"
                className="btn-3d-gold px-3 py-1 rounded text-slate-950 font-arcade text-xs sm:text-sm font-extrabold cursor-pointer"
              >
                CLAIM
              </button>
            </form>

            <div className="flex items-center rounded overflow-hidden border border-amber-400/75 bg-black">
              <span className="px-2 py-0.5 text-[9px] font-bold text-amber-200">BALANCE</span>
              <span className="px-2.5 py-0.5 surface-gold-bar text-slate-950 font-led text-xs sm:text-sm font-extrabold">
                {balance.toLocaleString()}
              </span>
            </div>

            <button
              type="button"
              onClick={() => (isFullscreen ? exitFullscreenMode() : requestFullscreenLandscape())}
              aria-label="Fullscreen"
              className="btn-3d-steel p-1.5 rounded text-amber-300 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => onSwitchScreen('LOBBY')}
              aria-label="Lobby"
              className="btn-3d-steel p-1.5 rounded text-emerald-300 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label="Toggle Sound"
              className="btn-3d-steel p-1.5 rounded text-amber-300 cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Settings"
              className="btn-3d-steel p-1.5 rounded text-orange-300 cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Logout"
              className="p-1.5 rounded bg-red-700 border border-red-400 text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Center Felt Stage */}
        <main className="flex-1 min-h-0 w-full max-w-5xl mx-auto px-4 py-2 flex flex-col justify-between gap-2 overflow-hidden">
          <div className="panel-3d-obsidian rounded-xl px-4 py-2 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div>
                <div className="text-[10px] text-emerald-200">DRAW · {drawTimeLabel}</div>
                <div className="font-led text-xl sm:text-2xl font-extrabold text-amber-300 leading-none">
                  {formatCountdown(secondsLeft)}
                </div>
              </div>
              <button
                type="button"
                disabled={isDealing}
                onClick={onTriggerInstantDraw}
                className="btn-3d-gold px-3 py-1 rounded text-slate-950 font-arcade text-xs sm:text-sm font-extrabold flex items-center gap-1 disabled:opacity-45 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                DEAL NOW
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {history.slice(0, 6).map((h) => (
                <div
                  key={h.drawId}
                  className={`px-2 py-0.5 rounded text-[11px] font-arcade font-extrabold border ${
                    h.winner === 'ANDAR'
                      ? 'bg-sky-700 border-sky-300 text-white'
                      : 'bg-amber-500 border-amber-200 text-slate-950'
                  }`}
                >
                  {h.winner[0]} · {h.jokerCard}
                </div>
              ))}
            </div>

            <div className="text-right">
              <div className="text-[10px] text-emerald-200">LAST WIN</div>
              <div className="font-led text-base sm:text-lg font-extrabold text-amber-300 leading-none">
                {lastWinAmount.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-3 gap-4 items-center">
            <button
              type="button"
              disabled={bettingLocked}
              onClick={() => {
                soundEngine.playChipClick();
                setAndarStake((s) => s + selectedChip);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                setAndarStake((s) => Math.max(0, s - selectedChip));
              }}
              className={`panel-3d-obsidian rounded-2xl p-4 sm:p-6 flex flex-col items-center justify-center gap-1.5 transition-transform active:scale-[0.98] cursor-pointer disabled:opacity-55 ${
                !isDealing && lastWinner === 'ANDAR' ? 'ring-2 ring-amber-300' : ''
              }`}
            >
              <span className="font-casino text-2xl sm:text-3xl font-black text-sky-300">ANDAR</span>
              <span className="text-[11px] text-slate-300">1.9x Virtual Payout</span>
              <div className="mt-1 panel-3d-vault px-4 py-1 rounded-lg font-led text-lg font-extrabold text-amber-300">
                {andarStake.toLocaleString()} pts
              </div>
            </button>

            <div className="flex flex-col items-center justify-center gap-2">
              <span className="text-[10px] font-bold tracking-widest uppercase text-amber-300">
                {isDealing ? 'Dealing...' : 'Joker Card'}
              </span>
              <div className="w-24 h-32 sm:w-28 sm:h-40 rounded-xl bg-white border-4 border-amber-400 shadow-[0_14px_30px_rgba(0,0,0,0.7)] flex items-center justify-center">
                <span
                  className={`font-casino text-4xl sm:text-5xl font-black ${
                    isRedCard ? 'text-red-600' : 'text-slate-900'
                  }`}
                >
                  {isDealing ? '?' : currentJoker}
                </span>
              </div>
              <span className="text-xs font-bold text-emerald-200">
                {isDealing ? 'Matching Rank...' : `Winner: ${lastWinner}`}
              </span>
            </div>

            <button
              type="button"
              disabled={bettingLocked}
              onClick={() => {
                soundEngine.playChipClick();
                setBaharStake((s) => s + selectedChip);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                setBaharStake((s) => Math.max(0, s - selectedChip));
              }}
              className={`panel-3d-obsidian rounded-2xl p-4 sm:p-6 flex flex-col items-center justify-center gap-1.5 transition-transform active:scale-[0.98] cursor-pointer disabled:opacity-55 ${
                !isDealing && lastWinner === 'BAHAR' ? 'ring-2 ring-amber-300' : ''
              }`}
            >
              <span className="font-casino text-2xl sm:text-3xl font-black text-amber-300">BAHAR</span>
              <span className="text-[11px] text-slate-300">1.9x Virtual Payout</span>
              <div className="mt-1 panel-3d-vault px-4 py-1 rounded-lg font-led text-lg font-extrabold text-amber-300">
                {baharStake.toLocaleString()} pts
              </div>
            </button>
          </div>

          <div className="shrink-0 flex items-center justify-center gap-2 panel-3d-obsidian rounded-xl py-1.5 px-3">
            {SPIN2WIN_CHIPS.map((val) => (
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
        </main>

        {/* Bottom Dock */}
        <footer className="shrink-0 w-full bg-[#05140f] border-t border-amber-500/35 px-3 py-1.5 flex items-center justify-between gap-2">
          <GameSwitcherBar active="ANDAR_BAHAR" onSelect={onSwitchScreen} compact />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenReport}
              className="btn-3d-steel px-4 py-1.5 rounded-lg font-arcade text-sm sm:text-base font-extrabold text-amber-200 cursor-pointer"
            >
              REPORT
            </button>
            <button
              type="button"
              disabled={totalPlay === 0}
              onClick={() => {
                soundEngine.playButtonClick();
                setAndarStake(0);
                setBaharStake(0);
              }}
              className="btn-3d-steel px-4 py-1.5 rounded-lg font-arcade text-sm sm:text-base font-extrabold text-red-300 disabled:opacity-40 cursor-pointer"
            >
              CLEAR
            </button>
            <button
              type="button"
              disabled={bettingLocked || totalPlay === 0}
              onClick={handleConfirm}
              className="btn-3d-emerald px-6 py-1.5 rounded-lg font-arcade text-base sm:text-lg font-extrabold text-slate-950 disabled:opacity-40 cursor-pointer"
            >
              BET ({totalPlay})
            </button>
          </div>
        </footer>
      </div>
  );
};
