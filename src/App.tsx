import { useCallback, useEffect, useState } from 'react';
import Mirror from '@/components/Mirror';
import AudioToggle from '@/components/AudioToggle';
import { useAmbientAudio } from '@/hooks/useAmbientAudio';

type Direction = 'forward' | 'back';

// berapa lama satu slide narasi diem sebelum lanjut sendiri
const AUTO_ADVANCE_MS = 8000;

type Slide =
  | { kind: 'text'; label: string; title: string; body: string; nav: 'next' | 'both' | 'enter' }
  | { kind: 'mirror' };

const SLIDES: Slide[] = [
  {
    kind: 'text',
    label: 'Tinjauan Tahun 2026',
    title: 'Satu tahun ini.',
    body: 'Banyak yang terjadi. Ada yang nyata kejadian, ada yang cuma riuh di kepala. Ada hari yang berat banget, ada yang kurus lewatnya. Tapi di sisa-sisa semuanya, ada bagian yang tetap bertahan.',
    nav: 'next',
  },
  {
    kind: 'text',
    label: 'Yang Pergi',
    title: 'Ada yang nggak balik lagi.',
    body: 'Orang, kebiasaan, atau versi lu yang dulu. Tahun ini ada yang pamit pelan-pelan, tanpa suara. Yang tersisa bukan cuma kehilangan, tapi ruang kosong yang sekarang lu isi sendiri.',
    nav: 'both',
  },
  {
    kind: 'text',
    label: 'Januari',
    title: 'Sebagian target cuma jadi judul.',
    body: "Daftar yang lu tulis awal tahun, ada yang coretnya berubah jadi tanda tanya. Nggak apa-apa. Yang tumbuh tahun ini bukan cuma yang lu capai, tapi cara lu nerima yang nggak jadi.",
    nav: 'both',
  },
  {
    kind: 'text',
    label: 'Capek',
    title: 'Capek yang nggak keliatan.',
    body: "Yang gak pernah lu ceritain, yang selalu ditutup pakai 'nggak apa-apa'. Lu kuat tahun ini. Tapi kadang kuat itu cuma cara lain buat pandai nyembunyiin capek.",
    nav: 'both',
  },
  {
    kind: 'text',
    label: 'Yang Bertahan',
    title: 'Hal kecil yang nyalain lu.',
    body: 'Bukan yang besar. Tapi kopi yang kepahitan, lagu lama, doa sebaris sebelum tidur. Justru yang kecil-kecil itu yang pelan-pelan narik lu sampai ke sini.',
    nav: 'both',
  },
  {
    kind: 'text',
    label: 'Diri yang Lalu',
    title: 'Lu udah nggak lagi orang itu.',
    body: 'Ada yang lu rawat, ada yang lu kubur. Tahun ini lu diam-diam berubah, dan nggak semua orang nyadar sejauh apa lu ninggalin diri lu yang dulu.',
    nav: 'both',
  },
  {
    kind: 'text',
    label: 'Sebelum Cermin',
    title: 'Di akhir tahun ini…',
    body: 'Sebelum nutup halaman, ada satu orang yang belum sempat lu dengerin beneran.',
    nav: 'enter',
  },
  { kind: 'mirror' },
];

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
  onEnterMirror,
}: {
  slide: Extract<Slide, { kind: 'text' }>;
  direction: Direction;
  onBack?: () => void;
  onForward?: () => void;
  onEnterMirror?: () => void;
}) {
  const hero = slide.nav === 'next';

  return (
    <div className={`flex h-full flex-col items-center justify-center px-6 text-center ${contentClass(direction)}`}>
      <p
        className="animate-rise font-sans text-xs uppercase tracking-[0.35em] text-faint"
        style={{ animationDelay: '120ms' }}
      >
        {slide.label}
      </p>
      <h1
        className={`animate-rise mt-8 font-serif font-light text-bone ${
          hero
            ? 'text-5xl sm:text-6xl md:text-7xl'
            : 'text-3xl italic leading-snug sm:text-4xl md:text-5xl'
        }`}
        style={{ animationDelay: '300ms' }}
      >
        {slide.title}
      </h1>
      <p
        className="animate-rise mt-8 max-w-xl font-sans text-base font-light leading-relaxed text-ash sm:text-lg"
        style={{ animationDelay: '500ms' }}
      >
        {slide.body}
      </p>
      <div className="animate-rise mt-14 flex flex-wrap items-center justify-center gap-4" style={{ animationDelay: '700ms' }}>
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
        {slide.nav === 'enter' && onEnterMirror && (
          <button onClick={onEnterMirror} className={NAV_BUTTON_PRIMARY}>
            Masuk ke Cermin
          </button>
        )}
      </div>
    </div>
  );
}

function MirrorSlide({ direction, onBack, onRestart }: { direction: Direction; onBack: () => void; onRestart: () => void }) {
  return (
    <div className={`relative flex h-full flex-col items-center justify-center gap-3 px-5 pb-5 pt-14 sm:gap-4 sm:px-8 sm:pb-7 sm:pt-16 ${contentClass(direction)}`}>
      <div className="pointer-events-none absolute left-1/2 top-[18%] h-[48vh] w-[48vh] -translate-x-1/2 rounded-full bg-[#ad9166]/[0.035] blur-[90px]" />
      <div className="relative z-[1] w-full max-w-3xl shrink-0 text-center">
        <h2
          className="animate-rise font-serif text-xl font-light italic leading-snug text-bone sm:text-2xl"
          style={{ animationDelay: '150ms' }}
        >
          Apa yang mau diomongin sama orang ini?
        </h2>
        <p
          className="animate-rise mt-2 font-sans text-xs font-light leading-relaxed text-ash sm:text-sm"
          style={{ animationDelay: '350ms' }}
        >
          Ngobrol sebentar sama diri sendiri&mdash;nggak perlu direkam, nggak perlu rapi.
        </p>
      </div>

      <div
        className="relative z-0 animate-rise flex min-h-0 w-full flex-1 items-center justify-center"
        style={{ animationDelay: '500ms' }}
      >
        <Mirror />
      </div>

      <div className="relative z-[1] animate-rise flex shrink-0 items-center justify-center gap-4" style={{ animationDelay: '700ms' }}>
        <button
          onClick={onBack}
          className="rounded-full border border-bone/20 px-6 py-2.5 font-sans text-[11px] tracking-[0.15em] text-ash transition-all duration-300 hover:border-bone/50 hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone"
        >
          Kembali
        </button>
        <button
          onClick={onRestart}
          className="rounded-full bg-bone px-6 py-2.5 font-sans text-[11px] font-medium tracking-[0.15em] text-obsidian transition-all duration-300 hover:bg-white hover:shadow-[0_0_30px_-8px_rgba(232,229,223,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone"
        >
          Mulai dari Awal
        </button>
      </div>
    </div>
  );
}

export default function App() {
  // deep-link: /#7 jumps straight to a slide (e.g. the mirror) for the event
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

  // auto-play: maju sendiri tiap narasi, berenti di cermin (slide terakhir)
  useEffect(() => {
    if (index >= SLIDES.length - 1) return;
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
            onEnterMirror={() => go(SLIDES.length - 1, 'forward')}
          />
        ) : (
          <MirrorSlide direction={direction} onBack={() => go(index - 1, 'back')} onRestart={() => go(0, 'back')} />
        )}
      </main>

      {index !== SLIDES.length - 1 && (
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
