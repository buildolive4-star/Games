import { useEffect, useState } from 'react';

export async function requestFullscreenLandscape(): Promise<boolean> {
  try {
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };
    if (!document.fullscreenElement) {
      if (docEl.requestFullscreen) {
        await docEl.requestFullscreen();
      } else if (docEl.webkitRequestFullscreen) {
        await docEl.webkitRequestFullscreen();
      }
    }
  } catch {
    // Fullscreen may require user gesture or be restricted in iframe
  }

  try {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (orientation: string) => Promise<void>;
    };
    if (orientation && typeof orientation.lock === 'function') {
      await orientation.lock('landscape');
    }
    return true;
  } catch {
    return false;
  }
}

export async function exitFullscreenMode(): Promise<void> {
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      await document.exitFullscreen();
    }
  } catch {
    // Ignore
  }
}

export function useViewportState() {
  const [state, setState] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
    isFullscreen: typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false,
  }));

  useEffect(() => {
    const update = () => {
      setState({
        width: window.innerWidth,
        height: window.innerHeight,
        isFullscreen: Boolean(document.fullscreenElement),
      });
    };
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    document.addEventListener('fullscreenchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      document.removeEventListener('fullscreenchange', update);
    };
  }, []);

  const isPortraitMobile = state.height > state.width && state.width < 820;

  return {
    ...state,
    isPortraitMobile,
  };
}
