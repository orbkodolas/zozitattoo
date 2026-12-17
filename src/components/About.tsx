import { site } from '../data/site';
import { useImages } from '../store/ImagesContext';
import SectionHeading from './SectionHeading';
import { SkeletonBlock, SkeletonImage } from './Skeleton';

const stats = [
  { value: `${site.experienceYears}+ év`, label: 'Tetoválói tapasztalat' },
  { value: site.rating, label: `Google értékelés, ${site.reviewCount} vélemény` },
  { value: 'Hétköznap', label: 'Nyitvatartás, hétvégén zárva' },
];

export default function About() {
  const { aboutImage, imagesLoading } = useImages();

  return (
    <section
      id="bemutatkozas"
      className="relative mx-auto max-w-7xl scroll-mt-16 overflow-hidden px-4 pt-2 pb-10 sm:px-6 md:pt-5 md:pb-16"
    >
      <SectionHeading index="01" eyebrow="Bemutatkozás" title="MISINSZKI ZOLTÁN" />

      <div className="relative grid items-start gap-6 md:grid-cols-12 md:gap-8">
        {/* Körvonalas óriás szó a kép mögött (Vitalina referencia) */}
        <span
          aria-hidden="true"
          data-parallax="60"
          className="text-outline-faint pointer-events-none absolute -top-6 left-0 z-0 font-display text-[clamp(90px,26vw,240px)] leading-none tracking-[0.02em] whitespace-nowrap select-none"
        >
          REALIZMUS
        </span>

        {(imagesLoading || aboutImage) && (
          <figure data-reveal className="relative z-10 w-[84%] md:col-span-5 md:mt-16 md:w-full">
            {imagesLoading || !aboutImage ? (
              <SkeletonBlock className="photo-shadow aspect-[25/26] w-full" />
            ) : (
              <SkeletonImage
                src={aboutImage.src}
                alt={aboutImage.alt}
                wrapperClassName="photo-shadow"
                imgClassName="aspect-[25/26] w-full object-cover"
              />
            )}
            <figcaption className="mt-2 flex items-baseline justify-between gap-3 text-[10px] font-semibold tracking-[0.16em] whitespace-nowrap text-neutral-500 uppercase">
              <span>{site.name}</span>
              <span>Budapest, {site.district}</span>
            </figcaption>
          </figure>
        )}

        <div className="relative z-10 md:col-span-6 md:col-start-7">
          <p
            data-reveal
            className="text-[22px] leading-snug font-medium text-white md:text-[28px]"
          >
            Több mint {site.experienceYears} éve tetoválok. Munkáim gerincét a{' '}
            <span className="underline decoration-white/40 decoration-2 underline-offset-4">
              realisztikus tetoválások
            </span>{' '}
            adják, főleg fekete-fehérben, de színes munkákat is készítek.
          </p>

          <div data-reveal className="mt-6 space-y-4 text-[17px] leading-relaxed text-neutral-400">
            <p>
              <strong className="text-white">{site.name}</strong> vagyok, a{' '}
              <strong className="text-white">{site.business}</strong> tetoválója Budapest{' '}
              {site.district} városrészében. Minden minta egyedi egyeztetés alapján készül.
            </p>
            <p>
              Ha van ötleted, küldj referencia képet emailben, vagy hívj fel, és megbeszéljük a
              méretet, a helyet és az időpontot. Időpontot telefonon, emailben vagy üzenetben
              kérhetsz tőlem, nyitvatartási időben.
            </p>
          </div>

          {/* Statisztika vonalas listaként, kártyák nélkül (Monolith referencia) */}
          <dl data-reveal className="mt-8">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex items-center justify-between gap-6 border-t border-white/20 py-4 last:border-b"
              >
                <dt className="text-[12px] leading-snug font-semibold tracking-[0.24em] text-neutral-400 uppercase">
                  {stat.label}
                </dt>
                <dd className="font-display text-4xl leading-none tracking-[0.04em] whitespace-nowrap text-white md:text-5xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
