import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Mail, Navigation, Phone } from 'lucide-react';
import { focusFor } from '../data/images';
import { site } from '../data/site';
import { useImages } from '../store/ImagesContext';
import SectionHeading from './SectionHeading';
import { SkeletonBlock } from './Skeleton';

function Row({
  label,
  children,
  href,
  external,
}: {
  label: string;
  children: React.ReactNode;
  href?: string;
  external?: boolean;
}) {
  const inner = (
    <>
      <span className="w-[7.5rem] shrink-0 pt-1 text-[11px] font-semibold tracking-[0.16em] text-neutral-500 uppercase">
        {label}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
      {href && (
        <ArrowUpRight
          size={22}
          className="shrink-0 text-neutral-500 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
        />
      )}
    </>
  );
  const className =
    'group flex items-start gap-4 border-t border-white/20 py-5 last:border-b';
  if (!href) return <div className={className}>{inner}</div>;
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={`${className} transition hover:bg-white/[0.03]`}
    >
      {inner}
    </a>
  );
}

export default function Contact() {
  const { t } = useTranslation();
  const { backgroundImage, imagesLoading } = useImages();
  const hours = [
    { day: t('contact.monday'), time: '8:30 – 17:00' },
    { day: t('contact.tueFri'), time: '9:00 – 17:00' },
    { day: t('contact.satSun'), time: t('contact.closed') },
  ];
  const [mapLoaded, setMapLoaded] = useState(false);
  const [backgroundLoaded, setBackgroundLoaded] = useState(false);

  return (
    <section id="kapcsolat" className="relative scroll-mt-16 overflow-hidden">
      {(imagesLoading || backgroundImage) && (
        <>
          {imagesLoading || !backgroundImage ? (
            <SkeletonBlock className="absolute inset-0 h-full w-full opacity-40" />
          ) : (
            <>
              {!backgroundLoaded && (
                <SkeletonBlock className="absolute inset-0 h-full w-full opacity-40" />
              )}
              <img
                src={backgroundImage.src}
                alt=""
                aria-hidden
                loading="lazy"
                onLoad={() => setBackgroundLoaded(true)}
                onError={() => setBackgroundLoaded(true)}
                style={{ objectPosition: focusFor(backgroundImage) }}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${backgroundLoaded ? 'opacity-20' : 'opacity-0'}`}
              />
            </>
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-black via-black/75 to-black" />
        </>
      )}

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-24">
        <SectionHeading index="04" eyebrow={t('contact.eyebrow')} title={t('contact.title')} />

        <p data-reveal className="mb-12 max-w-xl text-[17px] leading-relaxed text-neutral-300">
          {t('contact.intro')}
        </p>

        {/* Óriás telefonszám, egy koppintásra hívható */}
        <a
          data-reveal
          href={site.phoneHref}
          className="group block"
          aria-label={t('nav.callNumber', { phone: site.phoneDisplay })}
        >
          <span className="text-[12px] font-semibold tracking-[0.28em] text-neutral-400 uppercase">
            {t('contact.phone')}
          </span>
          <span className="mt-1 block font-display text-[clamp(56px,15.5vw,150px)] leading-[0.9] tracking-[0.02em] whitespace-nowrap text-white transition group-hover:text-neutral-300 [text-shadow:0_14px_44px_rgba(0,0,0,0.8)]">
            {site.phoneDisplay}
          </span>
        </a>

        <div data-reveal className="mt-10 flex gap-0">
          <a
            href={site.phoneHref}
            className="cta-shadow flex flex-1 items-center justify-center gap-2.5 bg-white px-4 py-4 text-base font-bold tracking-wide whitespace-nowrap text-black uppercase transition hover:bg-neutral-200 sm:flex-none sm:px-6"
          >
            <Phone size={19} /> {t('contact.callNow')}
          </a>
          <a
            href={site.emailHref}
            className="cta-shadow-dark flex flex-1 items-center justify-center gap-2.5 border border-white/45 bg-black/45 px-4 py-4 text-base font-bold tracking-wide whitespace-nowrap text-white uppercase backdrop-blur transition hover:bg-white hover:text-black sm:flex-none sm:px-6"
          >
            <Mail size={19} /> {t('contact.email')}
          </a>
        </div>

        <div data-reveal className="mt-16 grid gap-x-16 md:grid-cols-2">
          <div className="min-w-0">
            <Row label={t('contact.email')} href={site.emailHref}>
              <span className="block truncate text-lg font-semibold text-white">
                {site.email}
              </span>
            </Row>
            <Row label="Instagram" href={site.instagramHref} external>
              <span className="block text-lg font-semibold break-all text-white">
                {site.instagram}
              </span>
            </Row>
            <Row label="Facebook" href={site.facebookHref} external>
              <span className="block text-lg font-semibold text-white">{site.facebook}</span>
            </Row>
          </div>
          <div className="min-w-0">
            <Row label={t('contact.address')} href={site.mapHref} external>
              <span className="block text-lg font-semibold text-white">{site.address}</span>
              <span className="mt-0.5 block text-sm text-neutral-500">
                Budapest, {site.district} · {t('contact.directions')}
              </span>
            </Row>
            <Row label={t('contact.openingHours')}>
              <dl className="space-y-1.5">
                {hours.map((row) => (
                  <div key={row.day} className="flex items-baseline justify-between gap-4">
                    <dt className="text-neutral-400">{row.day}</dt>
                    <dd className="font-semibold whitespace-nowrap text-white">{row.time}</dd>
                  </div>
                ))}
              </dl>
            </Row>
          </div>
        </div>

        {/* Beágyazott Google térkép, API kulcs nélkül */}
        <div data-reveal className="mt-16">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-semibold tracking-[0.28em] text-neutral-500 uppercase">
                {t('contact.map')}
              </span>
              <p className="mt-1 text-lg font-semibold text-white">
                {site.address} · {site.district}
              </p>
            </div>
            <a
              href="https://www.google.com/maps/dir/?api=1&destination=Zozi+Tattoo+1191+Budapest+Katica+utca+1"
              target="_blank"
              rel="noreferrer"
              className="cta-shadow flex items-center justify-center gap-2.5 bg-white px-6 py-4 text-base font-bold tracking-wide whitespace-nowrap text-black uppercase transition hover:bg-neutral-200"
            >
              <Navigation size={19} /> {t('contact.directions')}
            </a>
          </div>
          <div className="relative border border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
            {!mapLoaded && (
              <div aria-hidden="true" className="absolute inset-0 z-10">
                <SkeletonBlock className="h-full w-full" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                  <SkeletonBlock className="h-4 w-36" style={{ backgroundColor: '#2b2b2b' }} />
                  <SkeletonBlock className="mx-auto mt-3 h-3 w-24" style={{ backgroundColor: '#2b2b2b' }} />
                </div>
              </div>
            )}
            <iframe
              title={t('contact.mapTitle')}
              src={`https://www.google.com/maps?q=Zozi+Tattoo+1191+Budapest+Katica+utca+1&z=16&hl=${t('contact.map') === 'Map' ? 'en' : 'hu'}&output=embed`}
              className={`block h-[340px] w-full grayscale contrast-[1.05] transition-opacity duration-700 md:h-[440px] ${mapLoaded ? 'opacity-100' : 'opacity-0'}`}
              loading="lazy"
              onLoad={() => setMapLoaded(true)}
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
