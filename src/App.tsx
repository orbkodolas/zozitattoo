import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ImagesProvider } from './store/ImagesContext';
import { initReveals, initSmoothScroll } from './lib/scroll';
import Header from './components/Header';
import Hero from './components/Hero';
import Marquee from './components/Marquee';
import About from './components/About';
import Gallery from './components/Gallery';
import Reviews from './components/Reviews';
import Contact from './components/Contact';
import Footer from './components/Footer';
import StickyBar from './components/StickyBar';

function useHashRoute(): string {
  const [route, setRoute] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => {
      setRoute(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

function Site() {
  const { t } = useTranslation();
  useEffect(() => {
    const stopScroll = initSmoothScroll();
    const stopReveals = initReveals();
    return () => {
      stopReveals();
      stopScroll();
    };
  }, []);

  return (
    <div className="grain">
      <a
        href="#tartalom"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('tartalom')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-white focus:px-5 focus:py-3 focus:font-bold focus:text-black"
      >
        {t('skip')}
      </a>
      <Header />
      <main id="tartalom" tabIndex={-1} className="outline-none">
        <Hero />
        <Marquee />
        <About />
        <Gallery />
        <Reviews />
        <Contact />
      </main>
      <Footer />
      <StickyBar />
    </div>
  );
}

export default function App() {
  const route = useHashRoute();
  // Az admin külön privát címen van, innen nem érhető el.
  useEffect(() => {
    if (route.startsWith('#/admin')) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      window.scrollTo(0, 0);
    }
  }, [route]);
  return (
    <ImagesProvider>
      <Site />
    </ImagesProvider>
  );
}
