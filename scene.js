// Paper spec
// BRIEF 55 s 4-act Hollywood papercraft short film:
//   Act I  (0-13 s)  Quiet winter pine forest — back-facing little girl with hat & overflowing wicker basket meets a glowing 3D butterfly
//   Act II (13-27 s) Chasing the butterfly through giant 3D crossed Alice mushrooms (pine-forest-close.jpg) & snowy woods to a giant mushroom archway
//   Act III(27-38 s) Warm candlelit Cake World reveal — ornate pedestal rises, 8 plump pistachio-green petals bloom outward one by one (her real cake!),
//                    crowned with braided cream wreath, ivory 5-petal flowers, gold stars & pearls
//   Act IV (38-55 s) Surprise birthday party — tabby kitten (party hat), spotted fawn (red bow), red fox (gift), white rabbit (star) pop up around the cake,
//                    tender felt-piano Happy Birthday variation, cute rounded cards 「蘑菇，生日快乐」 & 「一切顺遂」
// STOCK warm ivory cardstock #f5f2eb; 60 FPS phone-first shared templates & soft dynamic DOF eye-guiding
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { polarCameraPos, checkContinuity, smootherstep } from 'papercraft/lib/paper-motion.js';
import { renderScoreOffline, FeltPianoPlayer } from 'papercraft/lib/paper-music.js';
import { createHarness } from './harness.js';

const C = {
  ground: '#c7d9ec', snowMid: '#d9e7f5', snowLight: '#edf4fc', snowPure: '#fafdff',
  path: '#f1e4ca', pathWarm: '#f9f0dc',
  // Exact pistachio-matcha velvet cake tones from her cake photo!
  pistachio: '#a6d272', pistachioHi: '#c6e896', pistachioDeep: '#76a44b', pistachioRim: '#dff3be',
  cream: '#fbf3df', creamDeep: '#e6d3ac', gill: '#f3dfb4',
  berry: '#cf3138', berryHi: '#e84c4c', berryDeep: '#8f1f24',
  gold: '#eab43b', goldHi: '#ffdf7e', goldDeep: '#a9741a',
  teal: '#1f8380', tealHi: '#34b0aa', tealDeep: '#155459',
  cobalt: '#2e4e85', cobaltDeep: '#1e345e',
  plum: '#8c3f84', plumHi: '#af5aa4',
  amber: '#e3882a', amberGlow: '#ffe082',
  pineA: '#224c38', pineB: '#2d5c42', pineC: '#1f4b54',
  trunk: '#5b3a27', bark: '#6d4730',
  fox: '#dd6422', foxHi: '#f0863a', fawn: '#c98e52', fawnDeep: '#9d6836',
  cat: '#d5a36c', catStripe: '#7d4f2a',
  wicker: '#b88246', wickerDeep: '#7d5022',
  ink: '#261a16',
};

const FILM = 55;
const START_Z = 24;
const ARCH_Z = -18;
const CAKE_Z = -34;
// Cute rounded Chinese font stack (Yuanti SC built into iOS/macOS, clean rounded fallback everywhere)
const CUTE_FONT = '"Yuanti SC", "STYuanti-SC-Bold", "Hiragino Maru Gothic ProN", "YouYuan", "PingFang SC", sans-serif';

const pathX = (z) => {
  const s = smootherstep(24, 10, z) * smootherstep(-38, -22, z);
  return s * (Math.sin((z - 14) * 0.13) * 2.2 + Math.sin((z - 14) * 0.22 + 0.9) * 0.95);
};
const CLR_X = pathX(CAKE_Z);

// ---- 4-Act Musical Progression (55 s, bpm 76 => 1 bar = 3.158 s, 17.5 bars ≈ 55 s) --------------------------------
// Act I  (bars 0-3,  0-12.6 s):  Quiet crystalline winter music-box solo + butterfly shimmer at 6.2 s
// Act II (bars 4-8,  12.6-28.4 s): Playful skipping chase waltz -> crescendo & suspended threshold breath at bar 8
// Act III(bars 9-11, 28.4-37.9 s): Radiant harp glissandos + warm full F-major cake-blooming wonderland chords
// Act IV (bars 12-16,37.9-53.7 s): Tender storybook felt-piano & bell "Happy Birthday" variation in F major -> warm resolve
const SCORE = {
  bpm: 76, seed: 55, gain: 0.6, wet: 0.38,
  bars: [
    // Act I: Sparse quiet winter snow music-box
    { chord: [60, 65, 69], bass: [], melody: [[0.5, 77, 0.15], [2.5, 81, 0.14]] },
    { chord: [60, 64, 67], bass: [[0, 48, 0.12]], melody: [[1.0, 79, 0.14], [3.0, 76, 0.13]] },
    { chord: [57, 62, 65], bass: [[0, 50, 0.14]], melody: [[0.5, 74, 0.15], [2.0, 77, 0.16], [3.25, 81, 0.16]] }, // butterfly enters!
    { chord: [58, 62, 65], bass: [[0, 46, 0.16]], melody: [[0.5, 84, 0.17], [1.5, 81, 0.15], [2.5, 79, 0.16], [3.5, 77, 0.16]] },

    // Act II: Playful skipping chase waltz through the giant mushroom forest
    { chord: [53, 57, 60, 65], bass: [[0, 41, 0.24], [2, 48, 0.2]], melody: [[0.5, 69, 0.2], [1.5, 72, 0.2], [2.5, 77, 0.22], [3.5, 74, 0.18]] },
    { chord: [50, 57, 62, 65], bass: [[0, 38, 0.24], [2, 45, 0.2]], melody: [[0.5, 72, 0.2], [1.5, 74, 0.2], [2.5, 77, 0.22], [3.5, 81, 0.2]] },
    { chord: [46, 53, 58, 62], bass: [[0, 34, 0.25], [2, 41, 0.21]], melody: [[0.5, 79, 0.22], [1.5, 77, 0.2], [2.5, 74, 0.2], [3.5, 72, 0.19]] },
    { chord: [48, 55, 60, 64], bass: [[0, 36, 0.26], [2, 43, 0.22]], melody: [[0.5, 74, 0.21], [1.5, 76, 0.22], [2.5, 79, 0.24], [3.5, 81, 0.23]] },
    // Bar 8 (25.3-28.4 s): Archway crescendo -> half-beat suspended breath!
    { chord: [48, 55, 58, 62, 65], bass: [[0, 36, 0.26]], melody: [[0.5, 82, 0.22], [1.5, 81, 0.2], [2.5, 79, 0.17]] },

    // Act III (28.4-37.9 s): Warm candlelit Cake World reveal & blooming green petals!
    { chord: [53, 57, 60, 64, 69], bass: [[0, 41, 0.3], [2, 48, 0.24]], melody: [[0.25, 77, 0.24], [1.5, 81, 0.24], [2.75, 84, 0.25]] },
    { chord: [46, 53, 57, 62, 65], bass: [[0, 34, 0.29], [2, 41, 0.23]], melody: [[0.5, 82, 0.23], [1.75, 81, 0.22], [3.0, 77, 0.23]] },
    { chord: [48, 55, 58, 64, 67], bass: [[0, 36, 0.28], [2, 43, 0.23]], melody: [[0.5, 79, 0.22], [2.0, 76, 0.2], [3.25, 72, 0.2]] },

    // Act IV (37.9-53.7 s): Surprise Friends + Tender Felt-Piano "Happy Birthday" Variation in F Major!
    // Bar 12: "Happy birthday to you" (C5 C5 D5 C5 F5 E5)
    { chord: [53, 57, 60, 65], bass: [[0, 41, 0.3], [2, 48, 0.22]], melody: [[0.0, 72, 0.22], [0.55, 72, 0.2], [1.0, 74, 0.25], [2.0, 72, 0.24], [3.0, 77, 0.27]] },
    // Bar 13: "...you / Happy birthday to you" (E5 | C5 C5 D5 C5 G5 F5)
    { chord: [48, 55, 60, 64], bass: [[0, 36, 0.28], [2, 43, 0.22]], melody: [[0.0, 76, 0.26], [1.5, 72, 0.22], [2.0, 72, 0.2], [2.5, 74, 0.25], [3.35, 72, 0.24]] },
    // Bar 14: "...to you / Happy birthday dear Mushroom" (G5 F5 | C5 C5 C6 A5)
    { chord: [53, 57, 60, 65], bass: [[0, 41, 0.3], [2, 48, 0.24]], melody: [[0.0, 79, 0.27], [0.85, 77, 0.27], [2.0, 72, 0.22], [2.5, 72, 0.21], [3.0, 84, 0.29]] },
    // Bar 15: "...dear Mushroom / Happy birthday to you" (A5 F5 E5 D5 | Bb5 Bb5 A5)
    { chord: [46, 53, 58, 62], bass: [[0, 34, 0.3], [2, 41, 0.24]], melody: [[0.0, 81, 0.26], [0.75, 77, 0.25], [1.5, 76, 0.24], [2.15, 74, 0.25], [3.0, 82, 0.26], [3.5, 82, 0.24]] },
    // Bar 16: "...to you" (A5 F5 G5 F5 — warm luminous resolve!)
    { chord: [53, 57, 60, 65, 69], bass: [[0, 41, 0.32], [2, 48, 0.24]], melody: [[0.0, 81, 0.26], [0.85, 77, 0.25], [1.65, 79, 0.26], [2.6, 77, 0.28]] },
  ],
  notes: [
    // Butterfly crystalline entrance & archway shimmer
    { t: 6.2, midi: 84, kind: 'bell', vel: 0.1 },
    { t: 6.7, midi: 88, kind: 'bell', vel: 0.09 },
    { t: 26.8, midi: 84, kind: 'bell', vel: 0.11 },
    // Friends surprise chimes & birthday bell highlights
    { t: 38.0, midi: 77, kind: 'bell', vel: 0.12 },
    { t: 38.4, midi: 81, kind: 'bell', vel: 0.12 },
    { t: 43.3, midi: 84, kind: 'bell', vel: 0.12 },
    { t: 47.1, midi: 81, kind: 'bell', vel: 0.12 },
    { t: 50.8, midi: 89, kind: 'bell', vel: 0.11 },
  ],
  flourishes: [
    { t: 6.3, notes: [72, 77, 81, 84], vel: 0.08, step: 0.075 },
    { t: 15.6, notes: [74, 77, 81, 86], vel: 0.08, step: 0.07 },
    { t: 28.4, notes: [65, 69, 72, 77, 81, 84], vel: 0.12, step: 0.075 }, // Cake pedestal + petals bloom!
    { t: 32.0, notes: [69, 72, 77, 81, 84], vel: 0.11, step: 0.07 },     // Wreath, flowers & stars crown!
    { t: 38.1, notes: [69, 72, 77, 81, 84], vel: 0.12, step: 0.065 },    // Friends SURPRISE!
    { t: 43.2, notes: [72, 77, 81, 84], vel: 0.11, step: 0.075 },        // 蘑菇，生日快乐
    { t: 47.0, notes: [72, 77, 81, 84, 89], vel: 0.12, step: 0.08 },     // 一切顺遂
  ],
};

// Base mood starts as crisp quiet winter-blue forest; dynamically warms into candlelit Cake World at t=24..31 s!
const MOODS = {
  winterForest: {
    key: '#e8f1ff', ki: 2.2, dir: [-0.74, 0.94, 0.54],
    fill: '#aac9ee', fi: 0.96,
    sky: '#c6dcf2', skyG: '#6783a6', si: 0.76,
    leak: '#47658a', wrap: 0.35, glow: 1.52, lamp: 5.0,
    post: {
      exposure: 1.0, contrast: 1.14, saturation: 1.14, greenDesat: 0.0,
      tint: [0.99, 1.0, 1.02],
      haze: '#b4cce4', hazeStart: 28, hazeEnd: 92, hazeAmount: 0.46,
      shadowTint: '#435e86', shadowLift: 0.03,
      vignette: 0.1, vignetteColor: '#223654',
      ao: 0.0, edgeLine: 0.25, edgeLineColor: '#2d221c',
    },
  },
};

const isPhone = Math.min(innerWidth, innerHeight) < 520;
const H = createHarness({
  ground: C.ground, stock: '#f5f2eb',
  bounds: { x0: -52, x1: 52, z0: -68, z1: 44 },
  view: { pitch: 45, dist: 28, target: [0, 1.9, START_Z - 1.5], fov: 26 },
  autoOpen: false, roam: true, crossTurn: 40, rotate: false,
  subject: [0, START_Z], focus: [0, 1.8, START_Z - 1.0],
  mood: 'winterForest', moods: MOODS,
  light: { key: '#e8f1ff', fill: '#aac9ee', leak: '#47658a', shadowExtent: 34 },
  lens: { taps: isPhone ? 12 : 20, maxBlur: 11.5, focusBand: 0.32, ramp: 0.28, ao: 0.0, sharpen: 0.38 },
});

const rnd = P2.rng(1225);
const between = (a, b) => a + rnd() * (b - a);
const D = P2.draw2;
const ngon = (n, r) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [Math.cos(a) * r, Math.sin(a) * r];
});

// ---- 1. Painterly Snow Forest -> Warm Candlelit Cake World Ground -------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, band, ribbon, drifts }) => {
  washes([C.snowMid, C.snowLight, '#b4cce6', C.snowPure, '#c5d9ed']);
  // Soft blue-white snowdrifts along the forest stretch (z: +34 .. -18)
  for (let z = -20; z <= 34; z += 10) {
    const cx = pathX(z) + (z % 20 === 0 ? -8.5 : 8.5);
    const bank = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, w = 1 + 0.14 * Math.sin(a * 3 + z);
      bank.push([cx + Math.cos(a) * 8.2 * w, z + Math.sin(a) * 5.0 * w]);
    }
    torn(bank, P2.rgba(C.snowPure, 0.72), 'rgba(255,255,255,0.88)');
  }
  // Subtle frost-mint woodland moss under giant mushroom groves
  for (const [mx, mz, rad] of [[-5, 16, 4.8], [5.2, 6, 5.0], [-5.2, -5, 5.4], [5.0, -14, 5.0]]) {
    const p = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2, w = 1 + 0.15 * Math.sin(a * 4 + mz);
      p.push([pathX(mz) + mx + Math.cos(a) * rad * w, mz + Math.sin(a) * rad * 0.78 * w]);
    }
    torn(p, 'rgba(176, 206, 198, 0.4)', 'rgba(245, 250, 255, 0.65)');
  }
  // Winding cream snowy footpath from forest start into the secret Cake World clearing
  torn(band(pathX, (z) => 2.1 + Math.sin(z * 0.35) * 0.18, CAKE_Z + 4, START_Z + 8), C.path, 'rgba(255,252,245,0.92)');
  ribbon(pathX, 0.85, P2.rgba(C.pathWarm, 0.56), CAKE_Z + 4, START_Z + 8, 0.15);

  // Warm golden candlelit secret clearing in the Cake World (z = -24 .. -48)
  const clearing = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2, w = 1 + 0.05 * Math.sin(a * 6);
    clearing.push([CLR_X + Math.cos(a) * 12.2 * w, CAKE_Z - 3.0 + Math.sin(a) * 13.5 * w]);
  }
  torn(clearing, '#f7ebd1', 'rgba(255,252,242,0.95)');

  // Ornate scalloped birthday cake doily right at [CLR_X, CAKE_Z]
  const doily = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2, sc = 1 + 0.045 * Math.abs(Math.sin(a * 16));
    doily.push([CLR_X + Math.cos(a) * 6.4 * sc, CAKE_Z + Math.sin(a) * 6.4 * sc]);
  }
  torn(doily, C.cream, 'rgba(255,255,255,0.96)');
  g.save();
  g.translate(X(CLR_X), Z(CAKE_Z));
  g.strokeStyle = C.berryHi; g.lineWidth = 0.2 * ppu;
  g.beginPath(); g.arc(0, 0, 5.65 * ppu, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = C.gold; g.lineWidth = 0.13 * ppu; g.setLineDash([0.32 * ppu, 0.24 * ppu]);
  g.beginPath(); g.arc(0, 0, 5.1 * ppu, 0, Math.PI * 2); g.stroke();
  g.setLineDash([]);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.fillStyle = i % 2 ? C.pistachio : C.berryHi;
    g.beginPath(); g.arc(Math.cos(a) * 6.0 * ppu, Math.sin(a) * 6.0 * ppu, 0.19 * ppu, 0, Math.PI * 2); g.fill();
  }
  g.restore();

  drifts((x, y) => {
    g.fillStyle = r() < 0.72 ? 'rgba(255,255,255,0.9)' : P2.rgba(C.goldHi, 0.78);
    g.beginPath(); g.arc(x, y, r() < 0.25 ? 2.1 : 1.35, 0, 7); g.fill();
  }, { n: 260 });
}, { ppu: isPhone ? 16 : 20, seed: 25 });

// ---- 2. Back-Facing Little Girl with Wide Hat & Overflowing Woven Basket (pine-forest.jpg + watch.webp) -----------
const girlBackPiece = P2.drawnPiece((g) => {
  const ink = (lw = 0.04) => { g.strokeStyle = C.ink; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; };
  // Little winter boots
  g.fillStyle = '#4a261d';
  D.rect(g, -0.34, 0.0, 0.24, 0.44, 0.07);
  D.rect(g, 0.1, 0.0, 0.24, 0.44, 0.07);
  g.fillStyle = '#fbf0d8';
  D.rect(g, -0.35, 0.32, 0.26, 0.11, 0.04);
  D.rect(g, 0.09, 0.32, 0.26, 0.11, 0.04);

  // Flared golden-ochre winter coat/dress with berry trim & tiny stars
  g.fillStyle = '#f0ba3c';
  g.beginPath();
  g.moveTo(-0.46, 1.48); g.lineTo(0.46, 1.48);
  g.lineTo(0.68, 0.44); g.lineTo(-0.68, 0.44);
  g.closePath(); g.fill(); ink(0.04); g.stroke();
  g.fillStyle = C.berry;
  g.beginPath();
  g.moveTo(-0.64, 0.56); g.lineTo(0.64, 0.56);
  g.lineTo(0.68, 0.44); g.lineTo(-0.68, 0.44);
  g.closePath(); g.fill();
  g.fillStyle = C.goldHi;
  for (const sx of [-0.4, -0.14, 0.14, 0.4]) D.ell(g, sx, 0.72, 0.055, 0.055);

  // Cozy sleeves & crimson mittens
  g.fillStyle = '#e7ae32';
  D.ell(g, -0.62, 1.24, 0.22, 0.12);
  D.ell(g, 0.62, 1.24, 0.22, 0.12);
  g.fillStyle = C.berry;
  D.ell(g, -0.78, 1.18, 0.11, 0.1);
  D.ell(g, 0.78, 1.18, 0.11, 0.1);

  // Soft rounded chestnut wavy hair beneath the hat
  g.fillStyle = '#5a2e1c';
  g.beginPath();
  g.moveTo(-0.48, 2.06);
  g.quadraticCurveTo(-0.56, 1.72, -0.4, 1.48);
  g.quadraticCurveTo(0, 1.4, 0.4, 1.48);
  g.quadraticCurveTo(0.56, 1.72, 0.48, 2.06);
  g.closePath(); g.fill(); ink(0.04); g.stroke();
  g.strokeStyle = '#8b5336'; g.lineWidth = 0.032;
  g.beginPath();
  g.moveTo(-0.34, 1.98); g.quadraticCurveTo(-0.38, 1.76, -0.28, 1.6);
  g.moveTo(0.34, 1.98); g.quadraticCurveTo(0.38, 1.76, 0.28, 1.6);
  g.stroke();

  // Cozy red scarf tails
  g.fillStyle = C.berry;
  D.ell(g, 0, 1.56, 0.36, 0.11);
  g.beginPath(); g.moveTo(0.24, 1.55); g.lineTo(0.5, 1.18); g.lineTo(0.34, 1.14); g.lineTo(0.14, 1.5); g.closePath(); g.fill();

  // Overflowing woven wicker basket (箩筐) on her back!
  g.strokeStyle = '#6c3c1b'; g.lineWidth = 0.095;
  g.beginPath(); g.moveTo(-0.38, 1.56); g.lineTo(-0.34, 1.16); g.moveTo(0.38, 1.56); g.lineTo(0.34, 1.16); g.stroke();
  // Pinecone (松果)
  g.fillStyle = '#6d4123'; D.ell(g, -0.31, 1.6, 0.16, 0.22);
  g.strokeStyle = '#3d2211'; g.lineWidth = 0.028;
  g.beginPath(); g.moveTo(-0.42, 1.56); g.lineTo(-0.2, 1.66); g.moveTo(-0.42, 1.66); g.lineTo(-0.2, 1.56); g.stroke();
  // Cute honey Teddy Bear toy (玩具)
  g.fillStyle = '#c48342';
  D.ell(g, 0.18, 1.78, 0.075, 0.075); D.ell(g, 0.36, 1.78, 0.075, 0.075); D.ell(g, 0.27, 1.65, 0.15, 0.14);
  g.fillStyle = '#f3d8ae'; D.ell(g, 0.27, 1.61, 0.075, 0.055);
  g.fillStyle = C.ink; D.ell(g, 0.22, 1.68, 0.024, 0.024); D.ell(g, 0.32, 1.68, 0.024, 0.024);
  // Colorful wrapped toy box
  g.fillStyle = C.tealHi; D.rect(g, 0.34, 1.44, 0.17, 0.17, 0.03);
  g.fillStyle = C.goldHi; D.rect(g, 0.405, 1.44, 0.04, 0.17, 0.01);
  // Red spotted mushrooms (蘑菇)
  g.fillStyle = C.cream; D.rect(g, -0.09, 1.44, 0.12, 0.18, 0.03);
  g.fillStyle = C.berryHi; g.beginPath(); g.arc(-0.03, 1.61, 0.19, 0, Math.PI); g.closePath(); g.fill(); ink(0.03); g.stroke();
  g.fillStyle = C.snowPure; D.ell(g, -0.1, 1.68, 0.042, 0.038); D.ell(g, 0.04, 1.71, 0.038, 0.035);
  // Woven wicker basket body
  g.fillStyle = C.wicker;
  g.beginPath();
  g.moveTo(-0.5, 1.48); g.lineTo(0.5, 1.48);
  g.quadraticCurveTo(0.46, 0.86, 0.3, 0.82); g.lineTo(-0.3, 0.82);
  g.quadraticCurveTo(-0.46, 0.86, -0.5, 1.48);
  g.closePath(); g.fill(); ink(0.04); g.stroke();
  g.strokeStyle = C.wickerDeep; g.lineWidth = 0.035;
  for (const wy of [0.96, 1.12, 1.28, 1.42]) { g.beginPath(); g.moveTo(-0.44, wy); g.lineTo(0.44, wy); g.stroke(); }
  for (const wx of [-0.3, -0.15, 0, 0.15, 0.3]) { g.beginPath(); g.moveTo(wx, 0.85); g.lineTo(wx * 1.15, 1.46); g.stroke(); }
  g.fillStyle = '#cf9a5a'; D.rect(g, -0.54, 1.42, 1.08, 0.13, 0.06);
  ink(0.035); g.beginPath(); g.roundRect(-0.54, 1.42, 1.08, 0.13, 0.06); g.stroke();

  // Wide cozy winter hat with red crown, cream ribbon bow & white snow pom-pom
  g.fillStyle = '#e7a93a'; D.ell(g, 0, 2.24, 0.72, 0.25);
  ink(0.042); g.beginPath(); g.ellipse(0, 2.24, 0.72, 0.25, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#d93842'; g.beginPath(); g.arc(0, 2.28, 0.48, 0, Math.PI); g.closePath(); g.fill(); ink(0.042); g.stroke();
  g.fillStyle = C.cream; D.rect(g, -0.47, 2.24, 0.94, 0.11, 0.04);
  g.fillStyle = C.goldHi; D.ell(g, -0.14, 2.29, 0.12, 0.075); D.ell(g, 0.14, 2.29, 0.12, 0.075); D.ell(g, 0, 2.29, 0.065, 0.065);
  g.fillStyle = C.snowPure; D.ell(g, 0, 2.78, 0.15, 0.14);
  ink(0.035); g.beginPath(); g.ellipse(0, 2.78, 0.15, 0.14, 0, 0, Math.PI * 2); g.stroke();
}, { w: 2.35, h: 3.3, res: 84, name: 'girl-back-basket' });

// ---- 3. Glowing 3D Hinged Flapping Papercraft Butterfly! ----------------------------------------------------------
const wingPts = [
  [0, 0.12], [0.22, 0.56], [0.68, 0.88], [0.96, 0.72], [0.84, 0.3], [0.46, 0.08],
  [0.72, -0.22], [0.58, -0.58], [0.22, -0.62], [0, -0.16],
];
const paintWing = (P) => {
  const { box } = P;
  P.gradient('#4be0d8', '#1f7fa6', 0.15); P.felt(0.28);
  P.layer((g) => {
    g.fillStyle = C.goldHi;
    g.beginPath(); g.ellipse(0.56, 0.44, 0.22, 0.16, 0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(0.4, -0.3, 0.14, 0.12, -0.3, 0, Math.PI * 2); g.fill();
  }, C.goldHi, { lip: 0.4 });
  P.layer((g) => {
    g.fillStyle = C.berryHi;
    g.beginPath(); g.arc(0.68, 0.62, 0.1, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(0.44, -0.34, 0.07, 0, Math.PI * 2); g.fill();
  }, C.berryHi, { lip: 0.35 });
  P.glow((g) => {
    g.fillStyle = '#fff';
    g.beginPath(); g.ellipse(0.54, 0.42, 0.2, 0.14, 0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(0.4, -0.3, 0.11, 0, Math.PI * 2); g.fill();
  });
  P.innerShade(C.ink, { alpha: 0.22, blurPx: 3 });
};
const wingMat = H.printed(wingPts, paintWing, { res: 1.1 });
const butterflyRig = new H.THREE.Group();
const bBody = new H.THREE.Mesh(
  new H.THREE.CapsuleGeometry(0.055, 0.38, 4, 8),
  new H.THREE.MeshStandardMaterial({ color: '#3b241d', roughness: 0.9 })
);
bBody.rotation.x = Math.PI / 2;
butterflyRig.add(bBody);

const rightWingPivot = new H.THREE.Group();
const rWingCard = makeCard(wingPts, { materials: wingMat, paper: H.paper, thickness: 0.03, edgeWidth: 0.03 });
rWingCard.rotation.x = -Math.PI / 2; // lie flat in XZ plane so Z-rotation flaps up/down!
rightWingPivot.add(rWingCard);

const leftWingPivot = new H.THREE.Group();
const lWingCard = makeCard(wingPts, { materials: wingMat, paper: H.paper, thickness: 0.03, edgeWidth: 0.03 });
lWingCard.rotation.x = -Math.PI / 2;
lWingCard.scale.x = -1;
leftWingPivot.add(lWingCard);

butterflyRig.add(rightWingPivot, leftWingPivot);
butterflyRig.scale.setScalar(0.88);
H.glowing(butterflyRig);
H.scene.add(butterflyRig);
// Warm traveling fairy light carried by the glowing butterfly!
const bLamp = new H.THREE.PointLight('#ffe58c', 2.8, 11, 1.7);
butterflyRig.add(bLamp);

// ---- 4. pine-forest-close.jpg 3D Crossed Giant & Baby Mushrooms + Frosted Pines -----------------------------------
function giantMushPts(w, h, stemH = 0.48) {
  const hw = w * 0.5, sy = h * stemH, swB = w * 0.21, swT = w * 0.155;
  const pts = [[-swB, 0], [swB, 0], [swT, sy - h * 0.04], [hw * 0.96, sy - h * 0.03]];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI;
    pts.push([Math.cos(a) * hw, sy + Math.pow(Math.sin(a), 0.85) * (h - sy)]);
  }
  pts.push([-hw * 0.96, sy - h * 0.03], [-swT, sy - h * 0.04]);
  return pts;
}
const paintAliceMush = ({ cap, capHi, spots = C.cream, stemH = 0.48, snowTip = true, lantern = false }) => (P) => {
  const { box } = P, { w, h, y0 } = box, sy = y0 + h * stemH;
  P.gradient('#f2e0ba', '#cfa974', 0.12); P.felt(0.45);
  P.layer((g) => {
    g.strokeStyle = 'rgba(110, 72, 34, 0.34)'; g.lineWidth = Math.max(0.025, w * 0.012);
    for (const sx of [-0.12, -0.05, 0.03, 0.1]) {
      g.beginPath(); g.moveTo(sx * w, y0 + 0.04); g.quadraticCurveTo((sx + 0.015) * w, sy * 0.5, sx * 0.82 * w, sy - 0.02); g.stroke();
    }
  }, '#cfa974', { lip: 0.25 });
  // Visible radial fluted gills underneath cap
  P.layer((g) => {
    g.fillStyle = C.gill;
    g.beginPath(); g.ellipse(0, sy + h * 0.02, w * 0.48, h * 0.11, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(120, 74, 30, 0.55)'; g.lineWidth = Math.max(0.022, w * 0.01);
    for (let i = -7; i <= 7; i++) {
      g.beginPath(); g.moveTo(i * w * 0.02, sy - h * 0.03); g.lineTo(i * w * 0.062, sy + h * 0.055); g.stroke();
    }
  }, C.gill, { lip: 0.35, shadow: 0.45 });
  // Woodcut-shaded domed cap
  P.layer((g) => {
    const gr = g.createRadialGradient(-w * 0.1, sy + h * 0.36, w * 0.06, 0, sy + h * 0.26, w * 0.56);
    gr.addColorStop(0, capHi); gr.addColorStop(0.68, cap); gr.addColorStop(1, P2.shade(cap, -0.26));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(-w * 0.52, sy + h * 0.02);
    g.quadraticCurveTo(-w * 0.48, y0 + h * 1.03, 0, y0 + h * 1.03);
    g.quadraticCurveTo(w * 0.48, y0 + h * 1.03, w * 0.52, sy + h * 0.02);
    g.quadraticCurveTo(0, sy + h * 0.13, -w * 0.52, sy + h * 0.02);
    g.closePath(); g.fill();
  }, cap, { rim: 0.5, lip: 0.65 });
  // Organic varied cream spots
  P.layer((g) => {
    g.fillStyle = spots;
    const cy = sy + (h - (sy - y0)) * 0.46;
    for (const [dx, dy, rx, ry] of [[-0.29, -0.05, 0.088, 0.065], [0.27, -0.03, 0.082, 0.062], [-0.08, 0.07, 0.095, 0.072],
      [0.14, 0.15, 0.068, 0.052], [-0.22, 0.18, 0.058, 0.045], [0.04, -0.1, 0.058, 0.042], [0.36, -0.11, 0.045, 0.035], [-0.36, -0.12, 0.042, 0.034]]) {
      g.beginPath(); g.ellipse(dx * w, cy + dy * h, rx * w, ry * h, dx * 0.5, 0, Math.PI * 2); g.fill();
    }
  }, spots, { lip: 0.35 });
  if (snowTip) {
    P.layer((g) => { g.fillStyle = C.snowPure; g.beginPath(); g.ellipse(-w * 0.03, y0 + h * 0.93, w * 0.22, h * 0.06, -0.08, 0, Math.PI * 2); g.fill(); }, C.snowPure, { lip: 0.55 });
  }
  if (lantern) {
    P.layer((g) => { g.fillStyle = C.amberGlow; g.beginPath(); g.roundRect(-w * 0.08, y0 + h * 0.05, w * 0.16, h * 0.25, [w * 0.08, w * 0.08, 0.02, 0.02]); g.fill(); }, C.amberGlow, { lip: 0.3 });
    P.glow((g) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-w * 0.08, y0 + h * 0.05, w * 0.16, h * 0.25, [w * 0.08, w * 0.08, 0.02, 0.02]); g.fill(); });
  }
  P.innerShade(C.ink, { alpha: 0.32, blurPx: 5 });
};

const tallPineOutline = (h, w) => [
  [-w * 0.13, 0], [w * 0.13, 0], [w * 0.11, h * 0.14],
  [w * 0.5, h * 0.16], [w * 0.23, h * 0.31], [w * 0.44, h * 0.33], [w * 0.2, h * 0.48],
  [w * 0.37, h * 0.5], [w * 0.17, h * 0.65], [w * 0.29, h * 0.67], [w * 0.13, h * 0.81],
  [w * 0.2, h * 0.83], [0, h],
  [-w * 0.2, h * 0.83], [-w * 0.13, h * 0.81], [-w * 0.29, h * 0.67], [-w * 0.17, h * 0.65],
  [-w * 0.37, h * 0.5], [-w * 0.2, h * 0.48], [-w * 0.44, h * 0.33], [-w * 0.23, h * 0.31],
  [-w * 0.5, h * 0.16], [-w * 0.11, h * 0.14],
];
const paintWinterPine = (col, shimmer = false) => (P) => {
  const { box } = P, { w, h, y0 } = box;
  P.gradient(P2.shade(col, 0.16), P2.shade(col, -0.26), 0.15); P.felt(0.42);
  P.layer((g) => { g.fillStyle = C.trunk; g.fillRect(-w * 0.085, y0, w * 0.17, h * 0.17); }, C.trunk, { lip: 0.4 });
  P.layer((g) => {
    g.strokeStyle = 'rgba(14, 30, 22, 0.48)'; g.lineWidth = 0.04;
    for (const [yy, ww] of [[0.18, 0.44], [0.35, 0.38], [0.52, 0.31], [0.69, 0.23], [0.84, 0.14]]) {
      g.beginPath(); g.moveTo(-w * ww, y0 + h * yy); g.lineTo(0, y0 + h * (yy + 0.08)); g.lineTo(w * ww, y0 + h * yy); g.stroke();
    }
  }, P2.shade(col, -0.3), { lip: 0.2 });
  P.layer((g) => {
    g.fillStyle = C.snowPure;
    for (const [yy, ww] of [[0.2, 0.44], [0.37, 0.37], [0.54, 0.3], [0.71, 0.22], [0.86, 0.13]]) {
      g.beginPath(); g.ellipse(0, y0 + h * (yy + 0.04), w * ww * 0.88, h * 0.036, 0, 0, Math.PI * 2); g.fill();
    }
  }, C.snowPure, { lip: 0.65, shadow: 0.55 });
  if (shimmer) {
    const orbs = [[-0.2, 0.28, C.berryHi], [0.18, 0.3, C.goldHi], [-0.14, 0.46, C.goldHi], [0.14, 0.62, C.berryHi], [0, 0.94, C.goldHi]];
    P.layer((g) => { for (const [ox, oy, oc] of orbs) { g.fillStyle = oc; g.beginPath(); g.arc(ox * w, y0 + oy * h, w * 0.055, 0, Math.PI * 2); g.fill(); } }, C.goldHi, { lip: 0.4 });
    P.glow((g) => { g.fillStyle = '#fff'; for (const [ox, oy] of orbs) { g.beginPath(); g.arc(ox * w, y0 + oy * h, w * 0.048, 0, Math.PI * 2); g.fill(); } });
  }
  P.innerShade(C.ink, { alpha: 0.28, blurPx: 5 });
};

// ---- 5. Woodland Friends (with Birthday Surprise Accessories for Act IV!) -----------------------------------------
// 5a) Tabby Kitten on wooden bench wearing a cute striped birthday party hat!
const makeCatBench = (partyHat = true) => P2.drawnPiece((g) => {
  const ink = (lw = 0.038) => { g.strokeStyle = C.ink; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; };
  g.fillStyle = '#5c3820'; D.rect(g, -0.95, 0, 0.14, 0.72, 0.03); D.rect(g, 0.81, 0, 0.14, 0.72, 0.03);
  g.fillStyle = '#7e9061'; D.rect(g, -1.08, 0.46, 2.16, 0.36, 0.05); ink(0.036); g.strokeRect(-1.08, 0.46, 2.16, 0.36);
  g.fillStyle = '#8b5e36'; D.rect(g, -1.12, 0.28, 2.24, 0.16, 0.04); ink(0.036); g.strokeRect(-1.12, 0.28, 2.24, 0.16);
  g.fillStyle = C.snowPure; D.ell(g, -0.78, 0.82, 0.28, 0.075);
  g.strokeStyle = C.cat; g.lineWidth = 0.15; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0.46, 0.96); g.quadraticCurveTo(0.84, 1.0, 0.76, 1.32); g.stroke();
  g.fillStyle = C.cat; D.ell(g, 0.18, 1.16, 0.36, 0.38); ink(0.038); g.beginPath(); g.ellipse(0.18, 1.16, 0.36, 0.38, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#faf0dc'; D.ell(g, -0.04, 1.08, 0.16, 0.24); D.ell(g, -0.08, 0.85, 0.14, 0.085); D.ell(g, 0.14, 0.85, 0.14, 0.085);
  g.strokeStyle = C.catStripe; g.lineWidth = 0.055;
  for (const sy of [1.08, 1.2, 1.32]) { g.beginPath(); g.moveTo(0.24, sy); g.lineTo(0.48, sy - 0.03); g.stroke(); }
  g.fillStyle = C.cat; D.ell(g, 0.02, 1.66, 0.34, 0.3); ink(0.038); g.beginPath(); g.ellipse(0.02, 1.66, 0.34, 0.3, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = C.cat;
  g.beginPath(); g.moveTo(-0.22, 1.86); g.lineTo(-0.28, 2.18); g.lineTo(-0.02, 1.94); g.closePath(); g.fill(); ink(0.035); g.stroke();
  g.beginPath(); g.moveTo(0.06, 1.92); g.lineTo(0.24, 2.18); g.lineTo(0.28, 1.86); g.closePath(); g.fill(); ink(0.035); g.stroke();
  g.fillStyle = '#eab1a8';
  g.beginPath(); g.moveTo(-0.18, 1.9); g.lineTo(-0.22, 2.08); g.lineTo(-0.08, 1.95); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(0.11, 1.94); g.lineTo(0.21, 2.08); g.lineTo(0.23, 1.9); g.closePath(); g.fill();
  g.fillStyle = C.ink; D.ell(g, -0.14, 1.68, 0.048, 0.052);
  g.fillStyle = '#fff'; D.ell(g, -0.155, 1.7, 0.018, 0.018);
  g.fillStyle = '#e58886'; D.ell(g, -0.3, 1.61, 0.042, 0.032);
  g.fillStyle = 'rgba(235, 130, 130, 0.55)'; D.ell(g, -0.12, 1.56, 0.065, 0.038);
  if (partyHat) {
    // Festive colorful miniature striped party hat!
    g.fillStyle = C.berryHi;
    g.beginPath(); g.moveTo(-0.12, 1.94); g.lineTo(0.16, 1.94); g.lineTo(0.02, 2.48); g.closePath(); g.fill(); ink(0.032); g.stroke();
    g.strokeStyle = C.goldHi; g.lineWidth = 0.045;
    g.beginPath(); g.moveTo(-0.06, 2.12); g.lineTo(0.1, 2.12); g.moveTo(-0.02, 2.28); g.lineTo(0.06, 2.28); g.stroke();
    g.fillStyle = C.goldHi; D.ell(g, 0.02, 2.52, 0.075, 0.075);
  }
}, { w: 2.55, h: 2.75, res: 76, name: 'cat-party' });

// 5b) Spotted Fawn wearing a crimson birthday ribbon bow!
const fawnPiece = P2.drawnPiece((g) => {
  const ink = (lw = 0.038) => { g.strokeStyle = C.ink; g.lineWidth = lw; g.lineJoin = 'round'; };
  g.fillStyle = C.fawnDeep; D.rect(g, -0.58, 0, 0.14, 0.92, 0.05); D.rect(g, 0.28, 0, 0.14, 0.92, 0.05);
  g.fillStyle = C.fawn; D.rect(g, -0.4, 0, 0.14, 0.95, 0.05); D.rect(g, 0.44, 0, 0.14, 0.95, 0.05);
  g.fillStyle = '#3b2418'; for (const hx of [-0.58, -0.4, 0.28, 0.44]) D.rect(g, hx, 0, 0.14, 0.12, 0.03);
  g.fillStyle = C.snowPure; D.ell(g, -0.78, 1.24, 0.15, 0.11);
  g.fillStyle = C.fawn; D.ell(g, -0.06, 1.12, 0.72, 0.36); ink(0.038); g.beginPath(); g.ellipse(-0.06, 1.12, 0.72, 0.36, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#f6e7c9'; D.ell(g, -0.04, 0.94, 0.48, 0.15);
  g.fillStyle = '#fdf5e2';
  for (const [sx, sy, sr] of [[-0.45, 1.22, 0.065], [-0.26, 1.28, 0.07], [-0.06, 1.26, 0.065], [0.14, 1.23, 0.058], [-0.34, 1.13, 0.052], [-0.12, 1.14, 0.052]]) D.ell(g, sx, sy, sr, sr * 0.85);
  g.fillStyle = C.fawn; g.beginPath(); g.moveTo(0.32, 1.16); g.lineTo(0.56, 1.88); g.lineTo(0.84, 1.82); g.lineTo(0.64, 1.06); g.closePath(); g.fill(); ink(0.036); g.stroke();
  g.fillStyle = '#f6e7c9'; g.beginPath(); g.moveTo(0.58, 1.14); g.lineTo(0.76, 1.78); g.lineTo(0.84, 1.76); g.lineTo(0.66, 1.1); g.closePath(); g.fill();
  // Cute crimson birthday bow around the fawn's neck!
  g.fillStyle = C.berryHi; D.ell(g, 0.65, 1.44, 0.18, 0.08); D.ell(g, 0.82, 1.46, 0.11, 0.09); D.ell(g, 0.56, 1.46, 0.11, 0.09);
  g.fillStyle = C.goldHi; D.ell(g, 0.69, 1.45, 0.05, 0.05);
  g.fillStyle = C.fawn; D.ell(g, 0.8, 1.94, 0.34, 0.22); ink(0.038); g.beginPath(); g.ellipse(0.8, 1.94, 0.34, 0.22, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.ellipse(0.55, 2.24, 0.1, 0.24, -0.35, 0, Math.PI * 2); g.fill(); ink(0.034); g.stroke();
  g.beginPath(); g.ellipse(0.74, 2.26, 0.1, 0.24, 0.18, 0, Math.PI * 2); g.fill(); ink(0.034); g.stroke();
  g.fillStyle = '#f4dbc0'; g.beginPath(); g.ellipse(0.74, 2.25, 0.05, 0.15, 0.18, 0, Math.PI * 2); g.fill();
  g.fillStyle = C.ink; D.ell(g, 1.1, 1.96, 0.055, 0.045); D.ell(g, 0.82, 2.0, 0.046, 0.05);
  g.fillStyle = '#fff'; D.ell(g, 0.835, 2.018, 0.016, 0.016);
}, { w: 2.55, h: 2.65, res: 76, name: 'fawn-party' });

// 5c) Little Red Fox with a cute wrapped gift box beside its paws!
const foxPiece = P2.drawnPiece((g) => {
  const ink = (lw = 0.038) => { g.strokeStyle = C.ink; g.lineWidth = lw; g.lineJoin = 'round'; };
  g.fillStyle = C.fox;
  g.beginPath(); g.moveTo(-0.34, 0.42); g.quadraticCurveTo(-1.12, 0.65, -0.96, 1.32); g.quadraticCurveTo(-0.56, 1.24, -0.26, 0.72); g.closePath(); g.fill(); ink(0.038); g.stroke();
  g.fillStyle = C.snowPure;
  g.beginPath(); g.moveTo(-0.96, 1.32); g.quadraticCurveTo(-1.05, 1.0, -0.78, 0.92); g.quadraticCurveTo(-0.62, 1.14, -0.96, 1.32); g.closePath(); g.fill();
  g.fillStyle = C.fox; D.ell(g, 0.06, 0.68, 0.46, 0.56); ink(0.038); g.beginPath(); g.ellipse(0.06, 0.68, 0.46, 0.56, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = C.snowPure; D.ell(g, 0.26, 0.68, 0.24, 0.42);
  g.fillStyle = '#362119'; D.rect(g, 0.14, 0, 0.14, 0.46, 0.05); D.rect(g, 0.32, 0, 0.14, 0.46, 0.05); D.ell(g, -0.26, 0.14, 0.2, 0.14);
  g.fillStyle = C.foxHi; g.beginPath(); g.moveTo(-0.18, 1.34); g.quadraticCurveTo(0.2, 1.66, 0.62, 1.36); g.lineTo(0.9, 1.2); g.quadraticCurveTo(0.45, 0.96, -0.1, 1.14); g.closePath(); g.fill(); ink(0.038); g.stroke();
  g.fillStyle = C.snowPure; g.beginPath(); g.moveTo(0.05, 1.18); g.quadraticCurveTo(0.42, 1.0, 0.84, 1.2); g.quadraticCurveTo(0.45, 1.24, 0.05, 1.18); g.closePath(); g.fill();
  g.fillStyle = C.fox;
  g.beginPath(); g.moveTo(-0.08, 1.44); g.lineTo(-0.12, 1.9); g.lineTo(0.16, 1.54); g.closePath(); g.fill(); ink(0.035); g.stroke();
  g.beginPath(); g.moveTo(0.2, 1.5); g.lineTo(0.36, 1.92); g.lineTo(0.48, 1.44); g.closePath(); g.fill(); ink(0.035); g.stroke();
  g.fillStyle = '#362119';
  g.beginPath(); g.moveTo(-0.1, 1.72); g.lineTo(-0.12, 1.9); g.lineTo(0.02, 1.74); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(0.3, 1.74); g.lineTo(0.36, 1.92); g.lineTo(0.42, 1.72); g.closePath(); g.fill();
  g.fillStyle = C.ink; D.ell(g, 0.88, 1.22, 0.055, 0.048); D.ell(g, 0.42, 1.34, 0.048, 0.052);
  g.fillStyle = '#fff'; D.ell(g, 0.435, 1.358, 0.016, 0.016);
  // Cute tiny birthday gift tucked right against the fox's front paws (overlaps cleanly so single cut silhouette!)
  g.fillStyle = C.tealHi; D.rect(g, 0.38, 0.0, 0.44, 0.4, 0.05); ink(0.032); g.strokeRect(0.38, 0.0, 0.44, 0.4);
  g.fillStyle = C.goldHi; D.rect(g, 0.56, 0.0, 0.09, 0.4, 0.01); D.rect(g, 0.38, 0.16, 0.44, 0.08, 0.01);
  g.fillStyle = C.berryHi; D.ell(g, 0.53, 0.44, 0.08, 0.055); D.ell(g, 0.67, 0.44, 0.08, 0.055);
}, { w: 2.45, h: 2.15, res: 76, name: 'fox-gift' });

// 5d) White Alice Rabbit with crimson bow & little golden star!
const rabbitPiece = P2.drawnPiece((g) => {
  const ink = (lw = 0.036) => { g.strokeStyle = C.ink; g.lineWidth = lw; g.lineJoin = 'round'; };
  g.fillStyle = C.snowPure; D.ell(g, -0.36, 0.28, 0.14, 0.14);
  D.ell(g, 0, 0.42, 0.36, 0.36); ink(0.036); g.beginPath(); g.ellipse(0, 0.42, 0.36, 0.36, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = C.berry; D.ell(g, 0.24, 0.64, 0.12, 0.065);
  g.fillStyle = C.snowPure; D.ell(g, 0.2, 0.9, 0.26, 0.22); ink(0.036); g.beginPath(); g.ellipse(0.2, 0.9, 0.26, 0.22, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.ellipse(0.08, 1.3, 0.085, 0.28, -0.18, 0, Math.PI * 2); g.fill(); ink(0.034); g.stroke();
  g.beginPath(); g.ellipse(0.26, 1.3, 0.085, 0.28, 0.14, 0, Math.PI * 2); g.fill(); ink(0.034); g.stroke();
  g.fillStyle = '#f2b8b5'; g.beginPath(); g.ellipse(0.26, 1.3, 0.04, 0.18, 0.14, 0, Math.PI * 2); g.fill();
  g.fillStyle = C.ink; D.ell(g, 0.3, 0.93, 0.04, 0.044);
  g.fillStyle = '#e58886'; D.ell(g, 0.45, 0.88, 0.038, 0.03);
  // Little golden star wand held beside it
  g.strokeStyle = C.goldDeep; g.lineWidth = 0.04; g.beginPath(); g.moveTo(0.45, 0.12); g.lineTo(0.56, 0.86); g.stroke();
  g.fillStyle = C.goldHi; D.ell(g, 0.58, 0.94, 0.14, 0.14); ink(0.028); g.beginPath(); g.arc(0.58, 0.94, 0.14, 0, Math.PI * 2); g.stroke();
}, { w: 1.65, h: 1.75, res: 72, name: 'rabbit-star' });

const stumpPiece = P2.drawnPiece((g) => {
  const ink = (lw = 0.036) => { g.strokeStyle = C.ink; g.lineWidth = lw; g.lineJoin = 'round'; };
  g.fillStyle = C.bark;
  g.beginPath(); g.moveTo(-0.75, 0); g.lineTo(0.75, 0); g.quadraticCurveTo(0.56, 0.45, 0.52, 0.88); g.lineTo(-0.52, 0.88); g.quadraticCurveTo(-0.56, 0.45, -0.75, 0); g.closePath(); g.fill(); ink(0.036); g.stroke();
  g.fillStyle = '#e8cfa0'; D.ell(g, 0, 0.88, 0.52, 0.16); ink(0.034); g.beginPath(); g.ellipse(0, 0.88, 0.52, 0.16, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = C.snowPure; D.ell(g, -0.14, 0.94, 0.34, 0.11);
  for (const [mx, mh, mr] of [[-0.48, 0.48, 0.24], [0.45, 0.56, 0.28], [0.16, 0.34, 0.18]]) {
    g.fillStyle = C.cream; D.rect(g, mx - mr * 0.25, 0, mr * 0.5, mh * 0.72, 0.03);
    g.fillStyle = C.berryHi; g.beginPath(); g.arc(mx, mh * 0.68, mr, 0, Math.PI); g.closePath(); g.fill(); ink(0.03); g.stroke();
    g.fillStyle = C.snowPure; D.ell(g, mx - mr * 0.35, mh * 0.68 + mr * 0.45, mr * 0.18, mr * 0.15); D.ell(g, mx + mr * 0.3, mh * 0.68 + mr * 0.52, mr * 0.16, mr * 0.14);
  }
}, { w: 2.0, h: 1.35, res: 72, name: 'stump-mush' });

const fencePts = [[-1.6, 0], [-1.35, 0], [-1.35, 0.24], [1.35, 0.24], [1.35, 0], [1.6, 0], [1.6, 0.95], [1.35, 0.95], [1.35, 0.78], [-1.35, 0.78], [-1.35, 0.95], [-1.6, 0.95]];
const paintFence = (P) => {
  const { box } = P;
  P.gradient('#8c613b', '#5d3c22', 0.18); P.felt(0.4);
  P.layer((g) => { g.fillStyle = C.snowPure; g.fillRect(box.x0, box.y0 + box.h * 0.74, box.w, box.h * 0.14); }, C.snowPure, { lip: 0.55 });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 });
};
const snowBushPts = P2.shape.mound(P2.rng(17), { w: 3.3, h: 1.55, lobes: 7, depth: 0.2 });
const paintSnowBush = (col) => (P) => {
  const { box } = P;
  P.gradient(col, P2.shade(col, -0.24), 0.15); P.felt(0.38);
  P.layer((g) => { g.fillStyle = C.snowPure; g.beginPath(); g.ellipse(0, box.y0 + box.h * 0.76, box.w * 0.38, box.h * 0.2, 0, 0, Math.PI * 2); g.fill(); }, C.snowPure, { lip: 0.65 });
  P.layer((g) => { g.fillStyle = C.berryHi; for (const [bx, by] of [[-0.24, 0.44], [0.22, 0.48], [0, 0.34], [-0.08, 0.52], [0.12, 0.38]]) { g.beginPath(); g.arc(bx * box.w, box.y0 + by * box.h, box.w * 0.044, 0, Math.PI * 2); g.fill(); } }, C.berryHi, { lip: 0.4 });
  P.innerShade(C.ink, { alpha: 0.28, blurPx: 5 });
};

// Shared printed templates
const PINE_PTS = tallPineOutline(8.6, 3.6);
const PINE_MATS = [
  H.printed(PINE_PTS, paintWinterPine(C.pineA, false), { res: 0.85, cross: true }),
  H.printed(PINE_PTS, paintWinterPine(C.pineB, true), { res: 0.85, cross: true }),
  H.printed(PINE_PTS, paintWinterPine(C.pineC, false), { res: 0.85, cross: true }),
];
const GIANT_MUSH_PTS = giantMushPts(3.2, 3.15, 0.48);
const BELL_MUSH_PTS = giantMushPts(2.6, 3.4, 0.52);
const MUSH_MATS = [
  { pts: GIANT_MUSH_PTS, cross: true, mat: H.printed(GIANT_MUSH_PTS, paintAliceMush({ cap: C.berry, capHi: '#ea5246', spots: C.cream, stemH: 0.48, snowTip: true }), { res: 0.9, cross: true }) },
  { pts: BELL_MUSH_PTS, cross: true, lantern: true, mat: H.printed(BELL_MUSH_PTS, paintAliceMush({ cap: C.amber, capHi: '#f8b24c', spots: '#fff4d4', stemH: 0.52, snowTip: true, lantern: true }), { res: 0.9, cross: true }) },
  { pts: GIANT_MUSH_PTS, cross: true, mat: H.printed(GIANT_MUSH_PTS, paintAliceMush({ cap: C.teal, capHi: '#42bbb5', spots: C.goldHi, stemH: 0.48, snowTip: true }), { res: 0.9, cross: true }) },
  { pts: BELL_MUSH_PTS, cross: true, lantern: true, mat: H.printed(BELL_MUSH_PTS, paintAliceMush({ cap: C.plum, capHi: '#c46bbb', spots: C.cream, stemH: 0.52, snowTip: false, lantern: true }), { res: 0.9, cross: true }) },
  { pts: GIANT_MUSH_PTS, cross: true, mat: H.printed(GIANT_MUSH_PTS, paintAliceMush({ cap: '#c42b28', capHi: '#e64d3d', spots: '#fff8e6', stemH: 0.48, snowTip: false }), { res: 0.9, cross: true }) },
];
const BUSH_MATS = [H.printed(snowBushPts, paintSnowBush(C.pineA), { res: 0.8 }), H.printed(snowBushPts, paintSnowBush('#2f6454'), { res: 0.8 })];
const FENCE_MAT = H.printed(fencePts, paintFence, { res: 0.85 });
const catPartyPiece = makeCatBench(true);
const CAT_MAT = H.printed(catPartyPiece[0], catPartyPiece[1], { res: 1.0 });
const FAWN_MAT = H.printed(fawnPiece[0], fawnPiece[1], { res: 1.0 });
const FOX_MAT = H.printed(foxPiece[0], foxPiece[1], { res: 1.0 });
const RABBIT_MAT = H.printed(rabbitPiece[0], rabbitPiece[1], { res: 1.0 });
const STUMP_MAT = H.printed(stumpPiece[0], stumpPiece[1], { res: 0.95 });

// ---- 6. HER EXACT PISTACHIO FLOWER CAKE ON AN ORNATE PEDESTAL WITH 8 BLOOMING GREEN PETALS! -----------------------
const cakePedestalAct = [];
const cakeHeartAct = [];
const cakePetalAct = [];
const cakeCrownAct = [];
const petalPivots = []; // 8 animated blooming pistachio-green flower petals!

// 6a) Ornate Festive Pedestal Base (底座: cream/gold/berry scalloped cake stand!)
const paintPedestalWall = (P) => {
  const { box } = P, { x0, y0, w, h } = box;
  P.gradient('#fff9ec', '#ead4ab', 0.14); P.felt(0.32);
  // Festive berry & gold ribbon band around the pedestal base
  P.layer((g) => { g.fillStyle = C.berryHi; g.fillRect(x0 - 0.1, y0 + h * 0.12, w + 0.2, h * 0.26); }, C.berryHi, { lip: 0.4 });
  P.layer((g) => {
    g.fillStyle = C.goldHi;
    const n = Math.max(4, Math.round(w * 2.2));
    for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x0 + ((i + 0.5) / n) * w, y0 + h * 0.25, h * 0.065, 0, Math.PI * 2); g.fill(); }
  }, C.goldHi, { lip: 0.35 });
  // Scalloped gold & pistachio trim along the upper pedestal rim
  P.layer((g) => {
    g.fillStyle = C.gold;
    g.fillRect(x0 - 0.1, y0 + h * 0.78, w + 0.2, h * 0.16);
  }, C.gold, { lip: 0.5 });
  P.innerShade(C.ink, { alpha: 0.2, blurPx: 4 });
};
const paintPedestalTop = (P) => {
  const { box } = P, cx = box.x0 + box.w * 0.5, cy = box.y0 + box.h * 0.5, r = Math.min(box.w, box.h) * 0.48;
  P.gradient('#fffaf0', '#efe0c0', 0.1); P.felt(0.3);
  P.layer((g) => { g.strokeStyle = C.gold; g.lineWidth = r * 0.1; g.beginPath(); g.arc(cx, cy, r * 0.84, 0, Math.PI * 2); g.stroke(); }, C.gold, { lip: 0.4 });
};
const pedestalNode = prismFold(ngon(10, 4.15), {
  h: 1.55, roof: 'flat', center: true, paper: H.paper, seed: 11, print: { pxPerUnit: 40, effects: 1 },
  paints: { wall: paintPedestalWall, roof: paintPedestalTop },
});
cakePedestalAct.push(H.popup(null, null, { node: pedestalNode, height: 1.55, x: CLR_X, z: CAKE_Z, yaw: 0.15, level: true }));

// 6b) Central Velvety Pistachio-Green Cake Heart rising on top of the pedestal!
const paintPistachioWall = (P) => {
  const { box } = P;
  P.gradient(C.pistachioHi, C.pistachioDeep, 0.16); P.felt(0.45);
  P.innerShade(C.ink, { alpha: 0.18, blurPx: 5 });
};
const paintPistachioHeartTop = (P) => {
  const { box } = P, cx = box.x0 + box.w * 0.5, cy = box.y0 + box.h * 0.5, r = Math.min(box.w, box.h) * 0.48;
  P.gradient(C.pistachioRim, C.pistachio, 0.12); P.felt(0.48);
  // Subtle 8-lobe dimpled star-flower creases in the center (just like her cake photo!)
  P.layer((g) => {
    g.strokeStyle = P2.shade(C.pistachioDeep, 0.08); g.lineWidth = r * 0.055;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85); g.stroke();
    }
  }, C.pistachioDeep, { lip: 0.25 });
  // Braided cream wreath ring base highlight
  P.layer((g) => { g.strokeStyle = C.cream; g.lineWidth = r * 0.14; g.beginPath(); g.arc(cx, cy, r * 0.68, 0, Math.PI * 2); g.stroke(); }, C.cream, { lip: 0.45 });
};
const cakeHeartNode = prismFold(ngon(8, 2.55), {
  h: 1.65, roof: 'flat', center: true, paper: H.paper, seed: 29, print: { pxPerUnit: 42, effects: 1 },
  paints: { wall: paintPistachioWall, roof: paintPistachioHeartTop },
});
cakeHeartAct.push(H.popup(null, null, { node: cakeHeartNode, height: 1.65, x: 0, z: 0, parent: pedestalNode.userData.top, level: true }));

// 6c) 8 Lush Plump Velvety Pistachio-Green Flower Petals hinged around the cake — they BLOOM OUTWARD one by one!
const greenPetalPts = (() => {
  const pts = [[-0.92, 0], [0.92, 0]];
  for (let i = 0; i <= 16; i++) {
    const a = (i / 16) * Math.PI;
    pts.push([Math.cos(a) * 1.62, 0.56 + Math.sin(a) * 1.82]);
  }
  return pts;
})();
const paintGreenPetal = (P) => {
  const { box } = P, cx = 0, cy = box.y0 + box.h * 0.56;
  P.gradient('#d4f0a4', '#86b854', 0.18); P.felt(0.48);
  P.layer((g) => {
    const gr = g.createRadialGradient(cx, cy + 0.18, 0.12, cx, cy, 1.42);
    gr.addColorStop(0, '#e8f9cc');
    gr.addColorStop(0.55, C.pistachioHi);
    gr.addColorStop(1, C.pistachio);
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(cx, cy, 1.28, 1.28, 0, 0, Math.PI * 2); g.fill();
  }, C.pistachioHi, { rim: 0.4, lip: 0.6 });
  P.layer((g) => {
    g.fillStyle = C.goldHi;
    g.beginPath(); g.arc(0, box.y0 + box.h * 0.2, 0.14, 0, Math.PI * 2); g.fill();
  }, C.goldHi, { lip: 0.35 });
  P.innerShade(C.pistachioDeep, { alpha: 0.28, blurPx: 5 });
};
const greenPetalMat = H.printed(greenPetalPts, paintGreenPetal, { res: 0.95 });

// Mount all 8 plump green petals radially around the pedestal top, each with its own blooming hinge pivot!
for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2;
  const holder = new H.THREE.Group();
  holder.position.set(Math.cos(a) * 2.22, 0.04, Math.sin(a) * 2.22);
  holder.rotation.y = -a + Math.PI / 2;
  const bloomPivot = new H.THREE.Group();
  const card = makeCard(greenPetalPts, { materials: greenPetalMat, paper: H.paper, thickness: 0.09, edgeWidth: 0.045, seed: 40 + i });
  bloomPivot.add(card);
  holder.add(bloomPivot);
  pedestalNode.userData.top.add(holder);
  bloomPivot.scale.setScalar(0.001);
  bloomPivot.rotation.x = -0.28;
  petalPivots.push({ pivot: bloomPivot, idx: i });
}

// 6d) Exact Crown Ornaments from her cake photo: Braided Cream Wreath + 3 Ivory 5-Petal Flowers + 3 Gold Stars + Gold Beads + Colorful Festive Fan!
const crownParent = cakeHeartNode.userData.top;
const flowerPts = P2.fromDrawing((g) => {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    D.ell(g, Math.cos(a) * 0.34, 0.58 + Math.sin(a) * 0.34, 0.26, 0.26);
  }
}, { w: 1.5, h: 1.4, res: 72, name: 'cake-flower' });
const flowerMat = H.printed(flowerPts, (P) => {
  P.gradient('#fffef8', '#efe0be', 0.12); P.felt(0.32);
  P.layer((g) => { g.fillStyle = C.gold; g.beginPath(); g.arc(0, 0.58, 0.19, 0, Math.PI * 2); g.fill(); }, C.gold, { lip: 0.4 });
  P.innerShade(C.ink, { alpha: 0.18, blurPx: 4 });
}, { res: 0.9 });

const starPts = (r) => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rad = i % 2 ? r * 0.46 : r;
    p.push([Math.cos(a) * rad, r + Math.sin(a) * rad]);
  }
  return p;
};
const starMat = H.printed(starPts(0.58), (P) => {
  P.gradient(C.goldHi, C.goldDeep, 0.2); P.felt(0.28);
  P.glow((g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, P.box.y0 + P.box.h * 0.5, P.box.w * 0.28, 0, Math.PI * 2); g.fill(); });
}, { res: 0.9 });

const wreathPts = P2.shape.mound(P2.rng(4), { w: 1.32, h: 0.46, lobes: 5, depth: 0.22 });
const wreathMat = H.printed(wreathPts, (P) => {
  P.gradient('#fcf4e1', '#e4d0a6', 0.15); P.felt(0.35);
  // Braided cream vine strands texture!
  P.layer((g) => {
    g.strokeStyle = '#c8ae7d'; g.lineWidth = 0.04;
    g.beginPath(); g.moveTo(-0.55, 0.18); g.quadraticCurveTo(0, 0.36, 0.55, 0.18); g.stroke();
  }, '#c8ae7d', { lip: 0.25 });
  P.innerShade(C.ink, { alpha: 0.18, blurPx: 4 });
}, { res: 0.85 });

for (let i = 0; i < 8; i++) {
  const a = (i / 8) * Math.PI * 2;
  cakeCrownAct.push(H.popup(wreathPts, null, { materials: wreathMat, x: Math.cos(a) * 1.72, z: Math.sin(a) * 1.72, parent: crownParent, yaw: -a + Math.PI / 2 }));
}
// 3 Ivory 5-petal flowers & 3 Golden Stars alternating around the braided wreath (exact photo layout!)
for (let i = 0; i < 3; i++) {
  const a = (i / 3) * Math.PI * 2 + 0.45;
  cakeCrownAct.push(H.popup(flowerPts, null, { materials: flowerMat, x: Math.cos(a) * 1.65, z: Math.sin(a) * 1.65, parent: crownParent, scale: 0.9 }));
  const sa = a + Math.PI / 3;
  const sh = H.popup(starPts(0.58), null, { materials: starMat, x: Math.cos(sa) * 1.68, z: Math.sin(sa) * 1.68, parent: crownParent, scale: 0.92 });
  H.glowing(sh.group);
  cakeCrownAct.push(sh);
}
// Colorful festive peacock paper fan behind the bloomed green flower cake for jewel-toned richness!
const fanOutline = (() => {
  const pts = [[-1.55, 0], [1.55, 0]];
  for (let i = 0; i <= 18; i++) {
    const a = (i / 18) * Math.PI, sc = 1 + 0.06 * Math.abs(Math.sin(a * 9));
    pts.push([Math.cos(a) * 3.05 * sc, 0.3 + Math.sin(a) * 2.4 * sc]);
  }
  return pts;
})();
const fanH = H.popup(fanOutline, (P) => {
  P.gradient(C.tealHi, C.tealDeep, 0.18); P.felt(0.36);
  P.layer((g) => {
    for (let i = 0; i < 9; i++) {
      const a = 0.24 + (i / 8) * (Math.PI - 0.48), cx = Math.cos(a) * 2.05, cy = 0.3 + Math.sin(a) * 1.65;
      g.save(); g.translate(cx, cy); g.rotate(a - Math.PI / 2);
      g.fillStyle = i % 2 ? C.gold : C.berryHi;
      g.beginPath(); g.ellipse(0, 0, 0.25, 0.45, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = i % 2 ? '#fff4c8' : C.goldHi;
      g.beginPath(); g.arc(0, 0.08, 0.12, 0, Math.PI * 2); g.fill();
      g.restore();
    }
  }, C.gold, { lip: 0.5 });
  P.glow((g) => {
    g.fillStyle = '#fff';
    for (let i = 0; i < 9; i++) {
      const a = 0.24 + (i / 8) * (Math.PI - 0.48);
      g.beginPath(); g.arc(Math.cos(a) * 2.05, 0.3 + Math.sin(a) * 1.65, 0.13, 0, Math.PI * 2); g.fill();
    }
  });
}, { x: 0, z: -1.75, parent: crownParent, scale: 0.78, yaw: 0 });
H.glowing(fanH.group);
cakeCrownAct.push(fanH);

// Colorful wrapped birthday gift boxes around the doily
const paintGift = (col, rib) => (P) => {
  const { box } = P;
  P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.16), 0.2); P.felt(0.35);
  P.layer((g) => { g.fillStyle = rib; g.fillRect(-box.w * 0.1, box.y0, box.w * 0.2, box.h); g.fillRect(box.x0, box.y0 + box.h * 0.42, box.w, box.h * 0.16); }, rib, { lip: 0.4 });
};
for (const [dx, dz, col, rib, yaw] of [[-4.8, 1.5, C.berryHi, C.goldHi, 0.3], [4.9, 1.4, C.tealHi, C.berryHi, -0.25], [-4.5, -2.5, C.gold, C.berry, 0.18], [4.6, -2.4, C.plumHi, C.goldHi, -0.2]]) {
  const gNode = prismFold(ngon(4, 0.92), {
    h: 1.2, roof: 'flat', center: true, paper: H.paper, seed: Math.round(Math.abs(dx * 7 + dz)),
    print: { pxPerUnit: 34, effects: 1 }, paints: { wall: paintGift(col, rib), roof: paintGift(P2.shade(col, 0.15), rib) },
  });
  cakePedestalAct.push(H.popup(null, null, { node: gNode, height: 1.2, x: CLR_X + dx, z: CAKE_Z + dz, yaw, level: true }));
}
const cakeWorldLamp = H.lamp(CLR_X, 6.2, CAKE_Z + 1.5, 1.6, 24);

// ---- 7. Little Girl Rig (Starts at z = START_Z in the quiet winter forest!) ---------------------------------------
const girlCard = makeCard(girlBackPiece[0], { paint: girlBackPiece[1], paper: H.paper, thickness: 0.08, edgeWidth: 0.055, pxPerUnit: 68, seed: 88, back: 'mirror' });
girlCard.scale.setScalar(1.14);
const girlRig = new H.THREE.Group();
const girlHop = new H.THREE.Group();
girlHop.add(girlCard);
girlRig.add(girlHop);
const girlH = H.popup(null, null, { node: girlRig, height: 3.6, x: pathX(START_Z), z: START_Z, yaw: 0, level: true });

// ---- 8. Cozy Snow-Roofed Timber Winter Cabin & World Population ---------------------------------------------------
const paintTimberWall = (wallCol, trimCol) => (P) => {
  const { box } = P, { x0, y0, w, h } = box;
  P.gradient(P2.shade(wallCol, 0.12), P2.shade(wallCol, -0.18), 0.15); P.felt(0.38);
  P.layer((g) => {
    g.strokeStyle = 'rgba(38, 22, 12, 0.36)'; g.lineWidth = 0.04;
    for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x0, y0 + (i / 6) * h); g.lineTo(x0 + w, y0 + (i / 6) * h); g.stroke(); }
  }, wallCol, { lip: 0.25 });
  P.layer((g) => { g.fillStyle = C.amberGlow; for (const wx of [-0.24, 0.24]) { g.beginPath(); g.roundRect(wx * w - w * 0.11, y0 + h * 0.32, w * 0.22, h * 0.34, w * 0.05); g.fill(); } }, C.amberGlow, { lip: 0.35 });
  P.glow((g) => { g.fillStyle = '#fff'; for (const wx of [-0.24, 0.24]) { g.beginPath(); g.roundRect(wx * w - w * 0.1, y0 + h * 0.33, w * 0.2, h * 0.32, w * 0.04); g.fill(); } });
};
const paintSnowRoof = (col) => (P) => {
  const { box } = P, { x0, y0, w, h } = box;
  P.gradient(col, P2.shade(col, -0.2), 0.2); P.felt(0.35);
  P.layer((g) => {
    g.fillStyle = C.snowPure;
    g.beginPath(); g.moveTo(x0, y0 + h); g.lineTo(x0 + w, y0 + h); g.lineTo(x0 + w, y0 + h * 0.38);
    for (let i = 6; i >= 0; i--) { const rx = x0 + (i / 6) * w; g.quadraticCurveTo(rx + w / 12, y0 + h * (i % 2 ? 0.22 : 0.42), rx, y0 + h * 0.38); }
    g.closePath(); g.fill();
  }, C.snowPure, { lip: 0.65 });
};
function putCabin(x, z, yaw, wallCol, roofCol, bag) {
  const node = boxFold({
    w: 3.5, d: 2.6, wallH: 2.4, roofH: 1.85, paper: H.paper, seed: Math.round(Math.abs(x * 13 + z * 7)),
    print: { pxPerUnit: 32, effects: 1 },
    paints: { front: paintTimberWall(wallCol, C.cream), gable: paintTimberWall(P2.shade(wallCol, -0.08), C.cream), roof: paintSnowRoof(roofCol) },
  });
  const h = H.popup(null, null, { node, height: 4.25, x, z, yaw, level: true });
  H.glowing(h.group);
  H.lamp(x, 3.0, z + 1.8, 1.15, 16);
  bag.push(h);
}

const act1Forest = [];
const act2Forest = [];
const cakeWorldDeco = [];
const surpriseFriends = [];
const greetings = [];

function putPine(x, z, bag, scale = 1, idx = 0) {
  const h = H.popup(PINE_PTS, null, { materials: PINE_MATS[idx % PINE_MATS.length], x, z, cross: true, scale, sway: 0.22 });
  if (idx % 3 === 1) H.glowing(h.group);
  bag.push(h);
}
function putMush(x, z, bag, kind = 0, scale = 1) {
  const spec = MUSH_MATS[kind % MUSH_MATS.length];
  const h = H.popup(spec.pts, null, { materials: spec.mat, x, z, cross: spec.cross, scale, sway: 0.14 });
  if (spec.lantern) H.glowing(h.group);
  bag.push(h);
}
function putBush(x, z, bag, idx = 0, scale = 1) { bag.push(H.popup(snowBushPts, null, { materials: BUSH_MATS[idx % BUSH_MATS.length], x, z, scale, sway: 0.28 })); }
function putAnimal(x, z, bag, piece, mat, scale = 1, yaw = 0) { bag.push(H.popup(piece[0], null, { materials: mat, x, z, scale, yaw, sway: 0.08 })); }
function putFence(x, z, bag, yaw = 0, scale = 1) { bag.push(H.popup(fencePts, null, { materials: FENCE_MAT, x, z, yaw, scale })); }

const hillPts = P2.shape.hill(P2.rng(61), { w: 15, h: 6.2, bumps: 3 });
const hillMatA = H.printed(hillPts, (P) => { P.gradient(C.snowPure, '#9ab5d4', 0.1); P.felt(0.35); P.innerShade(C.ink, { alpha: 0.18, blurPx: 4 }); }, { res: 0.65 });
const hillMatB = H.printed(hillPts, (P) => { P.gradient('#c5d7ec', '#7c99be', 0.1); P.felt(0.35); }, { res: 0.65 });
function putSnowHill(x, z, bag, scale = 1) {
  bag.push(H.popup(hillPts, null, { materials: hillMatB, x, z: z - 0.8, scale: scale * 1.08 }));
  bag.push(H.popup(hillPts, null, { materials: hillMatA, x: x + 0.5, z, scale: scale * 0.88 }));
}

// ACT I — Quiet Winter Pine Forest (z = 29 .. 9) — visible immediately on the suspenseful Gate cover!
[[-4.8, 25.5], [5.0, 25.0], [-5.2, 19.5], [5.4, 19.0], [-5.0, 13.5], [5.2, 13.0], [-6.5, 29.0], [6.5, 28.5]].forEach(([dx, z], i) => {
  putPine(pathX(z) + dx, z, act1Forest, between(0.86, 1.08), i);
  if (i % 2 === 0) putBush(pathX(z) + dx * 0.65, z + 1.2, act1Forest, i, 0.85);
});
putMush(pathX(20.2) - 3.0, 20.2, act1Forest, 0, 1.18); // Classic red spotted mushroom right in the opening frame!
putMush(pathX(19.0) - 1.9, 19.0, act1Forest, 4, 0.68);
putMush(pathX(16.8) + 2.9, 16.8, act1Forest, 1, 0.92);
putAnimal(pathX(14.5) - 2.6, 14.5, act1Forest, stumpPiece, STUMP_MAT, 0.98, 0.08);
putFence(pathX(12.2) + 3.0, 12.2, act1Forest, -0.22, 0.95);
putSnowHill(-13, 18, act1Forest, 0.95);
putSnowHill(13.5, 16, act1Forest, 0.95);

// ACT II — Chasing the Butterfly through Giant Alice Mushrooms + Foreshadowing Peeks + Giant Mushroom Archway! (z = 8 .. -18)
[[-5.0, 6.5], [5.2, 6.0], [-5.4, 0.5], [5.5, 0.0], [-5.2, -5.5], [5.4, -6.0], [-5.4, -12.0], [5.6, -12.5]].forEach(([dx, z], i) => {
  putPine(pathX(z) + dx, z, act2Forest, between(0.88, 1.1), i + 1);
  if (i % 2 === 1) putBush(pathX(z) + dx * 0.66, z + 1.3, act2Forest, i, 0.88);
});
putMush(pathX(5.8) - 3.2, 5.8, act2Forest, 0, 1.52);  // GIANT red spotted Alice mushroom!
putMush(pathX(4.2) - 1.9, 4.2, act2Forest, 2, 0.8);
// Subtle foreshadowing: a sly fox peeking near z = 2.5 and a fawn glancing from behind pines near z = -8!
putAnimal(pathX(2.5) + 3.6, 2.5, act2Forest, foxPiece, FOX_MAT, 0.85, -0.35);
putMush(pathX(-1.5) + 3.2, -1.5, act2Forest, 1, 1.25); // Warm glowing honey lantern mushroom
putMush(pathX(-4.8) - 3.1, -4.8, act2Forest, 3, 1.22); // Royal plum lantern mushroom
putAnimal(pathX(-7.2) - 3.8, -7.2, act2Forest, fawnPiece, FAWN_MAT, 0.88, 0.3);
putAnimal(pathX(-9.8) + 2.6, -9.8, act2Forest, stumpPiece, STUMP_MAT, 0.96, -0.1);
putMush(pathX(-12.2) - 3.0, -12.2, act2Forest, 2, 1.35); // Giant turquoise Alice mushroom
putFence(pathX(-13.8) + 3.1, -13.8, act2Forest, -0.2, 0.92);

// THE SECRET MUSHROOM & PINE ARCHWAY THRESHOLD at z = ARCH_Z (-18)!
putMush(pathX(ARCH_Z) - 3.8, ARCH_Z, act2Forest, 0, 1.88); // Mega left crimson archway mushroom!
putMush(pathX(ARCH_Z) + 3.8, ARCH_Z, act2Forest, 4, 1.85); // Mega right crimson archway mushroom!
putPine(pathX(ARCH_Z) - 5.8, ARCH_Z - 0.6, act2Forest, 1.15, 1);
putPine(pathX(ARCH_Z) + 5.8, ARCH_Z - 0.6, act2Forest, 1.15, 1);
H.lamp(pathX(ARCH_Z), 4.5, ARCH_Z - 3.2, 1.35, 18); // Golden glow beckoning through the mushroom archway!

// ACT III — Secret Warm Candlelit Cake World Perimeter (z = -24 .. -56)
[[-6.8, -28.0], [7.0, -28.2], [-7.4, -36.0], [7.6, -36.2], [-5.2, -48.5], [2.4, -50.2], [-2.0, -51.5], [-9.2, -45.5], [9.2, -45.5]].forEach(([dx, z], i) => {
  putPine(CLR_X + dx, z, cakeWorldDeco, between(0.92, 1.14), i + 1);
});
putCabin(CLR_X + 5.4, -46.8, -0.38, '#8b4c2d', C.berryDeep, cakeWorldDeco);
putMush(CLR_X - 5.8, -32.2, cakeWorldDeco, 0, 1.35);
putMush(CLR_X + 5.9, -32.0, cakeWorldDeco, 1, 1.2);
putMush(CLR_X - 5.5, -39.5, cakeWorldDeco, 2, 1.12);
putMush(CLR_X + 5.6, -39.2, cakeWorldDeco, 3, 1.15);
putMush(CLR_X - 4.2, -46.5, cakeWorldDeco, 4, 1.0);
putBush(CLR_X - 6.5, -35.8, cakeWorldDeco, 0, 0.95);
putBush(CLR_X + 6.5, -35.8, cakeWorldDeco, 1, 0.95);
putSnowHill(CLR_X - 13, -50, cakeWorldDeco, 1.15);
putSnowHill(CLR_X + 13, -51, cakeWorldDeco, 1.15);
putSnowHill(CLR_X, -57, cakeWorldDeco, 1.3);

// ACT IV — SURPRISE! All 4 Woodland Friends Pop Up Cleanly Inside the 9:16 Portrait Semicircle at t = 38.0 s!
putAnimal(CLR_X + 3.35, CAKE_Z + 4.3, surpriseFriends, catPartyPiece, CAT_MAT, 0.9, -0.24); // Tabby kitten on bench w/ party hat!
putAnimal(CLR_X - 3.45, CAKE_Z + 4.0, surpriseFriends, fawnPiece, FAWN_MAT, 0.9, 0.26);     // Spotted fawn w/ crimson bow!
putAnimal(CLR_X + 2.35, CAKE_Z + 6.4, surpriseFriends, foxPiece, FOX_MAT, 0.86, -0.3);      // Little red fox w/ wrapped gift!
putAnimal(CLR_X - 2.35, CAKE_Z + 6.2, surpriseFriends, rabbitPiece, RABBIT_MAT, 0.84, 0.24); // White Alice rabbit w/ gold star!

// ---- 9. Cute Rounded Birthday Greeting Cards: 「蘑菇，生日快乐」 & 「一切顺遂」 -----------------------------------
const paintCuteCard = (title, sub, accentCol, showMiniMush = false) => (P) => {
  const { box } = P, { x0, y0, w, h } = box;
  P.gradient('#fffcf5', '#f8e9cc', 0.08);
  P.felt(0.3);
  // Cute rounded double scalloped-feel storybook border
  P.layer((g) => {
    g.strokeStyle = accentCol; g.lineWidth = 0.095;
    g.beginPath(); g.roundRect(x0 + 0.18, y0 + 0.18, w - 0.36, h - 0.36, 0.32); g.stroke();
  }, accentCol, { lip: 0.3, shadow: 0.3 });
  P.layer((g) => {
    g.strokeStyle = C.gold; g.lineWidth = 0.05;
    g.beginPath(); g.roundRect(x0 + 0.33, y0 + 0.33, w - 0.66, h - 0.66, 0.24); g.stroke();
    // Playful golden stars & berry dots at the corners
    for (const [cx, cy] of [[x0 + 0.62, y0 + h - 0.56], [x0 + w - 0.62, y0 + h - 0.56], [x0 + 0.62, y0 + 0.56], [x0 + w - 0.62, y0 + 0.56]]) {
      g.fillStyle = C.goldHi; g.beginPath(); g.arc(cx, cy, 0.14, 0, Math.PI * 2); g.fill();
      g.fillStyle = accentCol; g.beginPath(); g.arc(cx, cy, 0.06, 0, Math.PI * 2); g.fill();
    }
    if (showMiniMush) {
      // Adorable mini red spotted mushroom charm right above the title!
      const mx = 0, my = y0 + h * 0.84;
      g.fillStyle = C.creamDeep; g.fillRect(mx - 0.06, my - 0.16, 0.12, 0.16);
      g.fillStyle = C.berryHi; g.beginPath(); g.arc(mx, my - 0.01, 0.18, 0, Math.PI); g.closePath(); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(mx - 0.06, my + 0.07, 0.036, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(mx + 0.06, my + 0.06, 0.032, 0, Math.PI * 2); g.fill();
    }
  }, C.gold, { lip: 0.3 });
  P.text(title, 0, y0 + h * (sub ? 0.56 : 0.54), {
    size: Math.min(0.78, w * 0.122), color: '#3b2024', font: CUTE_FONT, weight: 700,
  });
  if (sub) {
    P.text(sub, 0, y0 + h * 0.26, {
      size: Math.min(0.28, w * 0.05), color: '#8e3b46', font: CUTE_FONT, weight: 600,
    });
  }
};

greetings.push(H.popup(P2.shape.rect(8.6, 3.2), paintCuteCard('蘑菇，生日快乐', '森林小伙伴的秘密派对', C.berryHi, true), {
  x: CLR_X, z: CAKE_Z - 9.8, yaw: 0.015, res: 1.2,
}));
greetings.push(H.popup(P2.shape.rect(6.8, 2.85), paintCuteCard('一切顺遂', '', C.teal, false), {
  x: CLR_X, z: CAKE_Z - 14.0, yaw: -0.015, res: 1.2,
}));

// ---- 10. Paper Life: Snowflakes + Golden Wonderland Sparkles ------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 25, wind: [0.55, 0.3] });
life.fallers({ count: isPhone ? 18 : 28, cut: 'flake', colors: ['#ffffff', '#eaf3ff', '#fff4d6'], size: [0.14, 0.24], fall: [0.42, 0.8], sway: 0.55 });
life.motes({ count: isPhone ? 18 : 28, colors: [C.amberGlow, C.goldHi, '#86f2e8'], size: [0.055, 0.09], height: [0.5, 4.4], glow: 0.95 });
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

// ---- 11. 4-Act Choreography: Girl, Flapping Butterfly, Blooming Petals, Dynamic Mood & Camera ---------------------
let filmOn = false;

function girlState(t) {
  const s = filmOn ? Math.min(FILM, Math.max(0, t)) : 0;
  let z, x, y = 0, rock = 0;
  if (s < 12.5) {
    // Act I: Calm lonely stroll in winter snow (z = 24 -> 16), pausing playfully when the butterfly greets her at t=6..10s
    const u = smootherstep(0.6, 6.2, s) * 0.55 + smootherstep(9.2, 12.5, s) * 0.45;
    z = START_Z + (16.0 - START_Z) * u;
    x = pathX(z);
    const moving = (s > 0.6 && s < 6.4) || (s > 9.2 && s < 12.5);
    y = moving ? Math.abs(Math.sin(s * 5.2)) * 0.16 : Math.abs(Math.sin(s * 2.5)) * 0.04;
    rock = moving ? Math.sin(s * 5.2) * 0.05 : Math.sin(s * 2.4) * 0.025;
  } else if (s < 28.0) {
    // Act II: Joyful eager chase after the butterfly through giant mushrooms & archway (z = 16 -> CAKE_Z + 7.1)
    const u = smootherstep(12.5, 28.0, s);
    z = 16.0 + ((CAKE_Z + 7.1) - 16.0) * u;
    x = pathX(z);
    y = Math.abs(Math.sin(s * 7.6)) * 0.28;
    rock = Math.sin(s * 7.6) * 0.085;
  } else {
    // Act III & IV: Stops right at the front of the cake doily in awe, then hops with joy when her friends pop out!
    z = CAKE_Z + 7.1;
    x = CLR_X;
    const cheer = smootherstep(38.0, 39.0, s) * (1 - smootherstep(43.2, 45.0, s));
    y = cheer * Math.abs(Math.sin(s * 8.4)) * 0.36 + (1 - cheer) * Math.abs(Math.sin(s * 2.4)) * 0.05;
    rock = cheer * Math.sin(s * 8.4) * 0.09 + (1 - cheer) * Math.sin(s * 2.2) * 0.025;
  }
  return { x, y, z, rock };
}

function butterflyState(t) {
  const s = filmOn ? Math.min(FILM, Math.max(0, t)) : 0;
  const gs = girlState(s);
  let x, y, z, yaw = 0, flapHz = 26;
  if (!filmOn) {
    // Suspenseful Gate cover pose: hovering warmly right ahead of the little girl!
    x = pathX(START_Z - 2.4) + 1.05; y = 2.85; z = START_Z - 2.4; yaw = 0.5;
  } else if (s < 5.8) {
    // Fluttering gently in from upper-right foreground into her path
    const u = smootherstep(0, 5.8, s);
    x = gs.x + 2.4 * (1 - u) + Math.sin(s * 2.1) * 0.7;
    y = 4.2 * (1 - u) + 2.65 * u + Math.sin(s * 3.8) * 0.25;
    z = gs.z + 2.2 * (1 - u) - 2.4 * u;
    yaw = Math.cos(s * 2.1) * 0.6;
  } else if (s < 12.5) {
    // Dances playfully around her hat to beckon her forward!
    const a = (s - 5.8) * 1.45;
    x = gs.x + Math.sin(a) * 1.65;
    y = 2.95 + Math.sin(s * 3.5) * 0.35;
    z = gs.z - 1.6 - Math.cos(a) * 1.1;
    yaw = a + 0.5;
  } else if (s < 28.0) {
    // Leads her in an enchanting S-curve through the giant mushroom forest & archway!
    const u = smootherstep(12.5, 28.0, s);
    z = gs.z - 3.6 - Math.sin(u * Math.PI) * 1.2;
    x = pathX(z) + Math.sin(s * 2.4) * 1.35;
    y = 2.65 + Math.sin(s * 3.6) * 0.45 + smootherstep(24, 27.5, s) * 1.1;
    yaw = Math.atan2(Math.cos(s * 2.4) * 1.35, -2.5);
  } else if (s < 36.5) {
    // Spirals up around the blooming pistachio flower cake!
    const u = smootherstep(28.0, 36.5, s);
    const a = u * Math.PI * 2.4;
    const rad = 4.2 * (1 - u) + 0.2;
    x = CLR_X + Math.cos(a) * rad;
    z = CAKE_Z + Math.sin(a) * rad;
    y = 3.2 + u * 2.55 + Math.sin(s * 4.0) * 0.2;
    yaw = -a;
  } else {
    // Alights gently atop the cake crown, wings fluttering softly!
    x = CLR_X + 0.1; y = 5.45 + Math.sin(s * 2.2) * 0.08; z = CAKE_Z + 0.45;
    yaw = 0.25; flapHz = 10;
  }
  return { x, y, z, yaw, flapHz };
}

// Smooth color interpolation for Cool Winter Forest -> Warm Golden Candlelit Cake World!
const THREE = H.THREE;
const colKeyCool = new THREE.Color('#e8f1ff'), colKeyWarm = new THREE.Color('#ffebc8');
const colFillCool = new THREE.Color('#aac9ee'), colFillWarm = new THREE.Color('#f0c898');
const colHazeCool = new THREE.Color('#b4cce4'), colHazeWarm = new THREE.Color('#e8d2b2');
const colSkyCool = new THREE.Color('#c6dcf2'), colSkyWarm = new THREE.Color('#f0dcc0');
const tmpColor = new THREE.Color();

const cam = (t) => {
  const s = filmOn ? Math.min(FILM, Math.max(0, t)) : 0;
  const gs = girlState(s);
  const bs = butterflyState(s);
  const reveal = smootherstep(26.5, 33.5, s);   // Entering Cake World crane-up reveal!
  const party = smootherstep(37.5, 42.5, s);    // Slight pull-back to embrace all 4 popping friends!
  const finale = smootherstep(43.0, 49.0, s);   // Final settle onto Cake + Friends + Both Cute Cards!

  // Smooth camera target progression
  const forestTgtX = gs.x * 0.72 + bs.x * 0.28;
  const forestTgtZ = gs.z - 2.4;
  const tgtX = forestTgtX * (1 - reveal) + CLR_X * reveal;
  const tgtY = (1.85 * (1 - reveal) + 2.35 * reveal) * (1 - finale) + 2.15 * finale;
  const tgtZ = (forestTgtZ * (1 - reveal) + (CAKE_Z + 0.6) * reveal) * (1 - finale) + (CAKE_Z - 3.0) * finale;

  // Cinematic camera choreography: calm establishing -> intimate weaving chase -> crane-up reveal -> wide storybook finale
  const chaseWeave = smootherstep(12.5, 16.0, s) * (1 - reveal) * Math.sin(s * 0.42) * 0.24;
  const revealArc = Math.sin(reveal * Math.PI * 0.65) * 0.22 * (1 - finale);
  const azim = -0.14 + chaseWeave + revealArc;
  const dist = 28.0 - smootherstep(5.5, 13.0, s) * 3.8 + reveal * 4.5 + party * 3.8 + finale * 5.2;
  const pitchDeg = 45.0 - smootherstep(6.0, 14.0, s) * 5.0 + reveal * 3.5 - finale * 3.2;

  const bfPull = smootherstep(5.8, 7.6, s) * (1 - smootherstep(10.0, 12.2, s));
  const archPull = smootherstep(23.8, 25.8, s) * (1 - smootherstep(27.0, 29.0, s));
  const card1Pull = smootherstep(42.8, 44.8, s) * (1 - smootherstep(46.8, 49.0, s));

  let fx = gs.x, fy = 1.75, fz = gs.z - 0.8;
  if (reveal > 0.01) {
    fx = fx * (1 - reveal) + CLR_X * reveal;
    fy = fy * (1 - reveal) + 2.4 * reveal;
    fz = fz * (1 - reveal) + CAKE_Z * reveal;
  }
  fx = fx * (1 - bfPull) + bs.x * bfPull;
  fz = fz * (1 - bfPull) + bs.z * bfPull;
  fz = fz * (1 - archPull) + (ARCH_Z - 3.5) * archPull;
  fz = fz * (1 - card1Pull) + (CAKE_Z - 9.8) * card1Pull;
  fz = fz * (1 - finale) + (CAKE_Z - 2.4) * finale;

  const focusBand = 0.30 + party * 0.12 + finale * 0.24;
  const maxBlur = 11.5 - party * 2.2 - finale * 4.5;

  return {
    tgt: [tgtX, tgtY, tgtZ], focus: [fx, fy, fz], focusBand, maxBlur,
    yaw: azim, dist, pitchDeg,
    pos: polarCameraPos({ target: [tgtX, tgtY, tgtZ], azim, pitchDeg, dist, time: s, drift: 0.055 }),
  };
};

const continuity = checkContinuity(cam, { duration: FILM, fps: 30, maxPosStep: 2.2, maxDistStep: 2.0 });
if (!continuity.ok) console.warn('camera path', continuity.issues);

H.setCameraController((t, dt, ctx) => {
  const s = filmOn ? Math.min(FILM, Math.max(0, t)) : 0;
  // 1) Update Little Girl
  const gs = girlState(t);
  girlH.group.position.set(gs.x, 0.03 + gs.y, gs.z);
  girlHop.rotation.z = gs.rock;

  // 2) Update 3D Hinged Flapping Butterfly
  const bs = butterflyState(t);
  butterflyRig.position.set(bs.x, bs.y, bs.z);
  butterflyRig.rotation.y = bs.yaw;
  const flap = Math.sin((filmOn ? t : performance.now() * 0.001) * bs.flapHz) * 0.85;
  rightWingPivot.rotation.z = 0.22 + flap;
  leftWingPivot.rotation.z = -(0.22 + flap);

  // 3) Keep pedestal & cake heart hidden until Act III reveal (zero flat net clutter before t=27.9 s!), then bloom the 8 green petals!
  pedestalNode.visible = s >= 27.9;
  cakeHeartNode.visible = s >= 29.1;
  for (const { pivot, idx } of petalPivots) {
    const startT = 29.4 + idx * 0.15;
    const p = smootherstep(startT, startT + 1.15, s);
    if (p <= 0.001) {
      pivot.scale.setScalar(0.001);
    } else {
      const spring = p + Math.sin(p * Math.PI) * 0.08;
      pivot.scale.setScalar(Math.min(1.06, spring));
      pivot.rotation.x = -0.28 + p * 0.72; // lush open green lotus-flower cake bloom!
    }
  }

  // 4) Smoothly warm lighting & atmosphere from Cool Winter Forest -> Candlelit Cake World!
  const warm = smootherstep(24.0, 31.5, s);
  if (ctx.lights?.key) {
    ctx.lights.key.color.copy(colKeyCool).lerp(colKeyWarm, warm);
    ctx.lights.key.intensity = 2.2 + warm * 0.35;
  }
  if (ctx.lights?.fill) ctx.lights.fill.color.copy(colFillCool).lerp(colFillWarm, warm);
  if (ctx.lights?.hemi) ctx.lights.hemi.color.copy(colSkyCool).lerp(colSkyWarm, warm);
  tmpColor.copy(colHazeCool).lerp(colHazeWarm, warm);
  if (H.scene.background && H.scene.background.isColor) H.scene.background.copy(tmpColor);
  ctx.post.o.haze = '#' + tmpColor.getHexString();
  ctx.post.o.saturation = 1.14 + warm * 0.12;
  ctx.post.o.exposure = 1.0 + warm * 0.04;

  // 5) Camera & Dynamic Eye-Guiding DOF
  const c = cam(t);
  ctx.target.set(...c.tgt);
  ctx.camera.position.set(...c.pos);
  ctx.camera.lookAt(ctx.target);
  ctx.setFocus(c.focus[0], c.focus[1], c.focus[2]);
  ctx.post.o.focusBand = c.focusBand;
  ctx.post.o.maxBlur = c.maxBlur;
  if (ctx.shadowAt.distanceTo(ctx.target) > 1.5) {
    ctx.shadowAt.copy(ctx.target);
    ctx.fitShadow(ctx.lights, ctx.target);
  }
});

// ---- 12. Choreographed 4-Act Paper Reveals ------------------------------------------------------------------------
const rise = (handles, gap = 0.055) => handles.forEach((h, i) => H.fold(h, true, i * gap));
const player = new FeltPianoPlayer(SCORE);
const replayEl = document.getElementById('replay');

// Act I forest & girl stand immediately; Act II rises as she chases the butterfly; Act III blooms the cake; Act IV springs the friends & cards!
H.cue(0.05, () => {
  girlH.reset(1);
  act1Forest.forEach((h) => h.reset(1));
});
H.cue(8.5, () => { if (filmOn) rise(act2Forest, 0.045); });
H.cue(23.0, () => { if (filmOn) rise(cakeWorldDeco, 0.045); });
H.cue(28.0, () => { if (filmOn) { rise(cakePedestalAct, 0.08); player.chime([65, 69, 72, 77, 81, 84], { vel: 0.11, step: 0.07 }); } });
H.cue(29.2, () => { if (filmOn) rise(cakeHeartAct, 0.1); });
H.cue(31.8, () => { if (filmOn) { rise(cakeCrownAct, 0.06); player.chime([69, 72, 77, 81, 84], { vel: 0.11, step: 0.065 }); } });
H.cue(38.0, () => { if (filmOn) { rise(surpriseFriends, 0.12); player.chime([69, 72, 77, 81, 84], { vel: 0.12, step: 0.065 }); } });
H.cue(43.2, () => { if (filmOn) { H.fold(greetings[0], true); player.chime([72, 77, 81, 84], { vel: 0.11, step: 0.075 }); } });
H.cue(47.0, () => { if (filmOn) { H.fold(greetings[1], true); player.chime([72, 77, 81, 84, 89], { vel: 0.12, step: 0.08 }); } });
H.cue(53.8, () => { if (filmOn) replayEl.hidden = false; });

H.setMusicRenderer((sec, sr, from) => renderScoreOffline(SCORE, sec, { sampleRate: sr, from }));

// ---- 13. Suspenseful Start Gate (Choice 1A: Forest + Girl + Butterfly!) & Replay ----------------------------------
let started = false;
const loadEl = document.getElementById('load');
const gateEl = document.getElementById('gate');

function beginFilm() {
  if (started) return;
  started = true;
  filmOn = true;
  gateEl.hidden = true;
  replayEl.hidden = true;
  player.unlock();
  player.start();
  if (window.__papercraft?.restart) window.__papercraft.restart();
}

function replayFilm() {
  replayEl.hidden = true;
  filmOn = true;
  player.stop();
  player.unlock();
  player.start();
  if (window.__papercraft?.restart) window.__papercraft.restart();
}

gateEl.addEventListener('pointerdown', (e) => { e.preventDefault(); beginFilm(); });
replayEl.addEventListener('pointerdown', (e) => { e.preventDefault(); replayFilm(); });
addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') beginFilm(); });

const startHarness = H.start.bind(H);
H.start = () => {
  startHarness();
  loadEl.hidden = true;
};

const Q = new URLSearchParams(location.search);
loadEl.hidden = true;
H.start();
// Pre-open ONLY the quiet winter forest + little girl behind the gate so Cake World & Friends remain a complete surprise!
girlH.reset(1);
act1Forest.forEach((h) => h.reset(1));
if (Q.has('play') || Q.has('capture')) {
  beginFilm();
} else {
  gateEl.hidden = false;
}
window.__egift = { beginFilm, replayFilm, film: FILM, cam, girlState, butterflyState };
