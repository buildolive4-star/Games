import React, { useState } from 'react';
import {
  FileText,
  LogOut,
  Maximize2,
  Minimize2,
  Play,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AndarBaharHistoryItem,
  DoubleChanceHistoryItem,
  GameMode,
  LuckyAbcHistoryItem,
  Spin2WinHistoryItem,
  TripleChanceHistoryItem,
} from '../types';
import { formatCountdown } from '../utils/gameLogic';
import {
  exitFullscreenMode,
  requestFullscreenLandscape,
  useViewportState,
} from '../utils/orientation';
import { GoldenCasinoLogo, Spin2WinBadge } from './CasinoLogo';

const LOBBY_BG_IMG = '/src/assets/images/lobby_vip_floor_bg_1797094600244.jpg';
const EMBLEM_IMG = '/src/assets/images/golden_casino_emblem_1797094599963.jpg';

interface LobbyScreenProps {
  retailerCode: string;
  balance: number;
  soundEnabled: boolean;
  spin2WinSeconds: number;
  doubleChanceSeconds: number;
  tripleChanceSeconds: number;
  luckyAbcSeconds: number;
  andarBaharSeconds: number;
  spin2WinLast: Spin2WinHistoryItem | undefined;
  doubleChanceLast: DoubleChanceHistoryItem | undefined;
  tripleChanceLast: TripleChanceHistoryItem | undefined;
  luckyAbcLast: LuckyAbcHistoryItem | undefined;
  andarBaharLast: AndarBaharHistoryItem | undefined;
  unclaimedWinsCount: number;
  onSelectGame: (game: GameMode) => void;
  onClaimTicket: (ticketNo: string) => void;
  onToggleSound: () => void;
  onOpenReport: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  retailerCode,
  balance,
  soundEnabled,
  spin2WinSeconds,
  doubleChanceSeconds,
  tripleChanceSeconds,
  luckyAbcSeconds,
  andarBaharSeconds,
  spin2WinLast,
  doubleChanceLast,
  tripleChanceLast,
  luckyAbcLast,
  andarBaharLast,
  unclaimedWinsCount,
  onSelectGame,
  onClaimTicket,
  onToggleSound,
  onOpenReport,
  onOpenSettings,
  onLogout,
}) => {
  const [ticketInput, setTicketInput] = useState('');
  const { isFullscreen } = useViewportState();

  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketInput.trim()) return;
    onClaimTicket(ticketInput.trim());
    setTicketInput('');
  };

  return (
    <div className="w-[1280px] h-[720px] relative flex flex-col overflow-hidden text-white select-none bg-[#120608]">
      {/* Nano Banana Opulent VIP Casino Hall Backdrop */}
      <img
        src={LOBBY_BG_IMG}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-55 pointer-events-none"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 35%, rgba(20, 6, 12, 0.45) 0%, rgba(10, 4, 12, 0.82) 75%, rgba(5, 2, 8, 0.94) 100%)',
        }}
      />

      {/* Luxury Top Header */}
      <header className="relative z-20 shrink-0 w-full h-[56px] bg-gradient-to-b from-[#171d2e]/95 to-[#080c16]/95 border-b border-amber-500/60 px-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-amber-400 shrink-0 shadow">
            <img
              src={EMBLEM_IMG}
              alt="Golden Casino Crest"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <GoldenCasinoLogo compact className="w-24 h-10 shrink-0" />
          <div className="leading-tight">
            <div className="text-xs font-semibold text-amber-200">
              Welcome, <span className="font-bold text-white">{retailerCode}</span>
            </div>
            <div className="text-[10.5px] text-slate-300">
              VIP 3D Casino Lobby · Strictly For Amusement Only
            </div>
          </div>
        </div>

        <form onSubmit={handleClaim} className="flex items-center gap-1.5">
          <input
            type="text"
            value={ticketInput}
            onChange={(e) => setTicketInput(e.target.value)}
            placeholder="Enter Ticket No"
            className="w-40 px-2.5 py-1.5 rounded bg-[#060911] border border-amber-500/60 text-amber-100 placeholder:text-slate-500 text-xs font-led font-bold focus:outline-none focus:border-amber-300"
          />
          <button
            type="submit"
            className="btn-3d-gold px-4 py-1.5 rounded text-slate-950 font-arcade font-extrabold text-sm tracking-wider cursor-pointer"
          >
            CLAIM
          </button>
        </form>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center rounded overflow-hidden border border-amber-400/90 bg-[#050811]">
            <span className="px-2.5 py-1 text-[10px] font-bold text-amber-200">POINTS</span>
            <span className="px-3.5 py-1 surface-gold-bar text-slate-950 font-led font-extrabold text-sm">
              {balance.toLocaleString()}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenReport}
            className="btn-3d-steel px-2.5 py-1.5 rounded-lg text-amber-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Reports</span>
            {unclaimedWinsCount > 0 && (
              <span className="px-1.5 bg-emerald-400 text-slate-950 rounded text-[10px] font-extrabold">
                {unclaimedWinsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => (isFullscreen ? exitFullscreenMode() : requestFullscreenLandscape())}
            aria-label="Toggle Fullscreen"
            className="btn-3d-steel p-1.5 rounded-lg text-amber-300 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Toggle Sound"
            className="btn-3d-steel p-1.5 rounded-lg text-amber-300 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            className="btn-3d-steel p-1.5 rounded-lg text-orange-300 cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Logout"
            className="p-1.5 rounded-lg bg-red-700 hover:bg-red-600 border border-red-400 text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main 5-Card VIP Casino Floor (Fits 1280x664 cleanly with zero scrolling) */}
      <main className="relative z-10 flex-1 min-h-0 w-full px-6 py-4 flex flex-col justify-between overflow-hidden">
        <div className="text-center">
          <h1 className="font-casino text-[30px] font-black text-transparent bg-clip-text bg-gradient-to-b from-[#fffbeb] via-[#fde047] to-[#d97706] tracking-wider drop-shadow-[0_3px_8px_rgba(0,0,0,0.9)]">
            SELECT ROYAL CASINO TERMINAL
          </h1>
          <p className="text-xs text-amber-100/85 mt-0.5">
            All 5 live synchronized arcade tables · Shared virtual points balance · Instant switching
          </p>
        </div>

        {/* 5 Flagship Game Cards in One Heroic Row */}
        <div className="grid grid-cols-5 gap-3.5 flex-1 my-4">
          {/* 1. SPIN 2 WIN TIMER */}
          <div className="panel-3d-obsidian rounded-xl p-3.5 flex flex-col justify-between border border-sky-400/50">
            <div>
              <div className="flex items-center justify-between text-[11px] text-sky-300 mb-2">
                <span className="font-bold">3D Wheel · 0–9</span>
                <span className="font-led font-extrabold text-amber-300">
                  {formatCountdown(spin2WinSeconds)}
                </span>
              </div>
              <div className="h-[112px] flex items-center justify-center">
                <Spin2WinBadge className="w-36" />
              </div>
              <h2 className="font-arcade text-[20px] font-black text-sky-200 tracking-wide mt-2">
                SPIN 2 WIN TIMER
              </h2>
              <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                Electric-blue 3D rainbow roulette wheel with 10 ivory tiles and 9× virtual returns.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="text-slate-400">Last Winner</span>
                <span className="font-led font-extrabold text-base text-amber-300">
                  {spin2WinLast ? spin2WinLast.winningNumber : '0'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectGame('SPIN_2_WIN')}
                className="btn-3d-emerald w-full py-2 rounded-lg text-slate-950 font-arcade text-base font-black tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                PLAY NOW
              </button>
            </div>
          </div>

          {/* 2. DOUBLE CHANCE */}
          <div className="panel-3d-obsidian rounded-xl p-3.5 flex flex-col justify-between border border-amber-400/50">
            <div>
              <div className="flex items-center justify-between text-[11px] text-amber-200 mb-2">
                <span className="font-bold">Dual Wheel · 00–99</span>
                <span className="font-led font-extrabold text-emerald-300">
                  {formatCountdown(doubleChanceSeconds)}
                </span>
              </div>
              <div className="h-[112px] flex items-center justify-center">
                <svg viewBox="0 0 140 110" className="w-32" aria-hidden="true">
                  <circle cx="70" cy="55" r="46" fill="#6b2910" stroke="#f59e0b" strokeWidth="4" />
                  <circle cx="70" cy="55" r="37" fill="#0284c7" stroke="#fde047" strokeWidth="2" />
                  <circle cx="70" cy="55" r="25" fill="#facc15" stroke="#78350f" strokeWidth="2" />
                  <circle cx="70" cy="55" r="14" fill="#dc2626" stroke="#ffffff" strokeWidth="2" />
                  <text
                    x="70"
                    y="60"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="16"
                    fontWeight="900"
                    fontFamily="Barlow Condensed, sans-serif"
                  >
                    {doubleChanceLast ? doubleChanceLast.jodi : '92'}
                  </text>
                </svg>
              </div>
              <h2 className="font-arcade text-[20px] font-black text-amber-200 tracking-wide mt-2">
                DOUBLE CHANCE
              </h2>
              <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                3D oak dual-ring wheel, 00–99 Jodi matrix (90×), Andar &amp; Bahar rows, Family mode.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="text-slate-400">Last Jodi</span>
                <span className="font-led font-extrabold text-base text-amber-300">
                  {doubleChanceLast ? doubleChanceLast.jodi : '92'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectGame('DOUBLE_CHANCE')}
                className="btn-3d-gold w-full py-2 rounded-lg text-slate-950 font-arcade text-base font-black tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                PLAY NOW
              </button>
            </div>
          </div>

          {/* 3. TRIPLE CHANCE (NEW FLAGSHIP) */}
          <div className="panel-3d-obsidian rounded-xl p-3.5 flex flex-col justify-between border-2 border-rose-400/75 shadow-[0_0_24px_rgba(225,29,72,0.3)]">
            <div>
              <div className="flex items-center justify-between text-[11px] text-rose-300 mb-2">
                <span className="font-bold">3-Ring · 000–999</span>
                <span className="font-led font-extrabold text-emerald-300">
                  {formatCountdown(tripleChanceSeconds)}
                </span>
              </div>
              <div className="h-[112px] flex items-center justify-center">
                <svg viewBox="0 0 140 110" className="w-32" aria-hidden="true">
                  <circle cx="70" cy="55" r="47" fill="#dc2626" stroke="#fde047" strokeWidth="4" />
                  <circle cx="70" cy="55" r="36" fill="#10b981" stroke="#fde047" strokeWidth="2.5" />
                  <circle cx="70" cy="55" r="25" fill="#e9d5ff" stroke="#7c3aed" strokeWidth="2" />
                  <circle cx="70" cy="55" r="15" fill="#b91c1c" stroke="#fef08a" strokeWidth="2" />
                  <text
                    x="70"
                    y="60"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="14"
                    fontWeight="900"
                    fontFamily="Barlow Condensed, sans-serif"
                  >
                    {tripleChanceLast ? tripleChanceLast.triple : '799'}
                  </text>
                </svg>
              </div>
              <h2 className="font-arcade text-[20px] font-black text-rose-200 tracking-wide mt-2">
                TRIPLE CHANCE
              </h2>
              <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                Crimson velvet 3-ring 3D wheel · Singles (9×), Doubles (90×) &amp; Triples (900×)!
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="text-slate-400">Last Triple</span>
                <span className="font-led font-extrabold text-base text-rose-300">
                  {tripleChanceLast ? tripleChanceLast.triple : '799'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectGame('TRIPLE_CHANCE')}
                className="btn-3d-gold w-full py-2 rounded-lg text-slate-950 font-arcade text-base font-black tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                PLAY NOW
              </button>
            </div>
          </div>

          {/* 4. LUCKY ABC (NEW FLAGSHIP) */}
          <div className="panel-3d-obsidian rounded-xl p-3.5 flex flex-col justify-between border-2 border-cyan-400/75 shadow-[0_0_24px_rgba(6,182,212,0.28)]">
            <div>
              <div className="flex items-center justify-between text-[11px] text-cyan-300 mb-2">
                <span className="font-bold">4-Reel · A·B·C</span>
                <span className="font-led font-extrabold text-amber-300">
                  {formatCountdown(luckyAbcSeconds)}
                </span>
              </div>
              <div className="h-[112px] flex items-center justify-center">
                <div className="rounded-xl border-2 border-amber-400 bg-gradient-to-b from-[#0284c7] to-[#1e3a8a] px-3 py-2.5 shadow-lg text-center">
                  <div className="font-casino text-[26px] font-black text-amber-300 leading-none">
                    ABC
                  </div>
                  <div className="mt-2 flex items-center gap-1 font-led text-xs font-black text-red-600">
                    <span className="px-1.5 py-0.5 rounded bg-white">
                      A{luckyAbcLast ? luckyAbcLast.a : 6}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white">
                      B{luckyAbcLast ? luckyAbcLast.b : 7}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white">
                      C{luckyAbcLast ? luckyAbcLast.c : 2}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-amber-200 text-red-700">
                      {luckyAbcLast ? luckyAbcLast.jackpot : 'n'}
                    </span>
                  </div>
                </div>
              </div>
              <h2 className="font-arcade text-[20px] font-black text-cyan-200 tracking-wide mt-2">
                LUCKY ABC
              </h2>
              <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                4-reel A·B·C + Jackpot slot machine with 3×10 color board &amp; 2X/3X boosts.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="text-slate-400">Last Reels</span>
                <span className="font-led font-extrabold text-sm text-cyan-300">
                  {luckyAbcLast
                    ? `A${luckyAbcLast.a} B${luckyAbcLast.b} C${luckyAbcLast.c}`
                    : 'A6 B7 C2'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectGame('LUCKY_ABC')}
                className="btn-3d-emerald w-full py-2 rounded-lg text-slate-950 font-arcade text-base font-black tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                PLAY NOW
              </button>
            </div>
          </div>

          {/* 5. ANDAR BAHAR */}
          <div className="panel-3d-obsidian rounded-xl p-3.5 flex flex-col justify-between border border-emerald-400/50">
            <div>
              <div className="flex items-center justify-between text-[11px] text-emerald-300 mb-2">
                <span className="font-bold">Card Table · 2-Way</span>
                <span className="font-led font-extrabold text-amber-300">
                  {formatCountdown(andarBaharSeconds)}
                </span>
              </div>
              <div className="h-[112px] flex items-center justify-center">
                <svg viewBox="0 0 140 100" className="w-32" aria-hidden="true">
                  <g transform="translate(22, 12) rotate(-10)">
                    <rect width="46" height="66" rx="6" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
                    <text x="10" y="22" fill="#0284c7" fontSize="14" fontWeight="800">A</text>
                    <text x="23" y="47" textAnchor="middle" fill="#0284c7" fontSize="22">♠</text>
                  </g>
                  <g transform="translate(72, 10) rotate(10)">
                    <rect width="46" height="66" rx="6" fill="#ffffff" stroke="#d97706" strokeWidth="2.5" />
                    <text x="10" y="22" fill="#dc2626" fontSize="14" fontWeight="800">K</text>
                    <text x="23" y="47" textAnchor="middle" fill="#dc2626" fontSize="22">♥</text>
                  </g>
                </svg>
              </div>
              <h2 className="font-arcade text-[20px] font-black text-emerald-200 tracking-wide mt-2">
                ANDAR BAHAR
              </h2>
              <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                Classic Joker reveal &amp; fast alternating Andar/Bahar card deal with 1.9× returns.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="text-slate-400">Last Winner</span>
                <span className="font-led font-extrabold text-sm text-emerald-300">
                  {andarBaharLast ? `${andarBaharLast.winner} (${andarBaharLast.jokerCard})` : 'ANDAR'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectGame('ANDAR_BAHAR')}
                className="btn-3d-gold w-full py-2 rounded-lg text-slate-950 font-arcade text-base font-black tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                PLAY NOW
              </button>
            </div>
          </div>
        </div>

        <footer className="text-center text-[11px] text-amber-200/75">
          18+ Free Social Gaming · Virtual Points Only · No Real Money Deposits or Redemptions
        </footer>
      </main>
    </div>
  );
};
