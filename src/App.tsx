import { useCallback, useEffect, useState } from 'react';
import Mirror from '@/components/Mirror';
import AudioToggle from '@/components/AudioToggle';
import PaperRelease from '@/components/PaperRelease';
import BoxClose from '@/components/BoxClose';
import { useAmbientAudio } from '@/hooks/useAmbientAudio';

type Direction = 'forward' | 'back';

// berapa lama satu slide narasi diam sebelum lanjut sendiri
const AUTO_ADVANCE_MS = 8000;

type Slide =
  | {
      kind: 'text';
      label: string;
      title: string;
      body?: string;
      nav: 'next' | 'both' | 'final';
      anim?: 'paper' | 'box';
    }
  | { kind: 'camera' };

const SLIDES: Slide[] = [
  {
    kind: 'text',
    label: 'creative 2025 2026',
    title: "it's a Long Story at 2026",
    nav: 'next',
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
    title: 'Ada satu orang yang paling perlu mendengar sesuatu darimu. Dirimu sendiri.',
    body: "Setelah semua yang telah kamu lalui di tahun ini, jika kamu bisa menyampaikan satu pesan kepada dirimu di tahun 2027, apa yang ingin kamu katakan? Sebuah harapan? Sebuah janji? Sebuah pengingat? Atau sekadar ucapan terima kasih karena sudah bertahan?\n\nImagine meeting yourself in 2027. What would you tell yourself?",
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
  },
];

// kamera: slide interactif, auto-play berhenti di sini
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
      </div>
    </div>
  );
}

function CameraSlide({ direction, onBack, onNext }: { direction: Direction; onBack: () => void; onNext: () => void }) {
  return (
    <div
      className={`relative flex h-full flex-col items-center justify-center gap-3 px-5 pb-5 pt-14 sm:gap-4 sm:px-8 sm:pb-7 sm:pt-16 ${contentClass(direction)}`}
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
        <Mirror />
      </div>

      <div
        className="relative z-[1] animate-rise flex shrink-0 items-center justify-center gap-4"
        style={{ animationDelay: '700ms' }}
      >
        <button
          onClick={onBack}
          className="rounded-full border border-bone/20 px-6 py-2.5 font-sans text-[11px] tracking-[0.15em] text-ash transition-all duration-300 hover:border-bone/50 hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone"
        >
          Kembali
        </button>
        <button
          onClick={onNext}
          className="rounded-full bg-bone px-6 py-2.5 font-sans text-[11px] font-medium tracking-[0.15em] text-obsidian transition-all duration-300 hover:bg-white hover:shadow-[0_0_30px_-8px_rgba(232,229,223,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone"
        >
          Lanjut
        </button>
      </div>
    </div>
  );
}

export default function App() {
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

  // me-reset auto-play tiap pindah + menangkap panah keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(index + 1, 'forward');
      if (e.key === 'ArrowLeft') go(index - 1, 'back');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, go]);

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
            onBack={index > 0 ? () => go(index - 1, 'back') : undefined}
            onForward={index < SLIDES.length - 1 ? () => go(index + 1, 'forward') : undefined}
            onRestart={() => go(0, 'back')}
          />
        ) : (
          <CameraSlide
            direction={direction}
            onBack={() => go(index - 1, 'back')}
            onNext={() => go(index + 1, 'forward')}
          />
        )}
      </main>

      {index < CAMERA_INDEX && (
        <p className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 font-sans text-[11px] tracking-[0.25em] text-faint/70 uppercase">
          Slide bergerak sendiri &mdash; gunakan panah untuk berpindah
        </p>
      )}

      {audio.status !== 'failed' && <AudioToggle muted={audio.muted} onToggle={audio.toggleMute} />}

      {/* hidden YouTube player that provides the ambient soundtrack */}
      <div aria-hidden className="pointer-events-none fixed bottom-0 left-0 h-px w-px overflow-hidden opacity-0">
        <div id="yt-ambient" />
      </div>
    </div>
  );
}