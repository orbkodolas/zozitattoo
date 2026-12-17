import { Star } from 'lucide-react';
import { site } from '../data/site';
import SectionHeading from './SectionHeading';

// Kiemelt Google vélemények a szalon adatlapjáról.
const reviews = [
  {
    name: 'Google vélemény',
    text: 'Zozi profi munkát végez minden alkalommal.',
  },
  {
    name: 'Google vélemény',
    text: 'Gyönyörű, igényes, tiszta munka és korrekt ügyfélkezelés.',
  },
  {
    name: 'Google vélemény',
    text: 'Profi tetováló a Zozi, nyugodt szívvel ajánlom.',
  },
];

function Stars({ size = 18 }: { size?: number }) {
  return (
    <span className="flex gap-1" aria-label="5 csillag">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={size} className="fill-white text-white" />
      ))}
    </span>
  );
}

export default function Reviews() {
  return (
    <section
      id="velemenyek"
      className="mx-auto max-w-7xl scroll-mt-16 px-4 py-14 sm:px-6 md:py-24"
    >
      <SectionHeading index="03" eyebrow="Google vélemények" title="VÉLEMÉNYEK" />

      <div className="grid gap-14 md:grid-cols-12 md:gap-8">
        <div data-reveal className="md:col-span-4">
          <p className="font-display text-[clamp(120px,34vw,220px)] leading-[0.85] text-white [text-shadow:0_14px_44px_rgba(255,255,255,0.22)]">
            {site.rating}
          </p>
          <div className="mt-4">
            <Stars size={22} />
          </div>
          <p className="mt-4 max-w-xs text-[17px] leading-relaxed text-neutral-400">
            {site.reviewCount} vélemény alapján a Google felületén.
          </p>
        </div>

        {/* Vélemények vonalas listaként, kártyák nélkül */}
        <div className="md:col-span-7 md:col-start-6">
          {reviews.map((review, i) => (
            <figure
              key={i}
              data-reveal
              className="border-t border-white/20 py-8 first:pt-2 last:border-b"
            >
              <div className="flex items-start justify-between gap-6">
                <span aria-hidden="true" className="quote-mark">
                  &ldquo;
                </span>
                <span className="font-display text-xl tracking-[0.2em] text-neutral-600">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <blockquote className="mt-2 max-w-xl text-[21px] leading-snug font-medium text-white md:text-2xl">
                {review.text}
              </blockquote>
              <figcaption className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Stars size={15} />
                <span className="text-[12px] font-semibold tracking-[0.24em] text-neutral-500 uppercase">
                  {review.name}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
