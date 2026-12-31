import { useCallback, useEffect, useState } from 'react';
import AudioToggle from '@/components/AudioToggle';
import BackupFolderButton from '@/components/BackupFolderButton';
import InstagramIcon from '@/components/InstagramIcon';
import PaperRelease from '@/components/PaperRelease';
import BoxClose from '@/components/BoxClose';
import CameraRecorder from '@/components/CameraRecorder';
import Intro from '@/components/Intro';
import Login from '@/components/Login';
import { useAmbientAudio } from '@/hooks/useAmbientAudio';
import { useAuth } from '@/hooks/useAuth';

type Direction = 'forward' | 'back';

// berapa lama satu slide narasi diam sebelum lanjut sendiri
const AUTO_ADVANCE_MS = 20_000;

type Slide =
  | {
      kind: 'text';
      label: string;
      title: string;
      body?: string;
      nav: 'next' | 'both' | 'final';
      anim?: 'paper' | 'box';
      credit?: { label: string; href: string };
    }
  | { kind: 'camera' };

const INSTAGRAM_CREDIT = {
  label: '@slash.media.co.id',
  href: 'https://www.instagram.com/slash.media.co.id/',
};

const SLIDES: Slide[] = [
  {
    kind: 'text',
    label: 'SLASH// MEDIA PRESENT',
    title: "it's a Long Story at 2026",
    nav: 'next',
    credit: INSTAGRAM_CREDIT,
  },
  {
    kind: 'text',
    label: 'Tinjauan 2026',
    title: 'Tahun ini, banyak hal telah terjadi.',
    body: "Ada tawa yang ingin terus kita ingat. Ada pertemuan yang mengubah hidup kita. Ada kehilangan, kekecewaan, dan mungkin luka yang datang dari seseorang maupun keadaan.\n\nBeberapa hal membuat kita tumbuh. Beberapa lainnya mungkin masih terasa menyakitkan hingga hari ini.\n\nTerlepas dari bagaimana tahun ini memperlakukanmu, kamu sudah sampai sejauh ini.\n\nWhat a year it has been. And that means something.",
    nav: 'both',
  },
  {
    kind: 'text',
    label: 'Kertas',
    title: 'Di hadapanmu, ada selembar kertas.',
    body: "Tuliskan sesuatu yang selama ini masih membebani pikiranmu. Mungkin tentang seseorang, sebuah kejadian, penyesalan, kehilangan, atau sesuatu yang belum sempat kamu ungkapkan.\n\nKamu tidak perlu menuliskan semuanya dengan sempurna. Tidak perlu menyebut nama. Tidak perlu menjelaskan kepada siapa pun.\n\nTuliskan saja apa yang ingin kamu keluarkan.\n\nIt's time to let something go. This is your space. Your story. Your feelings. And your things is safe now.",
    nav: 'both',
    anim: 'paper',
  },
  {
    kind: 'text',
    label: 'Pengingat',
    title: 'Kita tidak pernah benar-benar tahu apa yang akan terjadi esok hari.',
    body: "Akan ada hari-hari yang menyenangkan, tetapi mungkin akan ada juga hari yang kembali menguji kita.\n\nDan itu tidak apa-apa.\n\nJangan biarkan hal buruk mengambil seluruh ruang di ingatanmu. Ingatlah juga orang-orang yang pernah membuatmu tersenyum, pencapaian kecil yang pernah kamu raih, dan momen ketika kamu berhasil melewati sesuatu yang terasa mustahil.\n\nKamu boleh mengingat luka tanpa harus hidup di dalamnya.\n\nDear you, 2027 is waiting. May you find more reasons to smile, and the courage to face whatever comes next.",
    nav: 'both',
  },
  {
    kind: 'text',
    label: 'Pesan',
    title: 'Ada satu orang yang paling perlu mendengar sesuatu darimu.',
    body: "Setelah semua yang telah kamu lalui di tahun ini, kalau kamu bisa menyampaikan satu pesan buat orang itu di tahun 2027, apa yang ingin kamu katakan?\n\nSebuah harapan? Sebuah janji? Sebuah pengingat? Atau sekadar ucapan terima kasih karena sudah bertahan?\n\nKamu bakal ketemu orang itu sebentar lagi.\n\nImagine meeting them in 2027. What would you tell them?",
    nav: 'both',
  },
  {
    kind: 'text',
    label: 'Giliranmu',
    title: "Now, it's your turn.",
    body: "Lihatlah kamera di hadapanmu. Rekam pesan singkat untuk dirimu sendiri di tahun 2027.\n\nCeritakan apa yang ingin kamu capai, apa yang ingin kamu ubah, atau bagaimana kamu ingin menjalani tahun depan. Tidak perlu menjadi sempurna. Tidak perlu terdengar hebat.\n\nJust be honest with yourself. Let this be a reminder of who you were, and who you wanted to become.",
    nav: 'both',
  },
  { kind: 'camera' },
  {
    kind: 'text',
    label: 'Kotak',
    title: 'Masukkan kertas yang telah kamu tulis ke dalam kotak ini.',
    body: "Tutup, dan biarkan beberapa hal tetap menjadi bagian dari masa lalu.\n\nKita tidak tahu apa yang menanti di depan, tetapi semoga 2027 membawa lebih banyak hal baik untuk kita.\n\nSampai jumpa di akhir 2027. Semoga saat itu, kita bertemu dengan lebih banyak cerita menyenangkan untuk dibagikan.\n\nThank you for being here. Take care, and see you in the next chapter.",
    nav: 'final',
    anim: 'box',
    credit: INSTAGRAM_CREDIT,
  },
];

// kamera: slide interaktif, auto-play berhenti di sini
const CAMERA_INDEX = SLIDES.findIndex((s) => s.kind === 'camera');

function contentClass(direction: Direction) {
  return direction === 'forward' ? 'animate-slide-right' : 'animate-slide-left';
}

const NAV_BUTTON =
  'rounded-full border border-bone/15 px-8 py-3 font-sans text-sm tracking-wide text-ash transition-all duration-300 hover:border-bone/40 hover:text-bone';
const NAV_BUTTON_PRIMARY =
  'rounded-full bg-bone px-8 py-3 font-sans text-sm font-medium tracking-wide text-obsidian transition-all duration-300 hover:bg-white hover:shadow-[0_0_40px_-10px_rgba(232,229,223,0.4)]';

function TextSlide({
  slide,
  direction,
  onBack,
  onForward,
  onRestart,
}: {
  slide: Extract<Slide, { kind: 'text' }>;
  direction: Direction;
  onBack?: () => void;
  onForward?: () => void;
  onRestart?: () => void;
}) {
  const hero = slide.nav === 'next';

  return (
    <div
      className={`relative flex h-full flex-col items-center overflow-y-auto px-6 py-12 text-center ${contentClass(direction)}`}
    >
      {slide.anim === 'paper' && <PaperRelease />}
      {slide.anim === 'box' && <BoxClose />}

      <div className="relative z-10 my-auto flex flex-col items-center">
        <p
          className="animate-rise font-sans text-xs uppercase tracking-[0.35em] text-faint"
          style={{ animationDelay: '120ms' }}
        >
          {slide.label}
        </p>
        <h1
          className={`animate-rise mt-5 font-serif font-light text-bone sm:mt-8 ${
            hero
              ? 'text-5xl sm:text-6xl md:text-7xl'
              : 'text-2xl italic leading-snug sm:text-3xl md:text-4xl'
          }`}
          style={{ animationDelay: '300ms' }}
        >
          {slide.title}
        </h1>
        {slide.body && (
          <p
            className="animate-rise mt-5 max-w-xl whitespace-pre-line font-sans text-sm font-light leading-relaxed text-ash sm:mt-7 sm:text-base"
            style={{ animationDelay: '500ms' }}
          >
            {slide.body}
          </p>
        )}
        <div
          className="animate-rise mt-8 flex flex-wrap items-center justify-center gap-4 sm:mt-12"
          style={{ animationDelay: '700ms' }}
        >
          {onBack && (
            <button onClick={onBack} className={NAV_BUTTON}>
              Kembali
            </button>
          )}
          {slide.nav === 'next' && onForward && (
            <button
              onClick={onForward}
              className="group rounded-full border border-bone/25 px-10 py-3 font-sans text-sm tracking-wide text-bone transition-all duration-300 hover:border-bone/60 hover:bg-bone/5 hover:tracking-[0.2em]"
            >
              Lanjut
            </button>
          )}
          {slide.nav === 'both' && onForward && (
            <button onClick={onForward} className={NAV_BUTTON_PRIMARY}>
              Lanjut
            </button>
          )}
          {slide.nav === 'final' && onRestart && (
            <button onClick={onRestart} className={NAV_BUTTON_PRIMARY}>
              Mulai dari Awal
            </button>
          )}
        </div>
        {slide.credit && (
          <a
            href={slide.credit.href}
            target="_blank"
            rel="noopener noreferrer"
            className="animate-rise mt-6 inline-flex items-center gap-2 font-sans text-[11px] tracking-[0.2em] text-ash transition-colors hover:text-bone sm:mt-8"
            style={{ animationDelay: '800ms' }}
          >
            <InstagramIcon size={13} />
            {slide.credit.label}
          </a>
        )}
      </div>
    </div>
  );
}

function Room({ userId, onSignOut }: { userId: string; onSignOut: () => void }) {
  // deep-link: /#6 -> slide kamera, /#7 -> slide penutup
  const [index, setIndex] = useState(() => {
    const n = Number.parseInt(window.location.hash.slice(1), 10);
    return Number.isFinite(n) && n >= 0 && n < SLIDES.length ? n : 0;
  });
  const [direction, setDirection] = useState<Direction>('forward');
  const audio = useAmbientAudio();

  const go = useCallback((next: number, dir: Direction) => {
    if (next < 0 || next >= SLIDES.length) return;
    setDirection(dir);
    setIndex(next);
  }, []);

  // auto-play: maju sendiri tiap narasi, berenti di slide kamera
  useEffect(() => {
    if (index >= CAMERA_INDEX) return;
    const t = setTimeout(() => go(index + 1, 'forward'), AUTO_ADVANCE_MS);
    return () => clearTimeout(t);
  }, [index, go]);

  // menangkap panah keyboard
  // mulai slide kamera: panah kiri dikunci; di slide kamera panah kanan juga dikunci
  // (harus lanjut lewat alur rekam sendiri, gak boleh skip/balik)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && index < CAMERA_INDEX) go(index + 1, 'forward');
      if (e.key === 'ArrowLeft' && index < CAMERA_INDEX) go(index - 1, 'back');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, go]);

  // selama merekam: musik ambience tetap jalan tapi volumenya dikecilin (ducking)
  const setAmbientDucked = audio.setDucked;
  const handleRecordingChange = useCallback(
    (recording: boolean) => {
      setAmbientDucked(recording);
    },
    [setAmbientDucked]
  );

  // pas masuk slide penutup: lagu balik ke awal (intro)
  const restartAmbient = audio.restart;
  useEffect(() => {
    if (index === SLIDES.length - 1) restartAmbient();
  }, [index, restartAmbient]);

  const current = SLIDES[index];

  return (
    <div className="grain relative h-full w-full overflow-hidden bg-obsidian">
      {/* ambient glow */}
      <div
        aria-hidden
        className="animate-breathe pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(232,229,223,0.05) 0%, rgba(232,229,223,0.015) 40%, transparent 70%)',
        }}
      />

      {/* slide progress */}
      <div className="absolute left-1/2 top-8 z-10 flex -translate-x-1/2 gap-2">
        {SLIDES.map((_, i) => (
          <span
            key={i}
            className={`h-1 rounded-full transition-all duration-500 ${
              i === index ? 'w-8 bg-bone/60' : 'w-2 bg-bone/15'
            }`}
          />
        ))}
      </div>

      {/* remount on index change so entry animations replay */}
      <main key={index} className="relative h-full w-full">
        {current.kind === 'text' ? (
          <TextSlide
            slide={current}
            direction={direction}
            onBack={index > 0 && index < CAMERA_INDEX ? () => go(index - 1, 'back') : undefined}
            onForward={index < SLIDES.length - 1 ? () => go(index + 1, 'forward') : undefined}
            onRestart={() => go(0, 'back')}
          />
        ) : (
          <CameraRecorder
            userId={userId}
            direction={direction}
            onNext={() => go(index + 1, 'forward')}
            onRecordingChange={handleRecordingChange}
          />
        )}
      </main>

      {index < CAMERA_INDEX && (
        <p className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 font-sans text-[11px] tracking-[0.25em] text-faint/70 uppercase">
          Slide bergerak sendiri &mdash; gunakan panah untuk berpindah
        </p>
      )}

      <div className="fixed bottom-5 left-5 z-20 flex max-w-[60vw] flex-wrap items-center gap-x-4 gap-y-1">
        <button
          onClick={onSignOut}
          className="font-sans text-[10px] uppercase tracking-[0.25em] text-faint/70 transition-colors hover:text-ash focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone"
        >
          Keluar
        </button>
        <BackupFolderButton className="font-sans text-[10px] uppercase tracking-[0.25em] text-faint/70 transition-colors hover:text-ash focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone" />
      </div>

      {audio.status !== 'failed' && <AudioToggle muted={audio.muted} onToggle={audio.toggleMute} />}

      {/* hidden YouTube player that provides the ambient soundtrack */}
      <div aria-hidden className="pointer-events-none fixed bottom-0 left-0 h-px w-px overflow-hidden opacity-0">
        <div id="yt-ambient" />
      </div>
    </div>
  );
}

export default function App() {
  const { session, loading, signIn, signOut } = useAuth();
  const [introDone, setIntroDone] = useState(false);

  if (loading) {
    return <div className="h-full w-full bg-obsidian" />;
  }
  if (!session) {
    if (!introDone) {
      return <Intro onDone={() => setIntroDone(true)} />;
    }
    return <Login onSignIn={signIn} />;
  }
  return <Room userId={session.user.id} onSignOut={signOut} />;
}