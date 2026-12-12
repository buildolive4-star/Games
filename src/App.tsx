import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActiveScreen,
  AndarBaharHistoryItem,
  AppSettings,
  DoubleChanceHistoryItem,
  GameMode,
  LuckyAbcHistoryItem,
  Spin2WinHistoryItem,
  Ticket,
  TicketBetEntry,
  ToastNotice,
  TripleChanceHistoryItem,
  UserSession,
} from './types';
import {
  createInitialAndarBaharHistory,
  createInitialDoubleChanceHistory,
  createInitialLuckyAbcHistory,
  createInitialSpin2WinHistory,
  createInitialTripleChanceHistory,
  evaluateAndarBaharTicket,
  evaluateDoubleChanceTicket,
  evaluateLuckyAbcTicket,
  evaluateSpin2WinTicket,
  evaluateTripleChanceTicket,
  formatClockTime,
  formatShortTime,
  generateTicketNo,
  getDrawDurationSeconds,
  pickRandomCard,
} from './utils/gameLogic';
import { soundEngine } from './utils/sound';
import { UnitySplashScreen } from './components/UnitySplashScreen';
import { StartScreen } from './components/StartScreen';
import { LoginScreen } from './components/LoginScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { Spin2WinGame } from './components/Spin2WinGame';
import { DoubleChanceGame } from './components/DoubleChanceGame';
import { TripleChanceGame } from './components/TripleChanceGame';
import { LuckyAbcGame } from './components/LuckyAbcGame';
import { AndarBaharGame } from './components/AndarBaharGame';
import { LandscapeShell } from './components/LandscapeShell';
import {
  AdvanceBookingModal,
  ReportInfoModal,
  SettingsModal,
  TicketReceiptModal,
  ToastStack,
} from './components/Modals';

const STORAGE_KEY = 'play_golden_casino_state_v2';
const STARTING_BALANCE = 100000;

interface PersistedData {
  session: UserSession | null;
  lastRetailerCode: string;
  rememberMe: boolean;
  balance: number;
  settings: AppSettings;
  tickets: Ticket[];
  spin2WinHistory: Spin2WinHistoryItem[];
  doubleChanceHistory: DoubleChanceHistoryItem[];
  tripleChanceHistory: TripleChanceHistoryItem[];
  luckyAbcHistory: LuckyAbcHistoryItem[];
  andarBaharHistory: AndarBaharHistoryItem[];
}

function loadInitialState(): PersistedData {
  const defaults: PersistedData = {
    session: null,
    lastRetailerCode: 'pb113',
    rememberMe: true,
    balance: STARTING_BALANCE,
    settings: {
      soundEnabled: true,
      timerPreset: 'FAST',
      autoClaim: false,
    },
    tickets: [],
    spin2WinHistory: createInitialSpin2WinHistory(),
    doubleChanceHistory: createInitialDoubleChanceHistory(),
    tripleChanceHistory: createInitialTripleChanceHistory(),
    luckyAbcHistory: createInitialLuckyAbcHistory(),
    andarBaharHistory: createInitialAndarBaharHistory(),
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    return {
      ...defaults,
      ...parsed,
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
      spin2WinHistory:
        parsed.spin2WinHistory && parsed.spin2WinHistory.length > 0
          ? parsed.spin2WinHistory
          : defaults.spin2WinHistory,
      doubleChanceHistory:
        parsed.doubleChanceHistory && parsed.doubleChanceHistory.length > 0
          ? parsed.doubleChanceHistory
          : defaults.doubleChanceHistory,
      tripleChanceHistory:
        parsed.tripleChanceHistory && parsed.tripleChanceHistory.length > 0
          ? parsed.tripleChanceHistory
          : defaults.tripleChanceHistory,
      luckyAbcHistory:
        parsed.luckyAbcHistory && parsed.luckyAbcHistory.length > 0
          ? parsed.luckyAbcHistory
          : defaults.luckyAbcHistory,
      andarBaharHistory:
        parsed.andarBaharHistory && parsed.andarBaharHistory.length > 0
          ? parsed.andarBaharHistory
          : defaults.andarBaharHistory,
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const initial = useRef<PersistedData>(loadInitialState()).current;

  const [session, setSession] = useState<UserSession | null>(
    initial.rememberMe ? initial.session : null
  );
  const [lastRetailerCode, setLastRetailerCode] = useState<string>(initial.lastRetailerCode);
  const [rememberMe, setRememberMe] = useState<boolean>(initial.rememberMe);
  // Always open with Made with Unity splash -> Grand Nano Banana Start Entrance
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('SPLASH');

  const [balance, setBalance] = useState<number>(initial.balance);
  const [settings, setSettings] = useState<AppSettings>(initial.settings);
  const [tickets, setTickets] = useState<Ticket[]>(initial.tickets);

  // Game Histories
  const [spin2WinHistory, setSpin2WinHistory] = useState<Spin2WinHistoryItem[]>(
    initial.spin2WinHistory
  );
  const [doubleChanceHistory, setDoubleChanceHistory] = useState<DoubleChanceHistoryItem[]>(
    initial.doubleChanceHistory
  );
  const [tripleChanceHistory, setTripleChanceHistory] = useState<TripleChanceHistoryItem[]>(
    initial.tripleChanceHistory
  );
  const [luckyAbcHistory, setLuckyAbcHistory] = useState<LuckyAbcHistoryItem[]>(
    initial.luckyAbcHistory
  );
  const [andarBaharHistory, setAndarBaharHistory] = useState<AndarBaharHistoryItem[]>(
    initial.andarBaharHistory
  );

  // Spin 2 Win Live State
  const [s2wDrawId, setS2wDrawId] = useState<number>(
    (initial.spin2WinHistory[0]?.drawId || 1684278) + 1
  );
  const [s2wSeconds, setS2wSeconds] = useState<number>(() =>
    getDrawDurationSeconds('SPIN_2_WIN', initial.settings.timerPreset)
  );
  const [s2wSpinning, setS2wSpinning] = useState(false);
  const [s2wWinningNum, setS2wWinningNum] = useState<number>(
    initial.spin2WinHistory[0]?.winningNumber ?? 0
  );
  const [s2wSpinNonce, setS2wSpinNonce] = useState(0);
  const [s2wLastWin, setS2wLastWin] = useState(0);

  // Double Chance Live State
  const [dcDrawId, setDcDrawId] = useState<number>(
    (initial.doubleChanceHistory[0]?.drawId || 690618) + 1
  );
  const [dcSeconds, setDcSeconds] = useState<number>(() =>
    getDrawDurationSeconds('DOUBLE_CHANCE', initial.settings.timerPreset)
  );
  const [dcSpinning, setDcSpinning] = useState(false);
  const [dcWinAndar, setDcWinAndar] = useState<number>(
    initial.doubleChanceHistory[0]?.andar ?? 9
  );
  const [dcWinBahar, setDcWinBahar] = useState<number>(
    initial.doubleChanceHistory[0]?.bahar ?? 2
  );
  const [dcSpinNonce, setDcSpinNonce] = useState(0);
  const [dcLastWin, setDcLastWin] = useState(0);

  // Triple Chance Live State
  const [tcDrawId, setTcDrawId] = useState<number>(
    (initial.tripleChanceHistory[0]?.drawId || 740812) + 1
  );
  const [tcSeconds, setTcSeconds] = useState<number>(() =>
    getDrawDurationSeconds('TRIPLE_CHANCE', initial.settings.timerPreset)
  );
  const [tcSpinning, setTcSpinning] = useState(false);
  const [tcWinTriple, setTcWinTriple] = useState<[number, number, number]>(() => {
    const first = initial.tripleChanceHistory[0];
    return first ? [first.d1, first.d2, first.d3] : [7, 9, 9];
  });
  const [tcSpinNonce, setTcSpinNonce] = useState(0);
  const [tcLastWin, setTcLastWin] = useState(0);

  // Lucky ABC Live State
  const [abcDrawId, setAbcDrawId] = useState<number>(
    (initial.luckyAbcHistory[0]?.drawId || 3850206) + 1
  );
  const [abcSeconds, setAbcSeconds] = useState<number>(() =>
    getDrawDurationSeconds('LUCKY_ABC', initial.settings.timerPreset)
  );
  const [abcSpinning, setAbcSpinning] = useState(false);
  const [abcWinA, setAbcWinA] = useState<number>(initial.luckyAbcHistory[0]?.a ?? 6);
  const [abcWinB, setAbcWinB] = useState<number>(initial.luckyAbcHistory[0]?.b ?? 7);
  const [abcWinC, setAbcWinC] = useState<number>(initial.luckyAbcHistory[0]?.c ?? 2);
  const [abcWinJp, setAbcWinJp] = useState<string>(
    initial.luckyAbcHistory[0]?.jackpot ?? 'n'
  );
  const [abcLastWin, setAbcLastWin] = useState(0);

  // Andar Bahar Live State
  const [abDrawId, setAbDrawId] = useState<number>(
    (initial.andarBaharHistory[0]?.drawId || 210440) + 1
  );
  const [abSeconds, setAbSeconds] = useState<number>(() =>
    getDrawDurationSeconds('ANDAR_BAHAR', initial.settings.timerPreset)
  );
  const [abDealing, setAbDealing] = useState(false);
  const [abJoker, setAbJoker] = useState<string>(
    initial.andarBaharHistory[0]?.jokerCard || 'K♠'
  );
  const [abWinner, setAbWinner] = useState<'ANDAR' | 'BAHAR'>(
    initial.andarBaharHistory[0]?.winner || 'ANDAR'
  );
  const [abLastWin, setAbLastWin] = useState(0);

  // Modals & Toasts
  const [receiptTicket, setReceiptTicket] = useState<Ticket | null>(null);
  const [advanceDraft, setAdvanceDraft] = useState<{
    game: GameMode;
    bets: TicketBetEntry[];
    playPerDraw: number;
  } | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  // Refs for synchronous timer reads
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const s2wDrawIdRef = useRef(s2wDrawId);
  s2wDrawIdRef.current = s2wDrawId;
  const dcDrawIdRef = useRef(dcDrawId);
  dcDrawIdRef.current = dcDrawId;
  const tcDrawIdRef = useRef(tcDrawId);
  tcDrawIdRef.current = tcDrawId;
  const abcDrawIdRef = useRef(abcDrawId);
  abcDrawIdRef.current = abcDrawId;
  const abDrawIdRef = useRef(abDrawId);
  abDrawIdRef.current = abDrawId;

  const s2wSpinningRef = useRef(s2wSpinning);
  s2wSpinningRef.current = s2wSpinning;
  const dcSpinningRef = useRef(dcSpinning);
  dcSpinningRef.current = dcSpinning;
  const tcSpinningRef = useRef(tcSpinning);
  tcSpinningRef.current = tcSpinning;
  const abcSpinningRef = useRef(abcSpinning);
  abcSpinningRef.current = abcSpinning;
  const abDealingRef = useRef(abDealing);
  abDealingRef.current = abDealing;

  const pushToast = useCallback(
    (type: ToastNotice['type'], title: string, message: string, ticketNo?: string) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [{ id, type, title, message, ticketNo }, ...prev].slice(0, 4));
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 6500);
    },
    []
  );

  // Sync audio mute state
  useEffect(() => {
    soundEngine.setEnabled(settings.soundEnabled);
  }, [settings.soundEnabled]);

  // Persist to localStorage
  useEffect(() => {
    const payload: PersistedData = {
      session: rememberMe ? session : null,
      lastRetailerCode,
      rememberMe,
      balance,
      settings,
      tickets: tickets.slice(0, 120),
      spin2WinHistory: spin2WinHistory.slice(0, 30),
      doubleChanceHistory: doubleChanceHistory.slice(0, 30),
      tripleChanceHistory: tripleChanceHistory.slice(0, 30),
      luckyAbcHistory: luckyAbcHistory.slice(0, 30),
      andarBaharHistory: andarBaharHistory.slice(0, 30),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [
    session,
    lastRetailerCode,
    rememberMe,
    balance,
    settings,
    tickets,
    spin2WinHistory,
    doubleChanceHistory,
    tripleChanceHistory,
    luckyAbcHistory,
    andarBaharHistory,
  ]);

  /* ==================== DRAW EXECUTION LOGIC ==================== */

  const settleTicketsForDraw = useCallback(
    (
      game: GameMode,
      drawId: number,
      evaluator: (ticket: Ticket) => Ticket,
      onWinTotal: (amount: number) => void
    ) => {
      let autoCreditSum = 0;
      let totalWonThisDraw = 0;
      const wonTickets: Ticket[] = [];

      setTickets((prev) =>
        prev.map((t) => {
          if (t.game !== game || t.drawId !== drawId || t.status !== 'PENDING') {
            return t;
          }
          const evaluated = evaluator(t);
          if (evaluated.winAmount > 0) {
            totalWonThisDraw += evaluated.winAmount;
            if (settingsRef.current.autoClaim) {
              autoCreditSum += evaluated.winAmount;
              const claimed: Ticket = {
                ...evaluated,
                status: 'CLAIMED',
                claimedAt: Date.now(),
              };
              wonTickets.push(claimed);
              return claimed;
            } else {
              wonTickets.push(evaluated);
              return evaluated;
            }
          }
          return evaluated;
        })
      );

      window.setTimeout(() => {
        if (totalWonThisDraw > 0) {
          onWinTotal(totalWonThisDraw);
          soundEngine.playWinFanfare();
          if (autoCreditSum > 0) {
            setBalance((b) => b + autoCreditSum);
            pushToast(
              'success',
              'WIN AUTO-CLAIMED!',
              `+${autoCreditSum.toLocaleString()} virtual points credited to balance.`
            );
          } else if (wonTickets.length > 0) {
            const first = wonTickets[0];
            pushToast(
              'win',
              `TICKET WON +${first.winAmount.toLocaleString()} PTS!`,
              `${first.resultSummary} — Enter Ticket #${first.ticketNo} and press CLAIM.`,
              first.ticketNo
            );
          }
        }
      }, 60);
    },
    [pushToast]
  );

  const runSpin2WinDraw = useCallback(() => {
    if (s2wSpinningRef.current) return;
    const currentDraw = s2wDrawIdRef.current;
    const winNum = Math.floor(Math.random() * 10);

    setS2wSpinning(true);
    setS2wWinningNum(winNum);
    setS2wSpinNonce((n) => n + 1);

    window.setTimeout(() => {
      const now = new Date();
      setSpin2WinHistory((prev) => [
        {
          drawId: currentDraw,
          drawTime: formatShortTime(now),
          winningNumber: winNum,
          timestamp: now.getTime(),
        },
        ...prev.slice(0, 29),
      ]);

      settleTicketsForDraw(
        'SPIN_2_WIN',
        currentDraw,
        (t) => evaluateSpin2WinTicket(t, winNum),
        (amt) => setS2wLastWin(amt)
      );

      setS2wDrawId((id) => id + 1);
      setS2wSeconds(getDrawDurationSeconds('SPIN_2_WIN', settingsRef.current.timerPreset));
      setS2wSpinning(false);
    }, 3900);
  }, [settleTicketsForDraw]);

  const runDoubleChanceDraw = useCallback(() => {
    if (dcSpinningRef.current) return;
    const currentDraw = dcDrawIdRef.current;
    const andar = Math.floor(Math.random() * 10);
    const bahar = Math.floor(Math.random() * 10);
    const jodi = `${andar}${bahar}`;

    setDcSpinning(true);
    setDcWinAndar(andar);
    setDcWinBahar(bahar);
    setDcSpinNonce((n) => n + 1);

    window.setTimeout(() => {
      const now = new Date();
      setDoubleChanceHistory((prev) => [
        {
          drawId: currentDraw,
          drawTime: formatClockTime(now),
          andar,
          bahar,
          jodi,
          timestamp: now.getTime(),
        },
        ...prev.slice(0, 29),
      ]);

      settleTicketsForDraw(
        'DOUBLE_CHANCE',
        currentDraw,
        (t) => evaluateDoubleChanceTicket(t, andar, bahar),
        (amt) => setDcLastWin(amt)
      );

      setDcDrawId((id) => id + 1);
      setDcSeconds(getDrawDurationSeconds('DOUBLE_CHANCE', settingsRef.current.timerPreset));
      setDcSpinning(false);
    }, 4000);
  }, [settleTicketsForDraw]);

  const runTripleChanceDraw = useCallback(() => {
    if (tcSpinningRef.current) return;
    const currentDraw = tcDrawIdRef.current;
    const d1 = Math.floor(Math.random() * 10);
    const d2 = Math.floor(Math.random() * 10);
    const d3 = Math.floor(Math.random() * 10);

    setTcSpinning(true);
    setTcWinTriple([d1, d2, d3]);
    setTcSpinNonce((n) => n + 1);

    window.setTimeout(() => {
      const now = new Date();
      setTripleChanceHistory((prev) => [
        {
          drawId: currentDraw,
          drawTime: formatClockTime(now),
          d1,
          d2,
          d3,
          triple: `${d1}${d2}${d3}`,
          doubleNum: `${d2}${d3}`,
          singleNum: d3,
          timestamp: now.getTime(),
        },
        ...prev.slice(0, 29),
      ]);

      settleTicketsForDraw(
        'TRIPLE_CHANCE',
        currentDraw,
        (t) => evaluateTripleChanceTicket(t, d1, d2, d3),
        (amt) => setTcLastWin(amt)
      );

      setTcDrawId((id) => id + 1);
      setTcSeconds(getDrawDurationSeconds('TRIPLE_CHANCE', settingsRef.current.timerPreset));
      setTcSpinning(false);
    }, 4100);
  }, [settleTicketsForDraw]);

  const runLuckyAbcDraw = useCallback(() => {
    if (abcSpinningRef.current) return;
    const currentDraw = abcDrawIdRef.current;
    const a = Math.floor(Math.random() * 10);
    const b = Math.floor(Math.random() * 10);
    const c = Math.floor(Math.random() * 10);
    const jpRoll = Math.random();
    const jackpot: 'n' | '2X' | '3X' = jpRoll < 0.72 ? 'n' : jpRoll < 0.92 ? '2X' : '3X';

    setAbcSpinning(true);
    setAbcWinA(a);
    setAbcWinB(b);
    setAbcWinC(c);
    setAbcWinJp(jackpot);

    window.setTimeout(() => {
      const now = new Date();
      setLuckyAbcHistory((prev) => [
        {
          drawId: currentDraw,
          drawTime: formatClockTime(now),
          a,
          b,
          c,
          jackpot,
          timestamp: now.getTime(),
        },
        ...prev.slice(0, 29),
      ]);

      settleTicketsForDraw(
        'LUCKY_ABC',
        currentDraw,
        (t) => evaluateLuckyAbcTicket(t, a, b, c, jackpot),
        (amt) => setAbcLastWin(amt)
      );

      setAbcDrawId((id) => id + 1);
      setAbcSeconds(getDrawDurationSeconds('LUCKY_ABC', settingsRef.current.timerPreset));
      setAbcSpinning(false);
    }, 3600);
  }, [settleTicketsForDraw]);

  const runAndarBaharDraw = useCallback(() => {
    if (abDealingRef.current) return;
    const currentDraw = abDrawIdRef.current;
    const joker = pickRandomCard();
    const winner: 'ANDAR' | 'BAHAR' = Math.random() < 0.5 ? 'ANDAR' : 'BAHAR';
    const cardsDealt = 4 + Math.floor(Math.random() * 11);

    setAbDealing(true);
    soundEngine.playWheelTick(100);

    window.setTimeout(() => {
      const now = new Date();
      setAbJoker(joker.label);
      setAbWinner(winner);
      setAndarBaharHistory((prev) => [
        {
          drawId: currentDraw,
          drawTime: formatShortTime(now),
          jokerCard: joker.label,
          winner,
          cardsDealt,
          timestamp: now.getTime(),
        },
        ...prev.slice(0, 29),
      ]);

      settleTicketsForDraw(
        'ANDAR_BAHAR',
        currentDraw,
        (t) => evaluateAndarBaharTicket(t, winner, joker.label),
        (amt) => setAbLastWin(amt)
      );

      setAbDrawId((id) => id + 1);
      setAbSeconds(getDrawDurationSeconds('ANDAR_BAHAR', settingsRef.current.timerPreset));
      setAbDealing(false);
    }, 2200);
  }, [settleTicketsForDraw]);

  // Master 1-Second Live Clock (runs whenever logged in)
  useEffect(() => {
    if (!session) return;

    const timer = window.setInterval(() => {
      setS2wSeconds((prev) => {
        if (s2wSpinningRef.current) return prev;
        if (prev <= 1) {
          runSpin2WinDraw();
          return 0;
        }
        return prev - 1;
      });

      setDcSeconds((prev) => {
        if (dcSpinningRef.current) return prev;
        if (prev <= 1) {
          runDoubleChanceDraw();
          return 0;
        }
        return prev - 1;
      });

      setTcSeconds((prev) => {
        if (tcSpinningRef.current) return prev;
        if (prev <= 1) {
          runTripleChanceDraw();
          return 0;
        }
        return prev - 1;
      });

      setAbcSeconds((prev) => {
        if (abcSpinningRef.current) return prev;
        if (prev <= 1) {
          runLuckyAbcDraw();
          return 0;
        }
        return prev - 1;
      });

      setAbSeconds((prev) => {
        if (abDealingRef.current) return prev;
        if (prev <= 1) {
          runAndarBaharDraw();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    session,
    runSpin2WinDraw,
    runDoubleChanceDraw,
    runTripleChanceDraw,
    runLuckyAbcDraw,
    runAndarBaharDraw,
  ]);

  /* ==================== USER ACTIONS ==================== */

  const handleLogin = (retailerCode: string, shouldRemember: boolean) => {
    soundEngine.playWinFanfare();
    const newSession: UserSession = {
      retailerCode,
      rememberMe: shouldRemember,
      loggedInAt: Date.now(),
    };
    setSession(newSession);
    setLastRetailerCode(retailerCode);
    setRememberMe(shouldRemember);
    setBalance((b) => (b < 100 ? STARTING_BALANCE : b + 100));
    setActiveScreen('LOBBY');
    pushToast(
      'success',
      `Welcome, ${retailerCode}!`,
      '+100 Free Amusement Bonus Chips added to your virtual balance.'
    );
  };

  const handleEnterFromStart = () => {
    if (session) {
      setActiveScreen('LOBBY');
    } else {
      setActiveScreen('LOGIN');
    }
  };

  const handleQuickPlayFromStart = (
    game: 'SPIN_2_WIN' | 'DOUBLE_CHANCE' | 'TRIPLE_CHANCE' | 'LUCKY_ABC'
  ) => {
    if (!session) {
      const code = lastRetailerCode || 'pb113';
      setSession({
        retailerCode: code,
        rememberMe: true,
        loggedInAt: Date.now(),
      });
      setLastRetailerCode(code);
      setRememberMe(true);
      setBalance((b) => (b < 100 ? STARTING_BALANCE : b));
    }
    setActiveScreen(game);
  };

  const handleLogout = () => {
    soundEngine.playButtonClick();
    setSession(null);
    setActiveScreen('START');
  };

  const getCurrentDrawMeta = (game: GameMode) => {
    if (game === 'SPIN_2_WIN') {
      const target = new Date(Date.now() + s2wSeconds * 1000);
      return { drawId: s2wDrawId, drawTime: formatClockTime(target), secondsLeft: s2wSeconds };
    }
    if (game === 'DOUBLE_CHANCE') {
      const target = new Date(Date.now() + dcSeconds * 1000);
      return { drawId: dcDrawId, drawTime: formatClockTime(target), secondsLeft: dcSeconds };
    }
    if (game === 'TRIPLE_CHANCE') {
      const target = new Date(Date.now() + tcSeconds * 1000);
      return { drawId: tcDrawId, drawTime: formatClockTime(target), secondsLeft: tcSeconds };
    }
    if (game === 'LUCKY_ABC') {
      const target = new Date(Date.now() + abcSeconds * 1000);
      return { drawId: abcDrawId, drawTime: formatClockTime(target), secondsLeft: abcSeconds };
    }
    const target = new Date(Date.now() + abSeconds * 1000);
    return { drawId: abDrawId, drawTime: formatClockTime(target), secondsLeft: abSeconds };
  };

  const handlePlaceBet = (
    game: GameMode,
    bets: TicketBetEntry[],
    totalPlay: number
  ): boolean => {
    if (totalPlay <= 0 || bets.length === 0) return false;
    if (totalPlay > balance) {
      soundEngine.playError();
      pushToast(
        'error',
        'Insufficient Points',
        'Reduce your stake or add free amusement chips in Reports / Settings.'
      );
      return false;
    }

    const meta = getCurrentDrawMeta(game);
    const ticket: Ticket = {
      ticketNo: generateTicketNo(meta.drawId),
      game,
      drawId: meta.drawId,
      drawTime: meta.drawTime,
      bookedAt: Date.now(),
      bets,
      totalPlay,
      winAmount: 0,
      status: 'PENDING',
    };

    soundEngine.playTicketPrint();
    setBalance((b) => b - totalPlay);
    setTickets((prev) => [ticket, ...prev]);
    setReceiptTicket(ticket);
    return true;
  };

  const handleConfirmAdvanceBooking = (offsets: number[]) => {
    if (!advanceDraft || offsets.length === 0) return;
    const { game, bets, playPerDraw } = advanceDraft;
    const grandTotal = offsets.length * playPerDraw;

    if (grandTotal > balance) {
      soundEngine.playError();
      pushToast('error', 'Insufficient Points', 'Not enough points for selected advance draws.');
      return;
    }

    const meta = getCurrentDrawMeta(game);
    const duration = getDrawDurationSeconds(game, settings.timerPreset);
    const created: Ticket[] = offsets.map((offset) => {
      const targetDrawId = meta.drawId + offset;
      const targetTime = formatClockTime(
        new Date(Date.now() + (meta.secondsLeft + offset * duration) * 1000)
      );
      return {
        ticketNo: generateTicketNo(targetDrawId),
        game,
        drawId: targetDrawId,
        drawTime: targetTime,
        bookedAt: Date.now(),
        bets,
        totalPlay: playPerDraw,
        winAmount: 0,
        status: 'PENDING',
      };
    });

    soundEngine.playTicketPrint();
    setBalance((b) => b - grandTotal);
    setTickets((prev) => [...created, ...prev]);
    setAdvanceDraft(null);
    setReceiptTicket(created[0]);
    pushToast(
      'success',
      'ADVANCE TICKETS BOOKED',
      `Booked ${created.length} upcoming draws (${grandTotal.toLocaleString()} pts total).`
    );
  };

  const handleClaimTicket = (rawTicketNo: string) => {
    const cleaned = rawTicketNo.replace('#', '').trim();
    if (!cleaned) return;

    const found = tickets.find((t) => t.ticketNo === cleaned);
    if (!found) {
      soundEngine.playError();
      pushToast('error', 'Ticket Not Found', `No ticket matched #${cleaned}. Check Reports.`);
      return;
    }
    if (found.status === 'PENDING') {
      soundEngine.playError();
      pushToast(
        'info',
        'Draw Pending',
        `Ticket #${found.ticketNo} is for Draw #${found.drawId} (${found.drawTime}). Wait for draw result.`
      );
      return;
    }
    if (found.status === 'CLAIMED') {
      soundEngine.playError();
      pushToast(
        'info',
        'Already Claimed',
        `Ticket #${found.ticketNo} (+${found.winAmount.toLocaleString()} pts) was already claimed.`
      );
      return;
    }
    if (found.status === 'LOST' || found.winAmount <= 0) {
      soundEngine.playError();
      pushToast(
        'error',
        'No Win on Ticket',
        `Ticket #${found.ticketNo} did not win (${found.resultSummary || 'Draw settled'}).`
      );
      return;
    }

    soundEngine.playWinFanfare();
    setBalance((b) => b + found.winAmount);
    setTickets((prev) =>
      prev.map((t) =>
        t.ticketNo === found.ticketNo
          ? { ...t, status: 'CLAIMED', claimedAt: Date.now() }
          : t
      )
    );
    pushToast(
      'success',
      'TICKET CLAIMED!',
      `+${found.winAmount.toLocaleString()} virtual points credited from Ticket #${found.ticketNo}.`
    );
  };

  const handleUpdateSettings = (next: AppSettings) => {
    const presetChanged = next.timerPreset !== settings.timerPreset;
    setSettings(next);
    if (presetChanged) {
      if (!s2wSpinning) setS2wSeconds(getDrawDurationSeconds('SPIN_2_WIN', next.timerPreset));
      if (!dcSpinning) setDcSeconds(getDrawDurationSeconds('DOUBLE_CHANCE', next.timerPreset));
      if (!tcSpinning) setTcSeconds(getDrawDurationSeconds('TRIPLE_CHANCE', next.timerPreset));
      if (!abcSpinning) setAbcSeconds(getDrawDurationSeconds('LUCKY_ABC', next.timerPreset));
      if (!abDealing) setAbSeconds(getDrawDurationSeconds('ANDAR_BAHAR', next.timerPreset));
      pushToast('info', 'Timer Updated', `Draw timer mode switched to ${next.timerPreset}.`);
    }
  };

  const handleRefillChips = () => {
    soundEngine.playWinFanfare();
    setBalance((b) => b + 10000);
    pushToast('success', 'Free Chips Added', '+10,000 virtual amusement points added.');
  };

  const handleResetTerminal = () => {
    localStorage.removeItem(STORAGE_KEY);
    setBalance(STARTING_BALANCE);
    setTickets([]);
    setSpin2WinHistory(createInitialSpin2WinHistory());
    setDoubleChanceHistory(createInitialDoubleChanceHistory());
    setTripleChanceHistory(createInitialTripleChanceHistory());
    setLuckyAbcHistory(createInitialLuckyAbcHistory());
    setAndarBaharHistory(createInitialAndarBaharHistory());
    setSettingsOpen(false);
    pushToast('info', 'Terminal Reset', 'Balance restored to 100,000 virtual points.');
  };

  const unclaimedWinsCount = tickets.filter((t) => t.status === 'WON').length;

  // 0. MADE WITH UNITY SPLASH SCREEN
  if (activeScreen === 'SPLASH') {
    return (
      <LandscapeShell stageClassName="bg-[#0e1013]">
        <UnitySplashScreen onComplete={() => setActiveScreen('START')} />
      </LandscapeShell>
    );
  }

  // 1. GRAND ROYAL START ENTRANCE (Nano Banana Artwork)
  if (activeScreen === 'START') {
    return (
      <LandscapeShell stageClassName="bg-[#1b0206]">
        <StartScreen
          hasSavedSession={Boolean(session)}
          savedRetailerCode={session?.retailerCode || lastRetailerCode}
          soundEnabled={settings.soundEnabled}
          onEnterCasino={handleEnterFromStart}
          onQuickPlayGame={handleQuickPlayFromStart}
          onToggleSound={() =>
            handleUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
          }
        />
        <ToastStack
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
          onQuickClaim={handleClaimTicket}
        />
      </LandscapeShell>
    );
  }

  // 2. RETAILER LOGIN SCREEN
  if (!session || activeScreen === 'LOGIN') {
    return (
      <LandscapeShell stageClassName="bg-casino-starburst">
        <LoginScreen
          initialRetailerCode={lastRetailerCode}
          initialRememberMe={rememberMe}
          onLogin={handleLogin}
        />
        <ToastStack
          toasts={toasts}
          onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
          onQuickClaim={handleClaimTicket}
        />
      </LandscapeShell>
    );
  }

  const s2wDrawTimeLabel = formatClockTime(new Date(Date.now() + s2wSeconds * 1000));
  const dcDrawTimeLabel = formatClockTime(new Date(Date.now() + dcSeconds * 1000));
  const tcDrawTimeLabel = formatClockTime(new Date(Date.now() + tcSeconds * 1000));
  const abcDrawTimeLabel = formatClockTime(new Date(Date.now() + abcSeconds * 1000));
  const abDrawTimeLabel = formatClockTime(new Date(Date.now() + abSeconds * 1000));

  const stageBgClass =
    activeScreen === 'DOUBLE_CHANCE'
      ? 'bg-[#1a1a1a]'
      : activeScreen === 'SPIN_2_WIN'
      ? 'bg-spin2win-outer'
      : activeScreen === 'TRIPLE_CHANCE'
      ? 'bg-[#2c0309]'
      : activeScreen === 'LUCKY_ABC'
      ? 'bg-lucky-abc'
      : activeScreen === 'ANDAR_BAHAR'
      ? 'bg-gradient-to-b from-[#082d22] via-[#051d16] to-[#030e0b]'
      : 'bg-vip-casino';

  return (
    <LandscapeShell stageClassName={stageBgClass}>
      {activeScreen === 'LOBBY' && (
        <LobbyScreen
          retailerCode={session.retailerCode}
          balance={balance}
          soundEnabled={settings.soundEnabled}
          spin2WinSeconds={s2wSeconds}
          doubleChanceSeconds={dcSeconds}
          tripleChanceSeconds={tcSeconds}
          luckyAbcSeconds={abcSeconds}
          andarBaharSeconds={abSeconds}
          spin2WinLast={spin2WinHistory[0]}
          doubleChanceLast={doubleChanceHistory[0]}
          tripleChanceLast={tripleChanceHistory[0]}
          luckyAbcLast={luckyAbcHistory[0]}
          andarBaharLast={andarBaharHistory[0]}
          unclaimedWinsCount={unclaimedWinsCount}
          onSelectGame={(game) => {
            soundEngine.playButtonClick();
            setActiveScreen(game);
          }}
          onClaimTicket={handleClaimTicket}
          onToggleSound={() =>
            handleUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
          }
          onOpenReport={() => setReportOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onLogout={handleLogout}
        />
      )}

      {activeScreen === 'SPIN_2_WIN' && (
        <Spin2WinGame
          retailerCode={session.retailerCode}
          balance={balance}
          drawId={s2wDrawId}
          drawTimeLabel={s2wDrawTimeLabel}
          secondsLeft={s2wSeconds}
          totalDuration={getDrawDurationSeconds('SPIN_2_WIN', settings.timerPreset)}
          isSpinning={s2wSpinning}
          winningNumber={s2wWinningNum}
          spinNonce={s2wSpinNonce}
          lastWinAmount={s2wLastWin}
          history={spin2WinHistory}
          soundEnabled={settings.soundEnabled}
          onPlaceBet={(bets, total) => handlePlaceBet('SPIN_2_WIN', bets, total)}
          onOpenAdvance={(bets, playPerDraw) =>
            setAdvanceDraft({ game: 'SPIN_2_WIN', bets, playPerDraw })
          }
          onClaimTicket={handleClaimTicket}
          onSwitchScreen={(screen) => {
            soundEngine.playButtonClick();
            setActiveScreen(screen);
          }}
          onToggleSound={() =>
            handleUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
          }
          onOpenReport={() => setReportOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onTriggerInstantDraw={runSpin2WinDraw}
          onLogout={handleLogout}
        />
      )}

      {activeScreen === 'DOUBLE_CHANCE' && (
        <DoubleChanceGame
          retailerCode={session.retailerCode}
          balance={balance}
          drawId={dcDrawId}
          drawTimeLabel={dcDrawTimeLabel}
          secondsLeft={dcSeconds}
          isSpinning={dcSpinning}
          winningAndar={dcWinAndar}
          winningBahar={dcWinBahar}
          spinNonce={dcSpinNonce}
          lastWinAmount={dcLastWin}
          history={doubleChanceHistory}
          soundEnabled={settings.soundEnabled}
          onPlaceBet={(bets, total) => handlePlaceBet('DOUBLE_CHANCE', bets, total)}
          onOpenAdvance={(bets, playPerDraw) =>
            setAdvanceDraft({ game: 'DOUBLE_CHANCE', bets, playPerDraw })
          }
          onClaimTicket={handleClaimTicket}
          onSwitchScreen={(screen) => {
            soundEngine.playButtonClick();
            setActiveScreen(screen);
          }}
          onToggleSound={() =>
            handleUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
          }
          onOpenReport={() => setReportOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onTriggerInstantDraw={runDoubleChanceDraw}
          onLogout={handleLogout}
        />
      )}

      {activeScreen === 'TRIPLE_CHANCE' && (
        <TripleChanceGame
          retailerCode={session.retailerCode}
          balance={balance}
          drawId={tcDrawId}
          drawTimeLabel={tcDrawTimeLabel}
          secondsLeft={tcSeconds}
          isSpinning={tcSpinning}
          winningTriple={tcWinTriple}
          spinNonce={tcSpinNonce}
          lastWinAmount={tcLastWin}
          history={tripleChanceHistory}
          soundEnabled={settings.soundEnabled}
          onPlaceBet={(bets, total) => handlePlaceBet('TRIPLE_CHANCE', bets, total)}
          onOpenAdvance={(bets, playPerDraw) =>
            setAdvanceDraft({ game: 'TRIPLE_CHANCE', bets, playPerDraw })
          }
          onClaimTicket={handleClaimTicket}
          onSwitchScreen={(screen) => {
            soundEngine.playButtonClick();
            setActiveScreen(screen);
          }}
          onToggleSound={() =>
            handleUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
          }
          onOpenReport={() => setReportOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onTriggerInstantDraw={runTripleChanceDraw}
          onLogout={handleLogout}
        />
      )}

      {activeScreen === 'LUCKY_ABC' && (
        <LuckyAbcGame
          retailerCode={session.retailerCode}
          balance={balance}
          drawId={abcDrawId}
          drawTimeLabel={abcDrawTimeLabel}
          secondsLeft={abcSeconds}
          isSpinning={abcSpinning}
          winningA={abcWinA}
          winningB={abcWinB}
          winningC={abcWinC}
          winningJackpot={abcWinJp}
          lastWinAmount={abcLastWin}
          history={luckyAbcHistory}
          soundEnabled={settings.soundEnabled}
          onPlaceBet={(bets, total) => handlePlaceBet('LUCKY_ABC', bets, total)}
          onOpenAdvance={(bets, playPerDraw) =>
            setAdvanceDraft({ game: 'LUCKY_ABC', bets, playPerDraw })
          }
          onClaimTicket={handleClaimTicket}
          onSwitchScreen={(screen) => {
            soundEngine.playButtonClick();
            setActiveScreen(screen);
          }}
          onToggleSound={() =>
            handleUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
          }
          onOpenReport={() => setReportOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onTriggerInstantDraw={runLuckyAbcDraw}
          onLogout={handleLogout}
        />
      )}

      {activeScreen === 'ANDAR_BAHAR' && (
        <AndarBaharGame
          retailerCode={session.retailerCode}
          balance={balance}
          drawId={abDrawId}
          drawTimeLabel={abDrawTimeLabel}
          secondsLeft={abSeconds}
          isDealing={abDealing}
          currentJoker={abJoker}
          lastWinner={abWinner}
          lastWinAmount={abLastWin}
          history={andarBaharHistory}
          soundEnabled={settings.soundEnabled}
          onPlaceBet={(bets, total) => handlePlaceBet('ANDAR_BAHAR', bets, total)}
          onClaimTicket={handleClaimTicket}
          onSwitchScreen={(screen) => {
            soundEngine.playButtonClick();
            setActiveScreen(screen);
          }}
          onToggleSound={() =>
            handleUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })
          }
          onOpenReport={() => setReportOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onTriggerInstantDraw={runAndarBaharDraw}
          onLogout={handleLogout}
        />
      )}

      {/* Modals & Toasts */}
      <TicketReceiptModal
        ticket={receiptTicket}
        retailerCode={session.retailerCode}
        onClose={() => setReceiptTicket(null)}
      />

      {advanceDraft && (
        <AdvanceBookingModal
          open={true}
          game={advanceDraft.game}
          currentDrawId={getCurrentDrawMeta(advanceDraft.game).drawId}
          drawDurationSeconds={getDrawDurationSeconds(advanceDraft.game, settings.timerPreset)}
          secondsLeft={getCurrentDrawMeta(advanceDraft.game).secondsLeft}
          bets={advanceDraft.bets}
          playPerDraw={advanceDraft.playPerDraw}
          balance={balance}
          onConfirm={handleConfirmAdvanceBooking}
          onClose={() => setAdvanceDraft(null)}
        />
      )}

      <ReportInfoModal
        open={reportOpen}
        tickets={tickets}
        spin2WinHistory={spin2WinHistory}
        doubleChanceHistory={doubleChanceHistory}
        tripleChanceHistory={tripleChanceHistory}
        luckyAbcHistory={luckyAbcHistory}
        andarBaharHistory={andarBaharHistory}
        balance={balance}
        onClaimTicket={handleClaimTicket}
        onInspectTicket={(t) => {
          setReportOpen(false);
          setReceiptTicket(t);
        }}
        onRefillChips={handleRefillChips}
        onClose={() => setReportOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onRefillChips={handleRefillChips}
        onResetTerminal={handleResetTerminal}
        onClose={() => setSettingsOpen(false)}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        onQuickClaim={handleClaimTicket}
      />
    </LandscapeShell>
  );
}
