import { useEffect, useRef, useState } from 'react';

type MirrorState =
  | { status: 'requesting' }
  | { status: 'ready' }
  | { status: 'denied' }
  | { status: 'unavailable' };

export default function Mirror() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [state, setState] = useState<MirrorState>({ status: 'requesting' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | null = null;

    async function start() {
      setState({ status: 'requesting' });

      if (!navigator.mediaDevices?.getUserMedia) {
        setState({ status: 'unavailable' });
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          try {
            await video.play();
          } catch {
            // autoplay with muted+playsInline is allowed; ignore if the browser
            // defers until the user interacts
          }
        }
        setState({ status: 'ready' });
      } catch (err) {
        if (cancelled) return;
        if (err instanceof DOMException && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) {
          setState({ status: 'denied' });
        } else {
          setState({ status: 'unavailable' });
        }
      }
    }

    start();

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [attempt]);

  const canRetry = state.status === 'denied' || state.status === 'unavailable';

  return (
    <div className="flex w-full flex-col items-center justify-center">
      <div className="mirror-arrival relative h-full min-h-[300px] w-full max-w-[min(74vw,760px)] aspect-[4/5] max-h-full sm:aspect-[5/4]">
        {/* soft aura behind the mirror */}
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-10 rounded-t-full rounded-b-[2.75rem] bg-[#b39a72]/[0.10] blur-3xl"
        />

        {/* metal frame (arch shape) */}
        <div
          className="relative h-full w-full rounded-t-full p-[7px]"
          style={{
            borderRadius: '999px 999px 2.25rem 2.25rem',
            background:
              'linear-gradient(112deg, #84765f 0%, #302a22 8%, #a28c68 13%, #332c23 18%, #171614 48%, #77674d 85%, #28231d 94%, #9b8765 100%)',
            boxShadow:
              '0 46px 80px -24px rgba(0,0,0,0.95), 0 22px 40px -22px rgba(178,151,108,0.32), inset 0 1px 1px rgba(255,244,218,0.42)',
          }}
        >
          <div
            className={`relative h-full w-full overflow-hidden bg-[#121211] shadow-[inset_0_0_0_1px_rgba(255,244,218,0.1),inset_0_18px_36px_rgba(0,0,0,0.35)]`}
            style={{ borderRadius: '999px 999px 1.65rem 1.65rem' }}
          >
            {/* the video element always exists so the stream can attach as soon as
                it arrives — mounting it only when ready left srcObject without a
                target and the feed never showed */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
                state.status === 'ready' ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ transform: 'scaleX(-1)', filter: 'saturate(.82) contrast(1.04)' }}
            />

            {state.status !== 'ready' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center">
                {state.status === 'requesting' && (
                  <>
                    <div className="h-10 w-10 rounded-full border border-faint/60 border-t-bone/70 animate-spin" />
                    <p className="font-serif text-bone/70 text-lg italic">
                      Membuka cermin&hellip;
                    </p>
                  </>
                )}
                {state.status === 'denied' && (
                  <>
                    <p className="font-serif text-bone/80 text-lg italic">
                      Cerminnya belum bisa kebuka.
                    </p>
                    <p className="text-sm text-ash max-w-xs leading-relaxed">
                      Izin kamera belum diberikan, dan itu nggak apa-apa. Kalau
                      kebetulan ngeblok atau gagal tadi, coba lagi di bawah.
                    </p>
                  </>
                )}
                {state.status === 'unavailable' && (
                  <>
                    <p className="font-serif text-bone/80 text-lg italic">
                      Cerminnya nggak ketemu.
                    </p>
                    <p className="text-sm text-ash max-w-xs leading-relaxed">
                      Kayaknya perangkat ini nggak punya kamera yang bisa dipakai,
                      atau browsernya lagi nggak ngizinin. Tetap bisa ngejalanin
                      obrolannya tanpa cermin kok.
                    </p>
                  </>
                )}

                {canRetry && (
                  <button
                    onClick={() => setAttempt((n) => n + 1)}
                    className="mt-2 rounded-full border border-bone/25 px-6 py-2 font-sans text-xs tracking-wide text-bone transition-all duration-300 hover:border-bone/60 hover:bg-bone/5"
                  >
                    Coba Lagi
                  </button>
                )}
              </div>
            )}

            {/* faint diagonal glint so the glass reads as reflective */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                borderRadius: '999px 999px 1.65rem 1.65rem',
                background:
                  'linear-gradient(116deg, rgba(255,244,218,0.13) 0%, rgba(255,255,255,0.035) 13%, transparent 28%, transparent 72%, rgba(255,244,218,0.035) 100%)',
              }}
            />

            <div
              className="vignette pointer-events-none absolute inset-0"
              style={{ borderRadius: '999px 999px 2rem 2rem' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
