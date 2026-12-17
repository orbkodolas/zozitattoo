import { site } from '../data/site';
import { scrollToId } from '../lib/scroll';

export default function Footer() {
  return (
    <footer className="overflow-hidden border-t border-white/15 pt-14 pb-32 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <img
          src={`${import.meta.env.BASE_URL}logo-zozi.svg`}
          alt="Zozi Tattoo Z logó"
          className="mx-auto mb-8 h-20 w-20 drop-shadow-[0_0_24px_rgba(255,255,255,0.2)] md:h-24 md:w-24"
        />
        <p
          aria-hidden="true"
          className="text-outline-faint text-center font-display text-[clamp(64px,21.5vw,260px)] leading-[0.85] tracking-[0.02em] whitespace-nowrap select-none"
        >
          ZOZI TATTOO
        </p>

        <div className="mt-10 flex flex-col items-center gap-3 border-t border-white/15 pt-8 text-center">

          <nav aria-label="Lábléc menü" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {[
              { id: 'bemutatkozas', label: 'Bemutatkozás' },
              { id: 'galeria', label: 'Tetoválás galéria' },
              { id: 'velemenyek', label: 'Vélemények' },
              { id: 'kapcsolat', label: 'Kapcsolat és térkép' },
            ].map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToId(link.id);
                }}
                className="py-2 text-sm font-semibold tracking-wide text-neutral-300 uppercase transition hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <p className="max-w-xl text-sm leading-relaxed text-neutral-400">
            Realisztikus tetoválás és fekete-fehér tetoválás Budapesten, Kispesten.
            Realistic tattoo and black and white tattoo in Budapest, Hungary.
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-neutral-400">
            <span className="whitespace-nowrap">{site.name}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="whitespace-nowrap">{site.address}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <a
              href={site.phoneHref}
              className="font-semibold whitespace-nowrap text-neutral-200 transition hover:text-white"
            >
              {site.phoneDisplay}
            </a>
          </p>
          <p className="text-xs text-neutral-400">
            © {new Date().getFullYear()} {site.business}. Minden jog fenntartva.
          </p>
        </div>
      </div>
    </footer>
  );
}
