import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { focusFor } from '../data/images';
import { site } from '../data/site';
import { useImages } from '../store/ImagesContext';
import { SkeletonBlock } from './Skeleton';

export default function Hero() {
  const { t } = useTranslation();
  const { featured, gallery, imagesLoading } = useImages();
  const slides = featured.length > 0 ? featured : gallery.slice(0, 1);
  const [active, setActive] = useState(0);
  const [loadedSrcs, setLoadedSrcs] = useState<ReadonlySet<string>>(() => new Set());
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setActive(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2 || imagesLoading) return;
    const timer = setInterval(() => setActive((a) => (a + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, [active, slides.length, imagesLoading]);

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    swipeStart.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || slides.length < 2) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy)) return;

    setActive((current) =>
      dx < 0
        ? (current + 1) % slides.length
        : (current - 1 + slides.length) % slides.length,
    );
  };

  const activeLoaded = slides[active] ? loadedSrcs.has(slides[active].src) : false;
  const showSkeleton = imagesLoading || !activeLoaded;
  const markLoaded = (src: string) =>
    setLoadedSrcs((prev) => (prev.has(src) ? prev : new Set(prev).add(src)));

  return (
    <section
      className="relative h-[100svh] cursor-grab touch-pan-y overflow-hidden bg-black select-none active:cursor-grabbing"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipeStart.current = null;
      }}
    >
      {/*
        Kiemelt munka, a tetoválás fókuszban.
        Mobilon teljes viewportos kép, képenkénti fókuszponttal.
        Asztalin az álló képek fekvő keretben levágódnának (csak váll és
        nyak látszana), ezért ott a teljes munka látszik levágás nélkül,
        jobbra rendezve, mögötte ugyanaz a kép elmosva tölti ki a teret.
      */}
      {slides.map((img, i) => (
        <img
          key={`backdrop-${img.id}`}
          src={img.src}
          alt=""
          aria-hidden
          style={{ objectPosition: focusFor(img) }}
          className={`absolute inset-0 hidden h-full w-full scale-110 object-cover opacity-0 blur-2xl brightness-[0.45] saturate-50 transition-opacity duration-1000 lg:block ${
            i === active && loadedSrcs.has(img.src) ? 'opacity-100' : 'pointer-events-none'
          }`}
          draggable={false}
          loading={i === 0 ? 'eager' : 'lazy'}
        />
      ))}
      {slides.map((img, i) => (
        <img
          key={img.id}
          src={img.src}
          alt={i === active ? img.alt : ''}
          aria-hidden={i !== active}
          onLoad={() => markLoaded(img.src)}
          onError={() => markLoaded(img.src)}
          style={{ ['--focus' as string]: focusFor(img) }}
          className={`absolute inset-0 h-full w-full object-cover object-[var(--focus)] transition-opacity duration-1000 lg:object-contain lg:object-[80%_50%] lg:drop-shadow-[0_0_60px_rgba(0,0,0,0.85)] ${
            i === active && loadedSrcs.has(img.src)
              ? 'opacity-100'
              : 'pointer-events-none opacity-0'
          }`}
          draggable={false}
          loading={i === 0 ? 'eager' : 'lazy'}
          fetchPriority={i === 0 ? 'high' : 'auto'}
        />
      ))}

      {showSkeleton && (
        <div aria-hidden="true" className="absolute inset-0 z-[5]">
          <SkeletonBlock className="h-full w-full" />
          <div className="absolute inset-x-0 bottom-0">
            <div className="mx-auto w-full max-w-7xl px-4 pb-[calc(4.75rem+env(safe-area-inset-bottom))] sm:px-6 lg:pb-8">
              <SkeletonBlock className="h-9 w-56 max-w-[72vw] sm:h-12 sm:w-80" style={{ backgroundColor: '#2b2b2b' }} />
              <SkeletonBlock className="mt-3 h-3 w-72 max-w-[86vw]" style={{ backgroundColor: '#2b2b2b' }} />
              <div className="mt-5 flex items-center justify-center gap-2">
                <SkeletonBlock className="h-[3px] w-7 rounded-full" style={{ backgroundColor: '#2b2b2b' }} />
                <SkeletonBlock className="h-[5px] w-[5px] rounded-full" style={{ backgroundColor: '#2b2b2b' }} />
                <SkeletonBlock className="h-[5px] w-[5px] rounded-full" style={{ backgroundColor: '#2b2b2b' }} />
                <SkeletonBlock className="h-[5px] w-[5px] rounded-full" style={{ backgroundColor: '#2b2b2b' }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Gradiens csak a szöveg mögött, a kép alján, fokozatosan átlátszóra. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black/90 via-black/40 to-transparent"
      />

      <div className={`absolute inset-x-0 bottom-0 z-10 transition-opacity duration-700 ${showSkeleton ? 'pointer-events-none opacity-0' : 'opacity-100'}`}>
        <div className="mx-auto w-full max-w-7xl px-4 pb-[calc(4.75rem+env(safe-area-inset-bottom))] sm:px-6 lg:pb-8">
          <h1 className="font-display text-[36px] leading-[0.9] tracking-[0.04em] whitespace-nowrap text-white sm:text-5xl md:text-6xl">
            ZOZI <span className="text-neutral-400">TATTOO</span>
          </h1>
          <p className="mt-1.5 text-[11px] font-medium tracking-[0.08em] text-neutral-300 uppercase">
            <strong className="text-white">{site.name}</strong> · {site.district} · ★{' '}
            {t('rating')} · {t('hero.reviews', { count: site.reviewCount })}
          </p>

          {slides.length > 1 && (
            <div
              className="mt-2 flex items-center justify-center gap-1"
              aria-label={t('hero.featuredImages')}
            >
              {slides.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={t('hero.featuredImage', { number: i + 1 })}
                  aria-current={i === active}
                  className="group flex h-6 items-center justify-center px-1"
                >
                  <span
                    className={`rounded-full transition-all duration-500 ${
                      i === active
                        ? 'h-[3px] w-7 bg-white'
                        : 'h-[5px] w-[5px] bg-white/45 group-hover:bg-white/80'
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
