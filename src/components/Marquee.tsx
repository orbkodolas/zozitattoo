import { useTranslation } from 'react-i18next';

const wordKeys = [
  'marquee.realistic',
  'marquee.blackWhite',
  'marquee.colour',
  'marquee.experience',
  'marquee.place',
];

/** Futó tipográfiai sáv a szakaszok között (MYSTA / Vitalina referencia). */
export default function Marquee() {
  const { t } = useTranslation();
  const words = wordKeys.map((key) => t(key));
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
