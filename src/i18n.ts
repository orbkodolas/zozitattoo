import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

// Nyelv: alapértelmezett angol. Ha a látogató rendszernyelve magyar,
// az oldal magyarul nyílik. A kézi HU/EN választást megjegyezzük.
const resources = {
  en: {
    translation: {
      meta: {
        title: 'Zozi Tattoo | Tattoo Budapest, Kispest, realistic tattoo artist',
        description:
          'Zozi Tattoo, tattoo artist Misinszki Zoltán in Budapest, Kispest. Realistic tattoo, black and white tattoo and colour work, 17 years of experience. Book by phone: +36 20 919 7977.',
      },
      skip: 'Skip to content',
      rating: '5.0',
      nav: {
        about: 'About',
        gallery: 'Tattoo gallery',
        reviews: 'Reviews',
        contact: 'Contact',
        contactMap: 'Contact and map',
        mainMenu: 'Main menu',
        mobileMenu: 'Mobile menu',
        footerMenu: 'Footer menu',
        backToTop: 'Zozi Tattoo, back to top',
        openMenu: 'Open menu',
        closeMenu: 'Close menu',
        call: 'Call',
        callNumber: 'Call: {{phone}}',
        sendEmail: 'Send email: {{email}}',
        language: 'Language',
      },
      hero: {
        reviews: '{{count}} reviews',
        featuredImages: 'Featured images',
        featuredImage: 'Featured image {{number}}',
      },
      marquee: {
        realistic: 'Realistic tattoo',
        blackWhite: 'Black and white',
        colour: 'Colour work',
        experience: '17+ years of experience',
        place: 'Budapest, Kispest',
      },
      about: {
        eyebrow: 'About',
        giant: 'REALISM',
        leadBefore: 'I have been tattooing for more than {{years}} years. My work is built around ',
        leadHighlight: 'realistic tattoos',
        leadAfter: ', mostly in black and white, and I also do colour work.',
        intro1Before: 'I am ',
        intro1Middle: ', the tattoo artist behind ',
        intro1After:
          ' in Kispest, Budapest. Every design is made to order, based on a personal consultation.',
        intro2:
          'If you have an idea, send a reference image by email or call me, and we will discuss the size, placement and appointment. You can book by phone, email or message during opening hours.',
        statExperienceValue: '{{years}}+ years',
        statExperienceLabel: 'Tattooing experience',
        statRatingLabel: 'Google rating, {{count}} reviews',
        statHoursValue: 'Weekdays',
        statHoursLabel: 'Opening hours, closed at weekends',
      },
      gallery: {
        eyebrow: 'Work',
        title: 'GALLERY',
        all: 'All work',
        blackWhite: 'Black and white',
        colour: 'Colour',
        featured: 'Featured',
        enlarge: 'Enlarge image: {{alt}}',
        count: '{{count}} pieces on the wall. Tap an image to enlarge it.',
        empty: 'There are no images in this category yet.',
        moreOnInstagram: 'More work on Instagram:',
        interlude1: 'Realism',
        interlude2: 'Portrait',
        interlude3: 'Black and white',
        interlude4: 'Custom design',
        close: 'Close',
        previous: 'Previous image',
        next: 'Next image',
        zoomHint: 'Pinch with two fingers or double tap to zoom',
      },
      reviews: {
        eyebrow: 'Google reviews',
        title: 'REVIEWS',
        basedOn: 'Based on {{count}} reviews on Google.',
        stars: '5 stars',
        googleReview: 'Google review',
        review1: 'Zozi does professional work every time.',
        review2: 'Beautiful, precise, clean work and fair treatment of clients.',
        review3: 'Zozi is a professional tattoo artist, I recommend him with confidence.',
      },
      contact: {
        eyebrow: 'Contact',
        title: 'BOOKING',
        intro:
          'You can book an appointment with me by phone, email or message. Send your idea, the planned size and placement, together with a reference image, and the consultation will be faster.',
        phone: 'Phone',
        callNow: 'Call now',
        email: 'Email',
        address: 'Address',
        directions: 'Get directions',
        openingHours: 'Opening hours',
        monday: 'Monday',
        tueFri: 'Tuesday to Friday',
        satSun: 'Saturday to Sunday',
        closed: 'Closed',
        map: 'Map',
        mapTitle: 'Zozi Tattoo map, 1191 Budapest, Katica utca 1.',
      },
      footer: {
        logoAlt: 'Zozi Tattoo Z logo',
        text: 'Realistic tattoo and black and white tattoo in Budapest, Kispest, Hungary.',
        rights: 'All rights reserved.',
      },
      sticky: {
        call: 'Call',
        email: 'Email',
      },
    },
  },
  hu: {
    translation: {
      meta: {
        title: 'Zozi Tattoo | Tetoválás Budapest, Kispest, realisztikus tetováló',
        description:
          'Zozi Tattoo, Misinszki Zoltán tetováló Budapesten, Kispesten. Realisztikus tetoválás, fekete-fehér tetoválás és színes munkák, 17 év tapasztalattal. Időpontkérés telefonon: 06 20 919 7977.',
      },
      skip: 'Ugrás a tartalomra',
      rating: '5,0',
      nav: {
        about: 'Bemutatkozás',
        gallery: 'Tetoválás galéria',
        reviews: 'Vélemények',
        contact: 'Kapcsolat',
        contactMap: 'Kapcsolat és térkép',
        mainMenu: 'Főmenü',
        mobileMenu: 'Mobil menü',
        footerMenu: 'Lábléc menü',
        backToTop: 'Zozi Tattoo, vissza a tetejére',
        openMenu: 'Menü megnyitása',
        closeMenu: 'Menü bezárása',
        call: 'Hívás',
        callNumber: 'Hívás: {{phone}}',
        sendEmail: 'Email küldése: {{email}}',
        language: 'Nyelv',
      },
      hero: {
        reviews: '{{count}} vélemény',
        featuredImages: 'Kiemelt képek',
        featuredImage: 'Kiemelt kép {{number}}',
      },
      marquee: {
        realistic: 'Realisztikus tetoválás',
        blackWhite: 'Fekete-fehér',
        colour: 'Színes munkák',
        experience: '17+ év tapasztalat',
        place: 'Budapest, Kispest',
      },
      about: {
        eyebrow: 'Bemutatkozás',
        giant: 'REALIZMUS',
        leadBefore: 'Több mint {{years}} éve tetoválok. Munkáim gerincét a ',
        leadHighlight: 'realisztikus tetoválások',
        leadAfter: ' adják, főleg fekete-fehérben, de színes munkákat is készítek.',
        intro1Before: '',
        intro1Middle: ' vagyok, a ',
        intro1After:
          ' tetoválója Budapest Kispest városrészében. Minden minta egyedi egyeztetés alapján készül.',
        intro2:
          'Ha van ötleted, küldj referencia képet emailben, vagy hívj fel, és megbeszéljük a méretet, a helyet és az időpontot. Időpontot telefonon, emailben vagy üzenetben kérhetsz tőlem, nyitvatartási időben.',
        statExperienceValue: '{{years}}+ év',
        statExperienceLabel: 'Tetoválói tapasztalat',
        statRatingLabel: 'Google értékelés, {{count}} vélemény',
        statHoursValue: 'Hétköznap',
        statHoursLabel: 'Nyitvatartás, hétvégén zárva',
      },
      gallery: {
        eyebrow: 'Munkák',
        title: 'GALÉRIA',
        all: 'Összes munka',
        blackWhite: 'Fekete-fehér',
        colour: 'Színes',
        featured: 'Kiemelt',
        enlarge: 'Kép nagyítása: {{alt}}',
        count: '{{count}} munka a falon. Koppints egy képre a nagyításhoz.',
        empty: 'Ebben a kategóriában még nincs kép.',
        moreOnInstagram: 'További munkák az Instagramon:',
        interlude1: 'Realizmus',
        interlude2: 'Portré',
        interlude3: 'Fekete-fehér',
        interlude4: 'Egyedi minta',
        close: 'Bezárás',
        previous: 'Előző kép',
        next: 'Következő kép',
        zoomHint: 'Két ujjal vagy dupla koppintással nagyíthatsz',
      },
      reviews: {
        eyebrow: 'Google vélemények',
        title: 'VÉLEMÉNYEK',
        basedOn: '{{count}} vélemény alapján a Google felületén.',
        stars: '5 csillag',
        googleReview: 'Google vélemény',
        review1: 'Zozi profi munkát végez minden alkalommal.',
        review2: 'Gyönyörű, igényes, tiszta munka és korrekt ügyfélkezelés.',
        review3: 'Profi tetováló a Zozi, nyugodt szívvel ajánlom.',
      },
      contact: {
        eyebrow: 'Kapcsolat',
        title: 'IDŐPONTKÉRÉS',
        intro:
          'Időpontot telefonon, emailben vagy üzenetben kérhetsz tőlem. Írd meg az ötleted, a tervezett méretet és helyet, referencia képpel együtt, így gyorsabb az egyeztetés.',
        phone: 'Telefon',
        callNow: 'Hívás most',
        email: 'Email',
        address: 'Cím',
        directions: 'Útvonal tervezése',
        openingHours: 'Nyitvatartás',
        monday: 'Hétfő',
        tueFri: 'Kedd – péntek',
        satSun: 'Szombat – vasárnap',
        closed: 'Zárva',
        map: 'Térkép',
        mapTitle: 'Zozi Tattoo térkép, 1191 Budapest, Katica utca 1.',
      },
      footer: {
        logoAlt: 'Zozi Tattoo Z logó',
        text: 'Realisztikus tetoválás és fekete-fehér tetoválás Budapesten, Kispesten.',
        rights: 'Minden jog fenntartva.',
      },
      sticky: {
        call: 'Hívás',
        email: 'Email',
      },
    },
  },
};

function applyDocumentLanguage(lng: string) {
  const lang = lng.startsWith('hu') ? 'hu' : 'en';
  document.documentElement.lang = lang;
  document.title = i18n.t('meta.title', { lng: lang });
  const description = document.querySelector<HTMLMetaElement>(
    'meta[name="description"]:not([lang])',
  );
  if (description) description.content = i18n.t('meta.description', { lng: lang });
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    supportedLngs: ['en', 'hu'],
    load: 'languageOnly',
    interpolation: { escapeValue: false },
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lang',
      lookupLocalStorage: 'zozi-language',
      caches: ['localStorage'],
      convertDetectedLanguage: (lng: string) =>
        lng.toLowerCase().startsWith('hu') ? 'hu' : 'en',
    },
  })
  .then(() => applyDocumentLanguage(i18n.language));

i18n.on('languageChanged', applyDocumentLanguage);

export default i18n;
