import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  clearSavedImages,
  defaultImages,
  loadImages,
  saveImages,
  type SiteImage,
} from '../data/images';

interface ImagesStore {
  images: SiteImage[];
  featured: SiteImage[];
  gallery: SiteImage[];
  aboutImage: SiteImage | undefined;
  backgroundImage: SiteImage | undefined;
  /** Igaz, ha a képek a backend API-ból jönnek (Neon). */
  apiOnline: boolean;
  /** Igaz az első API betöltés alatt, skeleton állapotokhoz. */
  imagesLoading: boolean;
  /** Admin belépés. Első belépéskor kötelező a saját jelszó beállítása. */
  login: (
    password: string,
  ) => Promise<{ ok: boolean; mustSetPassword: boolean; error?: string }>;
  /** Jelszó módosítása, tokenes hitelesítéssel. */
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  /** Kilépés: token törlése. */
  logout: () => void;
  addImages: (items: Omit<SiteImage, 'id' | 'sortOrder'>[]) => Promise<boolean>;
  updateImage: (id: string, patch: Partial<SiteImage>) => void;
  removeImage: (id: string) => void;
  moveImage: (id: string, direction: -1 | 1) => void;
  /** Két kép helyének felcserélése a sorrendben (szűrt listában is működik). */
  swapOrder: (idA: string, idB: string) => void;
  /** Kép fájljának cseréje ugyanarra a helyre: hely, kategória, sorrend marad. */
  replaceImage: (id: string, dataUrl: string) => Promise<boolean>;
  resetImages: () => void;
}

const ImagesContext = createContext<ImagesStore | null>(null);
const TOKEN_KEY = 'zozi-admin-token';
const LOCAL_PASSWORD_KEY = 'zozi-admin-local-password';
const LOCAL_PASSWORD_SET_KEY = 'zozi-admin-local-password-set';
/** Élesben a Neon Functions API címe, helyi fejlesztésben üres (Vite proxy). */
const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');

/** Képútvonal igazítása: API képek a Neon címre, helyi képek a Pages alapútvonalra. */
function normalizeSrc(src: string): string {
  if (src.startsWith('/api/')) return `${API_BASE}${src}`;
  if (src.startsWith('/')) return `${import.meta.env.BASE_URL}${src.slice(1)}`;
  return src;
}
function normalizeImage<T extends { src: string }>(img: T): T {
  return { ...img, src: normalizeSrc(img.src) };
}

const byOrder = (a: SiteImage, b: SiteImage) => a.sortOrder - b.sortOrder;

async function api(path: string, options: RequestInit = {}, token = '') {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const data = await res.json();
  if (Array.isArray(data.images)) data.images = data.images.map(normalizeImage);
  if (data.image) data.image = normalizeImage(data.image);
  return data;
}

export function ImagesProvider({ children }: { children: ReactNode }) {
  const [images, setImages] = useState<SiteImage[]>(() => loadImages());
  const [apiOnline, setApiOnline] = useState(false);
  const [imagesLoading, setImagesLoading] = useState(true);
  const tokenRef = useRef(sessionStorage.getItem(TOKEN_KEY) || '');

  // Képek betöltése az API-ból; ha nem elérhető, marad a helyi adat.
  useEffect(() => {
    let cancelled = false;
    // Ha az API sokáig nem válaszol, a helyi képek jelennek meg skeleton helyett.
    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled) setImagesLoading(false);
    }, 6000);
    api('/api/images')
      .then((data) => {
        if (cancelled || !Array.isArray(data.images) || data.images.length === 0) return;
        setImages([...data.images].sort(byOrder));
        setApiOnline(true);
      })
      .catch(() => {
        if (!cancelled) setApiOnline(false);
      })
      .finally(() => {
        window.clearTimeout(fallbackTimer);
        if (!cancelled) setImagesLoading(false);
      });
    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  const commitLocal = useCallback((next: SiteImage[]): boolean => {
    const sorted = [...next].sort(byOrder).map((img, i) => ({ ...img, sortOrder: i + 1 }));
    setImages(sorted);
    return saveImages(sorted);
  }, []);

  const login = useCallback(
    async (password: string): Promise<{ ok: boolean; mustSetPassword: boolean; error?: string }> => {
      try {
        const res = await fetch(`${API_BASE}/api/admin/login`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.token) {
          return {
            ok: false,
            mustSetPassword: false,
            error: data.error || 'Hibás jelszó, próbáld újra.',
          };
        }
        tokenRef.current = data.token;
        sessionStorage.setItem(TOKEN_KEY, data.token);
        setApiOnline(true);
        return { ok: true, mustSetPassword: Boolean(data.mustSetPassword) };
      } catch {
        // Tartalék csak helyi fejlesztésben, élesben nincs kerülőút.
        if (!API_BASE) {
          const passwordSet = localStorage.getItem(LOCAL_PASSWORD_SET_KEY) === 'true';
          const expected = passwordSet
            ? localStorage.getItem(LOCAL_PASSWORD_KEY) || ''
            : 'zozi';
          if (password === expected) {
            return { ok: true, mustSetPassword: !passwordSet };
          }
          return { ok: false, mustSetPassword: false, error: 'Hibás jelszó, próbáld újra.' };
        }
        return {
          ok: false,
          mustSetPassword: false,
          error: 'A szerver nem elérhető, próbáld újra.',
        };
      }
    },
    [],
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      if (!tokenRef.current && !API_BASE) {
        const passwordSet = localStorage.getItem(LOCAL_PASSWORD_SET_KEY) === 'true';
        const expected = passwordSet
          ? localStorage.getItem(LOCAL_PASSWORD_KEY) || ''
          : 'zozi';
        if (currentPassword !== expected) {
          return { ok: false, error: 'A jelenlegi jelszó hibás.' };
        }
        if (newPassword.length < 6) {
          return { ok: false, error: 'Az új jelszó legyen legalább 6 karakter.' };
        }
        if (newPassword === currentPassword) {
          return { ok: false, error: 'Az új jelszó legyen más, mint a jelenlegi.' };
        }
        localStorage.setItem(LOCAL_PASSWORD_KEY, newPassword);
        localStorage.setItem(LOCAL_PASSWORD_SET_KEY, 'true');
        return { ok: true };
      }
      if (!tokenRef.current) return { ok: false, error: 'Előbb lépj be újra.' };
      try {
        const res = await fetch(`${API_BASE}/api/admin/change-password`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            authorization: `Bearer ${tokenRef.current}`,
          },
          body: JSON.stringify({ currentPassword, newPassword }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return { ok: false, error: data.error || 'Nem sikerült, próbáld újra.' };
        if (data.token) {
          tokenRef.current = data.token;
          sessionStorage.setItem(TOKEN_KEY, data.token);
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'A szerver nem elérhető, próbáld újra.' };
      }
    },
    [],
  );

  const logout = useCallback(() => {
    if (tokenRef.current) {
      fetch(`${API_BASE}/api/admin/logout`, {
        method: 'POST',
        headers: { authorization: `Bearer ${tokenRef.current}` },
      }).catch(() => {});
    }
    tokenRef.current = '';
    sessionStorage.removeItem(TOKEN_KEY);
  }, []);

  const addImages = useCallback(
    async (items: Omit<SiteImage, 'id' | 'sortOrder'>[]): Promise<boolean> => {
      if (apiOnline && tokenRef.current) {
        try {
          const created: SiteImage[] = [];
          for (const item of items) {
            const data = await api(
              '/api/images',
              {
                method: 'POST',
                body: JSON.stringify({
                  dataUrl: item.src,
                  alt: item.alt,
                  featured: item.featured,
                  placement: item.placement,
                  category: item.category,
                }),
              },
              tokenRef.current,
            );
            created.push(data.image);
          }
          setImages((prev) => [...prev, ...created].sort(byOrder));
          return true;
        } catch {
          /* esik vissza helyi tárolásra */
        }
      }
      const max = images.reduce((m, i) => Math.max(m, i.sortOrder), 0);
      const fresh = items.map((item, idx) => ({
        ...item,
        id: `img-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 8)}`,
        sortOrder: max + idx + 1,
      }));
      return commitLocal([...images, ...fresh]);
    },
    [apiOnline, images, commitLocal],
  );

  const updateImage = useCallback(
    (id: string, patch: Partial<SiteImage>) => {
      setImages((prev) => prev.map((img) => (img.id === id ? { ...img, ...patch } : img)));
      if (apiOnline && tokenRef.current) {
        api(`/api/images/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify(patch),
        }, tokenRef.current).catch(() => {});
      } else {
        commitLocal(images.map((img) => (img.id === id ? { ...img, ...patch } : img)));
      }
    },
    [apiOnline, images, commitLocal],
  );

  const removeImage = useCallback(
    (id: string) => {
      setImages((prev) => prev.filter((img) => img.id !== id));
      if (apiOnline && tokenRef.current) {
        api(`/api/images/${encodeURIComponent(id)}`, { method: 'DELETE' }, tokenRef.current).catch(
          () => {},
        );
      } else {
        commitLocal(images.filter((img) => img.id !== id));
      }
    },
    [apiOnline, images, commitLocal],
  );

  const moveImage = useCallback(
    (id: string, direction: -1 | 1) => {
      const sorted = [...images].sort(byOrder);
      const index = sorted.findIndex((img) => img.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= sorted.length) return;
      [sorted[index], sorted[target]] = [sorted[target], sorted[index]];
      const renumbered = sorted.map((img, i) => ({ ...img, sortOrder: i + 1 }));
      setImages(renumbered);
      if (apiOnline && tokenRef.current) {
        api('/api/images/reorder', {
          method: 'POST',
          body: JSON.stringify({ ids: renumbered.map((i) => i.id) }),
        }, tokenRef.current).catch(() => {});
      } else {
        saveImages(renumbered);
      }
    },
    [apiOnline, images],
  );

  const swapOrder = useCallback(
    (idA: string, idB: string) => {
      const sorted = [...images].sort(byOrder);
      const ia = sorted.findIndex((img) => img.id === idA);
      const ib = sorted.findIndex((img) => img.id === idB);
      if (ia < 0 || ib < 0 || ia === ib) return;
      [sorted[ia], sorted[ib]] = [sorted[ib], sorted[ia]];
      const renumbered = sorted.map((img, i) => ({ ...img, sortOrder: i + 1 }));
      setImages(renumbered);
      if (apiOnline && tokenRef.current) {
        api('/api/images/reorder', {
          method: 'POST',
          body: JSON.stringify({ ids: renumbered.map((i) => i.id) }),
        }, tokenRef.current).catch(() => {});
      } else {
        saveImages(renumbered);
      }
    },
    [apiOnline, images],
  );

  const replaceImage = useCallback(
    async (id: string, dataUrl: string): Promise<boolean> => {
      if (apiOnline && tokenRef.current) {
        try {
          const data = await api(
            `/api/images/${encodeURIComponent(id)}/replace`,
            { method: 'POST', body: JSON.stringify({ dataUrl }) },
            tokenRef.current,
          );
          setImages((prev) =>
            prev.map((img) => (img.id === id ? { ...img, ...data.image } : img)),
          );
          return true;
        } catch {
          return false;
        }
      }
      const next = images.map((img) => (img.id === id ? { ...img, src: dataUrl } : img));
      return commitLocal(next);
    },
    [apiOnline, images, commitLocal],
  );

  const resetImages = useCallback(() => {
    if (apiOnline && tokenRef.current) {
      api('/api/images/reset', { method: 'POST', body: '{}' }, tokenRef.current)
        .then((data) => setImages([...data.images].sort(byOrder)))
        .catch(() => {});
      return;
    }
    clearSavedImages();
    setImages(defaultImages);
  }, [apiOnline]);

  const value = useMemo<ImagesStore>(() => {
    const sorted = [...images].sort(byOrder);
    return {
      images: sorted,
      featured: sorted.filter((i) => i.featured),
      gallery: sorted.filter((i) => i.placement === 'gallery'),
      aboutImage: sorted.find((i) => i.placement === 'about'),
      backgroundImage: sorted.find((i) => i.placement === 'background'),
      apiOnline,
      imagesLoading,
      login,
      changePassword,
      logout,
      addImages,
      updateImage,
      removeImage,
      moveImage,
      swapOrder,
      replaceImage,
      resetImages,
    };
  }, [images, apiOnline, imagesLoading, login, changePassword, logout, addImages, updateImage, removeImage, moveImage, swapOrder, replaceImage, resetImages]);

  return <ImagesContext.Provider value={value}>{children}</ImagesContext.Provider>;
}

export function useImages(): ImagesStore {
  const ctx = useContext(ImagesContext);
  if (!ctx) throw new Error('useImages csak ImagesProvider alatt használható');
  return ctx;
}
