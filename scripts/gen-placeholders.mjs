// Helykitöltő képek generálása: fekete-fehér vonalas tetoválás-flash stílus.
// Az ügyfél valódi képei az admin felületen töltődnek fel, ezek csak vázlatok.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'placeholders');
mkdirSync(outDir, { recursive: true });

const S = (inner, accent = '#e8e8e8') => `
  <g fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.92">
    ${inner}
  </g>`;

const motifs = {
  rose: (a) => S(`
    <circle cx="400" cy="430" r="150"/>
    <path d="M400 330 a100 100 0 1 1 -100 100 a78 78 0 1 0 78 -78 a55 55 0 1 1 -55 55 a34 34 0 1 0 34 -34"/>
    <path d="M400 580 C 385 680, 415 760, 400 860"/>
    <path d="M400 700 C 320 660, 260 680, 225 750 C 300 770, 370 760, 400 700 Z"/>
    <path d="M402 770 C 480 730, 545 750, 578 820 C 505 842, 432 830, 402 770 Z"/>
    <path d="M268 400 q -34 66 6 128 M532 400 q 34 66 -6 128 M330 290 q 70 -34 140 0"/>`, a),
  skull: (a) => S(`
    <path d="M400 230 a175 175 0 0 1 175 175 c0 70 -30 105 -55 130 l0 85 l-240 0 l0 -85 c-25 -25 -55 -60 -55 -130 a175 175 0 0 1 175 -175 Z"/>
    <circle cx="330" cy="430" r="42" fill="#0a0a0a"/>
    <circle cx="470" cy="430" r="42" fill="#0a0a0a"/>
    <path d="M400 480 l-26 62 l52 0 Z" fill="#0a0a0a"/>
    <path d="M330 620 l0 -55 M375 620 l0 -55 M425 620 l0 -55 M470 620 l0 -55"/>
    <path d="M255 330 q 60 -70 145 -72 M545 330 q -60 -70 -145 -72"/>
    <path d="M225 760 q 175 60 350 0 M250 800 q 150 45 300 0"/>`, a),
  owl: (a) => S(`
    <path d="M400 220 c130 0 210 95 210 235 c0 190 -95 330 -210 330 c-115 0 -210 -140 -210 -330 c0 -140 80 -235 210 -235 Z"/>
    <circle cx="322" cy="420" r="72"/><circle cx="478" cy="420" r="72"/>
    <circle cx="322" cy="420" r="26" fill="#0a0a0a"/><circle cx="478" cy="420" r="26" fill="#0a0a0a"/>
    <path d="M400 500 l-30 44 l60 0 Z"/>
    <path d="M250 300 q 70 -55 150 -50 M550 300 q -70 -55 -150 -50"/>
    <path d="M300 625 l34 30 l34 -30 l34 30 l34 -30 l34 30 l30 -26 M325 695 l30 26 l30 -26 l30 26 l30 -26 l30 26"/>
    <path d="M230 860 l340 0 M300 860 q -15 40 -45 55 M500 860 q 15 40 45 55"/>`, a),
  snake: (a) => S(`
    <path d="M520 210 c120 90 60 210 -60 250 c-130 44 -220 30 -215 130 c5 95 130 105 215 75 c70 -25 95 -80 60 -140" stroke-width="26"/>
    <path d="M520 210 l55 -70 M575 140 l-8 48 M575 140 l-48 12"/>
    <circle cx="528" cy="222" r="9" fill="#0a0a0a" stroke="none"/>
    <path d="M250 820 q 150 55 300 0 M285 865 q 115 38 230 0"/>`, a),
  compass: (a) => S(`
    <circle cx="400" cy="500" r="235"/><circle cx="400" cy="500" r="195"/>
    <path d="M400 265 L445 500 L400 735 L355 500 Z"/>
    <path d="M165 500 L400 455 L635 500 L400 545 Z"/>
    <circle cx="400" cy="500" r="34"/>
    <path d="M400 205 l0 -55 M400 795 l0 55 M105 500 l55 0 M640 500 l55 0"/>
    <path d="M400 150 l22 42 l-44 0 Z" fill="${a}"/>`, a),
  watch: (a) => S(`
    <circle cx="400" cy="540" r="215"/><circle cx="400" cy="540" r="178"/>
    <path d="M400 540 L400 415 M400 540 L495 585"/>
    <circle cx="400" cy="540" r="16"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const t = (i * Math.PI) / 6;
      const x1 = 400 + 150 * Math.sin(t), y1 = 540 - 150 * Math.cos(t);
      const x2 = 400 + 168 * Math.sin(t), y2 = 540 - 168 * Math.cos(t);
      return `<path d="M${x1.toFixed(0)} ${y1.toFixed(0)} L${x2.toFixed(0)} ${y2.toFixed(0)}"/>`;
    }).join('')}
    <path d="M400 325 l0 -70 M355 255 l90 0 M400 255 m-42 0 a42 42 0 1 1 84 0 a42 42 0 1 1 -84 0"/>
    <path d="M240 830 q 160 60 320 0"/>`, a),
  wolf: (a) => S(`
    <path d="M400 800 L300 640 L255 430 L285 250 L360 340 L400 315 L440 340 L515 250 L545 430 L500 640 Z"/>
    <path d="M400 800 L400 560 M300 640 L400 560 L500 640"/>
    <path d="M315 470 l55 18 M485 470 l-55 18"/>
    <path d="M368 700 l64 0 l-32 48 Z"/>
    <path d="M285 250 l45 120 M515 250 l-45 120"/>
    <circle cx="400" cy="185" r="52"/>
    <path d="M180 880 q 220 55 440 0"/>`, a),
  koi: (a) => S(`
    <path d="M300 820 C 220 640, 300 520, 430 430 C 545 350, 560 260, 520 175 C 610 260, 600 400, 490 490 C 385 575, 345 690, 395 820 C 360 855, 330 850, 300 820 Z"/>
    <path d="M395 820 q 60 70 150 75 q -45 -55 -35 -120 M300 820 q -70 55 -150 45 q 55 -45 55 -115"/>
    <circle cx="512" cy="262" r="11" fill="#0a0a0a" stroke="none"/>
    <path d="M345 640 q 70 35 140 5 M375 540 q 65 30 130 0 M430 445 q 55 22 105 -5"/>
    <circle cx="240" cy="300" r="17"/><circle cx="195" cy="385" r="11"/><circle cx="600" cy="640" r="14"/>`, a),
  butterfly: (a) => S(`
    <path d="M400 330 C 300 210, 175 200, 165 310 C 157 405, 300 450, 398 445"/>
    <path d="M400 330 C 500 210, 625 200, 635 310 C 643 405, 500 450, 402 445"/>
    <path d="M398 470 C 300 480, 205 545, 235 650 C 262 745, 375 700, 398 600"/>
    <path d="M402 470 C 500 480, 595 545, 565 650 C 538 745, 425 700, 402 600"/>
    <path d="M400 320 L400 640" stroke-width="14"/>
    <path d="M400 320 q -55 -85 -125 -105 M400 320 q 55 -85 125 -105"/>
    <circle cx="262" cy="330" r="26"/><circle cx="538" cy="330" r="26"/>
    <circle cx="315" cy="585" r="17"/><circle cx="485" cy="585" r="17"/>`, a),
  mandala: (a) => S(`
    <circle cx="400" cy="500" r="70"/><circle cx="400" cy="500" r="120"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const t = (i * Math.PI) / 6;
      const x = 400 + 185 * Math.sin(t), y = 500 - 185 * Math.cos(t);
      return `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="34" ry="72" transform="rotate(${(i * 30).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`;
    }).join('')}
    <circle cx="400" cy="500" r="268"/>
    ${Array.from({ length: 24 }, (_, i) => {
      const t = (i * Math.PI) / 12;
      const x = 400 + 300 * Math.sin(t), y = 500 - 300 * Math.cos(t);
      return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="7" fill="${a}" stroke="none"/>`;
    }).join('')}`, a),
  lion: (a) => S(`
    ${Array.from({ length: 16 }, (_, i) => {
      const t = (i * Math.PI) / 8;
      const x1 = 400 + 175 * Math.sin(t), y1 = 500 - 175 * Math.cos(t);
      const x2 = 400 + 262 * Math.sin(t), y2 = 500 - 262 * Math.cos(t);
      return `<path d="M${x1.toFixed(0)} ${y1.toFixed(0)} Q ${(400 + 245 * Math.sin(t + 0.2)).toFixed(0)} ${(500 - 245 * Math.cos(t + 0.2)).toFixed(0)} ${x2.toFixed(0)} ${y2.toFixed(0)}"/>`;
    }).join('')}
    <circle cx="400" cy="500" r="168"/>
    <path d="M308 452 l72 20 M492 452 l-72 20"/>
    <circle cx="348" cy="492" r="10" fill="${a}" stroke="none"/>
    <circle cx="452" cy="492" r="10" fill="${a}" stroke="none"/>
    <path d="M362 562 l76 0 l-38 46 Z"/>
    <path d="M400 608 l0 40 M400 648 q -40 36 -82 14 M400 648 q 40 36 82 14"/>
    <path d="M300 380 q 100 -55 200 0 M330 648 q -55 8 -95 -22 M470 648 q 55 8 95 -22"/>`, a),
  eye: (a) => S(`
    <path d="M110 500 C 250 330, 550 330, 690 500 C 550 670, 250 670, 110 500 Z"/>
    <circle cx="400" cy="500" r="118"/><circle cx="400" cy="500" r="46" fill="#0a0a0a"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const t = (i * Math.PI) / 6;
      const x1 = 400 + 58 * Math.sin(t), y1 = 500 - 58 * Math.cos(t);
      const x2 = 400 + 104 * Math.sin(t), y2 = 500 - 104 * Math.cos(t);
      return `<path d="M${x1.toFixed(0)} ${y1.toFixed(0)} L${x2.toFixed(0)} ${y2.toFixed(0)}" stroke-width="3"/>`;
    }).join('')}
    <path d="M215 385 l-35 -70 M320 345 l-15 -78 M480 345 l15 -78 M585 385 l35 -70"/>
    <path d="M400 700 q 0 90 -45 140"/>`, a),
  portrait: (a) => `
  <g>
    <path d="M400 205 c-92 0 -148 66 -148 158 c0 62 24 112 58 142 l0 62 c0 34 40 58 90 58 c50 0 90 -24 90 -58 l0 -62 c34 -30 58 -80 58 -142 c0 -92 -56 -158 -148 -158 Z"
      fill="#232323" stroke="${a}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M155 905 C 185 740, 285 655, 400 655 C 515 655, 615 740, 645 905 Z"
      fill="#1b1b1b" stroke="${a}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M252 362 c0 -92 56 -158 148 -158" fill="none" stroke="#ffffff" stroke-opacity="0.65" stroke-width="6" stroke-linecap="round"/>
    <path d="M185 845 C 215 740, 290 668, 375 658" fill="none" stroke="#ffffff" stroke-opacity="0.4" stroke-width="5" stroke-linecap="round"/>
    <path d="M310 565 q 90 52 180 0 l-8 62 q -82 44 -164 0 Z" fill="#2c2c2c" stroke="${a}" stroke-width="4" stroke-linejoin="round"/>
  </g>`,
  studio: (a) => S(`
    <path d="M140 880 L140 300 L660 300 L660 880"/>
    <path d="M140 300 L400 165 L660 300"/>
    <rect x="330" y="560" width="140" height="320"/>
    <circle cx="400" cy="430" r="62"/>
    <path d="M400 392 l13 26 l29 4 l-21 20 l5 29 l-26 -14 l-26 14 l5 -29 l-21 -20 l29 -4 Z"/>
    <path d="M195 880 l0 -300 l85 0 l0 300 M520 880 l0 -300 l85 0 l0 300"/>`, a),
};

function svg(name, motif, { w = 800, h = 1000, accent = '#e8e8e8', tint = '#1c1c1c', label = 'HELYKITÖLTŐ KÉP' } = {}) {
  const scale = Math.min(w / 800, h / 1000);
  const tx = (w - 800 * scale) / 2;
  const ty = (h - 1000 * scale) / 2;
  const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="85%">
      <stop offset="0%" stop-color="${tint}"/>
      <stop offset="55%" stop-color="#111111"/>
      <stop offset="100%" stop-color="#050505"/>
    </radialGradient>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.05 0"/></filter>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#bg)"/>
  <g transform="translate(${tx} ${ty}) scale(${scale})">${motifs[motif](accent)}</g>
  <rect width="${w}" height="${h}" filter="url(#grain)"/>
  <rect x="26" y="26" width="${w - 52}" height="${h - 52}" fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="2"/>
  <text x="${w / 2}" y="${h - 48}" text-anchor="middle" font-family="Arial, sans-serif" font-size="25" letter-spacing="7" fill="#ffffff" fill-opacity="0.45">${label}</text>
</svg>`;
  writeFileSync(join(outDir, `${name}.svg`), doc);
  console.log(name);
}

// Galéria / hero helykitöltők
svg('hero-rose', 'rose', { w: 1080, h: 1350 });
svg('hero-lion', 'lion', { w: 1080, h: 1350 });
svg('hero-skull', 'skull', { w: 1080, h: 1350 });
svg('gal-owl', 'owl');
svg('gal-snake', 'snake');
svg('gal-compass', 'compass');
svg('gal-watch', 'watch');
svg('gal-wolf', 'wolf');
svg('gal-mandala', 'mandala');
svg('gal-eye', 'eye');
svg('gal-koi', 'koi', { accent: '#d99a5b', tint: '#241a12' });
svg('gal-butterfly', 'butterfly', { accent: '#b7a6d9', tint: '#1b1626' });
svg('gal-rose-color', 'rose', { accent: '#c46a6a', tint: '#241414' });
svg('about-portrait', 'portrait', { w: 900, h: 1100, label: 'HELYKITÖLTŐ PORTRÉ' });
svg('bg-studio', 'studio', { w: 1200, h: 900, label: 'HELYKITÖLTŐ HÁTTÉR' });
