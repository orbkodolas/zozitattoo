const words = [
  'Realisztikus tetoválás',
  'Fekete-fehér',
  'Színes munkák',
  '17+ év tapasztalat',
  'Budapest, Kispest',
];

/** Futó tipográfiai sáv a szakaszok között (MYSTA / Vitalina referencia). */
export default function Marquee() {
  const row = [...words, ...words];
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-y border-white/15 py-1.5 select-none"
    >
      <div className="marquee-track flex w-max items-center gap-8 pr-8">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center gap-8">
            {row.map((word, i) => (
              <span key={`${half}-${i}`} className="flex items-center gap-8">
                <span
                  className={`translate-y-[3px] font-display text-[26px] leading-none tracking-[0.08em] whitespace-nowrap md:translate-y-1 md:text-4xl ${
                    i % 2 === 0 ? 'text-white' : 'text-outline'
                  }`}
                >
                  {word.toUpperCase()}
                </span>
                <img
                  src={`${import.meta.env.BASE_URL}logo-zozi.svg`}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="h-5 w-5 shrink-0 self-center opacity-80 md:h-7 md:w-7"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
