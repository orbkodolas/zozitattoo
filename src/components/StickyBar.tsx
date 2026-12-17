import { Mail, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { site } from '../data/site';

/**
 * Mobilon és tableten alul rögzített hívás és email sáv.
 * Mindig látható, ezért a heroban nincs külön CTA-pár.
 * Asztali nézetben a fejléc adja a hívás és email lehetőséget.
 */
export default function StickyBar() {
  const { t } = useTranslation();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/20 bg-black/90 shadow-[0_-14px_36px_rgba(0,0,0,0.7)] pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <div className="grid grid-cols-2">
        <a
          href={site.phoneHref}
          aria-label={t('nav.callNumber', { phone: site.phoneDisplay })}
          className="cta-shadow flex h-14 items-center justify-center gap-2 bg-white text-[15px] font-bold tracking-[0.14em] text-black uppercase active:bg-neutral-200"
        >
          <Phone size={18} /> {t('sticky.call')}
        </a>
        <a
          href={site.emailHref}
          aria-label={t('nav.sendEmail', { email: site.email })}
          className="flex h-14 items-center justify-center gap-2 border-l border-white/20 text-[15px] font-bold tracking-[0.14em] text-white uppercase active:bg-white active:text-black"
        >
          <Mail size={18} /> {t('sticky.email')}
        </a>
      </div>
    </div>
  );
}
