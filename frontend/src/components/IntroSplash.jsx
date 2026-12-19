import { useEffect, useRef, useState } from 'react';

const INTRO_STORAGE_KEY = 'pratik_intro_seen_v1';

export function hasSeenIntro() {
  try {
    return window.localStorage.getItem(INTRO_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function markIntroSeen() {
  try {
    window.localStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors (e.g. strict private browsing)
  }
}

export default function IntroSplash({ preloadUrls = [], onDone }) {
  const videoRef = useRef(null);
  const [fading, setFading] = useState(false);
  const [finished, setFinished] = useState(false);
  const doneRef = useRef(false);

  const finishIntro = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    markIntroSeen();
    setFading(true);
    window.setTimeout(() => {
      setFinished(true);
      onDone?.();
    }, 550);
  };

  // Preload portfolio images in the background while the intro plays
  useEffect(() => {
    const uniqueUrls = [...new Set(preloadUrls.filter(Boolean))];
    uniqueUrls.forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }, [preloadUrls]);

  // Lock page scroll while intro is active & ensure autoplay starts cleanly
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const video = videoRef.current;
    if (video) {
      video.muted = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            // Mark as seen as soon as playback starts so reloads never repeat it
            markIntroSeen();
          })
          .catch(() => {
            // If browser blocks autoplay, reveal the portfolio gracefully
            finishIntro();
          });
      }
    }

    // Safety timeout in case the video hangs on a very slow connection
    const safetyTimer = window.setTimeout(() => {
      finishIntro();
    }, 15000);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(safetyTimer);
    };
  }, []);

  if (finished) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-black transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      aria-label="Intro video"
    >
      <video
        ref={videoRef}
        src="/intro.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={finishIntro}
        onError={finishIntro}
        className="h-full w-full object-cover sm:object-contain"
      />

      <button
        type="button"
        onClick={finishIntro}
        className="fixed bottom-6 right-6 z-[101] rounded-full border border-white/20 bg-black/60 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white/90 backdrop-blur-md transition hover:border-[#dc142c] hover:bg-[#dc142c] hover:text-white"
      >
        Skip Intro
      </button>
    </div>
  );
}
