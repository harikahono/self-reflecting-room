import { useCallback, useEffect, useRef, useState } from 'react';

const VIDEO_ID = '_f1Wv9A1jpA';
const VOLUME = 35;
const DUCK_VOLUME = 12; // volume lagu pas lagi merekam (tetap kedengeran di mic)

/* eslint-disable @typescript-eslint/no-explicit-any */
let apiPromise: Promise<any> | null = null;

function loadYouTubeApi(): Promise<any> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    if ((window as any).YT?.Player) {
      resolve((window as any).YT);
      return;
    }
    const prev = (window as any).onYouTubeIframeAPIReady;
    (window as any).onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve((window as any).YT);
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => reject(new Error('YouTube API failed to load'));
    document.head.appendChild(script);
    setTimeout(() => reject(new Error('YouTube API timed out')), 15000);
  });
  return apiPromise;
}

type AudioStatus = 'loading' | 'ready' | 'failed';

export function useAmbientAudio() {
  const playerRef = useRef<any>(null);
  const gestureRef = useRef<(() => void) | null>(null);
  const [status, setStatus] = useState<AudioStatus>('loading');
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const duckedRef = useRef(false);

  const tryPlay = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      player.setVolume(duckedRef.current ? DUCK_VOLUME : VOLUME);
      // kalau lagi di-mute manual, jangan sampai player yang belum ready muter dengan suara
      if (mutedRef.current) player.mute();
      player.playVideo();
    } catch {
      // playback attempt can throw while the iframe is still initializing
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        playerRef.current = new YT.Player('yt-ambient', {
          videoId: VIDEO_ID,
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            modestbranding: 1,
            playsinline: 1,
          },
          events: {
            onReady: () => {
              if (cancelled) return;
              setStatus('ready');
              tryPlay();
            },
            onStateChange: (e: any) => {
              if (e.data === (YT.PlayerState?.PLAYING ?? 1)) {
                setPlaying(true);
              } else if (e.data === (YT.PlayerState?.ENDED ?? 0)) {
                playerRef.current?.seekTo(0);
                playerRef.current?.playVideo();
              }
            },
            onError: () => {
              if (!cancelled) setStatus('failed');
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setStatus('failed');
      });

    return () => {
      cancelled = true;
    };
  }, [tryPlay]);

  // browsers block autoplay with sound until a user gesture; retry on the
  // first click or keypress anywhere on the page
  useEffect(() => {
    if (status !== 'ready' || playing) return;

    const onGesture = () => {
      tryPlay();
    };
    gestureRef.current = onGesture;
    document.addEventListener('pointerdown', onGesture);
    document.addEventListener('keydown', onGesture);
    return () => {
      document.removeEventListener('pointerdown', onGesture);
      document.removeEventListener('keydown', onGesture);
    };
  }, [status, playing, tryPlay]);

  const setMutedState = useCallback((next: boolean) => {
    mutedRef.current = next;
    setMuted(next);
    const player = playerRef.current;
    if (!player) return;
    try {
      if (next) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(duckedRef.current ? DUCK_VOLUME : VOLUME);
      }
    } catch {
      // player may not be interactive yet
    }
  }, []);

  // kecilin volume selama rekam (musik tetap masuk ke mic), balikin lagi setelah selesai
  const setDucked = useCallback((on: boolean) => {
    duckedRef.current = on;
    const player = playerRef.current;
    if (!player) return;
    try {
      player.setVolume(on ? DUCK_VOLUME : VOLUME);
    } catch {
      // player may not be interactive yet
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMutedState(!muted);
  }, [muted, setMutedState]);

  const restart = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      player.seekTo(0, true);
      player.playVideo();
    } catch {
      // player may not be interactive yet
    }
  }, []);

  return { status, playing, muted, toggleMute, setMuted: setMutedState, setDucked, restart };
}
