import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { focusFor, type Category, type SiteImage } from '../data/images';
import { useImages } from '../store/ImagesContext';
import { lockScroll } from '../lib/scroll';
import SectionHeading from './SectionHeading';
import { SkeletonBlock, SkeletonImage } from './Skeleton';
import { site } from '../data/site';

type Filter = 'osszes' | Category;

const filters: { value: Filter; labelKey: string }[] = [
  { value: 'osszes', labelKey: 'gallery.all' },
  { value: 'fekete-feher', labelKey: 'gallery.blackWhite' },
  { value: 'szines', labelKey: 'gallery.colour' },
];

function categoryKey(category: Category): string {
  return category === 'szines' ? 'gallery.colour' : 'gallery.blackWhite';
}

// Aszimmetrikus magazin ritmus (Monolith + Sonder referencia): a képek
// eltérő szélességben és képarányban követik egymást, teljes szélességű
// közjáték képekkel és tipográfiai szavakkal, hogy ne legyen rács érzet.
const interludeKeys = ['gallery.interlude1', 'gallery.interlude2', 'gallery.interlude3', 'gallery.interlude4'];

function Caption({ img, index }: { img: SiteImage; index: number }) {
  const { t } = useTranslation();
  return (
    <span className="mt-2.5 block text-[11px] font-semibold tracking-[0.18em] uppercase">
      <span className="block whitespace-nowrap text-neutral-400">
        No. {String(index + 1).padStart(2, '0')}
        {img.featured && <span className="ml-2 text-white">· {t('gallery.featured')}</span>}
      </span>
      <span className="mt-0.5 block whitespace-nowrap text-neutral-600">
        {t(categoryKey(img.category))}
      </span>
    </span>
  );
}

type Indexed = { img: SiteImage; index: number };

function GalleryItem({
  img,
  index,
  onOpen,
  className = '',
  aspect = 'aspect-[3/4]',
}: {
  img: SiteImage;
  index: number;
  onOpen: () => void;
  className?: string;
  aspect?: string;
}) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      data-reveal
      onClick={onOpen}
      className={`group block text-left focus:outline-none focus:ring-2 focus:ring-white ${className}`}
      aria-label={t('gallery.enlarge', { alt: img.alt })}
    >
      <SkeletonImage
        src={img.src}
        alt={img.alt}
        wrapperClassName="photo-shadow bg-black"
        imgClassName={`${aspect} w-full object-cover transition duration-700 group-hover:scale-[1.04]`}
        imgStyle={{ objectPosition: focusFor(img) }}
      />
      <Caption img={img} index={index} />
    </button>
  );
}

function Interlude({ word, flip }: { word: string; flip?: boolean }) {
  return (
    <div data-reveal aria-hidden="true" className="my-2 flex items-center gap-4 overflow-hidden">
      {!flip && <span className="h-px flex-1 bg-white/20" />}
      <span className="text-outline-faint font-display text-[clamp(44px,13vw,96px)] leading-none tracking-[0.04em] whitespace-nowrap uppercase select-none">
        {word}
      </span>
      {flip && <span className="h-px flex-1 bg-white/20" />}
    </div>
  );
}

/**
 * A képeket változó ütemű csoportokra bontja:
 * eltolt pár, jobbra tolt szóló, fordított pár, teljes szélesség,
 * balra tolt szóló, majd újra. A csoportok között tipográfiai szó.
 */
function GalleryFlow({
  items,
  onOpen,
}: {
  items: Indexed[];
  onOpen: (index: number) => void;
}) {
  const { t } = useTranslation();
  const interludeWords = interludeKeys.map((key) => t(key));
  const groups: ReactNode[] = [];
  let i = 0;
  let step = 0;
  while (i < items.length) {
    const kind = step % 5;
    const a = items[i];
    const b = items[i + 1];
    if (kind === 0 && b) {
      groups.push(
        <div key={a.img.id} className="flex items-start gap-3 sm:gap-5">
          <GalleryItem {...a} onOpen={() => onOpen(a.index)} className="w-[57%]" aspect="aspect-[3/4]" />
          <GalleryItem {...b} onOpen={() => onOpen(b.index)} className="mt-16 w-[43%] md:mt-24" aspect="aspect-[4/5]" />
        </div>,
      );
      i += 2;
    } else if (kind === 1) {
      groups.push(
        <div key={a.img.id}>
          <Interlude word={interludeWords[step % interludeWords.length]} />
          <GalleryItem {...a} onOpen={() => onOpen(a.index)} className="ml-auto w-[78%] md:w-[46%]" aspect="aspect-[4/5]" />
        </div>,
      );
      i += 1;
    } else if (kind === 2 && b) {
      groups.push(
        <div key={a.img.id} className="flex items-start gap-3 sm:gap-5">
          <GalleryItem {...a} onOpen={() => onOpen(a.index)} className="mt-12 w-[42%] md:mt-20" aspect="aspect-square" />
          <GalleryItem {...b} onOpen={() => onOpen(b.index)} className="w-[58%]" aspect="aspect-[2/3]" />
        </div>,
      );
      i += 2;
    } else if (kind === 3) {
      groups.push(
        <div key={a.img.id}>
          <GalleryItem {...a} onOpen={() => onOpen(a.index)} className="w-full" aspect="aspect-[4/3] md:aspect-[21/10]" />
          <Interlude word={interludeWords[(step + 1) % interludeWords.length]} flip />
        </div>,
      );
      i += 1;
    } else {
      groups.push(
        <GalleryItem key={a.img.id} {...a} onOpen={() => onOpen(a.index)} className="w-[72%] md:w-[44%]" aspect="aspect-[3/4]" />,
      );
      i += 1;
    }
    step += 1;
  }
  return <div className="mt-8 flex flex-col gap-10 md:gap-16">{groups}</div>;
}

function GallerySkeleton() {
  return (
    <div aria-hidden="true" aria-busy="true">
      <SkeletonBlock className="aspect-[4/5] w-full sm:aspect-[8/7] md:w-[68%]" />
      <SkeletonBlock className="mt-3 h-3 w-36" />
      <SkeletonBlock className="mt-2 h-3 w-24" />
      <div className="mt-10 flex items-start gap-3 sm:gap-5">
        <div className="w-[57%]">
          <SkeletonBlock className="aspect-[3/4] w-full" />
          <SkeletonBlock className="mt-3 h-3 w-28 max-w-full" />
          <SkeletonBlock className="mt-2 h-3 w-20" />
        </div>
        <div className="mt-16 w-[43%] md:mt-24">
          <SkeletonBlock className="aspect-[4/5] w-full" />
          <SkeletonBlock className="mt-3 h-3 w-24 max-w-full" />
          <SkeletonBlock className="mt-2 h-3 w-16" />
        </div>
      </div>
      <div className="mt-12 ml-auto w-[78%] md:w-[46%]">
        <SkeletonBlock className="aspect-[4/5] w-full" />
        <SkeletonBlock className="mt-3 h-3 w-32 max-w-full" />
        <SkeletonBlock className="mt-2 h-3 w-20" />
      </div>
    </div>
  );
}

type Transform = { scale: number; x: number; y: number };
const IDENTITY: Transform = { scale: 1, x: 0, y: 0 };
const MAX_SCALE = 4;

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

/**
 * Képnézegető színpad: kétujjas pinch zoom, dupla koppintás zoom,
 * nagyított kép pásztázása, zoom nélkül swipe lapozás loopban.
 * Képváltáskor a szülő key cseréje miatt a zoom alapra áll vissza.
 */
function ZoomStage({
  img,
  canStep,
  onStep,
  children,
}: {
  img: SiteImage;
  canStep: boolean;
  onStep: (dir: -1 | 1) => void;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const stageRef = useRef<HTMLDivElement>(null);
  const [transform, setTransformState] = useState<Transform>(IDENTITY);
  const [animating, setAnimating] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const transformRef = useRef(transform);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<
    | {
        mode: 'single';
        startX: number;
        startY: number;
        startT: Transform;
        moved: boolean;
        time: number;
      }
    | {
        mode: 'pinch';
        dist: number;
        center: { x: number; y: number };
        startT: Transform;
      }
    | null
  >(null);
  const lastTap = useRef<{ time: number; x: number; y: number } | null>(null);

  const setTransform = useCallback((t: Transform) => {
    transformRef.current = t;
    setTransformState(t);
  }, []);

  const clampPan = useCallback((t: Transform): Transform => {
    const el = stageRef.current;
    if (!el || t.scale <= 1) return { scale: t.scale, x: 0, y: 0 };
    const maxX = ((t.scale - 1) * el.clientWidth) / 2;
    const maxY = ((t.scale - 1) * el.clientHeight) / 2;
    return {
      scale: t.scale,
      x: clamp(t.x, -maxX, maxX),
      y: clamp(t.y, -maxY, maxY),
    };
  }, []);

  // Pont a színpad közepéhez képest
  const rel = useCallback((clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: clientX - rect.left - rect.width / 2,
      y: clientY - rect.top - rect.height / 2,
    };
  }, []);

  const zoomTo = useCallback(
    (point: { x: number; y: number }, targetScale: number) => {
      const t = transformRef.current;
      const s = clamp(targetScale, 1, MAX_SCALE);
      if (s <= 1) {
        setTransform(IDENTITY);
        return;
      }
      const ratio = s / t.scale;
      setTransform(
        clampPan({
          scale: s,
          x: point.x - (point.x - t.x) * ratio,
          y: point.y - (point.y - t.y) * ratio,
        }),
      );
    },
    [clampPan, setTransform],
  );

  // Asztali egér görgő zoom a kurzor felé
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setAnimating(false);
      const t = transformRef.current;
      zoomTo(rel(e.clientX, e.clientY), t.scale * Math.exp(-e.deltaY * 0.0015));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [rel, zoomTo]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    try {
      stageRef.current?.setPointerCapture(e.pointerId);
    } catch {
      // Nem aktív pointer esetén a gesztus capture nélkül is működik
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setAnimating(false);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = {
        mode: 'pinch',
        dist: Math.hypot(b.x - a.x, b.y - a.y) || 1,
        center: rel((a.x + b.x) / 2, (a.y + b.y) / 2),
        startT: transformRef.current,
      };
    } else if (pointers.current.size === 1) {
      gesture.current = {
        mode: 'single',
        startX: e.clientX,
        startY: e.clientY,
        startT: transformRef.current,
        moved: false,
        time: performance.now(),
      };
    }
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (!g) return;
    if (g.mode === 'pinch' && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const center = rel((a.x + b.x) / 2, (a.y + b.y) / 2);
      const s = clamp((g.startT.scale * dist) / g.dist, 1, MAX_SCALE);
      const ratio = s / g.startT.scale;
      setTransform(
        clampPan({
          scale: s,
          x: center.x - (g.center.x - g.startT.x) * ratio,
          y: center.y - (g.center.y - g.startT.y) * ratio,
        }),
      );
    } else if (g.mode === 'single') {
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      if (Math.hypot(dx, dy) > 8) g.moved = true;
      if (g.startT.scale > 1) {
        setTransform(
          clampPan({
            scale: g.startT.scale,
            x: g.startT.x + dx,
            y: g.startT.y + dy,
          }),
        );
      }
    }
  };

  const endPointer = (e: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (!g) return;
    if (g.mode === 'pinch') {
      if (pointers.current.size === 1) {
        // Egy ujj marad: pásztázásként folytatódik, koppintás/lapozás nélkül
        const [p] = [...pointers.current.values()];
        gesture.current = {
          mode: 'single',
          startX: p.x,
          startY: p.y,
          startT: transformRef.current,
          moved: true,
          time: performance.now(),
        };
      } else if (pointers.current.size === 0) {
        gesture.current = null;
        if (transformRef.current.scale <= 1.02) {
          setAnimating(true);
          setTransform(IDENTITY);
        }
      }
      return;
    }
    gesture.current = null;
    if (cancelled) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    const duration = performance.now() - g.time;
    if (!g.moved && duration < 350) {
      const now = performance.now();
      const last = lastTap.current;
      if (
        last &&
        now - last.time < 320 &&
        Math.hypot(e.clientX - last.x, e.clientY - last.y) < 48
      ) {
        lastTap.current = null;
        setAnimating(true);
        if (transformRef.current.scale > 1) setTransform(IDENTITY);
        else zoomTo(rel(e.clientX, e.clientY), 2.5);
      } else {
        lastTap.current = { time: now, x: e.clientX, y: e.clientY };
      }
      return;
    }
    // Lapozás csak zoom nélkül, hogy ne ütközzön a pásztázással
    if (
      canStep &&
      g.startT.scale <= 1 &&
      Math.abs(dx) >= 48 &&
      Math.abs(dx) > Math.abs(dy)
    ) {
      onStep(dx < 0 ? 1 : -1);
    }
  };

  const zoomed = transform.scale > 1;

  return (
    <div
      ref={stageRef}
      className={`relative min-h-0 flex-1 touch-none overflow-hidden select-none ${
        zoomed ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(e) => endPointer(e, false)}
      onPointerCancel={(e) => endPointer(e, true)}
    >
      {!imageLoaded && (
        <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center px-4 pb-6">
          <SkeletonBlock className="aspect-[3/4] max-h-full w-full max-w-md" />
        </div>
      )}
      <img
        src={img.src}
        alt={img.alt}
        draggable={false}
        onLoad={() => setImageLoaded(true)}
        onError={() => setImageLoaded(true)}
        className={`absolute inset-0 h-full w-full object-contain px-2 pb-6 transition-opacity duration-700 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
        style={{
          transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
          transition: animating ? 'transform 260ms ease' : 'none',
          willChange: 'transform',
        }}
      />
      {!zoomed && (
        <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-[11px] font-semibold tracking-[0.14em] whitespace-nowrap text-neutral-500 uppercase">
          {t('gallery.zoomHint')}
        </span>
      )}
      {children}
    </div>
  );
}

export default function Gallery() {
  const { t } = useTranslation();
  const { gallery, imagesLoading } = useImages();
  const [filter, setFilter] = useState<Filter>('osszes');
  const [lightbox, setLightbox] = useState<number | null>(null);

  const visible = useMemo(
    () => (filter === 'osszes' ? gallery : gallery.filter((i) => i.category === filter)),
    [gallery, filter],
  );

  const countFor = (value: Filter) =>
    value === 'osszes' ? gallery.length : gallery.filter((i) => i.category === value).length;

  const close = useCallback(() => setLightbox(null), []);
  const step = useCallback(
    (dir: -1 | 1) =>
      setLightbox((cur) =>
        cur === null ? cur : (cur + dir + visible.length) % visible.length,
      ),
    [visible.length],
  );

  useEffect(() => {
    lockScroll(lightbox !== null);
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, close, step]);

  const current: SiteImage | undefined =
    lightbox !== null ? visible[lightbox] : undefined;

  const [feature, ...rest] = visible;

  return (
    <section id="galeria" className="scroll-mt-16">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-24">
        <SectionHeading index="02" eyebrow={t('gallery.eyebrow')} title={t('gallery.title')} />

        {/* Szűrők vízszintesen görgethető sávban (RUI referencia), éles formákkal */}
        <div
          data-reveal
          className="no-scrollbar -mx-4 mb-4 flex gap-0 overflow-x-auto px-4 sm:mx-0 sm:px-0"
        >
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`shrink-0 border px-5 py-3 text-[13px] font-bold tracking-[0.14em] uppercase transition ${
                filter === f.value
                  ? 'cta-shadow border-white bg-white text-black'
                  : 'border-white/25 text-neutral-300 hover:border-white hover:text-white'
              }`}
            >
              {t(f.labelKey)}
              {imagesLoading ? (
                <SkeletonBlock className="ml-2 inline-block h-3 w-5 align-middle" />
              ) : (
                <span
                  className={`ml-2 ${filter === f.value ? 'text-neutral-500' : 'text-neutral-600'}`}
                >
                  {countFor(f.value)}
                </span>
              )}
            </button>
          ))}
        </div>

        {imagesLoading ? (
          <SkeletonBlock className="mb-7 h-4 w-72 max-w-full" />
        ) : (
          <p data-reveal className="mb-7 text-sm text-neutral-500">
            {t('gallery.count', { count: visible.length })}
          </p>
        )}

        {imagesLoading ? (
          <GallerySkeleton />
        ) : visible.length === 0 ? (
          <p className="py-16 text-center text-neutral-500">
            {t('gallery.empty')}
          </p>
        ) : (
          <>
            {/* Teljes szélességű kiemelt munka (Monolith referencia) */}
            {feature && (
              <button
                type="button"
                data-reveal
                onClick={() => setLightbox(0)}
                className="group block w-full text-left focus:outline-none focus:ring-2 focus:ring-white md:w-[68%]"
                aria-label={t('gallery.enlarge', { alt: feature.alt })}
              >
                <SkeletonImage
                  src={feature.src}
                  alt={feature.alt}
                  wrapperClassName="photo-shadow bg-black"
                  imgClassName="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.03] sm:aspect-[8/7]"
                  imgStyle={{ objectPosition: focusFor(feature) }}
                />
                <Caption img={feature} index={0} />
              </button>
            )}

            <GalleryFlow
              items={rest.map((img, i) => ({ img, index: i + 1 }))}
              onOpen={setLightbox}
            />
          </>
        )}

        <p data-reveal className="mt-10 border-t border-white/15 pt-4 text-sm text-neutral-500">
          {t('gallery.moreOnInstagram')}{' '}
          <a
            href={site.instagramHref}
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-white underline decoration-white/40 underline-offset-4 transition hover:decoration-white"
          >
            {site.instagram}
          </a>
        </p>
      </div>

      {current && lightbox !== null && (
        <div
          className="fixed inset-0 z-50 flex h-[100dvh] flex-col overflow-hidden bg-black"
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          onClick={close}
        >
          <div className="flex shrink-0 items-center justify-between px-4 py-4">
            <span className="font-display text-2xl tracking-[0.18em] text-white">
              {String(lightbox + 1).padStart(2, '0')}
              <span className="text-neutral-500">
                {' '}
                / {String(visible.length).padStart(2, '0')}
              </span>
              <span className="ml-4 align-middle text-[11px] font-sans font-semibold tracking-[0.24em] text-neutral-400 uppercase">
                {t(categoryKey(current.category))}
              </span>
            </span>
            <button
              type="button"
              onClick={close}
              aria-label={t('gallery.close')}
              className="cta-shadow-dark flex h-11 w-11 items-center justify-center border border-white/30 text-white transition hover:bg-white hover:text-black"
            >
              <X size={20} />
            </button>
          </div>

          <ZoomStage
            key={`${current.id}-${lightbox}`}
            img={current}
            canStep={visible.length > 1}
            onStep={step}
          >
            {visible.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  onPointerDown={(e) => e.stopPropagation()}
                  aria-label={t('gallery.previous')}
                  className="absolute top-1/2 left-0 z-10 flex h-28 w-16 -translate-y-1/2 items-center justify-start pl-3 text-white"
                >
                  <ChevronLeft
                    size={32}
                    strokeWidth={2.5}
                    className="[filter:drop-shadow(0_1px_4px_rgba(0,0,0,0.95))_drop-shadow(0_0_2px_rgba(0,0,0,0.8))]"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  onPointerDown={(e) => e.stopPropagation()}
                  aria-label={t('gallery.next')}
                  className="absolute top-1/2 right-0 z-10 flex h-28 w-16 -translate-y-1/2 items-center justify-end pr-3 text-white"
                >
                  <ChevronRight
                    size={32}
                    strokeWidth={2.5}
                    className="[filter:drop-shadow(0_1px_4px_rgba(0,0,0,0.95))_drop-shadow(0_0_2px_rgba(0,0,0,0.8))]"
                  />
                </button>
              </>
            )}
          </ZoomStage>
        </div>
      )}
    </section>
  );
}
