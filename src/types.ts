export type GameMode =
  | 'SPIN_2_WIN'
  | 'DOUBLE_CHANCE'
  | 'TRIPLE_CHANCE'
  | 'LUCKY_ABC'
  | 'ANDAR_BAHAR';

export type ActiveScreen = 'SPLASH' | 'START' | 'LOGIN' | 'LOBBY' | GameMode;

export type TimerPreset = 'FAST' | 'STANDARD' | 'TURBO';

export interface UserSession {
  retailerCode: string;
  rememberMe: boolean;
  loggedInAt: number;
}

export interface AppSettings {
  soundEnabled: boolean;
  timerPreset: TimerPreset;
  autoClaim: boolean;
}

export interface Spin2WinHistoryItem {
  drawId: number;
  drawTime: string;
  winningNumber: number; // 0-9
  timestamp: number;
}

export interface DoubleChanceHistoryItem {
  drawId: number;
  drawTime: string;
  andar: number; // 0-9 (outer wheel)
  bahar: number; // 0-9 (inner wheel)
  jodi: string;  // "00"-"99"
  timestamp: number;
}

export interface TripleChanceHistoryItem {
  drawId: number;
  drawTime: string;
  d1: number; // outer red ring 0-9 (hundreds)
  d2: number; // mid green ring 0-9 (tens)
  d3: number; // inner lavender ring 0-9 (ones / single)
  triple: string; // "000"-"999"
  doubleNum: string; // "00"-"99" (last two digits)
  singleNum: number; // 0-9 (last digit)
  timestamp: number;
}

export interface LuckyAbcHistoryItem {
  drawId: number;
  drawTime: string;
  a: number; // 0-9
  b: number; // 0-9
  c: number; // 0-9
  jackpot: string; // "n", "2X", "3X"
  timestamp: number;
}

export interface AndarBaharHistoryItem {
  drawId: number;
  drawTime: string;
  jokerCard: string;
  winner: 'ANDAR' | 'BAHAR';
  cardsDealt: number;
  timestamp: number;
}

export interface TicketBetEntry {
  kind:
    | 'SINGLE'
    | 'JODI'
    | 'ANDAR'
    | 'BAHAR'
    | 'AB_SIDE'
    | 'TC_SINGLE'
    | 'TC_DOUBLE'
    | 'TC_TRIPLE'
    | 'ABC_A'
    | 'ABC_B'
    | 'ABC_C';
  label: string;
  value: string;
  amount: number;
}

export type TicketStatus = 'PENDING' | 'WON' | 'LOST' | 'CLAIMED';

export interface Ticket {
  ticketNo: string;
  game: GameMode;
  drawId: number;
  drawTime: string;
  bookedAt: number;
  bets: TicketBetEntry[];
  totalPlay: number;
  winAmount: number;
  status: TicketStatus;
  resultSummary?: string;
  claimedAt?: number;
}

export interface DoubleChanceBets {
  jodi: Record<string, number>;   // "00".."99" -> points
  andar: Record<number, number>;  // 0..9 -> points
  bahar: Record<number, number>;  // 0..9 -> points
}

export interface TripleChanceBets {
  singles: Record<number, number>; // 0..9 -> points
  doubles: Record<string, number>; // "00".."99" -> points
  triples: Record<string, number>; // "000".."999" -> points
}

export interface LuckyAbcBets {
  a: Record<number, number>; // 0..9 -> points
  b: Record<number, number>; // 0..9 -> points
  c: Record<number, number>; // 0..9 -> points
}

export interface ToastNotice {
  id: number;
  type: 'info' | 'success' | 'error' | 'win';
  title: string;
  message: string;
  ticketNo?: string;
}
