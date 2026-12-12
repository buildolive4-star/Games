import React, { createContext, useContext, useEffect } from 'react';
import { requestFullscreenLandscape, useViewportState } from '../utils/orientation';

interface LandscapeContextValue {
  isRotated90: boolean;
  isFullscreen: boolean;
  scale: number;
}

const LandscapeContext = createContext<LandscapeContextValue>({
  isRotated90: false,
  isFullscreen: false,
  scale: 1,
});

export function useLandscapeContext() {
  return useContext(LandscapeContext);
}

interface LandscapeShellProps {
  children: React.ReactNode;
  stageClassName?: string;
}

const DESIGN_W = 1280;
const DESIGN_H = 720;

/**
 * Pixel-exact 1280x720 (16:9) HD Landscape Gaming Stage.
 * - Portrait mobile (height > width): automatically rotates 90 degrees and scales
 *   to fill the phone horizontally with zero layout collapse or scrolling.
 * - Landscape mobile & desktop: scales cleanly to fill the viewport while keeping
 *   every control, grid cell, and 3D wheel 100% proportional.
 */
export const LandscapeShell: React.FC<LandscapeShellProps> = ({
  children,
  stageClassName = 'bg-[#09152b]',
}) => {
  const { width, height, isFullscreen } = useViewportState();
  const isRotated90 = height > width;

  // Effective landscape viewport dimensions
  const availW = isRotated90 ? height : width;
  const availH = isRotated90 ? width : height;

  // Exact contain scale so nothing ever clips on any 16:9 / 19.5:9 / 20:9 phone or desktop
  const scale = Math.min(availW / DESIGN_W, availH / DESIGN_H);

  // Attempt native Android fullscreen + landscape lock on first interaction if supported
  useEffect(() => {
    let tried = false;
    const tryLock = () => {
      if (tried) return;
      tried = true;
      if (window.innerHeight > window.innerWidth) {
        void requestFullscreenLandscape();
      }
    };
    window.addEventListener('pointerdown', tryLock, { once: true, passive: true });
    return () => window.removeEventListener('pointerdown', tryLock);
  }, []);

  const transformValue = isRotated90
    ? `translate(-50%, -50%) rotate(90deg) scale(${scale})`
    : `translate(-50%, -50%) scale(${scale})`;

  return (
    <LandscapeContext.Provider value={{ isRotated90, isFullscreen, scale }}>
      <div className={`fixed inset-0 w-screen h-dvh overflow-hidden ${stageClassName}`}>
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            width: `${DESIGN_W}px`,
            height: `${DESIGN_H}px`,
            transform: transformValue,
            transformOrigin: 'center center',
          }}
          className="overflow-hidden relative shadow-[0_0_60px_rgba(0,0,0,0.85)]"
        >
          {children}
        </div>
      </div>
    </LandscapeContext.Provider>
  );
};
