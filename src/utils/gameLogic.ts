import {
  AndarBaharHistoryItem,
  DoubleChanceHistoryItem,
  GameMode,
  LuckyAbcHistoryItem,
  Spin2WinHistoryItem,
  Ticket,
  TimerPreset,
  TripleChanceHistoryItem,
} from '../types';

// Exact clockwise slice order from Spin 2 Win reference photos (12 o'clock = 4)
export interface WheelSlice {
  num: number;
  color: string;
  textColor: string;
}

export const SPIN2WIN_SLICES: WheelSlice[] = [
  { num: 4, color: '#7b11ff', textColor: '#090d16' },
  { num: 8, color: '#ffae00', textColor: '#090d16' },
  { num: 0, color: '#c4ff00', textColor: '#090d16' },
  { num: 6, color: '#ff00cc', textColor: '#090d16' },
  { num: 3, color: '#ff1e1e', textColor: '#090d16' },
  { num: 1, color: '#fff000', textColor: '#090d16' },
  { num: 7, color: '#00ecff', textColor: '#090d16' },
  { num: 9, color: '#1b64ff', textColor: '#090d16' },
  { num: 2, color: '#00e639', textColor: '#090d16' },
  { num: 5, color: '#ff5100', textColor: '#090d16' },
];

export const SPIN2WIN_COLOR_MAP: Record<number, { bg: string; text: string }> = {
  4: { bg: '#7b11ff', text: '#ffffff' },
  8: { bg: '#ffae00', text: '#0f172a' },
  0: { bg: '#c4ff00', text: '#0f172a' },
  6: { bg: '#ff00cc', text: '#ffffff' },
  3: { bg: '#ff1e1e', text: '#ffffff' },
  1: { bg: '#fff000', text: '#0f172a' },
  7: { bg: '#00ecff', text: '#0f172a' },
  9: { bg: '#1b64ff', text: '#ffffff' },
  2: { bg: '#00e639', text: '#0f172a' },
  5: { bg: '#ff5100', text: '#0f172a' },
};

// Exact clockwise order from Double Chance reference screenshot
export const DC_OUTER_NUMS = [9, 1, 5, 0, 6, 4, 7, 3, 8, 2];
export const DC_INNER_NUMS = [2, 9, 1, 5, 0, 6, 4, 7, 3, 8];

// Exact clockwise order from Triple Chance reference photo (top = 7, 9, 9 -> 799)
export const TC_OUTER_NUMS = [7, 3, 8, 2, 6, 1, 5, 0, 4, 9];
export const TC_MID_NUMS = [9, 1, 5, 0, 6, 4, 7, 3, 8, 2];
export const TC_INNER_NUMS = [9, 1, 5, 0, 6, 4, 7, 3, 8, 2];

export const SPIN2WIN_CHIPS = [1, 2, 5, 10, 20, 50, 100, 500];
export const DOUBLE_CHANCE_CHIPS = [2, 5, 10, 20, 50, 100, 200, 500];
export const TRIPLE_CHANCE_CHIPS = [1, 10, 20, 50, 100, 500, 1000];
export const LUCKY_ABC_CHIPS = [11, 22, 55, 110, 550, 1100];

export const PAYOUT_MULTIPLIERS = {
  SPIN_2_WIN: 9,
  DC_JODI: 90,
  DC_ANDAR: 9,
  DC_BAHAR: 9,
  TC_SINGLE: 9,
  TC_DOUBLE: 90,
  TC_TRIPLE: 900,
  LUCKY_ABC: 9,
  ANDAR_BAHAR: 1.9,
} as const;

export function getDrawDurationSeconds(game: GameMode, preset: TimerPreset): number {
  if (preset === 'TURBO') {
    if (game === 'SPIN_2_WIN') return 15;
    if (game === 'DOUBLE_CHANCE') return 20;
    if (game === 'TRIPLE_CHANCE') return 20;
    if (game === 'LUCKY_ABC') return 18;
    return 15;
  }
  if (preset === 'STANDARD') {
    if (game === 'SPIN_2_WIN') return 120;
    if (game === 'DOUBLE_CHANCE') return 600;
    if (game === 'TRIPLE_CHANCE') return 300;
    if (game === 'LUCKY_ABC') return 300;
    return 60;
  }
  // FAST preset (default — energetic terminal feel)
  if (game === 'SPIN_2_WIN') return 45;
  if (game === 'DOUBLE_CHANCE') return 60;
  if (game === 'TRIPLE_CHANCE') return 50;
  if (game === 'LUCKY_ABC') return 45;
  return 30;
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatClockTime(date: Date): string {
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
}

export function formatShortTime(date: Date): string {
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${String(hours).padStart(2, '0')}:${minutes}`;
}

export function formatDateTimeStamp(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${dd}/${mm}/${yyyy} ${String(hours).padStart(2, '0')}:${minutes}:${seconds} ${ampm}`;
}

export function generateTicketNo(drawId: number): string {
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${String(drawId).slice(-4)}${rand}`;
}

export function getFamilyNumbers(jodi: string): string[] {
  const d1 = Number(jodi[0]);
  const d2 = Number(jodi[1]);
  const cut = (n: number) => (n + 5) % 10;
  const aVariants = [d1, cut(d1)];
  const bVariants = [d2, cut(d2)];
  const set = new Set<string>();
  for (const a of aVariants) {
    for (const b of bVariants) {
      set.add(`${a}${b}`);
      set.add(`${b}${a}`);
    }
  }
  return Array.from(set).sort();
}

export function evaluateSpin2WinTicket(ticket: Ticket, winningNumber: number): Ticket {
  let winAmount = 0;
  for (const entry of ticket.bets) {
    if (entry.kind === 'SINGLE' && Number(entry.value) === winningNumber) {
      winAmount += entry.amount * PAYOUT_MULTIPLIERS.SPIN_2_WIN;
    }
  }
  return {
    ...ticket,
    winAmount,
    status: winAmount > 0 ? 'WON' : 'LOST',
    resultSummary: `Result: ${winningNumber}`,
  };
}

export function evaluateDoubleChanceTicket(
  ticket: Ticket,
  andar: number,
  bahar: number
): Ticket {
  const winningJodi = `${andar}${bahar}`;
  let winAmount = 0;
  for (const entry of ticket.bets) {
    if (entry.kind === 'JODI' && entry.value === winningJodi) {
      winAmount += entry.amount * PAYOUT_MULTIPLIERS.DC_JODI;
    } else if (entry.kind === 'ANDAR' && Number(entry.value) === andar) {
      winAmount += entry.amount * PAYOUT_MULTIPLIERS.DC_ANDAR;
    } else if (entry.kind === 'BAHAR' && Number(entry.value) === bahar) {
      winAmount += entry.amount * PAYOUT_MULTIPLIERS.DC_BAHAR;
    }
  }
  return {
    ...ticket,
    winAmount,
    status: winAmount > 0 ? 'WON' : 'LOST',
    resultSummary: `Andar ${andar} · Bahar ${bahar} · Jodi ${winningJodi}`,
  };
}

export function evaluateTripleChanceTicket(
  ticket: Ticket,
  d1: number,
  d2: number,
  d3: number
): Ticket {
  const tripleStr = `${d1}${d2}${d3}`;
  const doubleStr = `${d2}${d3}`;
  const singleDigit = d3;
  let winAmount = 0;
  for (const entry of ticket.bets) {
    if (entry.kind === 'TC_TRIPLE' && entry.value === tripleStr) {
      winAmount += entry.amount * PAYOUT_MULTIPLIERS.TC_TRIPLE;
    } else if (entry.kind === 'TC_DOUBLE' && entry.value === doubleStr) {
      winAmount += entry.amount * PAYOUT_MULTIPLIERS.TC_DOUBLE;
    } else if (entry.kind === 'TC_SINGLE' && Number(entry.value) === singleDigit) {
      winAmount += entry.amount * PAYOUT_MULTIPLIERS.TC_SINGLE;
    }
  }
  return {
    ...ticket,
    winAmount,
    status: winAmount > 0 ? 'WON' : 'LOST',
    resultSummary: `Triple ${tripleStr} · Double ${doubleStr} · Single ${singleDigit}`,
  };
}

export function evaluateLuckyAbcTicket(
  ticket: Ticket,
  a: number,
  b: number,
  c: number,
  jackpot: string
): Ticket {
  const mult = jackpot === '3X' ? 3 : jackpot === '2X' ? 2 : 1;
  let winAmount = 0;
  for (const entry of ticket.bets) {
    if (entry.kind === 'ABC_A' && Number(entry.value) === a) {
      winAmount += entry.amount * PAYOUT_MULTIPLIERS.LUCKY_ABC * mult;
    } else if (entry.kind === 'ABC_B' && Number(entry.value) === b) {
      winAmount += entry.amount * PAYOUT_MULTIPLIERS.LUCKY_ABC * mult;
    } else if (entry.kind === 'ABC_C' && Number(entry.value) === c) {
      winAmount += entry.amount * PAYOUT_MULTIPLIERS.LUCKY_ABC * mult;
    }
  }
  return {
    ...ticket,
    winAmount,
    status: winAmount > 0 ? 'WON' : 'LOST',
    resultSummary: `A${a} · B${b} · C${c}${mult > 1 ? ` (${jackpot})` : ''}`,
  };
}

export function evaluateAndarBaharTicket(
  ticket: Ticket,
  winner: 'ANDAR' | 'BAHAR',
  jokerCard: string
): Ticket {
  let winAmount = 0;
  for (const entry of ticket.bets) {
    if (entry.kind === 'AB_SIDE' && entry.value === winner) {
      winAmount += Math.round(entry.amount * PAYOUT_MULTIPLIERS.ANDAR_BAHAR);
    }
  }
  return {
    ...ticket,
    winAmount,
    status: winAmount > 0 ? 'WON' : 'LOST',
    resultSummary: `Joker ${jokerCard} · ${winner} Won`,
  };
}

export function createInitialSpin2WinHistory(): Spin2WinHistoryItem[] {
  const now = Date.now();
  const sampleNums = [0, 8, 8, 4, 6, 2, 9, 9];
  return sampleNums.map((num, i) => ({
    drawId: 1684277 - i,
    drawTime: formatShortTime(new Date(now - (i + 1) * 120_000)),
    winningNumber: num,
    timestamp: now - (i + 1) * 120_000,
  }));
}

export function createInitialDoubleChanceHistory(): DoubleChanceHistoryItem[] {
  const now = Date.now();
  const sample: Array<[number, number]> = [
    [9, 2],
    [7, 2],
    [8, 5],
    [2, 1],
  ];
  return sample.map(([andar, bahar], i) => ({
    drawId: 690618 - i,
    drawTime: formatClockTime(new Date(now - (i + 1) * 600_000)),
    andar,
    bahar,
    jodi: `${andar}${bahar}`,
    timestamp: now - (i + 1) * 600_000,
  }));
}

export function createInitialTripleChanceHistory(): TripleChanceHistoryItem[] {
  const now = Date.now();
  const sample: Array<[number, number, number]> = [
    [7, 9, 9],
    [2, 1, 2],
    [9, 6, 2],
    [1, 3, 7],
    [8, 7, 7],
  ];
  return sample.map(([d1, d2, d3], i) => ({
    drawId: 842510 - i,
    drawTime: formatClockTime(new Date(now - (i + 1) * 300_000)),
    d1,
    d2,
    d3,
    triple: `${d1}${d2}${d3}`,
    doubleNum: `${d2}${d3}`,
    singleNum: d3,
    timestamp: now - (i + 1) * 300_000,
  }));
}

export function createInitialLuckyAbcHistory(): LuckyAbcHistoryItem[] {
  const now = Date.now();
  const sample: Array<[number, number, number, string]> = [
    [6, 7, 2, 'n'],
    [4, 3, 8, 'n'],
    [2, 8, 7, 'n'],
    [9, 4, 3, '2X'],
    [7, 2, 0, 'n'],
    [1, 4, 3, 'n'],
    [0, 8, 4, 'n'],
    [4, 8, 2, 'n'],
  ];
  return sample.map(([a, b, c, jackpot], i) => ({
    drawId: 3850205 - i,
    drawTime: formatClockTime(new Date(now - (i + 1) * 900_000)),
    a,
    b,
    c,
    jackpot,
    timestamp: now - (i + 1) * 900_000,
  }));
}

const CARD_RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const CARD_SUITS = ['♠', '♥', '♦', '♣'];

export function pickRandomCard(): { rank: string; suit: string; label: string; isRed: boolean } {
  const rank = CARD_RANKS[Math.floor(Math.random() * CARD_RANKS.length)];
  const suit = CARD_SUITS[Math.floor(Math.random() * CARD_SUITS.length)];
  return {
    rank,
    suit,
    label: `${rank}${suit}`,
    isRed: suit === '♥' || suit === '♦',
  };
}

export function createInitialAndarBaharHistory(): AndarBaharHistoryItem[] {
  const now = Date.now();
  const sample: Array<{ joker: string; winner: 'ANDAR' | 'BAHAR'; cards: number }> = [
    { joker: 'K♠', winner: 'ANDAR', cards: 7 },
    { joker: '7♥', winner: 'BAHAR', cards: 11 },
    { joker: 'Q♦', winner: 'ANDAR', cards: 5 },
    { joker: '9♣', winner: 'BAHAR', cards: 9 },
    { joker: 'A♥', winner: 'ANDAR', cards: 6 },
  ];
  return sample.map((s, i) => ({
    drawId: 210440 - i,
    drawTime: formatShortTime(new Date(now - (i + 1) * 60_000)),
    jokerCard: s.joker,
    winner: s.winner,
    cardsDealt: s.cards,
    timestamp: now - (i + 1) * 60_000,
  }));
}
