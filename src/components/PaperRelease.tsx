const INK_LINES = [
  'M62 112 q10 -14 18 -2 t20 -3 q9 -12 16 0 t24 -2 q14 -9 22 1 t30 -4 q12 -6 26 2',
  'M62 152 q10 -14 18 -2 t20 -3 q9 -12 16 0 t24 -2 q14 -9 22 1 t30 -4 q12 -6 26 2',
  'M62 192 q10 -14 18 -2 t20 -3 q9 -12 16 0 t24 -2 q14 -9 22 1 t30 -4 q12 -6 26 2',
  'M62 232 q10 -14 18 -2 t20 -3 q9 -12 16 0 t24 -2 q14 -9 22 1 t30 -4 q12 -6 26 2',
  'M62 272 q10 -14 18 -2 t20 -3 q9 -12 16 0 t24 -2 q14 -9 22 1 t30 -4 q12 -6 12 2',
];

const DUST: Array<[number, number, number]> = [
  [18, 70, 0],
  [27, 38, 3],
  [72, 62, 1.5],
  [81, 30, 5],
  [64, 80, 7],
  [36, 84, 9],
];

// dekoratif: kertas ditulis lalu dilepas (slide "Kertas")
export default function PaperRelease() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="w-[62vmin] opacity-25">
        <svg className="paper-sheet block h-auto w-full overflow-visible" viewBox="0 0 300 400" fill="none">
          <path d="M30 30H236L270 64V370H30Z" fill="#161619" stroke="#8f8c86" />
          <path d="M236 30V64H270Z" fill="#1e1e22" stroke="#8f8c86" />
          <g stroke="#e8e5df" strokeWidth="1.2" strokeLinecap="round">
            {INK_LINES.map((d, i) => (
              <path
                key={i}
                d={d}
                pathLength={1}
                strokeDasharray="1 2"
                className="paper-ink"
                style={{ animationName: `paper-ink-${i + 1}` }}
              />
            ))}
          </g>
        </svg>
      </div>
      {DUST.map(([x, y, delay], i) => (
        <span
          key={i}
          className="paper-dust"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s` }}
        />
      ))}
    </div>
  );
}