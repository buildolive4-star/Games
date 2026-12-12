import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface UnitySplashScreenProps {
  onComplete: () => void;
}

/**
 * Authentic dark-theme "MADE WITH UNITY" startup splash screen (1280x720 landscape)
 * Auto-advances smoothly into the Grand Casino Start Entrance after ~3.1 seconds,
 * or immediately on tap/click.
 */
export const UnitySplashScreen: React.FC<UnitySplashScreenProps> = ({ onComplete }) => {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setFadingOut(true);
    }, 2550);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, 3150);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const handleSkip = () => {
    if (fadingOut) return;
    setFadingOut(true);
    window.setTimeout(onComplete, 260);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleSkip}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleSkip();
      }}
      aria-label="Made with Unity splash screen, tap to continue"
      className="w-[1280px] h-[720px] relative overflow-hidden select-none flex flex-col items-center justify-center cursor-pointer"
      style={{
        background:
          'radial-gradient(ellipse at 50% 48%, #262930 0%, #191b20 55%, #0e1013 100%)',
      }}
    >
      {/* Subtle ambient top sheen */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[180px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, rgba(0, 0, 0, 0) 100%)',
        }}
      />

      {/* Main Centered Unity Lockup */}
      <motion.div
        initial={{ opacity: 0, scale: 0.93 }}
        animate={{ opacity: fadingOut ? 0 : 1, scale: fadingOut ? 1.03 : 1 }}
        transition={{ duration: fadingOut ? 0.55 : 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center justify-center"
      >
        {/* "MADE WITH" tracked uppercase kicker */}
        <div className="text-[19px] font-semibold tracking-[0.48em] text-[#cbd5e1] uppercase mb-7 pl-[0.48em]">
          MADE WITH
        </div>

        {/* Iconic Unity 3D Isometric Cube Mark + "unity" Wordmark */}
        <div className="flex items-center gap-7">
          <svg
            viewBox="0 0 120 120"
            className="w-[104px] h-[104px] drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]"
            aria-hidden="true"
          >
            {/* Unity 3D Isometric Arrow Cube Mark (3 interlocking spatial prongs) */}
            {/* Top-left to top-right upper prong */}
            <path
              d="M60 8 L104 33.5 L88.5 42.5 L60 26 L31.5 42.5 L16 33.5 Z"
              fill="#ffffff"
            />
            {/* Right vertical + lower-right prong */}
            <path
              d="M108 40 L108 89 L92.5 80 L92.5 49 L64 65.5 L64 98.5 L48.5 89.5 L48.5 56.5 Z"
              fill="#e5e7eb"
              opacity="0.0"
            />
            {/* Clean iconic 3-arrow isometric cube geometry */}
            <g fill="#ffffff">
              {/* Top Face V-Arrow */}
              <polygon points="60,7 104,32.5 89,41 60,24.5 31,41 16,32.5" />
              {/* Left Side Arrow */}
              <polygon points="12,40 27,48.5 27,81.5 55.5,98 55.5,115 12,90" fill="#e2e8f0" />
              {/* Right Side Arrow */}
              <polygon points="108,40 108,90 64.5,115 64.5,98 93,81.5 93,48.5" fill="#f8fafc" />
              {/* Inner Center Y-Cutout Highlights forming the 3D spatial cube */}
              <polygon points="60,57 86,42 86,74 60,89" fill="#94a3b8" opacity="0.22" />
              <polygon points="60,57 34,42 34,74 60,89" fill="#64748b" opacity="0.28" />
              {/* Inner bright center vertices */}
              <polygon points="60,36 81,48 60,60 39,48" fill="#ffffff" />
              <polygon points="36,53 57,65 57,89 36,77" fill="#cbd5e1" />
              <polygon points="84,53 84,77 63,89 63,65" fill="#f1f5f9" />
            </g>
          </svg>

          <span
            className="text-[92px] font-bold tracking-[-0.03em] text-white leading-none"
            style={{
              fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
              textShadow: '0 8px 24px rgba(0,0,0,0.45)',
            }}
          >
            unity
          </span>
        </div>

        {/* Minimal thin loading bar below */}
        <div className="mt-14 w-[240px] h-[3px] rounded-full bg-white/15 overflow-hidden">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 2.5, ease: 'easeInOut' }}
            className="h-full rounded-full bg-gradient-to-r from-white/70 via-white to-amber-300"
          />
        </div>
      </motion.div>

      {/* Quiet bottom footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: fadingOut ? 0 : 0.55 }}
        transition={{ duration: 0.6, delay: 0.35 }}
        className="absolute bottom-7 text-[12px] font-medium tracking-[0.22em] text-slate-400 uppercase"
      >
        PLAY GOLDEN CASINO · 3D ARCADE ENGINE · TAP TO CONTINUE
      </motion.div>
    </div>
  );
};
