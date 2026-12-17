import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Phone } from 'lucide-react';
import { site } from '../data/site';
import { scrollToId } from '../lib/scroll';

const links = [
  { id: 'bemutatkozas', labelKey: 'nav.about' },
  { id: 'galeria', labelKey: 'nav.gallery' },
  { id: 'velemenyek', labelKey: 'nav.reviews' },
  { id: 'kapcsolat', labelKey: 'nav.contact' },
];

export default function Header() {
  const { t, i18n } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const lang = i18n.language.startsWith('hu') ? 'hu' : 'en';

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const goTo = (id: string) => {
    setMenuOpen(false);
    scrollToId(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/15 bg-black/85 shadow-[0_12px_36px_rgba(0,0,0,0.6)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-stretch justify-between pl-3 sm:pl-6">
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex shrink-0 items-center gap-2.5 text-left font-display text-[22px] leading-none tracking-[0.1em] whitespace-nowrap text-white min-[380px]:text-[24px] sm:text-[26px] sm:tracking-[0.12em]"
          aria-label={t('nav.backToTop')}
        >
          <img
            src={`${import.meta.env.BASE_URL}logo-zozi.svg`}
            alt=""
            aria-hidden="true"
            className="h-10 w-10 shrink-0 drop-shadow-[0_0_14px_rgba(255,255,255,0.22)]"
          />
          <span>
            ZOZI<span className="text-neutral-400"> TATTOO</span>
          </span>
        </button>

        <nav
          className="hidden items-center gap-5 lg:flex xl:gap-8"
          aria-label={t('nav.mainMenu')}
        >
          {links.map((link, i) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                goTo(link.id);
              }}
              className="group text-[12px] font-semibold tracking-[0.14em] whitespace-nowrap text-neutral-300 uppercase transition hover:text-white xl:text-[13px] xl:tracking-[0.18em]"
            >
              <span className="mr-1.5 text-neutral-600 group-hover:text-neutral-400">
                0{i + 1}
              </span>
              {t(link.labelKey)}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-stretch">
          {/*
            Fejléc CTA csak asztali nézetben. Mobilon és tableten az alul
            rögzített sáv adja a hívás és email lehetőséget, így egy
            képernyőn nincs duplikálás.
          */}
          <div className="hidden items-stretch lg:flex">
            <a
              href={site.emailHref}
              aria-label={t('nav.sendEmail', { email: site.email })}
              className="flex w-12 items-center justify-center border-l border-white/15 text-white transition hover:bg-white hover:text-black"
            >
              <Mail size={18} />
            </a>
            <a
              href={site.phoneHref}
              aria-label={t('nav.callNumber', { phone: site.phoneDisplay })}
              className="cta-shadow flex items-center gap-2 bg-white px-3 text-sm font-bold tracking-wide whitespace-nowrap text-black uppercase transition hover:bg-neutral-200 sm:px-4"
            >
              <Phone size={16} className="shrink-0" />
              <span className="hidden xl:inline">{site.phoneDisplay}</span>
              <span className="xl:hidden">{t('nav.call')}</span>
            </a>
          </div>
          <div
            className="flex items-stretch border-l border-white/15"
            role="group"
            aria-label={t('nav.language')}
          >
            {(['hu', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => void i18n.changeLanguage(code)}
                aria-pressed={lang === code}
                className={`px-2 text-[12px] font-bold tracking-[0.12em] uppercase transition sm:px-2.5 ${
                  lang === code
                    ? 'bg-white text-black'
                    : 'text-neutral-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={menuOpen}
            aria-controls="mobil-menu"
            className="flex w-12 items-center justify-center border-l border-white/15 text-white transition hover:bg-white hover:text-black lg:hidden"
          >
            <span aria-hidden="true" className="relative block h-[14px] w-[22px]">
              <span
                className={`absolute left-0 block h-[2px] w-full bg-current transition-all duration-300 ease-in-out ${
                  menuOpen ? 'top-1/2 -translate-y-1/2 rotate-45' : 'top-[2px]'
                }`}
              />
              <span
                className={`absolute left-0 block h-[2px] w-full bg-current transition-all duration-300 ease-in-out ${
                  menuOpen ? 'top-1/2 -translate-y-1/2 -rotate-45' : 'bottom-[2px]'
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobil-menu"
          aria-label={t('nav.mobileMenu')}
          className="border-t border-white/15 bg-black lg:hidden"
        >
          {links.map((link, i) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                goTo(link.id);
              }}
              className="flex min-h-14 items-center justify-between border-b border-white/10 px-4 text-sm font-semibold tracking-[0.16em] whitespace-nowrap text-white uppercase last:border-b-0 sm:px-6"
            >
              <span>{t(link.labelKey)}</span>
              <span className="text-neutral-600">0{i + 1}</span>
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
