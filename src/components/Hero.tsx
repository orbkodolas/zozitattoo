import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { site } from '../data/site';
import { useImages } from '../store/ImagesContext';

export default function Hero() {
  const { featured, gallery } = useImages();
  const slides = featured.length > 0 ? featured : gallery.slice(0, 1);
  const [active, setActive] = useState(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setActive(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setInterval(() => setActive((a) => (a + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, [active, slides.length]);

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

  return (
    <section
      className="relative h-[100svh] cursor-grab touch-pan-y overflow-hidden bg-black select-none active:cursor-grabbing"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipeStart.current = null;
      }}
    >
      {/* Teljes viewportos kiemelt munka, erős sötétítés nélkül. */}
      {slides.map((img, i) => (
        <img
          key={img.id}
          src={img.src}
          alt={i === active ? img.alt : ''}
          aria-hidden={i !== active}
          className={`absolute inset-0 h-full w-full object-cover object-[50%_20%] transition-opacity duration-1000 ${
            i === active ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
          draggable={false}
          loading={i === 0 ? 'eager' : 'lazy'}
          fetchPriority={i === 0 ? 'high' : 'auto'}
        />
      ))}

      {/* Gradiens csak a szöveg mögött, a kép alján, fokozatosan átlátszóra. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-black/90 via-black/40 to-transparent"
      />

      <div className="absolute inset-x-0 bottom-0 z-10">
        <div className="mx-auto w-full max-w-7xl px-4 pb-[calc(4.75rem+env(safe-area-inset-bottom))] sm:px-6 lg:pb-8">
          <h1 className="font-display text-[36px] leading-[0.9] tracking-[0.04em] whitespace-nowrap text-white sm:text-5xl md:text-6xl">
            ZOZI <span className="text-neutral-400">TATTOO</span>
          </h1>
          <p className="mt-1.5 text-[11px] font-medium tracking-[0.08em] text-neutral-300 uppercase">
            <strong className="text-white">{site.name}</strong> · {site.district} · ★{' '}
            {site.rating} · {site.reviewCount} vélemény
          </p>

          {slides.length > 1 && (
            <div
              className="mt-2 flex items-center justify-center gap-1"
              aria-label="Kiemelt képek"
            >
              {slides.map((img, i) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Kiemelt kép ${i + 1}`}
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
