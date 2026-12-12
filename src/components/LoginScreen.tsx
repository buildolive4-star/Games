import React, { useState } from 'react';
import { Maximize2, Minimize2, Save } from 'lucide-react';
import {
  exitFullscreenMode,
  requestFullscreenLandscape,
  useViewportState,
} from '../utils/orientation';
import { GoldenCasinoLogo } from './CasinoLogo';

interface LoginScreenProps {
  initialRetailerCode: string;
  initialRememberMe: boolean;
  onLogin: (retailerCode: string, rememberMe: boolean) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  initialRetailerCode,
  initialRememberMe,
  onLogin,
}) => {
  const [retailerCode, setRetailerCode] = useState(initialRetailerCode || 'R001');
  const [password, setPassword] = useState('1234');
  const [rememberMe, setRememberMe] = useState(initialRememberMe);
  const [error, setError] = useState('');
  const { isFullscreen } = useViewportState();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = retailerCode.trim();
    if (!trimmed) {
      setError('Please enter a Retailer Code (e.g. R001 or pb113).');
      return;
    }
    if (!password.trim()) {
      setError('Please enter a Password.');
      return;
    }
    setError('');
    void requestFullscreenLandscape();
    onLogin(trimmed, rememberMe);
  };

  return (
    <div className="w-[1280px] h-[720px] bg-casino-starburst relative flex items-center justify-between px-[82px] py-[28px] select-none overflow-hidden text-white">
      {/* Top-Right Fullscreen Control */}
      <button
        type="button"
        onClick={() => (isFullscreen ? exitFullscreenMode() : requestFullscreenLandscape())}
        aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen landscape'}
        title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Landscape'}
        className="absolute top-[16px] right-[20px] w-[36px] h-[36px] rounded-[6px] bg-gradient-to-b from-[#fde047] to-[#ca8a04] border-[2px] border-white text-slate-950 shadow-lg flex items-center justify-center hover:brightness-110 cursor-pointer"
      >
        {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
      </button>

      {/* LEFT COLUMN: DARK BURGUNDY LOGIN PANEL + 18+ AMUSEMENT BANNER (Exact Screenshot 2) */}
      <div className="w-[430px] flex flex-col items-center">
        <div className="w-full rounded-[6px] border-[2px] border-[#823322] bg-[#2a0305]/74 px-[28px] pt-[14px] pb-[22px] shadow-[0_14px_38px_rgba(0,0,0,0.65)]">
          <div className="text-right text-[12px] font-extrabold tracking-wide text-white/95">
            FOR AMUSEMENT ONLY
          </div>

          <div className="flex justify-center mt-1 mb-3">
            <GoldenCasinoLogo className="w-[235px]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="rounded-[4px] overflow-hidden border-[2px] border-[#7f1d1d] shadow-inner">
              <label htmlFor="retailer-code" className="sr-only">
                Retailer code
              </label>
              <input
                id="retailer-code"
                type="text"
                value={retailerCode}
                onChange={(e) => setRetailerCode(e.target.value)}
                placeholder="Retailer code..."
                autoComplete="username"
                className="w-full h-[38px] px-3 bg-gradient-to-b from-[#e5e7eb] via-white to-[#e2e8f0] text-slate-900 placeholder:text-slate-500 placeholder:italic text-center font-bold text-[15px] focus:outline-none border-b border-[#991b1b]"
              />
              <label htmlFor="retailer-password" className="sr-only">
                Password
              </label>
              <input
                id="retailer-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password..."
                autoComplete="current-password"
                className="w-full h-[38px] px-3 bg-gradient-to-b from-[#e5e7eb] via-white to-[#e2e8f0] text-slate-900 placeholder:text-slate-500 placeholder:italic text-center font-bold text-[15px] focus:outline-none"
              />
            </div>

            {error && (
              <p className="text-[12px] text-amber-200 bg-red-950/90 border border-red-500/60 rounded px-2.5 py-1 text-center">
                {error}
              </p>
            )}

            <div className="flex flex-col items-end gap-2.5 pt-1 pr-6">
              <button
                type="submit"
                className="w-[126px] h-[34px] rounded-[4px] bg-gradient-to-b from-[#b91c1c] via-[#7f1d1d] to-[#450a0a] border-[2px] border-[#f59e0b] text-black font-sans text-[17px] font-black tracking-wider hover:brightness-115 active:translate-y-[1px] cursor-pointer shadow-[0_3px_10px_rgba(0,0,0,0.65)]"
                style={{ textShadow: '0 1px 0 rgba(255,215,128,0.45)' }}
              >
                LOGIN
              </button>

              <label className="inline-flex items-center gap-2 text-[13px] font-bold text-white cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`w-[22px] h-[22px] rounded-[4px] border-[1.5px] flex items-center justify-center ${
                    rememberMe
                      ? 'bg-[#0284c7] border-white text-white'
                      : 'bg-black/60 border-slate-400 text-slate-400'
                  }`}
                >
                  <Save className="w-3.5 h-3.5" />
                </span>
                <span>Remember Me</span>
              </label>
            </div>
          </form>

          {/* Demo Account Quick-Fill */}
          <div className="mt-4 pt-2 border-t border-red-900/60 flex items-center justify-center gap-3 text-[12px] text-amber-200/85">
            <button
              type="button"
              onClick={() => {
                setRetailerCode('R001');
                setPassword('1234');
              }}
              className="underline decoration-amber-400/60 hover:text-amber-100 cursor-pointer"
            >
              Demo R001
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => {
                setRetailerCode('pb113');
                setPassword('1234');
              }}
              className="underline decoration-amber-400/60 hover:text-amber-100 cursor-pointer"
            >
              Demo pb113
            </button>
          </div>
        </div>

        {/* 18+ STRICTLY FOR AMUSEMENT ONLY BANNER */}
        <div className="w-full mt-[14px] bg-black/90 border-[2px] border-[#991b1b] rounded-[6px] px-3 py-2 flex items-center gap-3 shadow-[0_0_16px_rgba(185,28,28,0.5)]">
          <div className="w-[46px] h-[46px] rounded-[6px] bg-white border-[2px] border-red-600 flex items-center justify-center shrink-0">
            <span className="w-[38px] h-[38px] rounded-full border-[3px] border-red-600 flex items-center justify-center font-arcade text-[19px] font-black text-black leading-none">
              18+
            </span>
          </div>
          <div className="leading-tight">
            <div className="font-sans text-[17px] font-black tracking-wide text-[#dc2626]">
              STRICTLY FOR AMUSEMENT ONLY
            </div>
            <div className="text-[12.5px] font-semibold text-white/90">
              You should be 18 years and above to use this site
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: LARGE MARQUEE LOGO + BLACK BULLET RULES + GOLDEN FREE TO PLAY PLAQUE */}
      <div className="w-[620px] h-full flex flex-col items-center justify-between py-[16px]">
        <div className="flex justify-center pt-1">
          <GoldenCasinoLogo className="w-[320px]" />
        </div>

        <div className="w-full rounded-[8px] bg-black/82 border border-[#450a0a] px-7 py-6 space-y-3.5 text-[18px] font-bold shadow-[0_12px_32px_rgba(0,0,0,0.65)]">
          <p className="flex items-start gap-3">
            <span className="text-white">#</span>
            <span>
              Register and <span className="text-[#f5b027] font-extrabold">PLAY FOR FREE</span>
            </span>
          </p>
          <p className="flex items-start gap-3">
            <span className="text-white">#</span>
            <span>
              Get <span className="text-[#a3e635] text-[22px] font-extrabold">100 FREE CHIPS</span>{' '}
              on every login.
            </span>
          </p>
          <p className="flex items-start gap-3">
            <span className="text-white">#</span>
            <span>
              Great <span className="text-[#ef4444] font-extrabold">PRIZES</span> and{' '}
              <span className="text-[#facc15] font-extrabold">GIFTS</span> to be won on surprise
              competition.
            </span>
          </p>
          <p className="flex items-start gap-3">
            <span className="text-white">#</span>
            <span>
              <span className="text-[#22c55e] font-extrabold">NO DEPOSITS</span> (or) any charges
              required to play on the site
            </span>
          </p>
          <p className="flex items-start gap-3">
            <span className="text-white">#</span>
            <span>No Redemption (or) Cash Winnings.</span>
          </p>
        </div>

        {/* Bottom-Right Golden FREE TO PLAY Plaque */}
        <div className="w-full flex justify-end">
          <div className="rounded-[24px] p-[4px] bg-gradient-to-b from-[#fef08a] via-[#f59e0b] to-[#92400e] shadow-[0_8px_22px_rgba(0,0,0,0.65)]">
            <div className="rounded-[20px] bg-gradient-to-b from-[#fffbeb] via-[#fef3c7] to-[#fcd34d] border-[2px] border-[#b45309] px-6 py-2 text-center">
              <div
                className="font-arcade text-[34px] font-black text-[#22c55e] leading-none tracking-wide"
                style={{ WebkitTextStroke: '1.2px #14532d' }}
              >
                FREE TO PLAY
              </div>
              <div className="text-[12.5px] font-extrabold text-[#78350f] leading-tight mt-0.5">
                Amusement and Social Gaming Site
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
