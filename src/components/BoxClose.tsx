// dekoratif: kertas turun masuk kotak, tutup menutup (slide "Kotak")
export default function BoxClose() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-end justify-center">
      <div className="w-[72vmin] opacity-35">
        <svg className="box-scene block h-auto w-full overflow-visible" viewBox="0 0 400 400" fill="none">
          <defs>
            <radialGradient id="box-glow-grad">
              <stop offset="0" stopColor="#e8e5df" stopOpacity=".35" />
              <stop offset="1" stopColor="#e8e5df" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse className="box-glow" cx="200" cy="232" rx="190" ry="90" fill="url(#box-glow-grad)" />
          <path d="M100 230H300L272 200H128Z" fill="#0c0c0e" stroke="#8f8c86" />
          <path className="box-lid" d="M128 200H272L300 230H100Z" fill="#1e1e22" stroke="#e8e5df" />
          <g className="box-paper">
            <path d="M170 60H220L232 72V102H170Z" fill="#1e1e22" stroke="#e8e5df" />
            <path d="M180 76h34M180 85h40M180 94h24" stroke="#8f8c86" />
          </g>
          <path d="M100 230H300L292 330H108Z" fill="#161619" stroke="#8f8c86" />
        </svg>
      </div>
    </div>
  );
}