// Six hand-built scenes. Each scene paints a rich background (identical on
// both panels) and declares object slots; buildLevel() places the objects
// with a seeded RNG, then mutates a spaced-out subset on the right panel to
// create the real differences (removed / recoloured / moved / resized /
// flipped / added).

import { makeRng, hashSeed, pick, range, clamp } from './rng.js';
import { ASYMMETRIC } from './painters.js';

export const PW = 600;   // panel width  (logical px)
export const PH = 460;   // panel height

const CORAL = '#ff7a59', AMBER = '#ffb84d', MINT = '#3fd9b6', PINK = '#ff8fab',
  SKY = '#5ec8e6', VIOLET = '#9b7ede', CREAM = '#fff1d6', RED = '#ff4d6d',
  TEAL = '#2a9d8f', GOLD = '#ffd166', LIME = '#a8d94e', WHITE = '#f4fbfb';

function grad(c, stops) {
  const g = c.createLinearGradient(0, 0, 0, PH);
  for (const [t, col] of stops) g.addColorStop(t, col);
  c.fillStyle = g; c.fillRect(0, 0, PW, PH);
}
function stars(c, rng, n, ymax = 300, alpha = 1) {
  for (let i = 0; i < n; i++) {
    const x = rng() * PW, y = rng() * ymax, r = 0.8 + rng() * 1.9;
    c.globalAlpha = alpha * (0.35 + rng() * 0.65);
    c.fillStyle = rng() < 0.25 ? '#ffe3a3' : '#eaf6f6';
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    if (rng() < 0.12) {
      c.strokeStyle = 'rgba(234,246,246,0.7)'; c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x - r * 3, y); c.lineTo(x + r * 3, y);
      c.moveTo(x, y - r * 3); c.lineTo(x, y + r * 3);
      c.stroke();
    }
  }
  c.globalAlpha = 1;
}
function hills(c, base, amp, col, rng, jag = 6) {
  c.fillStyle = col; c.beginPath(); c.moveTo(0, PH);
  let y = base;
  for (let x = 0; x <= PW; x += PW / jag) {
    y = base + (rng() - 0.5) * amp;
    c.lineTo(x, y);
  }
  c.lineTo(PW, PH); c.closePath(); c.fill();
}
function vignette(c) {
  const g = c.createRadialGradient(PW / 2, PH / 2, PH * 0.42, PW / 2, PH / 2, PW * 0.78);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(2,18,26,0.34)');
  c.fillStyle = g; c.fillRect(0, 0, PW, PH);
}

export const SCENES = [
  {
    id: 'observatory', name: 'Observatorium Malam', en: 'Night Observatory',
    diffs: 5, time: 150,
    bg(c, rng) {
      grad(c, [[0, '#0a1f3d'], [0.45, '#123a5c'], [0.72, '#5c3a5e'], [0.88, '#c65d4e'], [1, '#2a4a52']]);
      // milky way
      c.save(); c.translate(PW * 0.62, 90); c.rotate(-0.5);
      const g = c.createLinearGradient(0, -46, 0, 46);
      g.addColorStop(0, 'rgba(200,225,255,0)');
      g.addColorStop(0.5, 'rgba(200,225,255,0.20)');
      g.addColorStop(1, 'rgba(200,225,255,0)');
      c.fillStyle = g; c.fillRect(-PW * 0.7, -46, PW * 1.4, 92);
      c.restore();
      stars(c, rng, 170, 330);
      hills(c, 348, 46, '#16394a', rng, 7);
      hills(c, 392, 30, '#0d2a38', rng, 6);
      // observatory dome
      c.fillStyle = '#1d4a5e'; c.fillRect(66, 318, 150, 96);
      c.fillStyle = '#2a637c';
      c.beginPath(); c.arc(141, 320, 78, Math.PI, 0); c.fill();
      c.fillStyle = '#0a1f3d';
      c.save(); c.translate(141, 320); c.rotate(-0.5);
      c.fillRect(-13, -86, 26, 88); c.restore();
      c.fillStyle = '#ffd166';
      c.fillRect(92, 348, 20, 26); c.fillRect(168, 348, 20, 26);
      c.fillStyle = '#ff9e6e'; c.fillRect(130, 366, 24, 48);
      // path
      c.fillStyle = 'rgba(255,209,102,0.16)';
      c.beginPath(); c.moveTo(134, 414); c.lineTo(158, 414);
      c.lineTo(230, PH); c.lineTo(60, PH); c.closePath(); c.fill();
      vignette(c);
    },
    slots: [
      { k: 'moon', n: 1, x: [470, 530], y: [62, 84], s: [30, 34], c: ['#ffe9b8'], c2: [GOLD] },
      { k: 'planet', n: 2, y: [58, 150], s: [20, 30], c: [CORAL, VIOLET], c2: [GOLD, MINT] },
      { k: 'comet', n: 1, x: [90, 220], y: [60, 110], s: [15, 18], c: [WHITE], c2: [SKY] },
      { k: 'star', n: 6, y: [44, 230], s: [13, 20], c: [GOLD, AMBER, PINK, MINT], c2: [WHITE] },
      { k: 'cloud', n: 3, y: [70, 190], s: [24, 34], c: ['rgba(58,84,120,0.9)', 'rgba(84,74,120,0.9)'], c2: [WHITE] },
      { k: 'rocket', n: 1, x: [330, 450], y: [150, 200], s: [24, 28], c: [CREAM], c2: [RED] },
      { k: 'telescope', n: 2, y: [330, 386], s: [30, 38], c: [AMBER, SKY], c2: [CORAL, VIOLET] },
      { k: 'pine', n: 5, y: [356, 414], s: [24, 40], c: ['#17594c', '#1d6e5a', '#12473e'], c2: [MINT] },
      { k: 'lantern', n: 3, y: [368, 416], s: [15, 19], c: [AMBER, CORAL, PINK], c2: ['#7a3b2e'] },
      { k: 'owl', n: 2, y: [292, 330], s: [19, 24], c: [VIOLET, '#c98a4b'], c2: [CREAM] },
      { k: 'cat', n: 1, x: [430, 530], y: [398, 420], s: [24, 28], c: ['#f2a65a'], c2: [PINK] },
      { k: 'flag', n: 1, x: [250, 320], y: [356, 380], s: [22, 26], c: [MINT], c2: [GOLD] },
    ],
  },
  {
    id: 'bakery', name: 'Toko Roti Senja', en: 'The Little Bakery',
    diffs: 6, time: 150,
    bg(c, rng) {
      grad(c, [[0, '#14505e'], [0.6, '#17616e'], [1, '#0f3d4a']]);
      // cream tiles
      c.strokeStyle = 'rgba(255,241,214,0.10)'; c.lineWidth = 2;
      for (let x = 0; x <= PW; x += 50) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 356); c.stroke(); }
      for (let y = 0; y <= 356; y += 44) { c.beginPath(); c.moveTo(0, y); c.lineTo(PW, y); c.stroke(); }
      // arched window with dusk
      const wg = c.createLinearGradient(0, 26, 0, 190);
      wg.addColorStop(0, '#2a4a7c'); wg.addColorStop(0.7, '#c65d4e'); wg.addColorStop(1, '#ffb84d');
      c.fillStyle = wg;
      c.beginPath();
      c.moveTo(452, 196); c.lineTo(452, 96); c.arc(516, 96, 64, Math.PI, 0);
      c.lineTo(580, 196); c.closePath(); c.fill();
      stars(c, rng, 26, 90);
      c.fillStyle = '#ffe9b8'; c.beginPath(); c.arc(548, 128, 17, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#6b4630'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(516, 34); c.lineTo(516, 196); c.stroke();
      c.beginPath(); c.moveTo(452, 132); c.lineTo(580, 132); c.stroke();
      // awning stripes over window
      for (let i = 0; i < 6; i++) {
        c.fillStyle = i % 2 ? '#ff7a59' : '#fff1d6';
        c.fillRect(446 + i * 23, 18, 23, 20);
      }
      // shelves
      for (const y of [128, 214, 300]) {
        c.fillStyle = '#8a5a36'; c.fillRect(18, y, 412, 11);
        c.fillStyle = '#6b4630'; c.fillRect(18, y + 11, 412, 5);
        c.fillStyle = '#5b3a24';
        c.fillRect(40, y + 16, 10, 18); c.fillRect(392, y + 16, 10, 18);
      }
      c.fillStyle = '#8a5a36'; c.fillRect(446, 300, 140, 11);
      // counter
      c.fillStyle = '#7d4f2e'; c.fillRect(0, 398, PW, 62);
      c.fillStyle = '#a06a3e'; c.fillRect(0, 388, PW, 14);
      c.fillStyle = 'rgba(255,241,214,0.14)';
      for (let x = 24; x < PW; x += 72) c.fillRect(x, 412, 44, 34);
      // bunting
      const cols = [CORAL, GOLD, MINT, PINK, SKY];
      for (let i = 0; i < 11; i++) {
        const x = 16 + i * 40, y = 22 + Math.sin(i * 0.9) * 7;
        c.fillStyle = cols[i % cols.length];
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y + 3);
        c.lineTo(x + 15, y + 30); c.closePath(); c.fill();
      }
      vignette(c);
    },
    slots: [
      { k: 'bread', n: 4, x: [60, 400], y: [96, 104], s: [24, 30], c: ['#e0a458', '#c9823e', '#f0bc72'], c2: ['#a8662c'] },
      { k: 'jar', n: 3, x: [60, 400], y: [92, 100], s: [22, 27], c: [RED, MINT, AMBER], c2: [GOLD, CORAL, VIOLET] },
      { k: 'croissant', n: 4, x: [60, 400], y: [184, 192], s: [22, 28], c: ['#e8a84e', '#d98e35'], c2: ['#b06f24'] },
      { k: 'cupcake', n: 4, x: [60, 400], y: [180, 188], s: [21, 26], c: [PINK, MINT, SKY, VIOLET], c2: [CORAL, GOLD, RED, AMBER] },
      { k: 'cake', n: 2, x: [80, 380], y: [268, 276], s: [27, 32], c: [PINK, SKY], c2: [CREAM, GOLD] },
      { k: 'teapot', n: 2, x: [80, 520], y: [266, 356], s: [24, 30], c: [CORAL, TEAL], c2: [GOLD, CREAM] },
      { k: 'mug', n: 3, x: [60, 540], y: [272, 360], s: [19, 24], c: [SKY, RED, MINT], c2: [CREAM, GOLD, WHITE] },
      { k: 'plant', n: 2, x: [470, 550], y: [262, 270], s: [24, 29], c: ['#2e9e6b'], c2: [CORAL] },
      { k: 'clock', n: 1, x: [60, 110], y: [356, 364], s: [25, 29], c: [RED], c2: ['#8a5a36'] },
      { k: 'cat', n: 1, x: [470, 545], y: [356, 366], s: [24, 28], c: ['#8d9db6'], c2: [PINK] },
      { k: 'lamp', n: 1, x: [300, 360], y: [352, 362], s: [26, 30], c: [AMBER], c2: ['#5b4632'] },
      { k: 'bread', n: 2, x: [70, 300], y: [356, 364], s: [24, 29], c: ['#e0a458', '#f0bc72'], c2: ['#a8662c'] },
    ],
  },
  {
    id: 'aquarium', name: 'Akuarium Raksasa', en: 'The Great Aquarium',
    diffs: 7, time: 140,
    bg(c, rng) {
      grad(c, [[0, '#0d5a7c'], [0.5, '#0a4568'], [1, '#062f4d']]);
      // light rays
      c.fillStyle = 'rgba(190,240,255,0.10)';
      for (let i = 0; i < 5; i++) {
        const x = 40 + i * 125 + rng() * 30;
        c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 44, 0);
        c.lineTo(x + 130, PH); c.lineTo(x + 30, PH); c.closePath(); c.fill();
      }
      // bubbles
      for (let i = 0; i < 70; i++) {
        const x = rng() * PW, y = rng() * 400, r = 2 + rng() * 6;
        c.strokeStyle = 'rgba(220,248,255,0.5)'; c.lineWidth = 1.4;
        c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.55)';
        c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, Math.PI * 2); c.fill();
      }
      // distant rock arch
      c.fillStyle = 'rgba(8,52,74,0.85)';
      c.beginPath();
      c.moveTo(0, PH); c.lineTo(0, 300); c.quadraticCurveTo(150, 210, 300, 262);
      c.quadraticCurveTo(460, 205, PW, 292); c.lineTo(PW, PH); c.closePath(); c.fill();
      // sand
      const sg = c.createLinearGradient(0, 392, 0, PH);
      sg.addColorStop(0, '#e8d29a'); sg.addColorStop(1, '#c9a86a');
      c.fillStyle = sg;
      c.beginPath(); c.moveTo(0, PH); c.lineTo(0, 412);
      c.quadraticCurveTo(200, 388, 380, 406);
      c.quadraticCurveTo(510, 420, PW, 404);
      c.lineTo(PW, PH); c.closePath(); c.fill();
      for (let i = 0; i < 40; i++) {
        c.fillStyle = rng() < 0.5 ? 'rgba(160,120,70,0.5)' : 'rgba(255,244,210,0.6)';
        c.beginPath();
        c.ellipse(rng() * PW, 408 + rng() * 46, 3 + rng() * 7, 2 + rng() * 3, 0, 0, Math.PI * 2);
        c.fill();
      }
      vignette(c);
    },
    slots: [
      { k: 'fish', n: 9, y: [56, 330], s: [19, 32], c: [CORAL, GOLD, SKY, PINK, MINT, VIOLET, RED, AMBER, TEAL], c2: [CREAM, CORAL, GOLD, WHITE, VIOLET, PINK, GOLD, RED, LIME] },
      { k: 'jellyfish', n: 3, y: [70, 190], s: [24, 33], c: [PINK, VIOLET, SKY], c2: ['#ffd6e8', '#cdbcf5', '#bfe9f2'] },
      { k: 'turtle', n: 1, x: [380, 500], y: [250, 300], s: [34, 40], c: ['#2e9e6b'], c2: ['#8fd0a8'] },
      { k: 'crab', n: 2, y: [398, 420], s: [24, 30], c: [RED, CORAL], c2: [AMBER, GOLD] },
      { k: 'coral', n: 4, y: [376, 404], s: [26, 38], c: [PINK, CORAL, VIOLET, RED], c2: [GOLD, PINK, SKY, AMBER] },
      { k: 'seaweed', n: 5, y: [372, 402], s: [26, 40], c: ['#2e9e6b', '#35b57f'], c2: ['#1d7a52', '#27a06b'] },
      { k: 'shell', n: 3, y: [410, 432], s: [18, 24], c: [PINK, CREAM, '#f2c49b'], c2: [CORAL, AMBER, RED] },
      { k: 'starfish', n: 3, y: [408, 432], s: [18, 25], c: [AMBER, CORAL, VIOLET], c2: [CREAM, GOLD, PINK] },
      { k: 'fish', n: 3, y: [40, 110], s: [14, 19], c: [GOLD, SKY, PINK], c2: [CORAL, WHITE, VIOLET] },
    ],
  },
  {
    id: 'library', name: 'Perpustakaan Tua', en: 'The Old Library',
    diffs: 7, time: 135,
    bg(c, rng) {
      grad(c, [[0, '#1d2f3a'], [0.7, '#243b42'], [1, '#16262e']]);
      // bookshelf walls (spines are background texture)
      const spineCols = ['#8a4b3a', '#2a6e63', '#c98a3d', '#5b4a8a', '#a83e52',
        '#3d6e9e', '#7a8a3d', '#b0622f', '#4a7a8a', '#94486e'];
      for (const shelfY of [86, 168, 250]) {
        let x = 14;
        while (x < 392) {
          const w = 13 + rng() * 13, h = 52 + rng() * 22;
          c.fillStyle = pick(rng, spineCols);
          c.fillRect(x, shelfY + 74 - h, w, h);
          c.fillStyle = 'rgba(255,241,214,0.55)';
          c.fillRect(x + 2, shelfY + 74 - h + 7, w - 4, 3);
          x += w + 2;
          if (rng() < 0.06) x += 22;
        }
        c.fillStyle = '#5b3a24'; c.fillRect(8, shelfY + 74, 398, 10);
        c.fillStyle = '#472c1a'; c.fillRect(8, shelfY + 84, 398, 5);
      }
      // arched window, moonlight
      const wg = c.createLinearGradient(0, 30, 0, 300);
      wg.addColorStop(0, '#16324f'); wg.addColorStop(1, '#3d5a7c');
      c.fillStyle = wg;
      c.beginPath();
      c.moveTo(440, 300); c.lineTo(440, 110); c.arc(510, 110, 70, Math.PI, 0);
      c.lineTo(580, 300); c.closePath(); c.fill();
      stars(c, rng, 40, 240);
      c.fillStyle = '#ffe9b8'; c.beginPath(); c.arc(548, 92, 21, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#3d5a7c'; c.beginPath(); c.arc(560, 84, 18, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#472c1a'; c.lineWidth = 8;
      c.beginPath(); c.moveTo(510, 42); c.lineTo(510, 300); c.stroke();
      c.beginPath(); c.moveTo(440, 190); c.lineTo(580, 190); c.stroke();
      c.fillStyle = 'rgba(255,233,184,0.10)';
      c.beginPath(); c.moveTo(440, 300); c.lineTo(580, 300);
      c.lineTo(520, PH); c.lineTo(300, PH); c.closePath(); c.fill();
      // rug + floor
      c.fillStyle = '#3a2c22'; c.fillRect(0, 398, PW, 62);
      c.fillStyle = '#7a3049';
      c.beginPath(); c.ellipse(300, 430, 250, 30, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#c98a3d'; c.lineWidth = 3;
      c.beginPath(); c.ellipse(300, 430, 222, 23, 0, 0, Math.PI * 2); c.stroke();
      // reading table
      c.fillStyle = '#6b4630'; c.fillRect(120, 372, 360, 13);
      c.fillRect(140, 385, 14, 40); c.fillRect(446, 385, 14, 40);
      vignette(c);
    },
    slots: [
      { k: 'book', n: 5, x: [60, 540], y: [318, 356], s: [24, 32], c: [RED, TEAL, VIOLET, '#c98a3d', SKY], c2: [GOLD, CREAM, PINK, RED, GOLD] },
      { k: 'globe', n: 1, x: [70, 130], y: [316, 330], s: [32, 37], c: [SKY], c2: ['#c98a3d'] },
      { k: 'candle', n: 3, x: [60, 550], y: [322, 352], s: [20, 26], c: [CREAM, PINK, MINT], c2: [GOLD, CORAL, TEAL] },
      { k: 'lamp', n: 1, x: [470, 540], y: [318, 332], s: [30, 35], c: ['#2e9e6b'], c2: ['#8a6a3b'] },
      { k: 'owl', n: 2, x: [60, 380], y: [44, 58], s: [20, 25], c: ['#c98a4b', VIOLET], c2: [CREAM] },
      { k: 'cat', n: 1, x: [420, 520], y: [404, 420], s: [26, 31], c: ['#3d4a5c'], c2: [PINK] },
      { k: 'plant', n: 2, x: [50, 560], y: [404, 418], s: [24, 30], c: ['#2e9e6b'], c2: [CORAL, SKY] },
      { k: 'clock', n: 1, x: [200, 280], y: [40, 54], s: [26, 31], c: [GOLD], c2: ['#5b3a24'] },
      { k: 'mug', n: 2, x: [150, 450], y: [340, 356], s: [18, 23], c: [CORAL, MINT], c2: [CREAM, GOLD] },
      { k: 'telescope', n: 1, x: [452, 505], y: [338, 356], s: [26, 31], c: ['#c98a3d'], c2: [VIOLET] },
      { k: 'star', n: 2, x: [60, 400], y: [36, 52], s: [13, 17], c: [GOLD, PINK], c2: [WHITE] },
    ],
  },
  {
    id: 'campsite', name: 'Perkemahan Bintang', en: 'Starlight Campsite',
    diffs: 8, time: 130,
    bg(c, rng) {
      grad(c, [[0, '#081c33'], [0.5, '#123a52'], [0.78, '#2a5a63'], [1, '#0f3040']]);
      stars(c, rng, 210, 320);
      // shooting star streaks
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.4; c.lineCap = 'round';
      for (const [x, y] of [[120, 70], [430, 46]]) {
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + 64, y + 30); c.stroke();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill();
      }
      // mountain range with snow caps
      const peaks = [[0, 300], [90, 196], [170, 272], [268, 168], [356, 262], [452, 188], [PW, 286]];
      c.fillStyle = '#173d52'; c.beginPath(); c.moveTo(0, PH);
      for (const [x, y] of peaks) c.lineTo(x, y);
      c.lineTo(PW, PH); c.closePath(); c.fill();
      c.fillStyle = 'rgba(234,246,246,0.9)';
      for (const [x, y] of [[90, 196], [268, 168], [452, 188]]) {
        c.beginPath(); c.moveTo(x - 24, y + 30); c.lineTo(x, y); c.lineTo(x + 24, y + 30);
        c.lineTo(x + 8, y + 20); c.lineTo(x, y + 30); c.lineTo(x - 9, y + 19);
        c.closePath(); c.fill();
      }
      // pine forest silhouette
      c.fillStyle = '#0b2c33';
      for (let x = -10; x < PW + 20; x += 34) {
        const h = 52 + rng() * 44, y = 356;
        c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - 19, y); c.lineTo(x + 19, y);
        c.closePath(); c.fill();
      }
      c.fillRect(0, 348, PW, 30);
      // meadow + lake strip
      c.fillStyle = '#12403c'; c.fillRect(0, 376, PW, PH - 376);
      const lg = c.createLinearGradient(0, 420, 0, PH);
      lg.addColorStop(0, '#1d5a74'); lg.addColorStop(1, '#123f57');
      c.fillStyle = lg;
      c.beginPath(); c.ellipse(430, 446, 210, 26, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,233,184,0.55)'; c.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const y = 432 + i * 5, w = 26 + rng() * 60;
        c.beginPath(); c.moveTo(430 - w / 2 + (rng() - 0.5) * 60, y);
        c.lineTo(430 + w / 2 + (rng() - 0.5) * 60, y); c.stroke();
      }
      vignette(c);
    },
    slots: [
      { k: 'moon', n: 1, x: [500, 548], y: [56, 76], s: [28, 33], c: ['#ffe9b8'], c2: [GOLD] },
      { k: 'star', n: 6, y: [40, 210], s: [12, 19], c: [GOLD, PINK, MINT, SKY], c2: [WHITE] },
      { k: 'planet', n: 1, x: [80, 170], y: [66, 104], s: [21, 26], c: [MINT], c2: [GOLD] },
      { k: 'tent', n: 1, x: [118, 168], y: [352, 372], s: [50, 56], c: [CORAL], c2: ['#5c2e22'] },
      { k: 'tent', n: 1, x: [452, 512], y: [348, 366], s: [40, 46], c: [TEAL], c2: ['#123c38'] },
      { k: 'campfire', n: 1, x: [282, 330], y: [378, 396], s: [34, 40], c: ['#ff7a3d'], c2: ['#ffb84d'] },
      { k: 'pine', n: 4, y: [352, 400], s: [26, 42], c: ['#17594c', '#1d6e5a'], c2: [MINT] },
      { k: 'lantern', n: 3, y: [366, 412], s: [15, 20], c: [AMBER, PINK, MINT], c2: ['#7a3b2e'] },
      { k: 'backpack', n: 2, y: [386, 410], s: [24, 30], c: [VIOLET, RED], c2: [GOLD, SKY] },
      { k: 'guitar', n: 1, x: [356, 420], y: [382, 400], s: [26, 31], c: ['#c9823e'], c2: ['#5b3a24'] },
      { k: 'owl', n: 2, y: [300, 332], s: [19, 24], c: ['#c98a4b', TEAL], c2: [CREAM] },
      { k: 'flag', n: 1, x: [210, 270], y: [348, 368], s: [22, 27], c: [GOLD], c2: [RED] },
      { k: 'mug', n: 2, y: [398, 416], s: [16, 21], c: [SKY, CORAL], c2: [CREAM, GOLD] },
    ],
  },
  {
    id: 'tram', name: 'Trem Kota Hujan', en: 'Rainy Tram Street',
    diffs: 9, time: 125,
    bg(c, rng) {
      grad(c, [[0, '#274b5e'], [0.42, '#3d5a6b'], [0.68, '#7a5a63'], [0.82, '#4a4a55'], [1, '#22333d']]);
      // buildings with lit windows
      const bw = [96, 78, 110, 84, 102, 92];
      const bc = ['#1d3a4a', '#2a4552', '#17303f', '#31434e', '#203d4c', '#2c3e4c'];
      let bx = -6;
      for (let i = 0; i < bw.length; i++) {
        const top = 66 + rng() * 70;
        c.fillStyle = bc[i]; c.fillRect(bx, top, bw[i], 330 - top);
        for (let wy = top + 16; wy < 316; wy += 34)
          for (let wx = bx + 12; wx < bx + bw[i] - 16; wx += 28) {
            c.fillStyle = rng() < 0.62 ? 'rgba(255,209,102,0.92)' : 'rgba(140,180,195,0.35)';
            c.fillRect(wx, wy, 16, 21);
          }
        bx += bw[i] + 6;
      }
      // shop awnings
      for (let i = 0; i < 4; i++) {
        const x = 18 + i * 152;
        for (let j = 0; j < 6; j++) {
          c.fillStyle = j % 2 ? '#ff7a59' : '#fff1d6';
          c.fillRect(x + j * 21, 300, 21, 17);
        }
      }
      // wet street + tracks + reflections
      c.fillStyle = '#1b2c36'; c.fillRect(0, 330, PW, PH - 330);
      c.fillStyle = 'rgba(255,209,102,0.13)';
      for (let i = 0; i < 26; i++)
        c.fillRect(rng() * PW, 338 + rng() * 108, 14 + rng() * 46, 3);
      c.strokeStyle = '#8fb2bd'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(0, 428); c.lineTo(PW, 428); c.stroke();
      c.beginPath(); c.moveTo(0, 448); c.lineTo(PW, 448); c.stroke();
      c.strokeStyle = 'rgba(143,178,189,0.5)'; c.lineWidth = 5;
      for (let x = 8; x < PW; x += 44) {
        c.beginPath(); c.moveTo(x, 424); c.lineTo(x - 6, 452); c.stroke();
      }
      // overhead wires
      c.strokeStyle = 'rgba(10,24,32,0.8)'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(0, 96); c.quadraticCurveTo(300, 128, PW, 88); c.stroke();
      c.beginPath(); c.moveTo(0, 128); c.quadraticCurveTo(300, 158, PW, 120); c.stroke();
      // rain
      c.strokeStyle = 'rgba(205,238,250,0.42)'; c.lineWidth = 1.6; c.lineCap = 'round';
      for (let i = 0; i < 130; i++) {
        const x = rng() * (PW + 60) - 30, y = rng() * PH;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 17); c.stroke();
      }
      vignette(c);
    },
    slots: [
      { k: 'tram', n: 1, x: [252, 330], y: [356, 372], s: [56, 62], c: [CORAL], c2: [TEAL] },
      { k: 'umbrella', n: 3, y: [330, 388], s: [27, 35], c: [RED, GOLD, SKY], c2: [CREAM, CORAL, VIOLET] },
      { k: 'traffic', n: 1, x: [520, 556], y: [300, 330], s: [28, 33], c: [MINT], c2: ['#26343c'] },
      { k: 'bicycle', n: 1, x: [66, 120], y: [388, 404], s: [30, 36], c: [MINT], c2: [GOLD] },
      { k: 'lamp', n: 2, y: [292, 330], s: [28, 34], c: [AMBER, PINK], c2: ['#26343c'] },
      { k: 'signpost', n: 1, x: [452, 500], y: [330, 356], s: [26, 31], c: [TEAL], c2: [CORAL] },
      { k: 'cat', n: 1, x: [130, 200], y: [404, 420], s: [22, 27], c: ['#f2a65a'], c2: [PINK] },
      { k: 'bird', n: 3, y: [66, 150], s: [19, 26], c: [SKY, PINK, GOLD], c2: [VIOLET, RED, CORAL] },
      { k: 'cloud', n: 3, y: [44, 104], s: [26, 38], c: ['rgba(90,110,128,0.95)', 'rgba(70,92,112,0.95)'], c2: [WHITE] },
      { k: 'balloon', n: 2, y: [150, 230], s: [20, 27], c: [RED, VIOLET], c2: [GOLD, MINT] },
      { k: 'plant', n: 2, y: [392, 414], s: [22, 28], c: ['#2e9e6b'], c2: [CORAL, SKY] },
      { k: 'flag', n: 1, x: [40, 100], y: [252, 278], s: [22, 27], c: [MINT], c2: [GOLD] },
    ],
  },
];

// Recolour targets chosen to clash strongly with common originals.
const CONTRAST = [RED, MINT, GOLD, VIOLET, SKY, PINK, LIME, CORAL, WHITE];
const DIFF_TYPES = ['remove', 'recolor', 'move', 'resize', 'flip', 'add',
  'recolor', 'remove', 'move'];

export function buildLevel(levelIdx, seed) {
  const scene = SCENES[levelIdx];
  const rng = makeRng(hashSeed('kembar', scene.id, seed));
  const objects = [];
  let id = 0;

  for (const slot of scene.slots) {
    for (let n = 0; n < slot.n; n++) {
      const s = range(rng, slot.s[0], slot.s[1]);
      const xr = slot.x || [52, PW - 52];
      let best = null, bestScore = -1e9;
      for (let attempt = 0; attempt < 70; attempt++) {
        const x = range(rng, xr[0], xr[1]);
        const y = range(rng, slot.y[0], slot.y[1]);
        let minD = 1e9;
        for (const o of objects) {
          const d = Math.hypot(o.x - x, o.y - y) - (o.s + s) * 0.82;
          if (d < minD) minD = d;
        }
        if (minD > bestScore) { bestScore = minD; best = { x, y }; }
        if (minD > 6) break;
      }
      objects.push({
        id: id++, kind: slot.k, x: best.x, y: best.y, s,
        color: pick(rng, slot.c), color2: pick(rng, slot.c2),
        flip: rng() < 0.5, rot: 0, bg: null,
      });
    }
  }
  // Moon cut-outs need the sky colour behind them per scene.
  const moonBg = { observatory: '#16365c', campsite: '#123a52' }[scene.id];
  for (const o of objects) if (o.kind === 'moon') o.bg = moonBg;

  // --- choose difference targets: big enough to see, well spread out ---
  const types = DIFF_TYPES.slice(0, scene.diffs);
  // shuffle type order deterministically, keep variety
  for (let i = types.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [types[i], types[j]] = [types[j], types[i]];
  }
  const candidates = objects
    .filter((o) => o.s >= 15 && o.kind !== 'cloud')
    .sort(() => rng() - 0.5);
  const diffs = [];
  const used = new Set();
  const farFromDiffs = (x, y, d) => diffs.every((df) => Math.hypot(df.x - x, df.y - y) > d);

  const right = objects.map((o) => ({ ...o }));

  for (const type of types) {
    if (type === 'add') {
      // an extra object appears only on the right, in a fairly empty spot
      const kinds = scene.slots.filter((sl) => sl.s[1] >= 20);
      const slot = pick(rng, kinds);
      let spot = null;
      for (let attempt = 0; attempt < 90 && !spot; attempt++) {
        const x = range(rng, 56, PW - 56);
        const y = range(rng, Math.max(48, slot.y[0] - 8), slot.y[1] + 8);
        const clear = objects.every((o) => Math.hypot(o.x - x, o.y - y) > o.s + 30);
        if (clear && farFromDiffs(x, y, 92)) spot = { x, y };
      }
      if (!spot) continue;
      const extra = {
        id: id++, kind: slot.k, x: spot.x, y: spot.y,
        s: range(rng, Math.max(19, slot.s[0]), slot.s[1]),
        color: pick(rng, slot.c), color2: pick(rng, slot.c2),
        flip: rng() < 0.5, rot: 0, bg: moonBg || null,
      };
      right.push(extra);
      diffs.push({ type, x: spot.x, y: spot.y, r: Math.max(38, extra.s * 1.3), pts: [{ x: spot.x, y: spot.y }], found: false });
      continue;
    }
    let target = null;
    for (const o of candidates) {
      if (used.has(o.id)) continue;
      if (type === 'flip' && !ASYMMETRIC.has(o.kind)) continue;
      if (type === 'move' && o.s > 46) continue;         // heroes stay put
      if (!farFromDiffs(o.x, o.y, 104)) continue;
      target = o; break;
    }
    if (!target) continue;
    used.add(target.id);
    const rObj = right.find((o) => o.id === target.id);
    const d = { type, x: target.x, y: target.y, r: Math.max(38, target.s * 1.3),
      pts: [{ x: target.x, y: target.y }], found: false };
    if (type === 'remove') {
      right.splice(right.indexOf(rObj), 1);
    } else if (type === 'recolor') {
      let col = pick(rng, CONTRAST);
      if (col === target.color) col = col === RED ? MINT : RED;
      rObj.color = col;
      rObj.color2 = col === GOLD ? RED : GOLD;
    } else if (type === 'move') {
      const dx = (target.x < PW / 2 ? 1 : -1) * range(rng, 48, 64);
      const dy = range(rng, -26, 26);
      rObj.x = clamp(target.x + dx, 44, PW - 44);
      rObj.y = clamp(target.y + dy, 40, PH - 36);
      d.pts.push({ x: rObj.x, y: rObj.y });
      d.x = (target.x + rObj.x) / 2; d.y = (target.y + rObj.y) / 2;
    } else if (type === 'resize') {
      rObj.s = target.s * (rng() < 0.5 ? 1.62 : 0.55);
      d.r = Math.max(42, target.s * 1.55);
    } else if (type === 'flip') {
      rObj.flip = !target.flip;
    }
    diffs.push(d);
  }

  // Fallback: if spacing rules starved us, top up with recolour/remove
  // differences at tighter spacing so the promised count always holds.
  for (const spacing of [76, 56, 0]) {
    if (diffs.length >= scene.diffs) break;
    for (const o of candidates) {
      if (diffs.length >= scene.diffs) break;
      if (used.has(o.id) || !farFromDiffs(o.x, o.y, spacing)) continue;
      used.add(o.id);
      const rObj = right.find((q) => q.id === o.id);
      if (!rObj) continue;
      const type = diffs.length % 2 ? 'remove' : 'recolor';
      if (type === 'remove') right.splice(right.indexOf(rObj), 1);
      else { rObj.color = o.color === RED ? MINT : RED; rObj.color2 = GOLD; }
      diffs.push({ type, x: o.x, y: o.y, r: Math.max(38, o.s * 1.3),
        pts: [{ x: o.x, y: o.y }], found: false });
    }
  }

  return { scene, left: objects, right, diffs };
}
