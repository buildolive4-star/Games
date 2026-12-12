import React, { useState } from 'react';
import {
  Check,
  Coins,
  Copy,
  Printer,
  RotateCcw,
  Ticket as TicketIcon,
  X,
} from 'lucide-react';
import {
  AndarBaharHistoryItem,
  AppSettings,
  DoubleChanceHistoryItem,
  GameMode,
  LuckyAbcHistoryItem,
  Spin2WinHistoryItem,
  Ticket,
  TicketBetEntry,
  TimerPreset,
  ToastNotice,
  TripleChanceHistoryItem,
} from '../types';
import {
  PAYOUT_MULTIPLIERS,
  formatClockTime,
  formatDateTimeStamp,
} from '../utils/gameLogic';

function gameLabel(game: GameMode): string {
  if (game === 'SPIN_2_WIN') return 'Spin 2 Win Timer';
  if (game === 'DOUBLE_CHANCE') return 'Double Chance';
  if (game === 'TRIPLE_CHANCE') return 'Triple Chance';
  if (game === 'LUCKY_ABC') return 'Lucky ABC';
  return 'Andar Bahar';
}

/* =========================== TICKET RECEIPT MODAL =========================== */
export const TicketReceiptModal: React.FC<{
  ticket: Ticket | null;
  retailerCode: string;
  onClose: () => void;
}> = ({ ticket, retailerCode, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!ticket) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(ticket.ticketNo).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Printed Amusement Ticket"
    >
      <div className="w-full max-w-sm bg-[#fffdf7] text-slate-900 rounded-xl border-2 border-amber-500 shadow-2xl overflow-hidden">
        <div className="bg-slate-900 text-amber-300 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 font-arcade text-lg font-extrabold tracking-wider">
            <Printer className="w-5 h-5" />
            TICKET BOOKED
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="p-1 rounded hover:bg-white/10 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 font-led text-xs space-y-3">
          <div className="text-center border-b border-dashed border-slate-400 pb-3">
            <div className="font-casino text-lg font-black text-slate-900">PLAY GOLDEN CASINO</div>
            <div className="text-[11px] font-sans text-slate-600">
              Strictly For Amusement Only · Virtual Points
            </div>
          </div>

          <div className="grid grid-cols-2 gap-y-1.5 text-[11px]">
            <span className="text-slate-500">Ticket No:</span>
            <span className="text-right font-extrabold text-sm text-red-700">
              {ticket.ticketNo}
            </span>

            <span className="text-slate-500">Game:</span>
            <span className="text-right font-bold">{gameLabel(ticket.game)}</span>

            <span className="text-slate-500">Retailer:</span>
            <span className="text-right font-bold">{retailerCode}</span>

            <span className="text-slate-500">Draw ID / Time:</span>
            <span className="text-right font-bold">
              #{ticket.drawId} · {ticket.drawTime}
            </span>

            <span className="text-slate-500">Booked At:</span>
            <span className="text-right">{formatDateTimeStamp(new Date(ticket.bookedAt))}</span>
          </div>

          <div className="border-t border-b border-dashed border-slate-400 py-2.5 max-h-44 overflow-y-auto space-y-1">
            <div className="flex justify-between font-bold text-slate-500 text-[10px] uppercase">
              <span>Selection</span>
              <span>Points</span>
            </div>
            {ticket.bets.map((b, i) => (
              <div key={`${b.kind}-${b.value}-${i}`} className="flex justify-between">
                <span className="font-bold text-slate-800">{b.label}</span>
                <span className="font-extrabold text-slate-900">{b.amount}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-sm font-extrabold">
            <span>TOTAL PLAY</span>
            <span className="text-emerald-700">{ticket.totalPlay.toLocaleString()} PTS</span>
          </div>

          {/* Crisp SVG Barcode Strip */}
          <div className="pt-1 flex flex-col items-center">
            <svg viewBox="0 0 220 34" className="w-52 h-8" aria-hidden="true">
              {ticket.ticketNo
                .split('')
                .concat(['1', '9', '4', '7', '2', '8', '5', '3'])
                .map((ch, idx) => {
                  const width = (ch.charCodeAt(0) % 3) + 1.5;
                  return (
                    <rect
                      key={idx}
                      x={10 + idx * 12}
                      y="2"
                      width={width * 1.8}
                      height="30"
                      fill="#111827"
                    />
                  );
                })}
            </svg>
            <span className="text-[10px] tracking-[0.28em] text-slate-600 mt-0.5">
              *{ticket.ticketNo}*
            </span>
          </div>

          <div className="flex items-center gap-2 pt-2 font-sans">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-900 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Ticket No'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================== ADVANCE BOOKING MODAL =========================== */
export const AdvanceBookingModal: React.FC<{
  open: boolean;
  game: GameMode;
  currentDrawId: number;
  drawDurationSeconds: number;
  secondsLeft: number;
  bets: TicketBetEntry[];
  playPerDraw: number;
  balance: number;
  onConfirm: (selectedOffsets: number[]) => void;
  onClose: () => void;
}> = ({
  open,
  game,
  currentDrawId,
  drawDurationSeconds,
  secondsLeft,
  bets,
  playPerDraw,
  balance,
  onConfirm,
  onClose,
}) => {
  const [selectedOffsets, setSelectedOffsets] = useState<number[]>([1, 2]);

  if (!open) return null;

  const upcomingDraws = [1, 2, 3, 4, 5].map((offset) => {
    const drawTimeDate = new Date(
      Date.now() + (secondsLeft + offset * drawDurationSeconds) * 1000
    );
    return {
      offset,
      drawId: currentDrawId + offset,
      drawTime: formatClockTime(drawTimeDate),
    };
  });

  const toggleOffset = (offset: number) => {
    setSelectedOffsets((prev) =>
      prev.includes(offset) ? prev.filter((o) => o !== offset) : [...prev, offset].sort()
    );
  };

  const grandTotal = selectedOffsets.length * playPerDraw;
  const insufficient = grandTotal > balance;

  return (
    <div
      className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Advance Draw Booking"
    >
      <div className="w-full max-w-md bg-slate-900 text-white rounded-xl border-2 border-amber-500/80 shadow-2xl overflow-hidden">
        <div className="bg-slate-950 px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
          <div>
            <h2 className="font-arcade text-xl font-extrabold tracking-wider text-amber-300">
              ADVANCE DRAW BOOKING
            </h2>
            <p className="text-xs text-slate-400">{gameLabel(game)} · Pre-book upcoming draws</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="text-xs text-slate-300 bg-slate-800/80 rounded-lg p-3 flex items-center justify-between">
            <span>Selected Board Stake ({bets.length} spots):</span>
            <span className="font-led font-extrabold text-amber-300">
              {playPerDraw.toLocaleString()} pts / draw
            </span>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300">Select Upcoming Draws:</div>
            <div className="grid grid-cols-1 gap-2">
              {upcomingDraws.map((d) => {
                const checked = selectedOffsets.includes(d.offset);
                return (
                  <button
                    key={d.offset}
                    type="button"
                    onClick={() => toggleOffset(d.offset)}
                    className={`w-full px-3.5 py-2.5 rounded-lg border flex items-center justify-between text-left transition-colors cursor-pointer ${
                      checked
                        ? 'bg-emerald-950/70 border-emerald-400 text-white'
                        : 'bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-5 h-5 rounded flex items-center justify-center border ${
                          checked
                            ? 'bg-emerald-500 border-emerald-300 text-slate-950'
                            : 'border-slate-500'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                      <div>
                        <div className="font-led text-xs font-bold">Draw #{d.drawId}</div>
                        <div className="text-[11px] text-slate-400">
                          +{d.offset} draw{d.offset > 1 ? 's' : ''} ahead
                        </div>
                      </div>
                    </div>
                    <span className="font-led text-sm font-extrabold text-amber-300">
                      {d.drawTime}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-800 pt-3 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400">
                Total ({selectedOffsets.length} draw{selectedOffsets.length !== 1 ? 's' : ''})
              </div>
              <div className="font-led text-lg font-extrabold text-white">
                {grandTotal.toLocaleString()} pts
              </div>
              {insufficient && (
                <div className="text-xs text-red-400 font-semibold">Insufficient balance</div>
              )}
            </div>
            <button
              type="button"
              disabled={selectedOffsets.length === 0 || insufficient}
              onClick={() => onConfirm(selectedOffsets)}
              className="px-6 py-2.5 rounded-lg surface-gold-bar text-slate-950 font-arcade text-lg font-extrabold tracking-wider disabled:opacity-40 cursor-pointer"
            >
              BOOK ADVANCE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================== REPORT & INFO MODAL =========================== */
export const ReportInfoModal: React.FC<{
  open: boolean;
  tickets: Ticket[];
  spin2WinHistory: Spin2WinHistoryItem[];
  doubleChanceHistory: DoubleChanceHistoryItem[];
  tripleChanceHistory: TripleChanceHistoryItem[];
  luckyAbcHistory: LuckyAbcHistoryItem[];
  andarBaharHistory: AndarBaharHistoryItem[];
  balance: number;
  onClaimTicket: (ticketNo: string) => void;
  onInspectTicket: (ticket: Ticket) => void;
  onRefillChips: () => void;
  onClose: () => void;
}> = ({
  open,
  tickets,
  spin2WinHistory,
  doubleChanceHistory,
  tripleChanceHistory,
  luckyAbcHistory,
  andarBaharHistory,
  balance,
  onClaimTicket,
  onInspectTicket,
  onRefillChips,
  onClose,
}) => {
  const [tab, setTab] = useState<'TICKETS' | 'HISTORY' | 'ACCOUNT'>('TICKETS');
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'WON' | 'CLAIMED' | 'LOST'>('ALL');

  if (!open) return null;

  const filteredTickets =
    filter === 'ALL' ? tickets : tickets.filter((t) => t.status === filter);

  const totalPlayAll = tickets.reduce((s, t) => s + t.totalPlay, 0);
  const totalClaimedWin = tickets
    .filter((t) => t.status === 'CLAIMED')
    .reduce((s, t) => s + t.winAmount, 0);
  const totalPendingWin = tickets
    .filter((t) => t.status === 'WON')
    .reduce((s, t) => s + t.winAmount, 0);

  return (
    <div
      className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Reports and Game Info"
    >
      <div className="w-full max-w-3xl max-h-[86vh] bg-slate-900 text-white rounded-xl border-2 border-amber-500/70 shadow-2xl flex flex-col overflow-hidden">
        <div className="bg-slate-950 px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <TicketIcon className="w-5 h-5 text-amber-400" />
            <h2 className="font-arcade text-xl font-extrabold tracking-wider text-amber-300">
              TERMINAL REPORTS &amp; PAYOUT INFO
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report"
            className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 pt-3 flex items-center gap-2 border-b border-slate-800 bg-slate-900">
          {(
            [
              ['TICKETS', `My Tickets (${tickets.length})`],
              ['HISTORY', 'Draw History'],
              ['ACCOUNT', 'Account & Payouts'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                tab === id
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'TICKETS' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['ALL', 'PENDING', 'WON', 'CLAIMED', 'LOST'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                      filter === f
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {filteredTickets.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm">
                  No tickets found for this filter. Place a bet and press BET / PRINT to generate
                  tickets.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredTickets.map((t) => (
                    <div
                      key={t.ticketNo}
                      className="rounded-lg bg-slate-800/75 border border-slate-700 p-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-led font-extrabold text-amber-300">
                            #{t.ticketNo}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="font-semibold text-white">{gameLabel(t.game)}</span>
                          <span className="text-slate-400">·</span>
                          <span className="font-led text-slate-300">
                            Draw #{t.drawId} ({t.drawTime})
                          </span>
                        </div>
                        <div className="text-xs text-slate-300">
                          Play:{' '}
                          <span className="font-led font-bold text-white">
                            {t.totalPlay.toLocaleString()}
                          </span>
                          {t.resultSummary && (
                            <>
                              {' '}
                              · Result:{' '}
                              <span className="font-semibold text-sky-300">{t.resultSummary}</span>
                            </>
                          )}
                          {t.winAmount > 0 && (
                            <>
                              {' '}
                              · Win:{' '}
                              <span className="font-led font-extrabold text-emerald-400">
                                +{t.winAmount.toLocaleString()} pts
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            t.status === 'WON'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                              : t.status === 'CLAIMED'
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-500/50'
                              : t.status === 'PENDING'
                              ? 'bg-amber-500/20 text-amber-200 border border-amber-500/40'
                              : 'bg-slate-700 text-slate-300'
                          }`}
                        >
                          {t.status}
                        </span>

                        {t.status === 'WON' && (
                          <button
                            type="button"
                            onClick={() => onClaimTicket(t.ticketNo)}
                            className="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-arcade text-sm font-extrabold cursor-pointer"
                          >
                            CLAIM +{t.winAmount}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onInspectTicket(t)}
                          className="px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-xs font-semibold text-white cursor-pointer"
                        >
                          Receipt
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'HISTORY' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg bg-slate-800/70 border border-slate-700 p-3.5">
                <h3 className="font-arcade text-base font-extrabold text-sky-300 mb-2">
                  SPIN 2 WIN RESULTS
                </h3>
                <div className="space-y-1.5 text-xs">
                  {spin2WinHistory.slice(0, 12).map((h) => (
                    <div
                      key={h.drawId}
                      className="flex items-center justify-between py-1 border-b border-slate-700/60 font-led"
                    >
                      <span className="text-slate-400">
                        #{h.drawId} · {h.drawTime}
                      </span>
                      <span className="font-extrabold text-amber-300 text-sm">
                        {h.winningNumber}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-slate-800/70 border border-slate-700 p-3.5">
                <h3 className="font-arcade text-base font-extrabold text-amber-300 mb-2">
                  DOUBLE CHANCE RESULTS
                </h3>
                <div className="space-y-1.5 text-xs">
                  {doubleChanceHistory.slice(0, 12).map((h) => (
                    <div
                      key={h.drawId}
                      className="flex items-center justify-between py-1 border-b border-slate-700/60 font-led"
                    >
                      <span className="text-slate-400">
                        #{h.drawId} · {h.drawTime}
                      </span>
                      <span className="font-extrabold text-emerald-300 text-sm">
                        Jodi {h.jodi} (A:{h.andar} / B:{h.bahar})
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-slate-800/70 border border-slate-700 p-3.5">
                <h3 className="font-arcade text-base font-extrabold text-rose-300 mb-2">
                  TRIPLE CHANCE RESULTS
                </h3>
                <div className="space-y-1.5 text-xs">
                  {tripleChanceHistory.slice(0, 10).map((h) => (
                    <div
                      key={h.drawId}
                      className="flex items-center justify-between py-1 border-b border-slate-700/60 font-led"
                    >
                      <span className="text-slate-400">
                        #{h.drawId} · {h.drawTime}
                      </span>
                      <span className="font-extrabold text-rose-300 text-sm">
                        {h.triple} (D:{h.doubleNum} / S:{h.singleNum})
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg bg-slate-800/70 border border-slate-700 p-3.5">
                <h3 className="font-arcade text-base font-extrabold text-cyan-300 mb-2">
                  LUCKY ABC RESULTS
                </h3>
                <div className="space-y-1.5 text-xs">
                  {luckyAbcHistory.slice(0, 10).map((h) => (
                    <div
                      key={h.drawId}
                      className="flex items-center justify-between py-1 border-b border-slate-700/60 font-led"
                    >
                      <span className="text-slate-400">
                        #{h.drawId} · {h.drawTime}
                      </span>
                      <span className="font-extrabold text-cyan-300 text-sm">
                        A{h.a} · B{h.b} · C{h.c} ({h.jackpot})
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="md:col-span-2 rounded-lg bg-slate-800/70 border border-slate-700 p-3.5">
                <h3 className="font-arcade text-base font-extrabold text-emerald-300 mb-2">
                  ANDAR BAHAR RESULTS
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-led">
                  {andarBaharHistory.slice(0, 9).map((h) => (
                    <div
                      key={h.drawId}
                      className="px-2.5 py-1.5 rounded bg-slate-900/70 border border-slate-700 flex justify-between"
                    >
                      <span className="text-slate-400">{h.drawTime}</span>
                      <span className="font-bold text-amber-300">
                        {h.winner} ({h.jokerCard})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'ACCOUNT' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-lg bg-slate-800/80 border border-slate-700 p-3">
                  <div className="text-xs text-slate-400">Current Points</div>
                  <div className="font-led text-lg font-extrabold text-amber-300 mt-0.5">
                    {balance.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-800/80 border border-slate-700 p-3">
                  <div className="text-xs text-slate-400">Total Played</div>
                  <div className="font-led text-lg font-extrabold text-white mt-0.5">
                    {totalPlayAll.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-800/80 border border-slate-700 p-3">
                  <div className="text-xs text-slate-400">Claimed Wins</div>
                  <div className="font-led text-lg font-extrabold text-emerald-400 mt-0.5">
                    {totalClaimedWin.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-800/80 border border-slate-700 p-3">
                  <div className="text-xs text-slate-400">Unclaimed Wins</div>
                  <div className="font-led text-lg font-extrabold text-sky-300 mt-0.5">
                    {totalPendingWin.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-slate-800/70 border border-slate-700 p-4 space-y-2 text-sm">
                <h3 className="font-arcade text-base font-extrabold text-amber-300">
                  VIRTUAL PAYOUT MULTIPLIERS (AMUSEMENT ONLY)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-200">
                  <div className="flex justify-between py-1 border-b border-slate-700">
                    <span>Spin 2 Win (Exact Digit 0–9)</span>
                    <span className="font-led font-bold text-amber-300">
                      {PAYOUT_MULTIPLIERS.SPIN_2_WIN}x
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-700">
                    <span>Double Chance Jodi (00–99)</span>
                    <span className="font-led font-bold text-amber-300">
                      {PAYOUT_MULTIPLIERS.DC_JODI}x
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-700">
                    <span>Double Chance Andar / Bahar (0–9)</span>
                    <span className="font-led font-bold text-amber-300">
                      {PAYOUT_MULTIPLIERS.DC_ANDAR}x
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-700">
                    <span>Triple Chance Triple / Double / Single</span>
                    <span className="font-led font-bold text-amber-300">
                      {PAYOUT_MULTIPLIERS.TC_TRIPLE}x / {PAYOUT_MULTIPLIERS.TC_DOUBLE}x /{' '}
                      {PAYOUT_MULTIPLIERS.TC_SINGLE}x
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-700">
                    <span>Lucky ABC (A/B/C Match · 2X/3X Jackpot)</span>
                    <span className="font-led font-bold text-amber-300">
                      {PAYOUT_MULTIPLIERS.LUCKY_ABC}x–27x
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-700">
                    <span>Andar Bahar Card Side</span>
                    <span className="font-led font-bold text-amber-300">
                      {PAYOUT_MULTIPLIERS.ANDAR_BAHAR}x
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-emerald-950/50 border border-emerald-500/40 p-4">
                <div>
                  <div className="text-sm font-bold text-emerald-200">Free Amusement Refill</div>
                  <div className="text-xs text-emerald-100/75">
                    Add 10,000 virtual points anytime — no deposits or real money involved.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onRefillChips}
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-arcade text-base font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <Coins className="w-4 h-4" />
                  ADD +10,000 CHIPS
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* =========================== SETTINGS MODAL =========================== */
export const SettingsModal: React.FC<{
  open: boolean;
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onRefillChips: () => void;
  onResetTerminal: () => void;
  onClose: () => void;
}> = ({ open, settings, onUpdateSettings, onRefillChips, onResetTerminal, onClose }) => {
  if (!open) return null;

  const presets: Array<{ id: TimerPreset; title: string; desc: string }> = [
    {
      id: 'FAST',
      title: 'Fast Demo (Recommended)',
      desc: 'Spin 2 Win: 35s · Triple: 45s · Double: 1m · Lucky ABC: 45s',
    },
    {
      id: 'STANDARD',
      title: 'Standard Terminal',
      desc: 'Spin 2 Win: 2m · Triple: 5m · Double: 10m · Lucky ABC: 5m',
    },
    {
      id: 'TURBO',
      title: 'Turbo Speed',
      desc: 'Spin 2 Win: 15s · Triple: 18s · Double: 20s · Lucky ABC: 18s',
    },
  ];

  return (
    <div
      className="absolute inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Terminal Settings"
    >
      <div className="w-full max-w-md bg-slate-900 text-white rounded-xl border-2 border-amber-500/70 shadow-2xl overflow-hidden">
        <div className="bg-slate-950 px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
          <h2 className="font-arcade text-xl font-extrabold tracking-wider text-amber-300">
            TERMINAL SETTINGS
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-1.5 rounded hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Timer Mode */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Draw Timer Interval
            </div>
            <div className="space-y-2">
              {presets.map((p) => {
                const active = settings.timerPreset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, timerPreset: p.id })}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500/15 border-amber-400 text-white'
                        : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <div className="text-sm font-bold">{p.title}</div>
                    <div className="text-xs text-slate-400">{p.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-sm font-semibold">Wheel &amp; Chip Sound Effects</div>
                <div className="text-xs text-slate-400">Synthesized chip taps, wheel ticks, win chime</div>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, soundEnabled: e.target.checked })
                }
                className="w-5 h-5 accent-amber-400 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-sm font-semibold">Auto-Claim Winning Tickets</div>
                <div className="text-xs text-slate-400">
                  Off = Authentic manual Enter Ticket &rarr; CLAIM flow
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.autoClaim}
                onChange={(e) => onUpdateSettings({ ...settings, autoClaim: e.target.checked })}
                className="w-5 h-5 accent-emerald-400 cursor-pointer"
              />
            </label>
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onRefillChips}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Coins className="w-4 h-4" />
              +10,000 Free Chips
            </button>

            <button
              type="button"
              onClick={onResetTerminal}
              className="px-3.5 py-2 rounded-lg bg-red-900/70 hover:bg-red-800 border border-red-500/50 text-red-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================== TOAST NOTIFICATION =========================== */
export const ToastStack: React.FC<{
  toasts: ToastNotice[];
  onDismiss: (id: number) => void;
  onQuickClaim: (ticketNo: string) => void;
}> = ({ toasts, onDismiss, onQuickClaim }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="absolute bottom-3 right-3 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto rounded-xl border-2 px-4 py-3 shadow-2xl flex items-start justify-between gap-3 ${
            t.type === 'win'
              ? 'bg-emerald-950/95 border-amber-400 text-white'
              : t.type === 'success'
              ? 'bg-slate-900/95 border-emerald-400 text-white'
              : t.type === 'error'
              ? 'bg-red-950/95 border-red-400 text-white'
              : 'bg-slate-900/95 border-sky-400 text-white'
          }`}
        >
          <div className="space-y-1">
            <div className="font-arcade text-base font-extrabold tracking-wide text-amber-300 leading-none">
              {t.title}
            </div>
            <div className="text-xs text-slate-100 leading-snug">{t.message}</div>
            {t.ticketNo && t.type === 'win' && (
              <button
                type="button"
                onClick={() => {
                  onQuickClaim(t.ticketNo!);
                  onDismiss(t.id);
                }}
                className="mt-1 px-3 py-1 rounded surface-gold-bar text-slate-950 font-arcade text-xs font-extrabold tracking-wider cursor-pointer"
              >
                CLAIM TICKET #{t.ticketNo}
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
