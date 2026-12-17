import { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronDown,
  ImagePlus,
  RefreshCw,
  RotateCcw,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { Category, Placement, SiteImage } from '../data/images';
import { useImages } from '../store/ImagesContext';
import { SkeletonBlock, SkeletonImage } from '../components/Skeleton';

// Zozi Tattoo Admin, egyszerű felület parasztnyelven.
// Nincs natív legördülő, alert vagy confirm: minden választás nagy gombokkal
// történik ezen a felületen. Csak a telefon galériája natív fájlválasztó.
// A képek a backend API-n keresztül a Neon adatbázisban és tárhelyen vannak.

/** Feltöltött kép kicsinyítése böngészőben, hogy gyorsan töltődjön mobilon. */
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const max = 1400;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('canvas'));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = reject;
    img.src = url;
  });
}

type TabId = 'fent' | 'galeria' | 'fekete-feher' | 'szines' | 'rolam' | 'hatter';

const TABS: { id: TabId; label: string; intro: string; match: (img: SiteImage) => boolean }[] = [
  {
    id: 'fent',
    label: 'Az oldal tetején',
    intro:
      'Ezek a képek pörögnek az oldal legtetején, nagyban. A galériában is kiemeltként vannak jelölve. A sorrendet a fel és le gombokkal tudod állítani.',
    match: (img) => img.featured,
  },
  {
    id: 'galeria',
    label: 'Galéria összes képe',
    intro: 'Az összes munka, ami a galériában látszik, ebben a sorrendben.',
    match: (img) => img.placement === 'gallery',
  },
  {
    id: 'fekete-feher',
    label: 'Fekete-fehér munkák',
    intro: 'A galéria fekete-fehér munkái. A látogató is így tudja szűrni őket az oldalon.',
    match: (img) => img.placement === 'gallery' && img.category === 'fekete-feher',
  },
  {
    id: 'szines',
    label: 'Színes munkák',
    intro: 'A galéria színes munkái. A látogató is így tudja szűrni őket az oldalon.',
    match: (img) => img.placement === 'gallery' && img.category === 'szines',
  },
  {
    id: 'rolam',
    label: 'A kép rólam',
    intro: 'Ez a kép van a bemutatkozásnál, a neved mellett.',
    match: (img) => img.placement === 'about',
  },
  {
    id: 'hatter',
    label: 'Háttérkép lent',
    intro: 'Ez a kép van háttérben lent, a kapcsolat résznél, a telefonszám mögött.',
    match: (img) => img.placement === 'background',
  },
];

/** Hol van most ez a kép az oldalon, közérthetően. */
function whereIs(img: SiteImage): string {
  if (img.placement === 'about') return 'Most: a bemutatkozásnál, a neved mellett';
  if (img.placement === 'background') return 'Most: háttérkép lent, a kapcsolatnál';
  if (img.featured) return 'Most: az oldal tetején és a galériában';
  return 'Most: a galériában';
}

function badges(img: SiteImage): string[] {
  const list: string[] = [];
  if (img.featured) list.push('★ Fent az oldalon');
  if (img.placement === 'gallery') list.push('Galériában');
  if (img.placement === 'about') list.push('A kép rólam');
  if (img.placement === 'background') list.push('Háttérkép lent');
  if (img.placement === 'gallery') {
    list.push(img.category === 'szines' ? 'Színes' : 'Fekete-fehér');
  }
  return list;
}

type UploadDest = 'galeria' | 'fent' | 'rolam';

const UPLOAD_DESTS: { id: UploadDest; label: string; hint: string }[] = [
  { id: 'galeria', label: 'A galériába', hint: 'A munkák közé kerül' },
  { id: 'fent', label: 'Az oldal tetejére', hint: 'Nagyban pörög legfelül, és a galériában is ott lesz' },
  { id: 'rolam', label: 'A kép rólam legyen', hint: 'A bemutatkozásnál, a neved mellett' },
];

export default function Admin() {
  const {
    images,
    apiOnline,
    imagesLoading,
    login,
    addImages,
    updateImage,
    removeImage,
    swapOrder,
    replaceImage,
    resetImages,
    changePassword,
    logout,
  } = useImages();
  const [step, setStep] = useState<'login' | 'setup' | 'manager'>('login');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [tab, setTab] = useState<TabId>('fent');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<SiteImage | null>(null);
  const [askReset, setAskReset] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadDest, setUploadDest] = useState<UploadDest>('galeria');
  const [uploadCat, setUploadCat] = useState<Category>('fekete-feher');
  const [busy, setBusy] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [pwCurrent, setPwCurrent] = useState('');
  const [pwNew, setPwNew] = useState('');
  const [pwNew2, setPwNew2] = useState('');
  const [pwError, setPwError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replaceTarget = useRef<SiteImage | null>(null);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 4000);
  };

  const activeTab = TABS.find((t) => t.id === tab) ?? TABS[0];
  const visible = useMemo(() => images.filter(activeTab.match), [images, activeTab]);
  const countFor = (t: (typeof TABS)[number]) => images.filter(t.match).length;

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      const items: Omit<SiteImage, 'id' | 'sortOrder'>[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const src = await fileToDataUrl(file);
        items.push({
          src,
          alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
          featured: uploadDest === 'fent',
          placement: uploadDest === 'rolam' ? 'about' : 'gallery',
          category: uploadCat,
        });
      }
      if (items.length === 0) return;
      const saved = await addImages(items);
      const where =
        uploadDest === 'fent'
          ? 'az oldal tetejére'
          : uploadDest === 'rolam'
            ? 'a bemutatkozáshoz'
            : 'a galériába';
      flash(
        saved
          ? `${items.length} kép feltöltve ${where}.`
          : 'A képek felkerültek, de a helyi tárhely betelt.',
      );
      setTab(uploadDest === 'fent' ? 'fent' : uploadDest === 'rolam' ? 'rolam' : 'galeria');
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const handleReplace = async (files: FileList | null) => {
    const target = replaceTarget.current;
    if (!files || files.length === 0 || !target) return;
    const file = Array.from(files).find((f) => f.type.startsWith('image/'));
    if (!file) return;
    setBusy(true);
    try {
      const src = await fileToDataUrl(file);
      const ok = await replaceImage(target.id, src);
      flash(
        ok
          ? 'Kép kicserélve. Ugyanott van az oldalon, ugyanabban a sorrendben.'
          : 'A kép cseréje nem sikerült, próbáld újra.',
      );
    } finally {
      setBusy(false);
      replaceTarget.current = null;
      if (replaceInput.current) replaceInput.current.value = '';
    }
  };

  if (step === 'login') {
    return (
      <main className="flex min-h-[100svh] items-center justify-center px-4 py-10">
        <form
          className="w-full max-w-sm border border-white/10 bg-coal p-7 photo-shadow"
          onSubmit={async (e) => {
            e.preventDefault();
            setError('');
            setBusy(true);
            try {
              const result = await login(password);
              if (!result.ok) {
                setError(result.error || 'Hibás jelszó, próbáld újra.');
                return;
              }
              setPwNew('');
              setPwNew2('');
              setPwError('');
              setStep(result.mustSetPassword ? 'setup' : 'manager');
            } finally {
              setBusy(false);
            }
          }}
        >
          <img src={`${import.meta.env.BASE_URL}logo-zozi.svg`} alt="Zozi Tattoo Z logó" className="mb-5 h-16 w-16" />
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-neutral-500">
            Zozi Tattoo Admin
          </p>
          <h1 className="mt-2 font-display text-4xl leading-none tracking-wide text-white">
            BELÉPÉS
          </h1>
          <p className="mt-3 text-base leading-relaxed text-neutral-400">
            Írd be a jelszót. Első belépéskor a saját jelszavad beállítása lesz az első lépés,
            utána nyílik a képkezelő felület.
          </p>
          <label className="mt-6 block text-sm font-bold uppercase tracking-[0.18em] text-neutral-500">
            Jelszó
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 h-14 w-full border border-white/25 bg-black px-4 text-lg normal-case tracking-normal text-white outline-none focus:border-white"
              autoComplete="current-password"
            />
          </label>
          {error && <p className="mt-3 text-base font-semibold text-neutral-100">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="mt-6 h-14 w-full bg-white text-lg font-bold text-black transition hover:bg-neutral-200 disabled:opacity-50 cta-shadow"
          >
            {busy ? 'Ellenőrzöm…' : 'Belépés'}
          </button>
          <a
            href={import.meta.env.BASE_URL}
            className="mt-5 flex items-center justify-center gap-2 text-base text-neutral-500 transition hover:text-white"
          >
            <ArrowLeft size={17} /> Vissza az oldalra
          </a>
        </form>
      </main>
    );
  }

  if (step === 'setup') {
    return (
      <main className="flex min-h-[100svh] items-center justify-center px-4 py-10">
        <form
          className="w-full max-w-sm border border-white/10 bg-coal p-7 photo-shadow"
          onSubmit={async (e) => {
            e.preventDefault();
            setPwError('');
            if (pwNew.length < 6) {
              setPwError('Az új jelszó legyen legalább 6 karakter.');
              return;
            }
            if (pwNew === password) {
              setPwError('Az új jelszó legyen más, mint az alap jelszó.');
              return;
            }
            if (pwNew !== pwNew2) {
              setPwError('A két új jelszó nem egyforma, írd be újra.');
              return;
            }
            setBusy(true);
            try {
              const result = await changePassword(password, pwNew);
              if (!result.ok) {
                setPwError(result.error || 'Nem sikerült, próbáld újra.');
                return;
              }
              setPassword('');
              setPwNew('');
              setPwNew2('');
              setStep('manager');
              flash('Saját jelszó beállítva. Most már kezelheted a képeket.');
            } finally {
              setBusy(false);
            }
          }}
        >
          <img src={`${import.meta.env.BASE_URL}logo-zozi.svg`} alt="Zozi Tattoo Z logó" className="mb-5 h-16 w-16" />
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-neutral-500">
            Zozi Tattoo Admin
          </p>
          <h1 className="mt-2 font-display text-4xl leading-none tracking-wide text-white">
            ÁLLÍTSD BE A JELSZAVAD
          </h1>
          <p className="mt-3 text-base leading-relaxed text-neutral-400">
            Ez az első lépés. Adj meg egy saját jelszót, amit csak te tudsz. Utána azonnal nyílik
            a képkezelő felület.
          </p>
          <label className="mt-6 block text-sm font-bold uppercase tracking-[0.18em] text-neutral-500">
            Új jelszó, legalább 6 karakter
            <input
              type="password"
              value={pwNew}
              onChange={(e) => setPwNew(e.target.value)}
              autoComplete="new-password"
              className="mt-2 h-14 w-full border border-white/25 bg-black px-4 text-lg normal-case tracking-normal text-white outline-none focus:border-white"
            />
          </label>
          <label className="mt-4 block text-sm font-bold uppercase tracking-[0.18em] text-neutral-500">
            Új jelszó újra
            <input
              type="password"
              value={pwNew2}
              onChange={(e) => setPwNew2(e.target.value)}
              autoComplete="new-password"
              className="mt-2 h-14 w-full border border-white/25 bg-black px-4 text-lg normal-case tracking-normal text-white outline-none focus:border-white"
            />
          </label>
          {pwError && <p className="mt-3 text-base font-semibold text-neutral-100">{pwError}</p>}
          <button
            type="submit"
            disabled={busy}
            className="mt-6 h-14 w-full bg-white text-lg font-bold text-black transition hover:bg-neutral-200 disabled:opacity-50 cta-shadow"
          >
            {busy ? 'Mentem…' : 'Jelszó beállítása és belépés'}
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              setPassword('');
              setPwNew('');
              setPwNew2('');
              setPwError('');
              setStep('login');
            }}
            className="mt-3 h-12 w-full border border-white/25 text-base font-semibold text-white transition hover:bg-white hover:text-black"
          >
            Kilépés
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-[100svh] max-w-3xl px-4 pb-20 pt-6 sm:px-6">
      <header className="mb-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}logo-zozi.svg`} alt="Zozi Tattoo Z logó" className="h-12 w-12 shrink-0" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-neutral-500">
                Zozi Tattoo Admin
              </p>
              <h1 className="mt-1 whitespace-nowrap font-display text-3xl leading-none tracking-wide text-white sm:text-4xl">
                KÉPEK KEZELÉSE
              </h1>
            </div>
          </div>
        <a
          href={import.meta.env.BASE_URL}
          className="flex h-12 shrink-0 items-center gap-2 border border-white/25 px-4 text-base font-semibold text-white transition hover:bg-white hover:text-black"
        >
          <ArrowLeft size={17} /> Oldal
        </a>
        </div>
        <p className="mt-3 text-base leading-relaxed text-neutral-400">
          Válaszd ki, melyik képeket akarod látni, utána minden képnél nagy gombokkal tudod
          állítani, hova kerüljön.
        </p>
      </header>

      {notice && (
        <p className="mb-5 flex items-center gap-2.5 border border-white/25 bg-smoke px-5 py-4 text-base font-semibold text-white">
          <Check size={20} className="shrink-0" /> {notice}
        </p>
      )}

      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => handleUpload(e.target.files)}
      />
      <input
        ref={replaceInput}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleReplace(e.target.files)}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => setUploadOpen(true)}
        className="mb-7 flex h-16 w-full items-center justify-center gap-2.5 bg-white text-lg font-bold text-black transition hover:bg-neutral-200 disabled:opacity-50 cta-shadow"
      >
        <ImagePlus size={24} /> {busy ? 'Dolgozom rajta…' : 'Új képek feltöltése telefonról'}
      </button>

      <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-neutral-500">
        Melyik képeket nézed?
      </p>
      <div className="mb-6 grid grid-cols-2 gap-2.5">
        {TABS.map((t) => {
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setTab(t.id);
                setExpandedId(null);
              }}
              className={`flex min-h-16 items-center justify-between gap-2 border px-4 py-3 text-left transition ${
                active
                  ? 'border-white bg-white text-black cta-shadow'
                  : 'border-white/25 text-white hover:border-white'
              }`}
            >
              <span className="text-base font-bold leading-snug">{t.label}</span>
              {imagesLoading ? (
                <SkeletonBlock className="h-7 w-8 shrink-0" />
              ) : (
                <span
                  className={`font-display text-3xl leading-none ${active ? 'text-black' : 'text-neutral-500'}`}
                >
                  {countFor(t)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <h2 className="font-display text-3xl tracking-wide text-white">{activeTab.label}</h2>
      <p className="mb-6 mt-1.5 text-base leading-relaxed text-neutral-400">{activeTab.intro}</p>

      {imagesLoading ? (
        <ul aria-hidden="true" aria-busy="true" className="space-y-6">
          {[0, 1, 2].map((i) => (
            <li key={i} className="border border-white/10 bg-coal photo-shadow">
              <SkeletonBlock className="aspect-[4/3] w-full" />
              <div className="p-4 sm:p-5">
                <SkeletonBlock className="h-5 w-3/4" />
                <SkeletonBlock className="mt-3 h-4 w-1/2" />
                <SkeletonBlock className="mt-5 h-14 w-full" />
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  <SkeletonBlock className="h-14 w-full" />
                  <SkeletonBlock className="h-14 w-full" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : visible.length === 0 ? (
        <p className="border border-white/15 bg-coal px-5 py-8 text-center text-base text-neutral-400">
          Itt még nincs kép. Tölts fel egyet a fenti nagy gombbal, vagy egy másik képnél nyomd meg,
          hogy ide kerüljön.
        </p>
      ) : (
        <ul className="space-y-6">
          {visible.map((img, index) => {
            const expanded = expandedId === img.id;
            return (
              <li key={img.id} className="border border-white/10 bg-coal photo-shadow">
                <div className="relative">
                  <SkeletonImage
                    src={img.src}
                    alt={img.alt}
                    imgClassName="aspect-[4/3] w-full object-cover"
                  />
                  <span className="absolute left-0 top-0 bg-white px-3.5 py-2 font-display text-2xl leading-none tracking-wide text-black">
                    {index + 1}. kép
                  </span>
                  <span className="absolute bottom-0 left-0 flex flex-wrap gap-1.5 p-3">
                    {badges(img).map((b) => (
                      <span
                        key={b}
                        className="bg-black/85 px-2.5 py-1.5 text-sm font-bold text-white"
                      >
                        {b}
                      </span>
                    ))}
                  </span>
                </div>

                <div className="p-4 sm:p-5">
                  <p className="text-lg font-semibold leading-snug text-white">{img.alt}</p>
                  <p className="mt-1 text-base text-neutral-400">
                    {whereIs(img)}
                    {img.placement === 'gallery'
                      ? img.category === 'szines'
                        ? ' · Színes munka'
                        : ' · Fekete-fehér munka'
                      : ''}
                  </p>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      if (img.featured) {
                        updateImage(img.id, { featured: false });
                        flash('Levettük az oldal tetejéről. A galériában ott marad.');
                      } else {
                        updateImage(img.id, { featured: true, placement: 'gallery' });
                        flash('Felkerült az oldal tetejére.');
                      }
                    }}
                    className={`mt-4 flex h-14 w-full items-center justify-center gap-2 text-base font-bold transition disabled:opacity-50 ${
                      img.featured
                        ? 'border border-white/40 text-white hover:border-white'
                        : 'bg-white text-black hover:bg-neutral-200 cta-shadow'
                    }`}
                  >
                    <Star size={20} className={img.featured ? '' : 'fill-black'} />
                    {img.featured
                      ? 'Vedd le az oldal tetejéről'
                      : 'Tedd fel az oldal tetejére'}
                  </button>

                  <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={busy || index === 0}
                      onClick={() => {
                        swapOrder(img.id, visible[index - 1].id);
                        flash(`Most ez a(z) ${index}. kép itt.`);
                      }}
                      className="flex h-14 items-center justify-center gap-2 border border-white/25 text-base font-bold text-white transition enabled:hover:bg-white enabled:hover:text-black disabled:opacity-30"
                    >
                      <ArrowUp size={20} /> Előrébb
                    </button>
                    <button
                      type="button"
                      disabled={busy || index === visible.length - 1}
                      onClick={() => {
                        swapOrder(img.id, visible[index + 1].id);
                        flash(`Most ez a(z) ${index + 2}. kép itt.`);
                      }}
                      className="flex h-14 items-center justify-center gap-2 border border-white/25 text-base font-bold text-white transition enabled:hover:bg-white enabled:hover:text-black disabled:opacity-30"
                    >
                      <ArrowDown size={20} /> Hátrébb
                    </button>
                  </div>
                  <p className="mt-2 text-center text-sm text-neutral-500">
                    Sorrend itt: {index + 1}. kép a(z) {visible.length} közül
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        replaceTarget.current = img;
                        replaceInput.current?.click();
                      }}
                      className="flex h-14 items-center justify-center gap-2 border border-white/25 text-base font-bold text-white transition hover:border-white disabled:opacity-50"
                    >
                      <RefreshCw size={19} /> Kép cseréje
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setToDelete(img)}
                      className="flex h-14 items-center justify-center gap-2 border border-white/25 text-base font-bold text-white transition hover:bg-white hover:text-black disabled:opacity-50"
                    >
                      <Trash2 size={19} /> Törlés
                    </button>
                  </div>

                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpandedId(expanded ? null : img.id)}
                    className="mt-2.5 flex h-12 w-full items-center justify-center gap-2 text-base font-semibold text-neutral-300 transition hover:text-white"
                  >
                    Áthelyezés és kategória
                    <ChevronDown
                      size={19}
                      className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {expanded && (
                    <div className="border-t border-white/10 pt-4">
                      <p className="mb-2.5 text-base font-bold text-white">
                        Hova kerüljön ez a kép?
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { value: 'gallery', label: 'Galériába' },
                            { value: 'about', label: 'Rólam kép' },
                            { value: 'background', label: 'Háttérkép' },
                          ] as { value: Placement; label: string }[]
                        ).map((opt) => {
                          const selected = img.placement === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => {
                                updateImage(img.id, {
                                  placement: opt.value,
                                  ...(opt.value !== 'gallery' ? { featured: false } : {}),
                                });
                                flash(
                                  opt.value === 'gallery'
                                    ? 'Most a galériában van.'
                                    : opt.value === 'about'
                                      ? 'Most ez a kép van rólad a bemutatkozásnál.'
                                      : 'Most ez a háttérkép lent, a kapcsolatnál.',
                                );
                              }}
                              className={`flex min-h-14 items-center justify-center px-2 text-center text-base font-bold transition ${
                                selected
                                  ? 'bg-white text-black'
                                  : 'border border-white/25 text-white hover:border-white'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {img.placement === 'gallery' && (
                        <>
                          <p className="mb-2.5 mt-5 text-base font-bold text-white">
                            Milyen munka ez?
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            {(
                              [
                                { value: 'fekete-feher', label: 'Fekete-fehér' },
                                { value: 'szines', label: 'Színes' },
                              ] as { value: Category; label: string }[]
                            ).map((opt) => {
                              const selected = img.category === opt.value;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  aria-pressed={selected}
                                  onClick={() => {
                                    updateImage(img.id, { category: opt.value });
                                    flash(
                                      opt.value === 'szines'
                                        ? 'Most színes munkaként van jelölve.'
                                        : 'Most fekete-fehér munkaként van jelölve.',
                                    );
                                  }}
                                  className={`flex h-14 items-center justify-center text-base font-bold transition ${
                                    selected
                                      ? 'bg-white text-black'
                                      : 'border border-white/25 text-white hover:border-white'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}


      <section className="mt-10 border border-white/15 bg-coal p-5">
        <h2 className="font-display text-3xl tracking-wide text-white">JELSZÓ MÓDOSÍTÁSA</h2>
        <p className="mt-2 text-base leading-relaxed text-neutral-400">
          Itt bármikor módosíthatod a jelszavad. Add meg a jelenlegi jelszót és az újat, utána
          csak az új jelszóval lehet belépni.
        </p>
        {!pwOpen ? (
          <button
            type="button"
            onClick={() => setPwOpen(true)}
            className="mt-5 flex h-14 w-full items-center justify-center bg-white text-lg font-bold text-black transition hover:bg-neutral-200 cta-shadow"
          >
            Jelszó módosítása
          </button>
        ) : (
          <div className="mt-5 space-y-4">
            <label className="block text-sm font-bold uppercase tracking-[0.18em] text-neutral-500">
              Jelenlegi jelszó
              <input
                type="password"
                value={pwCurrent}
                onChange={(e) => setPwCurrent(e.target.value)}
                autoComplete="current-password"
                className="mt-2 h-14 w-full border border-white/25 bg-black px-4 text-lg normal-case tracking-normal text-white outline-none focus:border-white"
              />
            </label>
            <label className="block text-sm font-bold uppercase tracking-[0.18em] text-neutral-500">
              Új jelszó, legalább 6 karakter
              <input
                type="password"
                value={pwNew}
                onChange={(e) => setPwNew(e.target.value)}
                autoComplete="new-password"
                className="mt-2 h-14 w-full border border-white/25 bg-black px-4 text-lg normal-case tracking-normal text-white outline-none focus:border-white"
              />
            </label>
            <label className="block text-sm font-bold uppercase tracking-[0.18em] text-neutral-500">
              Új jelszó újra
              <input
                type="password"
                value={pwNew2}
                onChange={(e) => setPwNew2(e.target.value)}
                autoComplete="new-password"
                className="mt-2 h-14 w-full border border-white/25 bg-black px-4 text-lg normal-case tracking-normal text-white outline-none focus:border-white"
              />
            </label>
            {pwError && <p className="text-base font-semibold text-neutral-100">{pwError}</p>}
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setPwError('');
                if (pwNew.length < 6) return setPwError('Az új jelszó legyen legalább 6 karakter.');
                if (pwNew === pwCurrent) return setPwError('Az új jelszó legyen más, mint a jelenlegi.');
                if (pwNew !== pwNew2) return setPwError('A két új jelszó nem egyforma, írd be újra.');
                setBusy(true);
                try {
                  const result = await changePassword(pwCurrent, pwNew);
                  if (!result.ok) return setPwError(result.error || 'Nem sikerült, próbáld újra.');
                  setPwOpen(false);
                  setPwCurrent('');
                  setPwNew('');
                  setPwNew2('');
                  flash('Jelszó módosítva. Legközelebb már az új jelszóval lépj be.');
                } finally {
                  setBusy(false);
                }
              }}
              className="flex h-14 w-full items-center justify-center bg-white text-lg font-bold text-black transition hover:bg-neutral-200 disabled:opacity-50 cta-shadow"
            >
              Új jelszó mentése
            </button>
            <button
              type="button"
              onClick={() => {
                setPwOpen(false);
                setPwError('');
              }}
              className="flex h-12 w-full items-center justify-center border border-white/25 text-base font-semibold text-white transition hover:bg-white hover:text-black"
            >
              Mégse
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            logout();
            setStep('login');
            setPassword('');
          }}
          className="mt-4 flex h-14 w-full items-center justify-center border border-white/25 text-lg font-bold text-white transition hover:bg-white hover:text-black"
        >
          Kilépés
        </button>
      </section>

      <button
        type="button"
        onClick={() => setAskReset(true)}
        className="mt-10 flex h-14 w-full items-center justify-center gap-2 border border-white/20 text-base font-semibold text-neutral-400 transition hover:border-white hover:text-white"
      >
        <RotateCcw size={18} /> Eredeti képek visszaállítása
      </button>

      <p className="mt-6 text-center text-sm leading-relaxed text-neutral-600">
        {apiOnline
          ? 'A képek mentve vannak, minden változtatás azonnal megjelenik az oldalon.'
          : 'A mentés most nem elérhető, a változtatások csak ezen a telefonon látszanak.'}
      </p>

      {uploadOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/80 sm:items-center sm:justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Új képek feltöltése"
        >
          <div className="max-h-[92svh] w-full overflow-y-auto border-t border-white/20 bg-coal p-5 pb-8 sm:max-w-lg sm:border">
            <div className="mb-1 flex items-start justify-between gap-3">
              <h2 className="font-display text-3xl tracking-wide text-white">ÚJ KÉPEK</h2>
              <button
                type="button"
                aria-label="Bezárás"
                onClick={() => setUploadOpen(false)}
                className="flex h-11 w-11 shrink-0 items-center justify-center border border-white/25 text-white transition hover:bg-white hover:text-black"
              >
                <X size={20} />
              </button>
            </div>
            <p className="mb-5 text-base font-bold text-white">Hova kerüljön az új kép?</p>
            <div className="space-y-2.5">
              {UPLOAD_DESTS.map((dest) => {
                const selected = uploadDest === dest.id;
                return (
                  <button
                    key={dest.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setUploadDest(dest.id)}
                    className={`w-full px-5 py-4 text-left transition ${
                      selected
                        ? 'bg-white text-black cta-shadow'
                        : 'border border-white/25 text-white hover:border-white'
                    }`}
                  >
                    <span className="block text-lg font-bold">{dest.label}</span>
                    <span
                      className={`mt-0.5 block text-sm ${selected ? 'text-neutral-700' : 'text-neutral-400'}`}
                    >
                      {dest.hint}
                    </span>
                  </button>
                );
              })}
            </div>

            {uploadDest !== 'rolam' && (
              <>
                <p className="mb-2.5 mt-6 text-base font-bold text-white">Milyen munka ez?</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { value: 'fekete-feher', label: 'Fekete-fehér' },
                      { value: 'szines', label: 'Színes' },
                    ] as { value: Category; label: string }[]
                  ).map((opt) => {
                    const selected = uploadCat === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setUploadCat(opt.value)}
                        className={`flex h-14 items-center justify-center text-base font-bold transition ${
                          selected
                            ? 'bg-white text-black'
                            : 'border border-white/25 text-white hover:border-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setUploadOpen(false);
                fileInput.current?.click();
              }}
              className="mt-7 flex h-16 w-full items-center justify-center gap-2.5 bg-white text-lg font-bold text-black transition hover:bg-neutral-200 disabled:opacity-50 cta-shadow"
            >
              <ImagePlus size={24} /> Képek kiválasztása a telefonról
            </button>
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              className="mt-2.5 h-14 w-full border border-white/25 text-base font-bold text-white transition hover:border-white"
            >
              Mégsem
            </button>
          </div>
        </div>
      )}

      {toDelete && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/80 sm:items-center sm:justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Kép törlése"
        >
          <div className="w-full border-t border-white/20 bg-coal p-5 pb-8 sm:max-w-md sm:border">
            <h2 className="font-display text-3xl tracking-wide text-white">BIZTOSAN TÖRLÖD?</h2>
            <SkeletonImage
              src={toDelete.src}
              alt={toDelete.alt}
              wrapperClassName="mt-4"
              imgClassName="aspect-[4/3] w-full object-cover"
            />
            <p className="mt-4 text-base leading-relaxed text-neutral-300">
              Ez a kép lekerül az oldalról, és végleg törlődik. {whereIs(toDelete)}.
            </p>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                removeImage(toDelete.id);
                setToDelete(null);
                flash('Kép törölve.');
              }}
              className="mt-6 flex h-16 w-full items-center justify-center gap-2.5 bg-white text-lg font-bold text-black transition hover:bg-neutral-200 disabled:opacity-50 cta-shadow"
            >
              <Trash2 size={22} /> Igen, törlöm
            </button>
            <button
              type="button"
              onClick={() => setToDelete(null)}
              className="mt-2.5 h-14 w-full border border-white/25 text-base font-bold text-white transition hover:border-white"
            >
              Mégsem, maradjon
            </button>
          </div>
        </div>
      )}

      {askReset && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/80 sm:items-center sm:justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Eredeti képek visszaállítása"
        >
          <div className="w-full border-t border-white/20 bg-coal p-5 pb-8 sm:max-w-md sm:border">
            <h2 className="font-display text-3xl tracking-wide text-white">
              EREDETI KÉPEK VISSZA?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-300">
              Az oldal képei visszaállnak az eredeti állapotra. A később feltöltött képek
              lekerülnek az oldalról.
            </p>
            <button
              type="button"
              onClick={() => {
                resetImages();
                setAskReset(false);
                flash('Eredeti képek visszaállítva.');
              }}
              className="mt-6 flex h-16 w-full items-center justify-center gap-2.5 bg-white text-lg font-bold text-black transition hover:bg-neutral-200 cta-shadow"
            >
              <RotateCcw size={22} /> Igen, állítsd vissza
            </button>
            <button
              type="button"
              onClick={() => setAskReset(false)}
              className="mt-2.5 h-14 w-full border border-white/25 text-base font-bold text-white transition hover:border-white"
            >
              Mégsem
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
