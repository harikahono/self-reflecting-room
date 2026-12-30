import { useCallback, useEffect, useState } from 'react';

const SHOW_MS = 6000;
const STATIC_MS = 900;

// layar pembuka ala TV: poster + disclaimer, lalu "semut-semut" static → login
export default function Intro({ onDone }: { onDone: () => void }) {
  const [stage, setStage] = useState<'showing' | 'static'>('showing');

  const enter = useCallback(() => {
    setStage((s) => (s === 'showing' ? 'static' : s));
  }, []);

  useEffect(() => {
    if (stage !== 'showing') return;
    const t = setTimeout(enter, SHOW_MS);
    return () => clearTimeout(t);
  }, [stage, enter]);

  useEffect(() => {
    if (stage !== 'static') return;
    const t = setTimeout(onDone, STATIC_MS);
    return () => clearTimeout(t);
  }, [stage, onDone]);

  return (
    <div
      className="grain relative flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden bg-obsidian px-6 py-8 text-center"
      onClick={enter}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') enter();
      }}
      role="button"
      tabIndex={0}
      aria-label="Lanjut ke halaman masuk"
    >
      <div
        className={`relative z-10 flex h-full w-full flex-col items-center justify-center gap-5 transition-all duration-700 sm:gap-6 ${
          stage === 'static' ? 'scale-[1.08] opacity-0 blur-md' : ''
        }`}
      >
        <div className="relative overflow-hidden rounded-2xl border border-bone/10 shadow-[0_0_70px_-12px_rgba(232,229,223,0.18)]">
          <img
            src={`${import.meta.env.BASE_URL}intro-poster.jpg`}
            alt=""
            className="block h-auto max-h-[60vh] w-auto max-w-[86vw]"
          />
          <div className="tv-scanlines pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_70px_22px_rgba(0,0,0,0.65)]" />
        </div>

        <div className="flex flex-col items-center gap-1">
          <p className="font-sans text-[10px] uppercase tracking-[0.3em] text-ash">
            This program is the responsibility of
          </p>
          <p className="font-serif text-lg font-light italic text-bone sm:text-xl">SLASH// MEDIA</p>
        </div>
      </div>

      {stage === 'showing' && (
        <p className="pointer-events-none absolute bottom-6 left-1/2 z-10 -translate-x-1/2 font-sans text-[10px] uppercase tracking-[0.3em] text-faint/70">
          Tap untuk lanjut
        </p>
      )}

      {stage === 'static' && <div aria-hidden className="tv-static absolute inset-0 z-20" />}
    </div>
  );
}