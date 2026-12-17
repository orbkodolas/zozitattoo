# Zozi Tattoo frontend

Misinszki Zoltán tetováló oldalának frontendje. Mobile-first, fekete-fehér,
kontrasztos dizájn, magyar nyelv, foglalás nélkül, hívás és email gombbal.

## Stack

React + Vite + TypeScript, Tailwind CSS, Lenis, GSAP ScrollTrigger, Lucide ikonok.
Betűtípusok saját tárhelyről: Bebas Neue és Inter (Fontsource).

## Futtatás

```bash
npm install
npm run dev      # fejlesztői szerver
npm run build    # éles build a dist mappába
npm run preview  # build előnézete
```

## Szerkezet

- `src/data/site.ts` – az ügyfél adatai (cím, telefon, email, nyitvatartás)
- `src/data/images.ts` – egyetlen kép-adatforrás: minden kép jelöléssel
  (kiemelt = hero, hely = galéria/bemutatkozó/háttér, kategória, sorrend)
- `src/store/ImagesContext.tsx` – képek állapota, admin műveletek
- `src/components/` – fejléc, hero, bemutatkozás, galéria nagyítással,
  vélemények, kapcsolat, lábléc, mobil alsó hívás/email sáv
- `src/admin/Admin.tsx` – képkezelő vázlat, elérése: `#/admin`,
  bemutató jelszó: `zozi`
- `public/photos/` – bemutató fotók (Pexels, szabad felhasználású,
  közeli tetoválás képek), mobilra optimalizált WebP
- `screenshots/` – mobil és desktop ellenőrző képernyőképek,
  készítés: `node scripts/screenshots.mjs` (futó preview mellett)

## Admin vázlat

Feltöltés telefonról (több kép egyszerre, böngészőben kicsinyítve),
kiemelés jelölés a hero részhez, hely és kategória választás, sorrend
mozgatása, törlés, alapképek visszaállítása. A módosítás azonnal
megjelenik az oldalon, helyi tárolással (localStorage).

## Következő lépés élesítéshez

- Neon bekötés: képek adatai Neon adatbázisban (ugyanazok a mezők, mint
  `src/data/images.ts`), képfájlok Neon Object storage-ban, feltöltés és
  törlés Neon Functions Node szerveren, WebP optimalizálással
- Admin bejelentkezés Better Auth-tal, a bemutató jelszó helyett
- Valódi képek feltöltése az adminban, minta vélemények cseréje valódi
  Google véleményekre az ügyfél engedélyével
- Domain rákötése az ár megérkezése után
