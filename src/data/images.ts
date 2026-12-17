// Egyetlen kép-adatforrás az egész oldalhoz.
// Minden kép jelöléssel rendelkezik: kiemelt (hero), hely és kategória.
// A képek a backend API-ból jönnek (Neon Postgres tábla ugyanezekkel a
// mezőkkel, fájlok Neon Object Storage-ban). Ha az API nem elérhető,
// ez a helyi lista és a localStorage a tartalék.

export type Placement = 'gallery' | 'about' | 'background';
export type Category = 'fekete-feher' | 'szines';

export interface SiteImage {
  id: string;
  src: string;
  alt: string;
  featured: boolean; // kiemelt: a hero részben jelenik meg
  placement: Placement; // hol jelenik meg az oldalon
  category: Category;
  sortOrder: number;
}

export const placementLabels: Record<Placement, string> = {
  gallery: 'Galéria',
  about: 'Bemutatkozó kép',
  background: 'Háttérkép',
};

export const categoryLabels: Record<Category, string> = {
  'fekete-feher': 'Fekete-fehér',
  szines: 'Színes',
};

/**
 * Képenkénti fókuszpont (object-position): a tetoválás közepe legyen
 * fókuszban minden keretben, mobilon és asztalin is, ne a váll, nyak
 * vagy a háttér. Új, ismeretlen képnél a közép az alap.
 */
export const imageFocus: Record<string, string> = {
  'work-elvis': '50% 52%',
  'work-monroe': '45% 42%',
  'work-atlas': '50% 48%',
  'work-samurai': '55% 45%',
  'work-child-portrait': '52% 42%',
  'work-egypt': '50% 45%',
  'work-ikarus-back': '50% 48%',
  'work-skull': '55% 45%',
  'work-kiss': '50% 45%',
  'work-justice': '52% 48%',
  'work-dark-side': '50% 48%',
  'work-martin-gore': '48% 42%',
  'work-pirate': '50% 45%',
  'work-depeche': '50% 48%',
  'work-rio': '55% 48%',
  'work-skull-life': '48% 52%',
  'work-captain-portrait': '42% 55%',
  'work-venice-mask': '52% 48%',
  'work-veiled-angel': '52% 50%',
  'work-boy-portrait': '55% 55%',
  'about-zozi': '50% 38%',
  'bg-atlas': '50% 45%',
};

export function focusFor(img: Pick<SiteImage, 'id'>): string {
  return imageFocus[img.id] ?? '50% 50%';
}

/**
 * Hero fókuszpont asztali, fekvő teljes képes kerethez: a kép a teljes
 * viewportot fedi (object-cover), a látható sáv a tetoválás lényegére
 * (arc, figura) essen, ne a vállra vagy nyakra. Mobilon a fókuszpont
 * vízszintes része számít, az megegyezik a galéria fókuszával.
 */
export const heroFocus: Record<string, string> = {
  'work-elvis': '50% 50%',
  'work-monroe': '45% 30%',
  'work-atlas': '50% 36%',
  'work-samurai': '55% 34%',
};

export function heroFocusFor(img: Pick<SiteImage, 'id'>): string {
  return heroFocus[img.id] ?? focusFor(img);
}

// Az ügyfél valódi munkái az Instagramjáról (@zozitattoo_budapest)
// és az InkFinder profiljáról, mobilra optimalizált WebP formátumban.
export const defaultImages: SiteImage[] = [
  { id: 'work-elvis', src: '/photos/work-elvis.webp', alt: 'Realisztikus Elvis Presley portré tetoválás felkaron, fekete-fehér', featured: true, placement: 'gallery', category: 'fekete-feher', sortOrder: 1 },
  { id: 'work-monroe', src: '/photos/work-monroe.webp', alt: 'Realisztikus Marilyn Monroe portré tetoválás, fekete-fehér', featured: true, placement: 'gallery', category: 'fekete-feher', sortOrder: 2 },
  { id: 'work-atlas', src: '/photos/work-atlas.webp', alt: 'Atlasz teljes hát tetoválás, fekete-fehér', featured: true, placement: 'gallery', category: 'fekete-feher', sortOrder: 3 },
  { id: 'work-samurai', src: '/photos/work-samurai.webp', alt: 'Szamuráj tetoválás vörös nappal, színes részlettel', featured: true, placement: 'gallery', category: 'szines', sortOrder: 4 },
  { id: 'work-child-portrait', src: '/photos/work-child-portrait.webp', alt: 'Realisztikus gyermekportré tetoválás, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 5 },
  { id: 'work-egypt', src: '/photos/work-egypt.webp', alt: 'Egyiptomi motívumú láb tetoválás koponyával és Anubisszal, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 6 },
  { id: 'work-ikarus-back', src: '/photos/work-ikarus-back.webp', alt: 'Ikarusz teljes hát tetoválás, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 7 },
  { id: 'work-skull', src: '/photos/work-skull.webp', alt: 'Koponya tetoválás egyiptomi fejdísszel, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 8 },
  { id: 'work-kiss', src: '/photos/work-kiss.webp', alt: 'Realisztikus páros portré tetoválás lábon, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 9 },
  { id: 'work-justice', src: '/photos/work-justice.webp', alt: 'Justitia, az igazság istennője tetoválás felkaron, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 10 },
  { id: 'work-dark-side', src: '/photos/work-dark-side.webp', alt: 'Sötét oldalas teljes kar tetoválás, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 11 },
  { id: 'work-martin-gore', src: '/photos/work-martin-gore.webp', alt: 'Realisztikus Martin Gore portré tetoválás, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 12 },
  { id: 'work-pirate', src: '/photos/work-pirate.webp', alt: 'Realisztikus kalóz portré tetoválás alkaron, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 13 },
  { id: 'work-depeche', src: '/photos/work-depeche.webp', alt: 'Depeche Mode portré tetoválások karokon, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 14 },
  { id: 'work-rio', src: '/photos/work-rio.webp', alt: 'Riói Krisztus szobor tetoválás karon, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 15 },
  { id: 'work-skull-life', src: '/photos/work-skull-life.webp', alt: 'Női arc és koponya tetoválás alkaron, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 16 },
  { id: 'work-captain-portrait', src: '/photos/work-captain-portrait.webp', alt: 'Realisztikus kapitány portré tetoválás, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 17 },
  { id: 'work-venice-mask', src: '/photos/work-venice-mask.webp', alt: 'Velencei maszkos nő és gondolás tetoválás alkaron, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 18 },
  { id: 'work-veiled-angel', src: '/photos/work-veiled-angel.webp', alt: 'Fátylas női arc és angyal tetoválás felkaron, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 19 },
  { id: 'work-boy-portrait', src: '/photos/work-boy-portrait.webp', alt: 'Realisztikus fiúportré tetoválás alkaron, fekete-fehér', featured: false, placement: 'gallery', category: 'fekete-feher', sortOrder: 20 },
  { id: 'about-zozi', src: '/photos/about-misinszki-zoltan.webp', alt: 'Misinszki Zoltán tetováló fekete-fehér portréja', featured: false, placement: 'about', category: 'fekete-feher', sortOrder: 21 },
  { id: 'bg-atlas', src: '/photos/work-atlas.webp', alt: 'Atlasz teljes hát tetoválás, fekete-fehér', featured: false, placement: 'background', category: 'fekete-feher', sortOrder: 22 },
];

const STORAGE_KEY = 'zozi-images-v5';

export function loadImages(): SiteImage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultImages;
    const parsed = JSON.parse(raw) as SiteImage[];
    if (!Array.isArray(parsed) || parsed.length === 0) return defaultImages;
    return parsed;
  } catch {
    return defaultImages;
  }
}

export function saveImages(images: SiteImage[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(images));
    return true;
  } catch {
    return false; // pl. betelt a helyi tárhely; élesben Neon tárolja
  }
}

export function clearSavedImages() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* nincs teendő */
  }
}
