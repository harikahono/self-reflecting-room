import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { getReadyBackupDir, writeLocalBackup } from '@/lib/localBackup';

const MAX_RECORD_MS = 90_000;

type Phase =
  | 'requesting'
  | 'recording'
  | 'readyToSave'
  | 'uploading'
  | 'saved'
  | 'uploadError'
  | 'denied'
  | 'unavailable';

type Direction = 'forward' | 'back';

const MIME_TYPES = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  return MIME_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
}

function formatTime(ms: number) {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const BTN_GHOST =
  'rounded-full border border-bone/20 px-6 py-2.5 font-sans text-[11px] tracking-[0.15em] text-ash transition-all duration-300 hover:border-bone/50 hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone';
const BTN_PRIMARY =
  'rounded-full bg-bone px-6 py-2.5 font-sans text-[11px] font-medium tracking-[0.15em] text-obsidian transition-all duration-300 hover:bg-white hover:shadow-[0_0_30px_-8px_rgba(232,229,223,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone';

const inputClass =
  'w-full rounded-xl border border-bone/20 bg-transparent px-4 py-2.5 font-sans text-sm text-bone outline-none transition-colors placeholder:text-faint focus:border-bone/60';

type Props = {
  userId: string;
  direction: Direction;
  onNext: () => void;
  onRecordingChange: (recording: boolean) => void;
};

// begitu masuk slide kamera, audiens wajib ikut sampai akhir (gak ada tombol kembali)
export default function CameraRecorder({ userId, direction, onNext, onRecordingChange }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const blobRef = useRef<Blob | null>(null);
  const startedAtRef = useRef(0);
  const durationRef = useRef(0);
  const notifiedRef = useRef(false);
  const onRecordingChangeRef = useRef(onRecordingChange);

  const [phase, setPhase] = useState<Phase>('requesting');
  const [attempt, setAttempt] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [name, setName] = useState('');
  const [instagram, setInstagram] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [localBackup, setLocalBackup] = useState<'ok' | 'skip' | 'fail' | null>(null);

  useEffect(() => {
    onRecordingChangeRef.current = onRecordingChange;
  }, [onRecordingChange]);

  // buka kamera + mic lalu auto-start rekam; dibersihin saat keluar slide
  useEffect(() => {
    let cancelled = false;
    let localStream: MediaStream | null = null;

    async function start() {
      setPhase('requesting');
      setElapsed(0);
      setErrorMsg('');
      setLocalBackup(null);
      blobRef.current = null;

      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        setPhase('unavailable');
        return;
      }

      try {
        localStream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: true,
        });
        if (cancelled) {
          localStream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = localStream;

        const video = videoRef.current;
        if (video) {
          video.srcObject = localStream;
          video.muted = true; // cegah feedback; audio tetap masuk ke rekaman
          video.play().catch(() => {});
        }

        const mimeType = pickMimeType();
        const recorder = new MediaRecorder(localStream, {
          ...(mimeType ? { mimeType } : {}),
          videoBitsPerSecond: 1_000_000,
          audioBitsPerSecond: 96_000,
        });
        const chunks: Blob[] = [];
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data);
        };
        recorder.onstop = () => {
          streamRef.current?.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
          durationRef.current = Math.min(Date.now() - startedAtRef.current, MAX_RECORD_MS);
          blobRef.current = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
          if (!cancelled) setPhase('readyToSave');
        };
        recorderRef.current = recorder;
        startedAtRef.current = Date.now();
        recorder.start(1000);
        setPhase('recording');

        if (!notifiedRef.current) {
          notifiedRef.current = true;
          onRecordingChangeRef.current(true);
        }
      } catch (err) {
        localStream?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (cancelled) return;
        if (err instanceof DOMException && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) {
          setPhase('denied');
        } else {
          setPhase('unavailable');
        }
      }
    }

    start();

    return () => {
      cancelled = true;
      const rec = recorderRef.current;
      if (rec && rec.state !== 'inactive') rec.stop();
      recorderRef.current = null;
      localStream?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (notifiedRef.current) {
        notifiedRef.current = false;
        onRecordingChangeRef.current(false);
      }
    };
  }, [attempt]);

  const stopRecording = useCallback(() => {
    const rec = recorderRef.current;
    if (!rec || rec.state === 'inactive') return;
    rec.stop();
    if (notifiedRef.current) {
      notifiedRef.current = false;
      onRecordingChangeRef.current(false);
    }
  }, []);

  // timer + auto-stop di batas maksimum
  useEffect(() => {
    if (phase !== 'recording') return;
    const id = setInterval(() => {
      const el = Date.now() - startedAtRef.current;
      setElapsed(el);
      if (el >= MAX_RECORD_MS) stopRecording();
    }, 200);
    return () => clearInterval(id);
  }, [phase, stopRecording]);

  const save = useCallback(async () => {
    const blob = blobRef.current;
    if (!blob) return;
    setPhase('uploading');
    setErrorMsg('');
    try {
      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      const mime = ext === 'mp4' ? 'video/mp4' : 'video/webm';
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;

      // kirim raw bytes + mime bersih (tanpa parameter codecs): lebih robust lintas browser
      // dan cocok dengan allowed_mime_types bucket (video/webm | video/mp4)
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const { error: uploadError } = await supabase.storage.from('recordings').upload(path, bytes, {
        contentType: mime,
        upsert: false,
      });
      if (uploadError) throw new Error(uploadError.message);

      const cleanName = name.trim() || null;
      const cleanIg = instagram.replace(/^@+/, '').trim() || null;
      const { error: dbError } = await supabase.from('recordings').insert({
        user_id: userId,
        name: cleanName,
        instagram: cleanIg,
        video_path: path,
        duration_ms: durationRef.current,
      });
      if (dbError) {
        await supabase.storage.from('recordings').remove([path]);
        throw new Error(dbError.message);
      }

      // backup lokal ke folder pilihan operator (opsional — cloud udah aman duluan)
      try {
        const dir = await getReadyBackupDir();
        if (dir) {
          await writeLocalBackup(dir, blob, ext, {
            name: cleanName,
            instagram: cleanIg,
            durationMs: durationRef.current,
            userId,
          });
          setLocalBackup('ok');
        } else {
          setLocalBackup('skip');
        }
      } catch {
        setLocalBackup('fail');
      }

      setPhase('saved');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan rekaman.');
      setPhase('uploadError');
    }
  }, [userId, name, instagram]);

  const retryRecording = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  const canRetryCamera = phase === 'denied' || phase === 'unavailable';

  return (
    <div
      className={`relative flex h-full flex-col items-center justify-center gap-3 px-5 pb-5 pt-14 sm:gap-4 sm:px-8 sm:pb-7 sm:pt-16 ${
        direction === 'forward' ? 'animate-slide-right' : 'animate-slide-left'
      }`}
    >
      <div className="pointer-events-none absolute left-1/2 top-[18%] h-[48vh] w-[48vh] -translate-x-1/2 rounded-full bg-[#ad9166]/[0.035] blur-[90px]" />

      <div className="relative z-[1] w-full max-w-3xl shrink-0 text-center">
        <h2
          className="animate-rise font-serif text-xl font-light italic leading-snug text-bone sm:text-2xl"
          style={{ animationDelay: '150ms' }}
        >
          Kamera
        </h2>
        <p
          className="animate-rise mt-2 font-sans text-xs font-light leading-relaxed text-ash sm:text-sm"
          style={{ animationDelay: '350ms' }}
        >
          Lihatlah kamera di hadapanmu.
        </p>
      </div>

      <div
        className="relative z-0 animate-rise flex min-h-0 w-full flex-1 items-center justify-center"
        style={{ animationDelay: '500ms' }}
      >
        <div className="mirror-arrival relative h-full min-h-[300px] w-full max-w-[min(74vw,760px)] aspect-[4/5] max-h-full sm:aspect-[5/4]">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-10 rounded-t-full rounded-b-[2.75rem] bg-[#b39a72]/[0.10] blur-3xl"
          />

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
              className="relative h-full w-full overflow-hidden bg-[#121211] shadow-[inset_0_0_0_1px_rgba(255,244,218,0.1),inset_0_18px_36px_rgba(0,0,0,0.35)]"
              style={{ borderRadius: '999px 999px 1.65rem 1.65rem' }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
                  phase === 'recording' ? 'opacity-100' : 'opacity-0'
                }`}
                style={{ transform: 'scaleX(-1)', filter: 'saturate(.82) contrast(1.04)' }}
              />

              {phase === 'requesting' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center">
                  <div className="h-10 w-10 animate-spin rounded-full border border-faint/60 border-t-bone/70" />
                  <p className="font-serif text-lg italic text-bone/70">Membuka kamera&hellip;</p>
                </div>
              )}

              {phase === 'recording' && (
                <div className="pointer-events-none absolute inset-x-0 top-[18%] flex justify-center">
                  <div className="flex items-center gap-2 rounded-full bg-obsidian/70 px-4 py-1.5 font-sans text-xs tracking-[0.2em] text-bone">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#d97e88]" />
                    REC {formatTime(elapsed)}
                  </div>
                </div>
              )}

              {phase === 'readyToSave' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center">
                  <p className="font-serif text-lg italic text-bone/90">Rekaman selesai.</p>
                  <p className="font-sans text-xs text-ash">Boleh kenalan dulu? (opsional)</p>
                  <div className="w-full max-w-xs space-y-3">
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={80}
                      placeholder="Nama"
                      aria-label="Nama"
                      className={inputClass}
                    />
                    <input
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                      maxLength={80}
                      placeholder="@instagram"
                      aria-label="Instagram"
                      autoCapitalize="none"
                      spellCheck={false}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {phase === 'uploading' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center">
                  <div className="h-10 w-10 animate-spin rounded-full border border-faint/60 border-t-bone/70" />
                  <p className="font-serif text-lg italic text-bone/70">Menyimpan&hellip;</p>
                </div>
              )}

              {phase === 'saved' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-8 text-center">
                  <p className="font-serif text-xl italic text-bone">Tersimpan.</p>
                  <p className="font-sans text-xs text-ash">Pesanmu buat 2027 udah aman.</p>
                  {localBackup === 'ok' && (
                    <p className="font-sans text-[10px] uppercase tracking-[0.25em] text-faint">+ backup lokal ✓</p>
                  )}
                  {localBackup === 'fail' && (
                    <p className="font-sans text-[10px] uppercase tracking-[0.25em] text-faint">
                      backup lokal gagal (cloud aman)
                    </p>
                  )}
                </div>
              )}

              {phase === 'uploadError' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center">
                  <p className="font-serif text-lg italic text-bone/90">Rekamannya belum kesimpen.</p>
                  <p className="max-w-xs font-sans text-xs leading-relaxed text-ash">
                    {errorMsg || 'Koneksi lagi bermasalah.'} Rekamannya masih ada di perangkat ini, coba simpan lagi.
                  </p>
                </div>
              )}

              {canRetryCamera && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-8 text-center">
                  <p className="font-serif text-lg italic text-bone/80">
                    {phase === 'denied' ? 'Kameranya belum bisa kebuka.' : 'Kameranya nggak ketemu.'}
                  </p>
                  <p className="max-w-xs font-sans text-sm leading-relaxed text-ash">
                    {phase === 'denied'
                      ? 'Izin kamera & mic belum diberikan. Kalau kebetulan ngeblok tadi, coba lagi di bawah.'
                      : 'Perangkat ini nggak punya kamera yang bisa dipakai, atau browsernya lagi nggak ngizinin.'}
                  </p>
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

      <div
        className="relative z-[1] animate-rise flex shrink-0 flex-wrap items-center justify-center gap-4"
        style={{ animationDelay: '700ms' }}
      >
        {phase === 'recording' && (
          <button onClick={stopRecording} className={BTN_PRIMARY}>
            Selesai
          </button>
        )}

        {phase === 'readyToSave' && (
          <>
            <button onClick={retryRecording} className={BTN_GHOST}>
              Rekam Ulang
            </button>
            <button onClick={save} className={BTN_PRIMARY}>
              Simpan
            </button>
          </>
        )}

        {phase === 'uploading' && (
          <button disabled className={`${BTN_PRIMARY} opacity-60`}>
            Menyimpan&hellip;
          </button>
        )}

        {phase === 'saved' && (
          <button onClick={onNext} className={BTN_PRIMARY}>
            Lanjut
          </button>
        )}

        {phase === 'uploadError' && (
          <>
            <button onClick={retryRecording} className={BTN_GHOST}>
              Rekam Ulang
            </button>
            <button onClick={save} className={BTN_PRIMARY}>
              Coba Simpan Lagi
            </button>
          </>
        )}

        {canRetryCamera && (
          <>
            <button onClick={() => setAttempt((n) => n + 1)} className={BTN_GHOST}>
              Coba Lagi
            </button>
            <button onClick={onNext} className={BTN_PRIMARY}>
              Lanjut
            </button>
          </>
        )}
      </div>
    </div>
  );
}