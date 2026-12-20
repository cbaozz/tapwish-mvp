// Paper spec
// BRIEF 55 s 4-act Hollywood papercraft short film:
//   Act I  (0-13 s)  Quiet winter pine forest — back-facing little girl with hat & overflowing wicker basket meets a glowing 3D butterfly
//   Act II (13-27 s) Chasing the butterfly through giant 3D crossed Alice mushrooms (pine-forest-close.jpg) & snowy woods to a giant mushroom archway
//   Act III(27-38 s) Warm candlelit Cake World reveal — ornate pedestal rises, 8 plump pistachio-green petals bloom outward one by one (her real cake!),
//                    crowned with braided cream wreath, ivory 5-petal flowers, gold stars & pearls
//   Act IV (38-55 s) Surprise birthday party — tabby kitten (party hat), spotted fawn (red bow), red fox (gift), white rabbit (star) pop up around the cake,
//                    tender felt-piano Happy Birthday variation, cute rounded cards 「蘑菇，生日快乐」 & 「一切顺遂」
// STOCK warm ivory cardstock #f5f2eb; 60 FPS phone-first shared templates & soft dynamic DOF eye-guiding
import { village } from './village.js?v=5';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, prismFold, boxFold } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { checkContinuity, smootherstep } from 'papercraft/lib/paper-motion.js';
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

// Base mood starts as soft mossy woodland meadow (matching reference); calibrated to xikhar/papercraft matte paper & macro tilt-shift lens!
const MOODS = {
  winterForest: {
    key: '#fff4de', ki: 2.05, dir: [-0.74, 0.94, 0.54],
    fill: '#bdd3b6', fi: 0.88,
    sky: '#cadbc5', skyG: '#677f62', si: 0.72,
    leak: '#5d7054', wrap: 0.34, glow: 1.25, lamp: 4.4,
    post: {
      exposure: 0.89, contrast: 1.15, saturation: 0.96, greenDesat: 0.04,
      tint: [1.01, 0.995, 0.98],
      haze: '#c4d3be', hazeStart: 32, hazeEnd: 96, hazeAmount: 0.4,
      shadowTint: '#46583e', shadowLift: 0.025,
      vignette: 0.11, vignetteColor: '#243021',
      ao: 0.0, edgeLine: 0.25, edgeLineColor: '#2b2019',
    },
  },
};

const isPhone = Math.min(innerWidth, innerHeight) < 520;
const H = createHarness({
  ground: '#8ea883', stock: '#f3efe4',
  bounds: { x0: -52, x1: 52, z0: -68, z1: 44 },
  view: { pitch: 45, dist: 28, target: [0, 1.9, START_Z - 1.5], fov: 26 },
  autoOpen: false, roam: true, crossTurn: 40, rotate: false,
  subject: [0, START_Z], focus: [0, 1.8, START_Z - 1.0],
  mood: 'winterForest', moods: MOODS,
  light: { key: '#fff4de', fill: '#bdd3b6', leak: '#5d7054', shadowExtent: 34 },
  lens: { taps: isPhone ? 6 : 8, maxBlur: 6.2, focusBand: 0.36, ramp: 0.28, ao: 0.0, sharpen: 0.36 },
});

const rnd = P2.rng(1225);
const between = (a, b) => a + rnd() * (b - a);
const D = P2.draw2;
const ngon = (n, r) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [Math.cos(a) * r, Math.sin(a) * r];
});

// ---- 1. Painterly Mossy Woodland Meadow (reference-matched!) -> Subtle Trail -> Candlelit Cake & Snow Village -----
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, band, ribbon, drifts }) => {
  // Soft watercolor mossy-sage meadow floor just like the reference woodland image!
  washes(['#8fa983', '#9bb48f', '#829c77', '#a7be98', '#8aa47e']);
  // Soft mottled mossy meadow glades & gentle grass washes along the forest stretch (z: +38 .. -20)
  for (let z = -18; z <= 36; z += 9) {
    const cx = pathX(z) + (z % 18 === 0 ? -7.5 : 7.5);
    const bank = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, w = 1 + 0.14 * Math.sin(a * 3 + z);
      bank.push([cx + Math.cos(a) * 8.6 * w, z + Math.sin(a) * 5.2 * w]);
    }
    torn(bank, 'rgba(170, 194, 152, 0.36)', 'rgba(218, 232, 202, 0.28)');
  }
  // Deeper velvety moss patches tucked beneath mushroom & pine groves
  for (const [mx, mz, rad] of [[-5, 16, 5.0], [5.2, 6, 5.2], [-5.2, -5, 5.5], [5.0, -14, 5.2]]) {
    const p = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2, w = 1 + 0.15 * Math.sin(a * 4 + mz);
      p.push([pathX(mz) + mx + Math.cos(a) * rad * w, mz + Math.sin(a) * rad * 0.78 * w]);
    }
    torn(p, 'rgba(104, 134, 92, 0.32)', 'rgba(166, 190, 148, 0.24)');
  }
  // Delicate pale cream woodland wildflower & clover specks scattered softly across the meadow (reference detail!)
  g.save();
  for (let i = 0; i < 520; i++) {
    const wx = -26 + r() * 52, wz = -20 + r() * 58;
    g.fillStyle = i % 3 === 0 ? 'rgba(250, 248, 224, 0.45)' : 'rgba(196, 214, 174, 0.4)';
    g.beginPath();
    g.arc(X(wx), Z(wz), (0.06 + r() * 0.08) * ppu, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  // Whisper-soft faded forest trail (no hard bright road — blends organically into the mossy woodland!)
  ribbon(pathX, 1.38, 'rgba(212, 220, 186, 0.22)', CAKE_Z + 4, START_Z + 8, 0.14);
  ribbon(pathX, 0.72, 'rgba(232, 234, 206, 0.18)', CAKE_Z + 4, START_Z + 8, 0.12);

  // Soft misty winter-snow transition into the far Christmas railway village (z < -42)
  const snowField = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2, w = 1 + 0.08 * Math.sin(a * 5);
    snowField.push([CLR_X + Math.cos(a) * 28 * w, -56 + Math.sin(a) * 18 * w]);
  }
  torn(snowField, '#e8f1fa', 'rgba(255, 255, 255, 0.92)');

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
butterflyRig.scale.setScalar(0.48);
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
  [-w * 0.1, 0], [w * 0.1, 0], [w * 0.09, h * 0.13],
  [w * 0.46, h * 0.15], [w * 0.21, h * 0.29], [w * 0.41, h * 0.31], [w * 0.19, h * 0.45],
  [w * 0.35, h * 0.47], [w * 0.16, h * 0.61], [w * 0.28, h * 0.63], [w * 0.12, h * 0.77],
  [w * 0.19, h * 0.79], [0, h],
  [-w * 0.19, h * 0.79], [-w * 0.12, h * 0.77], [-w * 0.28, h * 0.63], [-w * 0.16, h * 0.61],
  [-w * 0.35, h * 0.47], [-w * 0.19, h * 0.45], [-w * 0.41, h * 0.31], [-w * 0.21, h * 0.29],
  [-w * 0.46, h * 0.15], [-w * 0.09, h * 0.13],
];
// Woodcut-inked feathery moss/olive conifer spruce (directly matching the reference woodland pines!)
const paintWinterPine = (col, shimmer = false) => (P) => {
  const { box } = P, { w, h, y0 } = box;
  const hi = P2.shade(col, 0.22), lo = P2.shade(col, -0.32);
  P.gradient(hi, lo, 0.16); P.felt(0.46);
  // Warm sepia woodcut trunk with dark bark strokes
  P.layer((g) => {
    g.fillStyle = '#5c3119';
    g.fillRect(-w * 0.075, y0, w * 0.15, h * 0.165);
    g.strokeStyle = '#2d1509'; g.lineWidth = 0.03;
    g.beginPath(); g.moveTo(-w * 0.025, y0); g.lineTo(-w * 0.025, y0 + h * 0.15); g.moveTo(w * 0.03, y0); g.lineTo(w * 0.03, y0 + h * 0.15); g.stroke();
  }, '#5c3119', { lip: 0.4 });
  // Layered drooping bough tiers with lighter sunlit olive-sage upper needles & dark ink undersides
  P.layer((g) => {
    const tiers = [[0.16, 0.45], [0.32, 0.4], [0.48, 0.34], [0.64, 0.26], [0.79, 0.17]];
    for (const [yy, ww] of tiers) {
      // Sunlit upper mossy needle highlight
      g.fillStyle = P2.shade(col, 0.26);
      g.beginPath();
      g.moveTo(-w * ww * 0.92, y0 + h * (yy + 0.015));
      g.quadraticCurveTo(0, y0 + h * (yy + 0.115), w * ww * 0.92, y0 + h * (yy + 0.015));
      g.quadraticCurveTo(0, y0 + h * (yy + 0.055), -w * ww * 0.92, y0 + h * (yy + 0.015));
      g.closePath(); g.fill();
      // Deep woodcut shadow under drooping boughs + feathery needle strokes
      g.strokeStyle = 'rgba(18, 28, 14, 0.72)'; g.lineWidth = 0.042; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-w * ww, y0 + h * yy);
      g.quadraticCurveTo(-w * ww * 0.35, y0 + h * (yy + 0.06), 0, y0 + h * (yy + 0.085));
      g.quadraticCurveTo(w * ww * 0.35, y0 + h * (yy + 0.06), w * ww, y0 + h * yy);
      g.stroke();
      g.lineWidth = 0.024;
      for (let k = -3; k <= 3; k++) {
        const bx = (k / 3.5) * w * ww * 0.82;
        g.beginPath(); g.moveTo(bx * 0.65, y0 + h * (yy + 0.075)); g.lineTo(bx, y0 + h * (yy + 0.008)); g.stroke();
      }
    }
  }, lo, { lip: 0.22 });
  // Delicate frost-kissed highlight on upper spire tips (subtle, letting the woodcut foliage shine!)
  P.layer((g) => {
    g.fillStyle = 'rgba(245, 250, 236, 0.72)';
    for (const [yy, ww] of [[0.84, 0.11], [0.68, 0.15]]) {
      g.beginPath(); g.ellipse(0, y0 + h * (yy + 0.03), w * ww * 0.72, h * 0.02, 0, 0, Math.PI * 2); g.fill();
    }
  }, '#f4f8ec', { lip: 0.35 });
  if (shimmer) {
    const orbs = [
      [-0.22, 0.22, C.goldHi], [0.2, 0.24, C.berryHi], [-0.15, 0.4, C.berryHi],
      [0.16, 0.42, C.goldHi], [-0.1, 0.58, C.goldHi], [0.1, 0.6, C.berryHi], [0, 0.86, C.goldHi],
    ];
    P.layer((g) => { for (const [ox, oy, oc] of orbs) { g.fillStyle = oc; g.beginPath(); g.arc(ox * w, y0 + oy * h, w * 0.028, 0, Math.PI * 2); g.fill(); } }, C.goldHi, { lip: 0.35 });
    P.glow((g) => { g.fillStyle = '#fff'; for (const [ox, oy] of orbs) { g.beginPath(); g.arc(ox * w, y0 + oy * h, w * 0.018, 0, Math.PI * 2); g.fill(); } });
  }
  P.innerShade(C.ink, { alpha: 0.34, blurPx: 5 });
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
  g.fillStyle = '#e22038'; D.ell(g, 0.86, 1.46, 0.18, 0.15); D.ell(g, 0.5, 1.46, 0.18, 0.15);
  D.rect(g, .58, 1.17, .1, .28); D.rect(g, .73, 1.19, .1, .26);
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
  g.fillStyle = '#ffbf25'; g.beginPath();
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5, r=j%2?.105:.23;
    g.lineTo(.58+r*Math.sin(a),.94+r*Math.cos(a));
  }
  g.closePath(); g.fill(); ink(.025); g.stroke();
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
// Layered sage/meadow woodcut bush with golden marigold woodland blossoms (matching the fence-side bush in reference!)
const paintSnowBush = (col) => (P) => {
  const { box } = P, { w, h, y0 } = box;
  P.gradient(P2.shade(col, 0.24), P2.shade(col, -0.24), 0.16); P.felt(0.45);
  // Layered scalloped interior foliage lobes & hand-inked leaf veins
  P.layer((g) => {
    g.fillStyle = P2.shade(col, 0.34);
    for (const [lx, ly, rx, ry] of [[-0.24, 0.56, 0.2, 0.22], [0.24, 0.54, 0.2, 0.22], [0, 0.66, 0.24, 0.24]]) {
      g.beginPath(); g.ellipse(lx * w, y0 + ly * h, rx * w, ry * h, 0, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(24, 38, 18, 0.52)'; g.lineWidth = 0.032;
    for (const [lx, ly, rx, ry] of [[-0.26, 0.5, 0.22, 0.2], [0.26, 0.48, 0.22, 0.2], [0, 0.6, 0.26, 0.22]]) {
      g.beginPath(); g.arc(lx * w, y0 + ly * h, rx * w * 0.7, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
    }
  }, col, { lip: 0.25 });
  // Clusters of warm golden-marigold tiny woodland blossoms
  P.layer((g) => {
    const blooms = [[-0.28, 0.42], [-0.15, 0.54], [-0.04, 0.46], [0.08, 0.58], [0.2, 0.46], [0.3, 0.38], [-0.22, 0.32], [0.14, 0.35]];
    for (const [bx, by] of blooms) {
      g.fillStyle = '#f2be3c';
      g.beginPath(); g.arc(bx * w, y0 + by * h, w * 0.038, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff5cc';
      g.beginPath(); g.arc(bx * w, y0 + by * h, w * 0.017, 0, Math.PI * 2); g.fill();
    }
  }, '#f2be3c', { lip: 0.35 });
  P.innerShade(C.ink, { alpha: 0.32, blurPx: 5 });
};

// Hand-painted woodcut leafy deciduous trees (directly modeled on the central golden-olive & berry-green trees in reference!)
function roundTreeOutline(h, w) {
  const pts = [[-w * 0.085, 0], [w * 0.085, 0], [w * 0.065, h * 0.34]];
  const cy = h * 0.64, rx = w * 0.49, ry = h * 0.35;
  for (let i = 0; i <= 26; i++) {
    const a = -0.35 * Math.PI + (i / 26) * 1.7 * Math.PI;
    const lobe = 1 + 0.095 * Math.sin(i * 1.85);
    pts.push([Math.cos(a) * rx * lobe, cy + Math.sin(a) * ry * lobe]);
  }
  pts.push([-w * 0.065, h * 0.34]);
  return pts;
}
const paintWinterBirch = ({ foliageHi, foliageLo, leafCols, berries = null }) => (P) => {
  const { box } = P, { w, h, y0 } = box;
  P.gradient(foliageHi, foliageLo, 0.16); P.felt(0.48);
  // Warm woodcut trunk branching visibly into forked brown limbs right up inside the canopy!
  P.layer((g) => {
    g.fillStyle = '#5e321a';
    g.beginPath();
    g.moveTo(-w * 0.085, y0); g.lineTo(w * 0.085, y0); g.lineTo(w * 0.045, y0 + h * 0.56); g.lineTo(-w * 0.045, y0 + h * 0.56);
    g.closePath(); g.fill();
    g.strokeStyle = '#5c3118'; g.lineWidth = Math.max(0.05, w * 0.028); g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, y0 + h * 0.42); g.quadraticCurveTo(-w * 0.12, y0 + h * 0.55, -w * 0.28, y0 + h * 0.68);
    g.moveTo(0, y0 + h * 0.44); g.quadraticCurveTo(w * 0.12, y0 + h * 0.56, w * 0.26, y0 + h * 0.68);
    g.moveTo(0, y0 + h * 0.48); g.lineTo(0, y0 + h * 0.8);
    g.moveTo(-w * 0.14, y0 + h * 0.56); g.lineTo(-w * 0.22, y0 + h * 0.78);
    g.moveTo(w * 0.14, y0 + h * 0.57); g.lineTo(w * 0.18, y0 + h * 0.79);
    g.stroke();
    g.strokeStyle = '#2d160b'; g.lineWidth = Math.max(0.022, w * 0.01);
    g.beginPath(); g.moveTo(-w * 0.03, y0); g.lineTo(-w * 0.02, y0 + h * 0.52); g.stroke();
  }, '#5e321a', { lip: 0.4 });
  // Individual hand-painted oval autumn/woodland leaves scattered across the branches (reference signature!)
  P.layer((g) => {
    const leaves = [
      [-0.28, 0.62, -0.4], [-0.34, 0.72, -0.7], [-0.2, 0.76, -0.2], [-0.12, 0.86, 0.1],
      [0.02, 0.88, 0.0], [0.16, 0.84, 0.3], [0.28, 0.74, 0.6], [0.34, 0.62, 0.4],
      [-0.24, 0.5, -0.5], [-0.1, 0.6, -0.3], [0.12, 0.62, 0.35], [0.24, 0.5, 0.55],
      [0.0, 0.72, 0.15], [-0.14, 0.7, -0.25], [0.16, 0.72, 0.28], [-0.04, 0.54, -0.1],
    ];
    leaves.forEach(([lx, ly, rot], idx) => {
      g.save();
      g.translate(lx * w, y0 + ly * h);
      g.rotate(rot);
      g.fillStyle = leafCols[idx % leafCols.length];
      g.beginPath(); g.ellipse(0, 0, w * 0.068, h * 0.032, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(32, 22, 12, 0.55)'; g.lineWidth = 0.022; g.stroke();
      g.restore();
    });
    if (berries) {
      g.fillStyle = berries;
      for (const [bx, by] of [[-0.22, 0.68], [-0.08, 0.78], [0.18, 0.76], [0.28, 0.58], [0.04, 0.64], [-0.16, 0.54]]) {
        g.beginPath(); g.arc(bx * w, y0 + by * h, w * 0.028, 0, Math.PI * 2); g.fill();
      }
    }
  }, foliageHi, { lip: 0.3 });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 });
};

// Olive-Moss Radiating Woodland Fern Clump (directly matching the foreground ferns in reference!)
const fernPiece = P2.drawnPiece((g) => {
  const ink = (lw = 0.028) => { g.strokeStyle = '#252e16'; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; };
  const fronds = [
    [-0.98, 0.96, -0.6, 0.68, '#53672a'],
    [1.0, 0.94, 0.6, 0.66, '#4d6127'],
    [-0.66, 1.44, -0.34, 0.92, '#6d8237'],
    [0.68, 1.42, 0.36, 0.9, '#657a33'],
    [-0.24, 1.72, -0.1, 1.04, '#849844'],
    [0.26, 1.68, 0.12, 1.02, '#7a8f3e'],
    [0.0, 1.86, 0.02, 1.12, '#98ab52'],
  ];
  g.fillStyle = '#3b4d20'; D.ell(g, 0, 0.15, 0.55, 0.17);
  for (const [tx, ty, cx, cy, col] of fronds) {
    const steps = 6;
    for (let s = 1; s <= steps; s++) {
      const u = s / steps, mu = 1 - u;
      const px = 2 * mu * u * cx + u * u * tx;
      const py = 0.08 * mu * mu + 2 * mu * u * cy + u * u * ty;
      const dx = 2 * mu * cx + 2 * u * (tx - cx);
      const dy = 2 * mu * (cy - 0.08) + 2 * u * (ty - cy);
      const ang = Math.atan2(dy, dx);
      const leafLen = (0.35 - u * 0.18) * (s === steps ? 0.65 : 1);
      const leafW = 0.115 - u * 0.04;
      g.fillStyle = u > 0.78 ? '#b5c46c' : col;
      for (const side of [-1, 1]) {
        g.save();
        g.translate(px, py);
        g.rotate(ang + side * 1.05);
        g.beginPath(); g.ellipse(leafLen * 0.45, 0, leafLen * 0.62, leafW, 0, 0, Math.PI * 2); g.fill();
        ink(0.022); g.stroke();
        g.restore();
      }
    }
    g.strokeStyle = '#2d3b19'; g.lineWidth = 0.04;
    g.beginPath(); g.moveTo(0, 0.06); g.quadraticCurveTo(cx, cy, tx, ty); g.stroke();
  }
}, { w: 2.45, h: 2.15, res: 76, name: 'woodland-fern' });

// White Starry Woodland Flower Bush (directly matching the white flower bush right below the cat bench in reference!)
const blossomPiece = P2.drawnPiece((g) => {
  const ink = (lw = 0.028) => { g.strokeStyle = '#22311b'; g.lineWidth = lw; g.lineJoin = 'round'; };
  // Wide lush layered sage-green & forest-green rounded foliage cluster
  for (const [lx, ly, rx, ry, rot, col] of [
    [-0.74, 0.36, 0.48, 0.24, 0.28, '#3b5d35'],
    [0.74, 0.36, 0.48, 0.24, -0.28, '#3d6137'],
    [-0.42, 0.62, 0.46, 0.28, 0.56, '#4f7644'],
    [0.44, 0.62, 0.46, 0.28, -0.56, '#4b7141'],
    [0.0, 0.72, 0.54, 0.36, 0, '#628a53'],
    [-0.18, 0.42, 0.5, 0.3, 0.12, '#537b47'],
    [0.2, 0.42, 0.5, 0.3, -0.12, '#537b47'],
  ]) {
    g.save(); g.translate(lx, ly); g.rotate(rot);
    g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill(); ink(0.026); g.stroke();
    g.restore();
  }
  // 4 Crisp creamy-white 5-petal pointed star blossoms with warm golden centers!
  for (const [fx, fy, r] of [[-0.56, 0.68, 0.26], [0.54, 0.64, 0.25], [-0.08, 0.96, 0.3], [0.22, 0.48, 0.23]]) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      g.fillStyle = '#fff9ea';
      g.beginPath(); g.ellipse(fx + Math.cos(a) * r * 0.62, fy + Math.sin(a) * r * 0.62, r * 0.46, r * 0.26, a, 0, Math.PI * 2); g.fill();
      ink(0.022); g.stroke();
    }
    g.fillStyle = '#eab840'; g.beginPath(); g.arc(fx, fy, r * 0.26, 0, Math.PI * 2); g.fill(); ink(0.02); g.stroke();
  }
}, { w: 2.55, h: 1.65, res: 76, name: 'star-flower-bush' });

// Moss-Draped Fallen Woodland Log & Grass Tuft (directly matching the mossy logs on the right/left of reference!)
const hollyPiece = P2.drawnPiece((g) => {
  const ink = (lw = 0.03) => { g.strokeStyle = '#261a10'; g.lineWidth = lw; g.lineJoin = 'round'; };
  // Dark woodland grass blades peeking behind the log
  for (const [gx, gy, gh, tilt] of [[-0.88, 0.12, 0.72, -0.35], [-0.66, 0.12, 0.85, -0.15], [0.68, 0.12, 0.82, 0.2], [0.92, 0.12, 0.68, 0.38]]) {
    g.fillStyle = '#3b5c34';
    g.beginPath(); g.moveTo(gx - 0.12, gy); g.quadraticCurveTo(gx + tilt * 0.5, gy + gh * 0.6, gx + tilt, gy + gh); g.lineTo(gx + 0.12, gy); g.closePath(); g.fill(); ink(0.024); g.stroke();
  }
  // Warm sepia woodcut fallen log body + ringed cut end
  g.fillStyle = '#7c4522';
  D.rect(g, -0.92, 0.04, 1.84, 0.68, 0.22); ink(0.032); g.strokeRect(-0.92, 0.04, 1.84, 0.68);
  g.strokeStyle = '#472510'; g.lineWidth = 0.028;
  for (const by of [0.22, 0.42]) { g.beginPath(); g.moveTo(-0.78, by); g.lineTo(0.62, by + 0.03); g.stroke(); }
  g.fillStyle = '#e4c995'; D.ell(g, 0.82, 0.38, 0.2, 0.34); ink(0.03); g.beginPath(); g.ellipse(0.82, 0.38, 0.2, 0.34, 0, 0, Math.PI * 2); g.stroke();
  // Lush olive-moss scalloped blanket draped along the top of the log!
  g.fillStyle = '#8aa146';
  for (const [mx, my, rx, ry] of [[-0.52, 0.68, 0.34, 0.22], [-0.1, 0.72, 0.38, 0.24], [0.34, 0.66, 0.32, 0.2]]) {
    D.ell(g, mx, my, rx, ry); ink(0.026); g.beginPath(); g.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2); g.stroke();
  }
  // Cute tiny orange-red woodcut mushroom duo sprouting beside the moss!
  for (const [mx, mh, mr] of [[-0.56, 0.56, 0.24], [-0.26, 0.4, 0.17]]) {
    g.fillStyle = C.cream; D.rect(g, mx - mr * 0.25, 0.62, mr * 0.5, mh * 0.65, 0.03);
    g.fillStyle = '#d9542b'; g.beginPath(); g.arc(mx, 0.62 + mh * 0.6, mr, 0, Math.PI); g.closePath(); g.fill(); ink(0.026); g.stroke();
    g.fillStyle = '#fff5dc'; D.ell(g, mx - mr * 0.3, 0.62 + mh * 0.6 + mr * 0.45, mr * 0.18, mr * 0.14); D.ell(g, mx + mr * 0.28, 0.62 + mh * 0.6 + mr * 0.5, mr * 0.16, mr * 0.12);
  }
}, { w: 2.6, h: 1.55, res: 76, name: 'mossy-log' });

// Single-Plane Woodcut Orange-Ochre Spotted Mushroom Cluster (matching the twin/triple mushrooms below the cat bench!)
const mushClusterPiece = P2.drawnPiece((g) => {
  const ink = (lw = 0.032) => { g.strokeStyle = '#2a1a10'; g.lineWidth = lw; g.lineJoin = 'round'; };
  // Grassy moss base tuft connecting all 3 mushrooms into one clean flat die-cut silhouette
  g.fillStyle = '#4e6c32'; D.ell(g, 0, 0.24, 0.86, 0.2); ink(0.026); g.beginPath(); g.ellipse(0, 0.24, 0.86, 0.2, 0, 0, Math.PI * 2); g.stroke();
  for (const [mx, mh, mr, capCol] of [[-0.42, 1.38, 0.58, '#d4662a'], [0.46, 0.98, 0.44, '#c9452c'], [0.08, 0.72, 0.32, '#e28836']]) {
    g.fillStyle = '#f0dbb2';
    D.rect(g, mx - mr * 0.28, 0.1, mr * 0.56, mh * 0.72, 0.08);
    ink(0.028); g.strokeRect(mx - mr * 0.28, 0.1, mr * 0.56, mh * 0.72);
    g.fillStyle = '#d4b47e'; D.ell(g, mx, 0.1 + mh * 0.68, mr * 0.94, mr * 0.24);
    g.fillStyle = capCol;
    g.beginPath(); g.arc(mx, 0.1 + mh * 0.68, mr, 0, Math.PI); g.closePath(); g.fill(); ink(0.03); g.stroke();
    g.fillStyle = '#fff5dc';
    D.ell(g, mx - mr * 0.42, 0.1 + mh * 0.68 + mr * 0.42, mr * 0.17, mr * 0.13);
    D.ell(g, mx + mr * 0.34, 0.1 + mh * 0.68 + mr * 0.48, mr * 0.16, mr * 0.12);
    D.ell(g, mx, 0.1 + mh * 0.68 + mr * 0.7, mr * 0.14, mr * 0.11);
  }
}, { w: 2.75, h: 2.35, res: 76, name: 'mush-cluster' });

// Shared printed templates — mix of 3D crossed hero pieces AND crisp single-plane flat cutouts!
const PINE_PTS = tallPineOutline(8.6, 3.25);
const SHORT_PINE_PTS = tallPineOutline(5.5, 2.85);
const PINE_MATS = [
  H.printed(PINE_PTS, paintWinterPine('#3f5d30', true), { res: 0.85, cross: true }),
  H.printed(PINE_PTS, paintWinterPine('#4e6f35', false), { res: 0.85, cross: true }),
  H.printed(PINE_PTS, paintWinterPine('#2e4928', true), { res: 0.85, cross: true }),
];
const PINE_FLAT_MATS = [
  H.printed(PINE_PTS, paintWinterPine('#456532', false), { res: 0.85 }),
  H.printed(PINE_PTS, paintWinterPine('#35512a', true), { res: 0.85 }),
];
const SHORT_PINE_MATS = [
  H.printed(SHORT_PINE_PTS, paintWinterPine('#4e6f35', true), { res: 0.85, cross: true }),
  H.printed(SHORT_PINE_PTS, paintWinterPine('#39562d', false), { res: 0.85 }),
];
const BIRCH_PTS = roundTreeOutline(6.8, 4.15);
const BIRCH_MATS = [
  H.printed(BIRCH_PTS, paintWinterBirch({ foliageHi: '#d4be52', foliageLo: '#8c9237', leafCols: ['#c86b2c', '#e6b83e', '#768d34', '#b84f29'] }), { res: 0.85, cross: true }),
  H.printed(BIRCH_PTS, paintWinterBirch({ foliageHi: '#6c9547', foliageLo: '#3a5d2c', leafCols: ['#537c36', '#88ad4c', '#40662e'], berries: '#d9442c' }), { res: 0.85, cross: true }),
  H.printed(BIRCH_PTS, paintWinterBirch({ foliageHi: '#c8a649', foliageLo: '#7c6e2f', leafCols: ['#bd5a2b', '#dfa93a', '#6d8234'] }), { res: 0.85 }),
];
const GIANT_MUSH_PTS = giantMushPts(3.2, 3.15, 0.48);
const BELL_MUSH_PTS = giantMushPts(2.6, 3.4, 0.52);
// Hero mushrooms keep 3D cross; medium & secondary mushrooms use clean single-plane flat cutouts!
const MUSH_MATS = [
  { pts: GIANT_MUSH_PTS, cross: true, mat: H.printed(GIANT_MUSH_PTS, paintAliceMush({ cap: C.berry, capHi: '#ea5246', spots: C.cream, stemH: 0.48, snowTip: false }), { res: 0.9, cross: true }) },
  { pts: BELL_MUSH_PTS, cross: false, lantern: true, mat: H.printed(BELL_MUSH_PTS, paintAliceMush({ cap: C.amber, capHi: '#f8b24c', spots: '#fff4d4', stemH: 0.52, snowTip: false, lantern: true }), { res: 0.9 }) },
  { pts: GIANT_MUSH_PTS, cross: false, mat: H.printed(GIANT_MUSH_PTS, paintAliceMush({ cap: '#c9432b', capHi: '#e6633c', spots: '#fff6de', stemH: 0.48, snowTip: false }), { res: 0.9 }) },
  { pts: BELL_MUSH_PTS, cross: true, lantern: true, mat: H.printed(BELL_MUSH_PTS, paintAliceMush({ cap: C.plum, capHi: '#c46bbb', spots: C.cream, stemH: 0.52, snowTip: false, lantern: true }), { res: 0.9, cross: true }) },
  { pts: GIANT_MUSH_PTS, cross: false, mat: H.printed(GIANT_MUSH_PTS, paintAliceMush({ cap: C.teal, capHi: '#42bbb5', spots: C.goldHi, stemH: 0.48, snowTip: false }), { res: 0.9 }) },
];
const MUSH_CLUSTER_MAT = H.printed(mushClusterPiece[0], mushClusterPiece[1], { res: 0.92 });
const BUSH_MATS = [H.printed(snowBushPts, paintSnowBush('#4d7743'), { res: 0.85 }), H.printed(snowBushPts, paintSnowBush('#3f6b4b'), { res: 0.85 })];
const FERN_MAT = H.printed(fernPiece[0], fernPiece[1], { res: 0.92 });
const BLOSSOM_MAT = H.printed(blossomPiece[0], blossomPiece[1], { res: 0.92 });
const HOLLY_MAT = H.printed(hollyPiece[0], hollyPiece[1], { res: 0.92 });
const FENCE_MAT = H.printed(fencePts, paintFence, { res: 0.85 });
const catPartyPiece = makeCatBench(true);
const CAT_MAT = H.printed(catPartyPiece[0], catPartyPiece[1], { res: 1.0 });
const FAWN_MAT = H.printed(fawnPiece[0], fawnPiece[1], { res: 1.0 });
const FOX_MAT = H.printed(foxPiece[0], foxPiece[1], { res: 1.0 });
const RABBIT_MAT = H.printed(rabbitPiece[0], rabbitPiece[1], { res: 1.0 });
const STUMP_MAT = H.printed(stumpPiece[0], stumpPiece[1], { res: 0.95 });

// ---- 6. HER EXACT 8-LOBE VELVETY PISTACHIO FLOWER CAKE WITH BRAIDED CREAM WREATH & WALKABLE ARCH! ----------------
const T = H.THREE;
const cakePedestalAct = [];
const cakeHeartAct = [];
const cakePetalAct = [];
const cakeCrownAct = [];
const petalPivots = []; // 8 plump velvety pistachio mousse lobes that bloom open!

// Procedural sprayed cocoa-butter velvet pistachio mousse textures (color-matched to her cake photo!)
function makeVelvetTexture(isTop = false) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  if (isTop) {
    const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    gr.addColorStop(0, '#c6e39b');
    gr.addColorStop(0.55, '#b1d87e');
    gr.addColorStop(1, '#8fb95a');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    // Soft 8-petal dimpled star creases in the center dome (exact photo detail!)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      g.strokeStyle = 'rgba(104, 146, 56, 0.38)';
      g.lineWidth = 8;
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116); g.stroke();
      g.strokeStyle = 'rgba(218, 240, 178, 0.25)';
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a + 0.08) * 110, 128 + Math.sin(a + 0.08) * 110); g.stroke();
    }
  } else {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#c0dc94');
    gr.addColorStop(0.36, '#a5cb72');
    gr.addColorStop(0.72, '#86b050');
    gr.addColorStop(1, '#638c36');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    // Subtle hand-printed papercraft botanical scallop & vertical crease motif so lobes read as printed velvet cardstock!
    g.strokeStyle = 'rgba(72, 108, 36, 0.24)';
    g.lineWidth = 3;
    for (let x = 16; x < 256; x += 32) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
    }
    g.strokeStyle = 'rgba(236, 246, 206, 0.34)';
    g.lineWidth = 4;
    for (let row = 58; row <= 198; row += 70) {
      g.beginPath();
      for (let x = 0; x <= 256; x += 32) g.arc(x + 16, row, 16, Math.PI, 0, false);
      g.stroke();
    }
    g.fillStyle = 'rgba(236, 212, 134, 0.45)';
    for (let x = 16; x < 256; x += 32) {
      g.beginPath(); g.arc(x, 128, 3.8, 0, Math.PI * 2); g.fill();
    }
  }
  // Fine powdery velvety mousse & paper-fibre tooth grain (dead matte!)
  let s = isTop ? 913 : 427;
  const r = () => ((s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296);
  for (let i = 0; i < 20000; i++) {
    g.fillStyle = r() > 0.5 ? 'rgba(244, 252, 224, 0.16)' : 'rgba(66, 98, 32, 0.15)';
    g.fillRect(r() * 256, r() * 256, 2.2, 1.4);
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
// Dead-matte Lambert materials (xikhar/papercraft Law 2: zero plastic specular sheen!)
const pistachioLobeMat = new T.MeshLambertMaterial({ map: makeVelvetTexture(false) });
const pistachioTopMat = new T.MeshLambertMaterial({ map: makeVelvetTexture(true) });

// 6a) Chic Pearl-Ivory & Brushed-Gold Patisserie Cake Stand / Board (wide enough for all 8 plump pistachio lobes!)
const paintPedestalWall = (P) => {
  const { box } = P, { x0, y0, w, h } = box;
  P.gradient('#fffdf7', '#efe4ce', 0.12); P.felt(0.28);
  P.layer((g) => { g.fillStyle = '#e7c978'; g.fillRect(x0 - 0.1, y0 + h * 0.14, w + 0.2, h * 0.16); }, '#e7c978', { lip: 0.35 });
  P.layer((g) => {
    g.fillStyle = '#f5dc8f';
    g.fillRect(x0 - 0.1, y0 + h * 0.8, w + 0.2, h * 0.14);
  }, '#f5dc8f', { lip: 0.45 });
  P.innerShade('#8b7756', { alpha: 0.16, blurPx: 4 });
};
const paintPedestalTop = (P) => {
  const { box } = P, cx = box.x0 + box.w * 0.5, cy = box.y0 + box.h * 0.5, r = Math.min(box.w, box.h) * 0.48;
  P.gradient('#fffefb', '#f5ebd8', 0.1); P.felt(0.25);
  P.layer((g) => { g.strokeStyle = '#e4c26b'; g.lineWidth = r * 0.045; g.beginPath(); g.arc(cx, cy, r * 0.9, 0, Math.PI * 2); g.stroke(); }, '#e4c26b', { lip: 0.3 });
};
const pedestalNode = prismFold(ngon(12, 4.95), {
  h: 1.55, roof: 'flat', center: true, paper: H.paper, seed: 11, print: { pxPerUnit: 38, effects: 1 },
  paints: { wall: paintPedestalWall, roof: paintPedestalTop },
});
cakePedestalAct.push(H.popup(null, null, { node: pedestalNode, height: 1.55, x: CLR_X, z: CAKE_Z, yaw: 0, scale: 1.36, level: true }));

// 6b) Central Walkable Velvety Pistachio Chamber (pierced front & rear for the golden archway passage!)
const paintPistachioWall = (P) => {
  P.gradient('#bce08d', '#8fb95b', 0.14); P.felt(0.5);
  P.innerShade('#608735', { alpha: 0.14, blurPx: 5 });
};
const paintPistachioHeartTop = (P) => {
  const { box } = P, cx = box.x0 + box.w * 0.5, cy = box.y0 + box.h * 0.5, r = Math.min(box.w, box.h) * 0.48;
  P.gradient('#c6e39b', '#9bc669', 0.12); P.felt(0.5);
  P.layer((g) => {
    g.strokeStyle = 'rgba(104, 146, 56, 0.35)'; g.lineWidth = r * 0.055;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.88, cy + Math.sin(a) * r * 0.88); g.stroke();
    }
  }, '#89b355', { lip: 0.2 });
};
const doorHalf = 3.25 * Math.sin(Math.PI / 8);
const doorway = [[-1.06, 0.03], [1.06, 0.03]];
for (let j = 0; j <= 24; j++) {
  const a = Math.PI * j / 24;
  doorway.push([1.06 * Math.cos(a), 1.66 + 1.06 * Math.sin(a)]);
}
const hole = doorway.map(([x, y]) => [x + doorHalf, y]);
const cakeHeartNode = prismFold(ngon(8, 3.25), {
  h: 2.95, holes: { 0: [hole], 4: [hole] }, roof: 'flat', center: true, paper: H.paper, seed: 29, print: { pxPerUnit: 40, effects: 1 },
  paints: { wall: paintPistachioWall, roof: paintPistachioHeartTop },
});
// Softly rounded 8-creased velvety pistachio dome crowning the center (blends seamlessly into the 8 plump lobes!)
const topDome = new T.Mesh(new T.SphereGeometry(3.48, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.44), pistachioTopMat);
topDome.scale.set(1, 0.25, 1);
topDome.position.set(0, -0.32, 0);
cakeHeartNode.userData.top.add(topDome);
cakeHeartAct.push(H.popup(null, null, { node: cakeHeartNode, height: 2.95, x: 0, z: 0, parent: pedestalNode.userData.top, level: true }));

// 6c) 8 PLUMP, ROUND, VELVETY 3D PISTACHIO MOUSSE LOBES (8个圆润饱满的胖瓣!) arranged in a flower ring around the cake!
// 4 plump lobes curve along the right flank and 4 along the left flank, keeping the front & rear golden archways 100% clear!
const lobeAnglesDeg = [43, 14, -14, -43, -137, -166, 166, 137];
const lobeGeo = new T.SphereGeometry(1, 28, 20);
for (let i = 0; i < 8; i++) {
  const a = (lobeAnglesDeg[i] * Math.PI) / 180;
  const holder = new T.Group();
  holder.position.set(Math.cos(a) * 3.55, 0.02, Math.sin(a) * 3.55);
  holder.rotation.y = -a + Math.PI / 2;
  const bloomPivot = new T.Group();
  const lobeMesh = new T.Mesh(lobeGeo, pistachioLobeMat);
  // Plump, cushiony, slightly wider spherical pistachio mousse lobe flush with the velvety dome top
  lobeMesh.scale.set(1.62, 1.5, 1.55);
  lobeMesh.position.set(0, 1.46, 0.14);
  lobeMesh.castShadow = true;
  lobeMesh.receiveShadow = true;
  bloomPivot.add(lobeMesh);
  holder.add(bloomPivot);
  pedestalNode.userData.top.add(holder);
  bloomPivot.scale.setScalar(0.001);
  petalPivots.push({ pivot: bloomPivot, idx: i });
}

// 6d) Exact Crown Ornaments from her photo: Braided Multi-Strand Cream Vine Wreath + 3 Ivory 5-Petal Flowers + 3 Gold Stars + Gold Pearls!
const crownParent = cakeHeartNode.userData.top;
const crownOrnamentGroup = new T.Group();
crownOrnamentGroup.position.set(0, 0.4, 0);
crownOrnamentGroup.scale.setScalar(0.001);
crownParent.add(crownOrnamentGroup);

const creamStrandMats = [
  new T.MeshLambertMaterial({ color: '#f2e8ce' }),
  new T.MeshLambertMaterial({ color: '#e6d8b4' }),
  new T.MeshLambertMaterial({ color: '#d8c59b' }),
];
const ivoryFlowerMat = new T.MeshLambertMaterial({ color: '#f7efda' });
const matteGoldMat = new T.MeshLambertMaterial({ color: '#e4b74c' });
const pearlGoldMat = new T.MeshLambertMaterial({ color: '#ebb94a' });

// 5 Interwoven braided cream-vine strands forming the organic twisted wreath resting flat on top of the cake!
for (let s = 0; s < 5; s++) {
  const pts = [];
  const segs = 48;
  const phase = (s / 5) * Math.PI * 2;
  const baseR = 2.4 + (s - 2) * 0.09;
  for (let k = 0; k < segs; k++) {
    const a = (k / segs) * Math.PI * 2;
    const waveR = Math.sin(a * 6 + phase) * 0.15 + Math.cos(a * 3 - phase) * 0.06;
    const waveY = 0.08 + Math.cos(a * 6 + phase) * 0.068 + (s % 2) * 0.045;
    pts.push(new T.Vector3(Math.cos(a) * (baseR + waveR), waveY, Math.sin(a) * (baseR + waveR)));
  }
  const curve = new T.CatmullRomCurve3(pts, true);
  const tube = new T.Mesh(new T.TubeGeometry(curve, 96, 0.082 + (s % 2) * 0.016, 8, true), creamStrandMats[s % creamStrandMats.length]);
  crownOrnamentGroup.add(tube);
}

// Helper for plump sculpted 3D ivory 5-petal flower with golden leaf center (exact photo ornament!)
const flowerPetalGeo = new T.SphereGeometry(0.28, 14, 12);
const flowerCenterGeo = new T.SphereGeometry(0.16, 12, 10);
function makeIvoryFlower() {
  const fg = new T.Group();
  for (let p = 0; p < 5; p++) {
    const pa = (p / 5) * Math.PI * 2;
    const pm = new T.Mesh(flowerPetalGeo, ivoryFlowerMat);
    pm.scale.set(1.05, 0.48, 0.94);
    pm.position.set(Math.cos(pa) * 0.29, 0, Math.sin(pa) * 0.29);
    pm.rotation.y = -pa;
    fg.add(pm);
  }
  const center = new T.Mesh(flowerCenterGeo, pearlGoldMat);
  center.scale.set(1, 0.58, 1);
  center.position.y = 0.07;
  fg.add(center);
  return fg;
}

// Helper for plump beveled 3D matte-gold 5-point star (exact photo ornament!)
const starShape = new T.Shape();
for (let k = 0; k < 10; k++) {
  const a = (k / 10) * Math.PI * 2 - Math.PI / 2;
  const r = k % 2 === 0 ? 0.5 : 0.24;
  if (k === 0) starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  else starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
}
starShape.closePath();
const starGeo3D = new T.ExtrudeGeometry(starShape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 });
starGeo3D.center();
starGeo3D.rotateX(-Math.PI / 2);

// Place 3 Ivory Flowers, 3 Matte-Gold Stars & 6 Metallic Gold Pearls around the braided cream wreath (exact layout from her photo!)
const pearlGeo3D = new T.SphereGeometry(0.16, 14, 12);
for (let i = 0; i < 3; i++) {
  const fa = (i / 3) * Math.PI * 2 + 0.58;
  const fl = makeIvoryFlower();
  fl.position.set(Math.cos(fa) * 2.44, 0.29, Math.sin(fa) * 2.44);
  fl.rotation.set(0.28 * Math.sin(fa), -fa, -0.28 * Math.cos(fa));
  crownOrnamentGroup.add(fl);

  const sa = fa + Math.PI / 3;
  const st = new T.Mesh(starGeo3D, matteGoldMat);
  st.position.set(Math.cos(sa) * 2.46, 0.28, Math.sin(sa) * 2.46);
  st.rotation.set(0.26 * Math.sin(sa), sa * 0.7, -0.26 * Math.cos(sa));
  crownOrnamentGroup.add(st);

  for (const offset of [-Math.PI / 6, Math.PI / 6]) {
    const pa = sa + offset;
    const pearlMesh = new T.Mesh(pearlGeo3D, pearlGoldMat);
    pearlMesh.position.set(Math.cos(pa) * 2.42, 0.23, Math.sin(pa) * 2.42);
    crownOrnamentGroup.add(pearlMesh);
  }
}

// Gilded arch and cream steps face the path, centered cleanly in the front cleft between the 8 pistachio lobes!
const gild = new T.MeshStandardMaterial({ color: '#f5cc58', roughness: 0.35, metalness: 0.35 });
const icing = new T.MeshBasicMaterial({ color: '#fff8db' });
const archCurve = new T.CatmullRomCurve3(doorway.slice(1).concat([doorway[0]])
  .map(([x, y]) => new T.Vector3(x, y, 3.12)));
for (const [radius, material, z] of [[0.15, gild, 0], [0.08, icing, 0.13]]) {
  const trim = new T.Mesh(new T.TubeGeometry(archCurve, 64, radius, 8), material);
  trim.position.z = z;
  cakeHeartNode.add(trim);
}
const stairs = new T.Group();
stairs.position.set(CLR_X, 0, CAKE_Z);
H.scene.add(stairs);
for (let i = 0; i < 7; i++) {
  const height = 0.31 * (i + 1), depth = 8.75 - i * 0.48;
  const step = new T.Mesh(new T.BoxGeometry(3.45 - 0.09 * i, height, 0.52), new T.MeshLambertMaterial({ color: '#fffaf0' }));
  step.position.set(0, height / 2, depth);
  const lip = new T.Mesh(new T.BoxGeometry(3.48 - 0.09 * i, 0.065, 0.56), gild);
  lip.position.set(0, height, depth);
  stairs.add(step, lip);
}
const express = village(T,H.scene,CLR_X);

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
  cakePedestalAct.push(H.popup(null, null, { node: gNode, height: 1.2, x: CLR_X + dx*.78, z: -56 + dz, yaw, level: true }));
}
H.lamp(CLR_X, 5.4, CAKE_Z + 3.8, 1.6, 24);

// ---- 7. True 10-Card 3D Striding Paper-Doll Little Girl (xikhar/papercraft Law 8: layered 3D paper model!) -------
const girlRig = new H.THREE.Group();
const girlHop = new H.THREE.Group();
girlRig.add(girlHop);

const gInk = (g, lw = 0.038) => { g.strokeStyle = C.ink; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; };

// 7a) Left & Right Winter Boots on Hip Pivots (swing cleanly stride-by-stride!)
const bootPiece = P2.drawnPiece((g) => {
  g.fillStyle = '#4a261d'; D.rect(g, -0.14, 0.0, 0.28, 0.56, 0.08); gInk(g, 0.035); g.strokeRect(-0.14, 0.0, 0.28, 0.56);
  g.fillStyle = '#f3e5c8'; D.rect(g, -0.15, 0.38, 0.3, 0.14, 0.04);
}, { w: 0.5, h: 0.72, res: 76, name: 'girl-boot' });
const bootMat = H.printed(bootPiece[0], bootPiece[1], { res: 1.0 });
const leftLegPivot = new T.Group(), rightLegPivot = new T.Group();
leftLegPivot.position.set(-0.22, 0.52, -0.02);
rightLegPivot.position.set(0.22, 0.52, -0.02);
for (const [piv, sd] of [[leftLegPivot, 81], [rightLegPivot, 82]]) {
  const bCard = makeCard(bootPiece[0], { materials: bootMat, paper: H.paper, thickness: 0.065, edgeWidth: 0.035, seed: sd });
  bCard.position.y = -0.52;
  piv.add(bCard);
  girlHop.add(piv);
}

// 7b) Flared Golden-Ochre Coat (Front/Back Card + Perpendicular 3D Profile Rib Card wholly behind!)
const coatPiece = P2.drawnPiece((g) => {
  g.fillStyle = '#e4ae3a';
  g.beginPath(); g.moveTo(-0.46, 1.18); g.lineTo(0.46, 1.18); g.lineTo(0.68, 0.02); g.lineTo(-0.68, 0.02); g.closePath();
  g.fill(); gInk(g, 0.04); g.stroke();
  g.fillStyle = '#b92c38';
  g.beginPath(); g.moveTo(-0.64, 0.16); g.lineTo(0.64, 0.16); g.lineTo(0.68, 0.02); g.lineTo(-0.68, 0.02); g.closePath(); g.fill();
  g.fillStyle = '#f3d478';
  for (const sx of [-0.4, -0.14, 0.14, 0.4]) D.ell(g, sx, 0.34, 0.055, 0.055);
  // Cozy red scarf collar at top of coat
  g.fillStyle = '#b92c38'; D.ell(g, 0, 1.14, 0.38, 0.12);
}, { w: 1.65, h: 1.45, res: 80, name: 'girl-coat' });
const coatCard = makeCard(coatPiece[0], { paint: coatPiece[1], paper: H.paper, thickness: 0.075, edgeWidth: 0.04, pxPerUnit: 72, seed: 83, back: 'mirror' });
coatCard.position.set(0, 0.42, 0.0);
girlHop.add(coatCard);

const coatSidePiece = P2.drawnPiece((g) => {
  g.fillStyle = '#c8912a';
  g.beginPath(); g.moveTo(-0.24, 1.12); g.lineTo(0.24, 1.12); g.lineTo(0.38, 0.02); g.lineTo(-0.38, 0.02); g.closePath();
  g.fill(); gInk(g, 0.036); g.stroke();
  g.fillStyle = '#99222d'; g.fillRect(-0.36, 0.02, 0.72, 0.14);
}, { w: 0.96, h: 1.32, res: 68, name: 'girl-coat-profile' });
const coatSideCard = makeCard(coatSidePiece[0], { paint: coatSidePiece[1], paper: H.paper, thickness: 0.06, edgeWidth: 0.032, pxPerUnit: 64, seed: 84, back: 'mirror' });
coatSideCard.rotation.y = Math.PI / 2;
coatSideCard.position.set(0, 0.42, -0.34); // wholly behind frontal coat card (Law 8: zero clipping!)
girlHop.add(coatSideCard);

// 7c) Left & Right Sleeves + Crimson Mittens on Shoulder Pivots beside Coat (swing opposite legs!)
const armPiece = P2.drawnPiece((g) => {
  g.fillStyle = '#dfaa36'; D.ell(g, 0.16, 0.2, 0.23, 0.13); gInk(g, 0.035);
  g.beginPath(); g.ellipse(0.16, 0.2, 0.23, 0.13, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#b92c38'; D.ell(g, 0.34, 0.14, 0.12, 0.11);
}, { w: 1.18, h: 0.56, res: 76, name: 'girl-arm' });
const armMat = H.printed(armPiece[0], armPiece[1], { res: 1.0 });
const leftArmPivot = new T.Group(), rightArmPivot = new T.Group();
leftArmPivot.position.set(-0.46, 1.36, 0.02);
rightArmPivot.position.set(0.46, 1.36, 0.02);
const rArmCard = makeCard(armPiece[0], { materials: armMat, paper: H.paper, thickness: 0.055, edgeWidth: 0.03, seed: 85 });
rArmCard.position.set(0.02, -0.2, 0);
rightArmPivot.add(rArmCard);
const lArmCard = makeCard(armPiece[0], { materials: armMat, paper: H.paper, thickness: 0.055, edgeWidth: 0.03, seed: 86 });
lArmCard.scale.x = -1;
lArmCard.position.set(-0.02, -0.2, 0);
leftArmPivot.add(lArmCard);
girlHop.add(leftArmPivot, rightArmPivot);

// 7d) Layered Head + Wavy Chestnut Hair + 3D Horizontal Hat Brim Disc + Raised Red Winter Hat & Pom-Pom!
const headPiece = P2.drawnPiece((g) => {
  g.fillStyle = '#5a2e1c';
  g.beginPath();
  g.moveTo(-0.48, 0.72); g.quadraticCurveTo(-0.56, 0.34, -0.4, 0.08);
  g.quadraticCurveTo(0, 0.0, 0.4, 0.08); g.quadraticCurveTo(0.56, 0.34, 0.48, 0.72);
  g.closePath(); g.fill(); gInk(g, 0.04); g.stroke();
  g.strokeStyle = '#8b5336'; g.lineWidth = 0.032;
  g.beginPath();
  g.moveTo(-0.32, 0.62); g.quadraticCurveTo(-0.36, 0.38, -0.26, 0.22);
  g.moveTo(0.32, 0.62); g.quadraticCurveTo(0.36, 0.38, 0.26, 0.22);
  g.stroke();
}, { w: 1.38, h: 0.92, res: 80, name: 'girl-head' });
const headCard = makeCard(headPiece[0], { paint: headPiece[1], paper: H.paper, thickness: 0.07, edgeWidth: 0.038, pxPerUnit: 76, seed: 87, back: 'mirror' });
headCard.position.set(0, 1.48, 0.01);
girlHop.add(headCard);

// Real 3D printed-cardstock circular hat brim disc (woven ochre rings + sepia cut-edge outline, zero flat CG look!)
const hatBrimTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(110, 108, 12, 128, 128, 126);
  gr.addColorStop(0, '#efd078'); gr.addColorStop(0.65, '#dfa53a'); gr.addColorStop(1, '#b87d22');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(72, 42, 18, 0.35)'; g.lineWidth = 3;
  for (const r of [56, 82, 106]) { g.beginPath(); g.arc(128, 128, r, 0, Math.PI * 2); g.stroke(); }
  // Crisp hand-cut dark sepia ink outline & paper tooth grain
  g.strokeStyle = '#382012'; g.lineWidth = 9;
  g.beginPath(); g.arc(128, 128, 122, 0, Math.PI * 2); g.stroke();
  let s = 517; const rn = () => ((s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296);
  for (let i = 0; i < 4500; i++) {
    g.fillStyle = rn() > 0.5 ? 'rgba(255,248,224,0.16)' : 'rgba(62,38,14,0.12)';
    g.fillRect(rn() * 256, rn() * 256, 2, 1.5);
  }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
  return tex;
})();
const hatBrim = new T.Mesh(
  new T.CylinderGeometry(0.72, 0.74, 0.055, 24),
  [
    new T.MeshLambertMaterial({ color: '#4c2c16' }), // crisp sepia cut edge around cylinder rim
    new T.MeshLambertMaterial({ map: hatBrimTex }),
    new T.MeshLambertMaterial({ map: hatBrimTex }),
  ]
);
hatBrim.position.set(0, 2.23, -0.02);
hatBrim.castShadow = true;
girlHop.add(hatBrim);

const hatCrownPiece = P2.drawnPiece((g) => {
  g.fillStyle = '#c8343d'; g.beginPath(); g.arc(0, 0.06, 0.5, 0, Math.PI); g.closePath(); g.fill(); gInk(g, 0.04); g.stroke();
  g.fillStyle = '#f4ebd4'; D.rect(g, -0.49, 0.02, 0.98, 0.12, 0.04);
  g.fillStyle = '#f3d478'; D.ell(g, -0.14, 0.08, 0.12, 0.075); D.ell(g, 0.14, 0.08, 0.12, 0.075); D.ell(g, 0, 0.08, 0.065, 0.065);
  g.fillStyle = '#f8f2e4'; D.ell(g, 0, 0.58, 0.16, 0.15);
  gInk(g, 0.034); g.beginPath(); g.ellipse(0, 0.58, 0.16, 0.15, 0, 0, Math.PI * 2); g.stroke();
}, { w: 1.28, h: 0.92, res: 80, name: 'girl-hat-crown' });
const hatCrownCard = makeCard(hatCrownPiece[0], { paint: hatCrownPiece[1], paper: H.paper, thickness: 0.07, edgeWidth: 0.038, pxPerUnit: 80, seed: 88, back: 'mirror' });
hatCrownCard.position.set(0, 2.23, 0.03);
girlHop.add(hatCrownCard);

// 7e) Raised 3D Overflowing Wicker Basket Layer + Separate Raised Treasures Layer on her Back (z = +0.16 & +0.27)!
const basketTreasuresPiece = P2.drawnPiece((g) => {
  // Pinecone, honey teddy bear, red spotted mushroom & teal wrapped gift peeking out of basket
  g.fillStyle = '#6d4123'; D.ell(g, -0.32, 0.36, 0.16, 0.22);
  g.strokeStyle = '#3d2211'; g.lineWidth = 0.026;
  g.beginPath(); g.moveTo(-0.42, 0.32); g.lineTo(-0.22, 0.42); g.moveTo(-0.42, 0.42); g.lineTo(-0.22, 0.32); g.stroke();
  g.fillStyle = '#c48342';
  D.ell(g, 0.18, 0.54, 0.075, 0.075); D.ell(g, 0.36, 0.54, 0.075, 0.075); D.ell(g, 0.27, 0.41, 0.15, 0.14);
  g.fillStyle = '#f3d8ae'; D.ell(g, 0.27, 0.37, 0.075, 0.055);
  g.fillStyle = C.ink; D.ell(g, 0.22, 0.44, 0.024, 0.024); D.ell(g, 0.32, 0.44, 0.024, 0.024);
  g.fillStyle = C.tealHi; D.rect(g, 0.34, 0.2, 0.17, 0.17, 0.03);
  g.fillStyle = C.goldHi; D.rect(g, 0.405, 0.2, 0.04, 0.17, 0.01);
  g.fillStyle = C.cream; D.rect(g, -0.09, 0.2, 0.12, 0.18, 0.03);
  g.fillStyle = '#c8343d'; g.beginPath(); g.arc(-0.03, 0.37, 0.19, 0, Math.PI); g.closePath(); g.fill(); gInk(g, 0.03); g.stroke();
  g.fillStyle = '#f8f2e4'; D.ell(g, -0.1, 0.44, 0.042, 0.038); D.ell(g, 0.04, 0.47, 0.038, 0.035);
}, { w: 1.25, h: 0.78, res: 84, name: 'girl-basket-treasures' });
const basketTreasuresCard = makeCard(basketTreasuresPiece[0], { paint: basketTreasuresPiece[1], paper: H.paper, thickness: 0.055, edgeWidth: 0.03, pxPerUnit: 84, seed: 89 });
basketTreasuresCard.position.set(0, 1.26, 0.14);
girlHop.add(basketTreasuresCard);

const basketPiece = P2.drawnPiece((g) => {
  g.fillStyle = C.wicker;
  g.beginPath();
  g.moveTo(-0.5, 0.72); g.lineTo(0.5, 0.72);
  g.quadraticCurveTo(0.46, 0.08, 0.3, 0.04); g.lineTo(-0.3, 0.04);
  g.quadraticCurveTo(-0.46, 0.08, -0.5, 0.72);
  g.closePath(); g.fill(); gInk(g, 0.04); g.stroke();
  g.strokeStyle = C.wickerDeep; g.lineWidth = 0.035;
  for (const wy of [0.18, 0.34, 0.5, 0.64]) { g.beginPath(); g.moveTo(-0.44, wy); g.lineTo(0.44, wy); g.stroke(); }
  for (const wx of [-0.3, -0.15, 0, 0.15, 0.3]) { g.beginPath(); g.moveTo(wx, 0.08); g.lineTo(wx * 1.15, 0.68); g.stroke(); }
  g.fillStyle = '#cf9a5a'; D.rect(g, -0.54, 0.66, 1.08, 0.13, 0.06);
  gInk(g, 0.034); g.beginPath(); g.roundRect(-0.54, 0.66, 1.08, 0.13, 0.06); g.stroke();
}, { w: 1.32, h: 0.94, res: 84, name: 'girl-wicker-basket' });
const basketCard = makeCard(basketPiece[0], { paint: basketPiece[1], paper: H.paper, thickness: 0.075, edgeWidth: 0.038, pxPerUnit: 84, seed: 90 });
basketCard.position.set(0, 0.82, 0.24); // raised cleanly in front of coat & treasures for true 3D depth!
girlHop.add(basketCard);

// Grounded warm contact shadow pool beneath the little girl's boots
const girlShadow = new T.Mesh(
  new T.CircleGeometry(0.76, 20),
  new T.MeshBasicMaterial({ color: '#3b482e', transparent: true, opacity: 0.26, depthWrite: false })
);
girlShadow.rotation.x = -Math.PI / 2;
girlShadow.position.y = 0.015;
girlRig.add(girlShadow);

girlHop.scale.setScalar(1.14);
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


function putPine(x, z, bag, scale = 1, idx = 0) {
  const flat = idx % 2 === 1;
  const mat = flat ? PINE_FLAT_MATS[idx % PINE_FLAT_MATS.length] : PINE_MATS[idx % PINE_MATS.length];
  const h = H.popup(PINE_PTS, null, { materials: mat, x, z, cross: !flat, scale, sway: 0.22 });
  if (idx % 3 === 0) H.glowing(h.group);
  bag.push(h);
}
function putShortPine(x, z, bag, scale = 0.78, idx = 0) {
  const flat = idx % 2 === 1;
  const h = H.popup(SHORT_PINE_PTS, null, { materials: SHORT_PINE_MATS[idx % SHORT_PINE_MATS.length], x, z, cross: !flat, scale, sway: 0.26 });
  if (!flat) H.glowing(h.group);
  bag.push(h);
}
function putBirch(x, z, bag, idx = 0, scale = 0.85) {
  const flat = idx % 3 === 2;
  const h = H.popup(BIRCH_PTS, null, { materials: BIRCH_MATS[idx % BIRCH_MATS.length], x, z, cross: !flat, scale, sway: 0.24 });
  bag.push(h);
}
function putMush(x, z, bag, kind = 0, scale = 1) {
  const spec = MUSH_MATS[kind % MUSH_MATS.length];
  const h = H.popup(spec.pts, null, { materials: spec.mat, x, z, cross: spec.cross, scale, sway: 0.14 });
  if (spec.lantern) H.glowing(h.group);
  bag.push(h);
}
function putMushCluster(x, z, bag, scale = 0.88, yaw = 0) { bag.push(H.popup(mushClusterPiece[0], null, { materials: MUSH_CLUSTER_MAT, x, z, scale, yaw, sway: 0.16 })); }
function putBush(x, z, bag, idx = 0, scale = 1) { bag.push(H.popup(snowBushPts, null, { materials: BUSH_MATS[idx % BUSH_MATS.length], x, z, scale, sway: 0.28 })); }
function putFern(x, z, bag, scale = 0.82, yaw = 0) { bag.push(H.popup(fernPiece[0], null, { materials: FERN_MAT, x, z, scale, yaw, sway: 0.3 })); }
function putBlossom(x, z, bag, scale = 0.78, yaw = 0) { bag.push(H.popup(blossomPiece[0], null, { materials: BLOSSOM_MAT, x, z, scale, yaw, sway: 0.26 })); }
function putHolly(x, z, bag, scale = 0.85, yaw = 0) { bag.push(H.popup(hollyPiece[0], null, { materials: HOLLY_MAT, x, z, scale, yaw, sway: 0.24 })); }
function putAnimal(x, z, bag, piece, mat, scale = 1, yaw = 0) { bag.push(H.popup(piece[0], null, { materials: mat, x, z, scale, yaw, sway: 0.08 })); }
function putFence(x, z, bag, yaw = 0, scale = 1) { bag.push(H.popup(fencePts, null, { materials: FENCE_MAT, x, z, yaw, scale })); }

const hillPts = P2.shape.hill(P2.rng(61), { w: 15, h: 6.2, bumps: 3 });
const hillMatA = H.printed(hillPts, (P) => { P.gradient(C.snowPure, '#9ab5d4', 0.1); P.felt(0.35); P.innerShade(C.ink, { alpha: 0.18, blurPx: 4 }); }, { res: 0.65 });
const hillMatB = H.printed(hillPts, (P) => { P.gradient('#c5d7ec', '#7c99be', 0.1); P.felt(0.35); }, { res: 0.65 });
function putSnowHill(x, z, bag, scale = 1) {
  bag.push(H.popup(hillPts, null, { materials: hillMatB, x, z: z - 0.8, scale: scale * 1.08 }));
  bag.push(H.popup(hillPts, null, { materials: hillMatA, x: x + 0.5, z, scale: scale * 0.88 }));
}

// ACT I — Breathable, Staggered Winter Woodland (z = 29 .. 9) — fewer pines, strongly varied heights & rich winter flora!
putPine(pathX(28.5) - 6.6, 28.5, act1Forest, 1.38, 0);        // Tall anchor pine left-back
putShortPine(pathX(27.5) + 5.8, 27.5, act1Forest, 0.72, 1);   // Short plump spruce sapling right
putBirch(pathX(22.2) + 4.5, 22.2, act1Forest, 0, 0.94);       // Warm golden winter birch right in opening!
putBirch(pathX(16.4) - 5.1, 16.4, act1Forest, 1, 0.78);       // Frosted sage winter birch left-mid!
putShortPine(pathX(14.0) + 4.7, 14.0, act1Forest, 0.64, 0);   // Cute short spruce sapling
putPine(pathX(11.6) - 6.4, 11.6, act1Forest, 1.32, 2);        // Towering pine framing depth
putMush(pathX(20.2) - 3.0, 20.2, act1Forest, 0, 1.18);        // Classic red spotted mushroom right in the opening frame!
putMush(pathX(19.0) - 1.9, 19.0, act1Forest, 4, 0.68);
putFern(pathX(21.4) - 2.35, 21.4, act1Forest, 0.88, 0.14);    // Frosted winter fern right beside the opening trail!
putBlossom(pathX(22.8) + 2.25, 22.8, act1Forest, 0.82, -0.1); // Creamy winter hellebore blossoms on right!
putHolly(pathX(18.2) + 2.45, 18.2, act1Forest, 0.86, -0.08);  // Red-berry holly shrub
putFern(pathX(15.3) - 2.25, 15.3, act1Forest, 0.78, 0.18);
putBlossom(pathX(13.2) + 2.2, 13.2, act1Forest, 0.76, -0.14);
putMush(pathX(16.8) + 2.9, 16.8, act1Forest, 1, 0.92);
putAnimal(pathX(14.5) - 2.6, 14.5, act1Forest, stumpPiece, STUMP_MAT, 0.98, 0.08);
putFence(pathX(12.2) + 3.0, 12.2, act1Forest, -0.22, 0.95);
putSnowHill(-13, 18, act1Forest, 0.95);
putSnowHill(13.5, 16, act1Forest, 0.95);

// ACT II — Chasing the Butterfly through Giant Alice Mushrooms + Mixed Winter Flora + Archway! (z = 8 .. -18)
putBirch(pathX(6.4) + 5.2, 6.4, act2Forest, 2, 0.98);         // Frosted russet-amber storybook tree
putShortPine(pathX(5.2) - 5.2, 5.2, act2Forest, 0.66, 0);     // Low sapling contrasting with giant red mushroom
putPine(pathX(-0.5) + 5.8, -0.5, act2Forest, 1.36, 1);        // Towering pine
putBirch(pathX(-6.2) - 5.1, -6.2, act2Forest, 0, 0.86);       // Golden winter birch
putShortPine(pathX(-11.8) + 5.4, -11.8, act2Forest, 0.7, 1);  // Young spruce
putMush(pathX(5.8) - 3.2, 5.8, act2Forest, 0, 1.52);          // GIANT red spotted Alice mushroom!
putMush(pathX(4.2) - 1.9, 4.2, act2Forest, 2, 0.8);
putFern(pathX(4.9) - 2.5, 4.9, act2Forest, 0.92, 0.12);
putBlossom(pathX(1.2) + 2.35, 1.2, act2Forest, 0.84, -0.12);
putHolly(pathX(-3.2) - 2.4, -3.2, act2Forest, 0.9, 0.1);
putFern(pathX(-8.6) + 2.35, -8.6, act2Forest, 0.86, -0.15);
putBlossom(pathX(-13.1) - 2.35, -13.1, act2Forest, 0.8, 0.12);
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
putPine(pathX(ARCH_Z) - 5.9, ARCH_Z - 0.6, act2Forest, 1.34, 1); // Tall left sentinel
putPine(pathX(ARCH_Z) + 5.7, ARCH_Z - 0.6, act2Forest, 0.88, 0); // Shorter staggered right sentinel
putFern(pathX(ARCH_Z) - 2.6, ARCH_Z + 1.1, act2Forest, 0.95, 0.16);
putHolly(pathX(ARCH_Z) + 2.65, ARCH_Z + 1.0, act2Forest, 0.92, -0.16);
H.lamp(pathX(ARCH_Z), 4.5, ARCH_Z - 3.2, 1.35, 18); // Golden glow beckoning through the mushroom archway!

// Layered, airy trail edges: ~1/3 fewer pines overall, dramatic short/medium/tall rhythm & varied winter plants!
const innerRhythm = [
  { kind: 'short', s: 0.62 }, // i=0: cute low spruce near start
  { kind: 'birch', s: 0.84 }, // i=1: golden/sage winter birch
  { kind: 'tall',  s: 1.18 }, // i=2: tall pine accent
  { kind: 'open',  s: 0.0  }, // i=3: breathable sky window!
  { kind: 'short', s: 0.72 }, // i=4: young spruce
  { kind: 'birch', s: 0.92 }, // i=5: storybook round tree
  { kind: 'open',  s: 0.0  }, // i=6: breathable opening
  { kind: 'mid',   s: 0.86 }, // i=7: mid pine
  { kind: 'short', s: 0.58 }, // i=8: low sapling
  { kind: 'birch', s: 0.76 }, // i=9: winter birch
  { kind: 'tall',  s: 1.24 }, // i=10: tall pine framing archway approach
];
const outerScales = [1.38, 0.68, 0, 1.44, 0.74, 1.16, 0, 1.46, 0.64, 1.22, 0.82];
for (const side of [-1, 1]) {
  for (let i = 0; i < 11; i++) {
    const z = 27 - i * 4.15 + side * 0.7, bag = z > 5 ? act1Forest : act2Forest;
    const at = (d) => pathX(z) + side * d;
    const slot = innerRhythm[(i + (side > 0 ? 3 : 0)) % innerRhythm.length];
    if (slot.kind === 'short') putShortPine(at(between(3.4, 4.35)), z, bag, slot.s * between(0.92, 1.08), i + (side > 0 ? 1 : 0));
    else if (slot.kind === 'mid' || slot.kind === 'tall') putPine(at(between(3.65, 4.65)), z, bag, slot.s * between(0.93, 1.07), i + 3);
    else if (slot.kind === 'birch') putBirch(at(between(3.85, 4.9)), z, bag, i + (side > 0 ? 1 : 0), slot.s * between(0.92, 1.08));

    const outS = outerScales[(i + (side > 0 ? 4 : 0)) % outerScales.length];
    if (outS > 0) {
      if (outS < 0.78) putShortPine(at(between(6.1, 7.6)), z - 1.5, bag, outS * 1.08, i);
      else putPine(at(between(6.3, 8.0)), z - 1.5, bag, outS * between(0.94, 1.06), i);
    } else {
      putBirch(at(between(6.2, 7.5)), z - 1.4, bag, i + 2, between(0.76, 1.08));
    }

    // Mix trail-edge undergrowth between ferns, winter blossoms, holly shrubs & snow bushes!
    const plantKind = (i + (side > 0 ? 2 : 0)) % 4;
    if (plantKind === 0) putFern(at(2.38), z + 0.72, bag, between(0.68, 0.94), side * 0.14);
    else if (plantKind === 1) putBlossom(at(2.26), z + 0.78, bag, between(0.68, 0.88), -side * 0.12);
    else if (plantKind === 2) putHolly(at(2.42), z + 0.76, bag, between(0.7, 0.92), side * 0.1);
    else putBush(at(2.34), z + 0.78, bag, i, between(0.54, 0.78));

    if (i % 3 === 0) putFence(at(2.5), z - 1.4, bag, -side * 1.22, 0.83);
    if (i % 3 === 1) putAnimal(at(2.36), z - 1.35, bag, stumpPiece, STUMP_MAT, 0.86);
    if (i % 3 === 2) {
      if (i % 2 === 0) putMushCluster(at(2.55), z - 1.18, bag, between(0.82, 1.02), side * 0.12);
      else putMush(at(2.6), z - 1.2, bag, i % 5, 0.84);
    }
    if (i % 2 === 0) express.lantern(at(1.82), z - 0.45);
  }
  for (const z of [20, 8, -8]) {
    const depth = z - side * 1.7;
    putCabin(pathX(depth) + side * 4.15, depth, -side * 0.42, '#9b4a29', C.berry, act1Forest);
  }
  // Staggered heights around the blooming cake clearing too
  const cakeScales = [1.34, 0.72, 1.06, 0.64];
  [-26, -32, -38, -44].forEach((z, idx) => {
    const s = cakeScales[(idx + (side > 0 ? 1 : 0)) % cakeScales.length];
    if (s < 0.78) putShortPine(CLR_X + side * 7.4, z, cakeWorldDeco, s + 0.08, idx);
    else putPine(CLR_X + side * 7.4, z, cakeWorldDeco, s, idx + 1);
  });
  for (let i = 0; i < 4; i++) {
    if (i === 1) putBirch(CLR_X + side * (2.8 + i * 1.7), -45 - (i % 2) * 3, cakeWorldDeco, side > 0 ? 0 : 1, 0.88);
    else if (i === 0) putShortPine(CLR_X + side * (2.6 + i * 1.7), -45 - (i % 2) * 3, cakeWorldDeco, 0.74, i);
    else putPine(CLR_X + side * (2.6 + i * 1.7), -45 - (i % 2) * 3, cakeWorldDeco, [0.74, 1.0, 1.38, 0.84][i], i);
  }
  putCabin(CLR_X + side * 4.8, -40, -side * 0.28, '#b55334', C.berry, cakeWorldDeco);
  putMush(CLR_X + side * 5.9, -31, cakeWorldDeco, side < 0 ? 4 : 1, 0.93);
  putHolly(CLR_X + side * 5.25, -29.6, cakeWorldDeco, 0.84, side * 0.12);
  putBlossom(CLR_X + side * 4.55, -28.2, cakeWorldDeco, 0.78, -side * 0.1);
  // Foreground cake-clearing framing clusters (Law 6 & 8: packs sharp band & frames bottom edge cleanly!)
  putFern(CLR_X + side * 3.85, -22.2, cakeWorldDeco, 1.05, side * 0.16);
  putMushCluster(CLR_X + side * 2.95, -23.4, cakeWorldDeco, 0.96, -side * 0.12);
  putBlossom(CLR_X + side * 4.65, -24.8, cakeWorldDeco, 0.92, side * 0.1);
  putBush(CLR_X + side * 3.2, -19.8, cakeWorldDeco, side < 0 ? 1 : 2, 0.82);
  // Foreground opening meadow low-story botanicals (sells miniature tilt-shift framing at t=0..9s!)
  putFern(pathX(29.5) + side * 2.6, 29.5, act1Forest, 1.02, side * 0.18);
  putMushCluster(pathX(31.8) + side * 3.2, 31.8, act1Forest, 0.98, -side * 0.14);
  putBlossom(pathX(27.8) + side * 3.6, 27.8, act1Forest, 0.88, side * 0.12);
  putSnowHill(CLR_X + side * 6, -54, cakeWorldDeco, 1.7);
}
const villageProps=[];
const villageScales = [0.68, 1.24, 0.82, 1.34, 0.72, 1.08];
for (const side of [-1,1]) {
  for(let i=0;i<6;i++){
    const s = villageScales[(i + (side > 0 ? 2 : 0)) % villageScales.length];
    if (s < 0.76) putShortPine(CLR_X+side*(5.2+i%2*1.95),-51-i*2.9,villageProps,s+0.08,i);
    else putPine(CLR_X+side*(5.2+i%2*1.95),-51-i*2.9,villageProps,s,i);
    if (i % 2 === 0) putBush(CLR_X+side*4.5,-51-i*2.5,villageProps,i,.68);
    else putFern(CLR_X+side*4.45,-51-i*2.5,villageProps,.78,side*.12);
  }
  putMush(CLR_X+side*4.45,-53,villageProps,side<0?0:1,.92);
  putCabin(CLR_X+side*4.7,-60,-side*.4,'#a6442c',C.berryDeep,villageProps);
  express.lantern(CLR_X+side*4.8,-54);
  putSnowHill(CLR_X+side*11,-67,villageProps);
}
putMush(CLR_X-3.4,-56,villageProps,4,1.26);
putAnimal(CLR_X+3.42,-51.8,surpriseFriends,catPartyPiece,CAT_MAT,1.08,-.15);
putAnimal(CLR_X-3.17,-51.8,surpriseFriends,fawnPiece,FAWN_MAT,1.12,.15);
putAnimal(CLR_X+2.12,-48.35,surpriseFriends,foxPiece,FOX_MAT,.95,-.12);
putAnimal(CLR_X-2.12,-48.35,surpriseFriends,rabbitPiece,RABBIT_MAT,1.11,.12);
putMushCluster(CLR_X + 3.65, -49.5, villageProps, 0.92, -0.14);
const forest = [...act1Forest,...act2Forest,...cakeWorldDeco];
const flash = document.getElementById('light');

// ---- 9b. Real 3D Fanned Vintage Playing Cards & Papercraft Roses: 「生日快乐」 (爱丽丝复古卡牌叠纸!) -------------
const birthdayPopup = new T.Group();
birthdayPopup.position.set(CLR_X, 0.04, -43.0);
birthdayPopup.visible = false;
H.scene.add(birthdayPopup);

const birthdayHinge = new T.Group();
birthdayHinge.rotation.x = -Math.PI / 2;
birthdayPopup.add(birthdayHinge);

// Rounded vintage playing-card polygon helper (origin at bottom center so cards fan cleanly from base!)
function playingCardPts(w, h, r = 0.18) {
  const hw = w / 2, pts = [];
  const arc = (cx, cy, a0, a1) => {
    for (let i = 0; i <= 4; i++) {
      const a = a0 + (a1 - a0) * (i / 4);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
  };
  arc(-hw + r, r, Math.PI, Math.PI * 1.5);
  arc(hw - r, r, Math.PI * 1.5, Math.PI * 2);
  arc(hw - r, h - r, 0, Math.PI * 0.5);
  arc(-hw + r, h - r, Math.PI * 0.5, Math.PI);
  return pts;
}

// Helper to draw crisp playing-card suit symbols (drawn in upright flipped-Y local space!)
function drawSuit(g, suit, cx, cy, s, col) {
  g.save();
  g.translate(cx, cy);
  g.fillStyle = col;
  if (suit === 'heart') {
    g.beginPath();
    g.moveTo(0, s * 0.95);
    g.bezierCurveTo(-s * 1.15, s * 0.15, -s * 1.05, -s * 0.95, 0, -s * 0.32);
    g.bezierCurveTo(s * 1.05, -s * 0.95, s * 1.15, s * 0.15, 0, s * 0.95);
    g.closePath(); g.fill();
  } else if (suit === 'diamond') {
    g.beginPath();
    g.moveTo(0, -s); g.lineTo(s * 0.78, 0); g.lineTo(0, s); g.lineTo(-s * 0.78, 0);
    g.closePath(); g.fill();
  } else if (suit === 'spade') {
    g.beginPath();
    g.moveTo(0, -s * 0.95);
    g.bezierCurveTo(s * 1.05, -s * 0.05, s * 0.95, s * 0.78, 0, s * 0.32);
    g.bezierCurveTo(-s * 0.95, s * 0.78, -s * 1.05, -s * 0.05, 0, -s * 0.95);
    g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-s * 0.28, s * 0.88); g.lineTo(0, s * 0.24); g.lineTo(s * 0.28, s * 0.88); g.closePath(); g.fill();
  } else {
    // Club
    for (const [ox, oy] of [[0, -s * 0.42], [-s * 0.44, s * 0.16], [s * 0.44, s * 0.16]]) {
      g.beginPath(); g.arc(ox, oy, s * 0.38, 0, Math.PI * 2); g.fill();
    }
    g.beginPath(); g.moveTo(-s * 0.24, s * 0.88); g.lineTo(0, s * 0.18); g.lineTo(s * 0.24, s * 0.88); g.closePath(); g.fill();
  }
  g.restore();
}

// Helper to draw a tiny gilded royal crown (matching the Alice playing cards!)
function drawCrown(g, cx, cy, s) {
  g.save();
  g.translate(cx, cy);
  g.fillStyle = '#e8b33c';
  g.strokeStyle = '#6b4514';
  g.lineWidth = s * 0.08;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(-s * 0.92, s * 0.45);
  g.lineTo(-s * 1.05, -s * 0.48);
  g.lineTo(-s * 0.42, -s * 0.02);
  g.lineTo(0, -s * 0.68);
  g.lineTo(s * 0.42, -s * 0.02);
  g.lineTo(s * 1.05, -s * 0.48);
  g.lineTo(s * 0.92, s * 0.45);
  g.closePath();
  g.fill(); g.stroke();
  // Velvet ruby band & pearl tips
  g.fillStyle = '#c82636';
  g.fillRect(-s * 0.86, s * 0.18, s * 1.72, s * 0.22);
  g.fillStyle = '#fff8df';
  for (const [px, py] of [[-s * 1.05, -s * 0.54], [0, -s * 0.74], [s * 1.05, -s * 0.54]]) {
    g.beginPath(); g.arc(px, py, s * 0.12, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function makePlayingCard({ w, h, rank, suit, color, hero = false, seed = 310 }) {
  const pts = playingCardPts(w, h, 0.16);
  return makeCard(pts, {
    paint: (P) => {
      const { box } = P, { x0, y0, w: bw, h: bh } = box;
      // Aged warm vintage ivory parchment paper + felt grain
      P.gradient('#fffdf4', '#eddab2', 0.14);
      P.felt(0.38);
      // Ornate gold & vintage sepia double inner playing-card frame
      P.layer((g) => {
        g.strokeStyle = '#d49d39';
        g.lineWidth = hero ? 0.055 : 0.042;
        g.beginPath(); g.roundRect(x0 + 0.14, y0 + 0.14, bw - 0.28, bh - 0.28, 0.11); g.stroke();
        g.strokeStyle = hero ? '#c62838' : '#8d6833';
        g.lineWidth = 0.022;
        g.beginPath(); g.roundRect(x0 + 0.21, y0 + 0.21, bw - 0.42, bh - 0.42, 0.08); g.stroke();
        // Tiny ornamental gold corner diamonds
        g.fillStyle = '#d49d39';
        for (const [cx, cy] of [[x0 + 0.21, y0 + 0.21], [x0 + bw - 0.21, y0 + 0.21], [x0 + 0.21, y0 + bh - 0.21], [x0 + bw - 0.21, y0 + bh - 0.21]]) {
          g.beginPath(); g.arc(cx, cy, 0.038, 0, Math.PI * 2); g.fill();
        }
      }, '#d49d39', { lip: 0.26 });

      // Crisp suit indices, royal crown, and centerpiece art (upright flipped-Y space)
      P.layer((g) => {
        g.save();
        g.translate(0, y0 + bh * 0.5);
        g.scale(1, -1);
        const hw = bw / 2, hh = bh / 2;

        // Classic playing-card corner indices — placed on top-left & top-right so every fanned card's rank & suit stays visible!
        const corners = hero ? [[-1, -1], [1, 1]] : [[-1, -1], [1, -1]];
        for (const [cxDir, cyDir] of corners) {
          g.save();
          g.translate(cxDir * (hw - 0.36), cyDir * (hh - 0.42));
          if (cyDir > 0) g.rotate(Math.PI);
          g.fillStyle = color;
          g.font = `800 ${hero ? '0.30' : '0.32'}px Georgia, "Times New Roman", serif`;
          g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(rank, 0, 0);
          drawSuit(g, suit, 0, 0.32, 0.13, color);
          g.restore();
        }

        if (hero) {
          // Center royal hero card: gilded crown + crisp breathing 「生日 / 快乐」 + crimson heart!
          drawCrown(g, 0, -hh + 0.46, 0.33);

          // Delicate golden ornamental divider lines framing 「生日快乐」 with generous breathing room
          g.strokeStyle = '#d49d39'; g.lineWidth = 0.024;
          g.beginPath(); g.moveTo(-0.78, -0.72); g.lineTo(0.78, -0.72); g.stroke();
          g.beginPath(); g.moveTo(-0.78, 0.78); g.lineTo(0.78, 0.78); g.stroke();

          g.font = '800 0.56px "Yuanti SC", "STYuanti-SC-Bold", "Hiragino Maru Gothic ProN", "YouYuan", "PingFang SC", sans-serif';
          g.textAlign = 'center'; g.textBaseline = 'middle';
          // Warm gold embossed drop shadow
          g.fillStyle = 'rgba(216, 160, 52, 0.42)';
          g.fillText('生日', 0.025, -0.29);
          g.fillText('快乐', 0.025, 0.37);
          // Crisp cream halo + rich royal crimson ink
          g.lineWidth = 0.036; g.strokeStyle = '#fff9eb';
          g.strokeText('生日', 0, -0.32);
          g.strokeText('快乐', 0, 0.34);
          g.fillStyle = '#b11e30';
          g.fillText('生日', 0, -0.32);
          g.fillText('快乐', 0, 0.34);

          // Bottom crimson heart flanked by tiny golden pearls
          drawSuit(g, 'heart', 0, hh - 0.42, 0.22, '#c82636');
          g.fillStyle = '#e5ae3a';
          for (const sx of [-0.44, 0.44]) {
            g.beginPath(); g.arc(sx, hh - 0.42, 0.05, 0, Math.PI * 2); g.fill();
          }
        } else {
          // Flanking royal playing cards: crown + bold central suit pip (just like Alice reference!)
          drawCrown(g, 0, -0.46, 0.28);
          drawSuit(g, suit, 0, 0.28, 0.46, color);
          // Subtle inner gold sparkle on center pip
          g.fillStyle = '#f8e090';
          g.beginPath(); g.arc(0, 0.24, 0.08, 0, Math.PI * 2); g.fill();
        }
        g.restore();
      }, color, { lip: 0.3 });

      P.innerShade('#7d5d2d', { alpha: 0.22, blurPx: 4 });
    },
    paper: H.paper, thickness: 0.08, edgeWidth: 0.042, pxPerUnit: hero ? 104 : 78, seed,
  });
}

// Assemble the 5-card royal fan (hinges up & fans out smoothly when revealed!)
const fanCardSpecs = [
  { w: 1.72, h: 2.38, rank: 'A', suit: 'club', color: '#243038', x: -1.78, y: -0.06, z: -0.18, rot: 0.46, seed: 311 },
  { w: 1.82, h: 2.52, rank: 'K', suit: 'spade', color: '#243038', x: -0.96, y: 0.04, z: -0.09, rot: 0.23, seed: 312 },
  { w: 1.82, h: 2.52, rank: 'Q', suit: 'diamond', color: '#c82636', x: 0.96, y: 0.04, z: -0.09, rot: -0.23, seed: 313 },
  { w: 1.72, h: 2.38, rank: 'J', suit: 'heart', color: '#c82636', x: 1.78, y: -0.06, z: -0.18, rot: -0.46, seed: 314 },
  { w: 2.26, h: 2.98, rank: '♥', suit: 'heart', color: '#c82636', x: 0, y: 0.08, z: 0.05, rot: 0, hero: true, seed: 315 },
];
const birthdayFanCards = [];
for (const spec of fanCardSpecs) {
  const pivot = new T.Group();
  pivot.position.set(0, 0.04, spec.z);
  const mesh = makePlayingCard(spec);
  pivot.add(mesh);
  birthdayHinge.add(pivot);
  birthdayFanCards.push({ pivot, targetX: spec.x, targetY: spec.y, targetRot: spec.rot });
}

// 3D Layered Papercraft Spiral Roses & Emerald Notched Leaves framing the card fan base (just like Panel 1!)
const roseClusterPiece = P2.drawnPiece((g) => {
  const ink = (lw = 0.03) => { g.strokeStyle = '#2a180d'; g.lineWidth = lw; g.lineJoin = 'round'; };
  // Dark emerald notched paper leaves behind the roses
  for (const [lx, ly, rot, col] of [[-0.58, 0.52, 0.62, '#1f6440'], [0.56, 0.48, -0.58, '#2d7a4c'], [0.05, 0.78, 0.08, '#1a5235']]) {
    g.save(); g.translate(lx, ly); g.rotate(rot);
    g.fillStyle = col;
    g.beginPath(); g.ellipse(0, 0, 0.46, 0.21, 0, 0, Math.PI * 2); g.fill();
    ink(0.026); g.stroke();
    g.strokeStyle = '#8ac49a'; g.lineWidth = 0.018;
    g.beginPath(); g.moveTo(-0.32, 0); g.lineTo(0.32, 0); g.stroke();
    g.restore();
  }
  // Helper for scalloped spiral papercraft rose (crimson or champagne-cream!)
  const drawRose = (cx, cy, rad, outerCol, midCol, innerCol, rimCol) => {
    g.save(); g.translate(cx, cy);
    // Scalloped 6-petal base
    g.fillStyle = outerCol;
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      g.arc(Math.cos(a) * rad * 0.42, Math.sin(a) * rad * 0.42, rad * 0.56, 0, Math.PI * 2);
    }
    g.fill();
    // Crisp cream paper edge on outer petals
    g.strokeStyle = rimCol; g.lineWidth = 0.032;
    g.beginPath(); g.arc(0, 0, rad * 0.88, 0, Math.PI * 2); g.stroke();
    // Mid petal swirl
    g.fillStyle = midCol;
    g.beginPath(); g.arc(0, 0, rad * 0.62, 0, Math.PI * 2); g.fill();
    g.strokeStyle = rimCol; g.lineWidth = 0.028; g.stroke();
    // Inner golden-cream spiral bud
    g.fillStyle = innerCol;
    g.beginPath(); g.arc(0, 0, rad * 0.34, 0, Math.PI * 2); g.fill();
    g.strokeStyle = rimCol; g.lineWidth = 0.026;
    g.beginPath(); g.arc(0, 0, rad * 0.22, 0.2, Math.PI * 1.85); g.stroke();
    g.restore();
  };
  // Cream champagne rose tucked slightly above
  drawRose(0.28, 0.90, 0.36, '#ead8b4', '#f8ecd2', '#e0c088', '#fffaf0');
  // Hero velvety crimson Alice rose in front!
  drawRose(-0.14, 0.56, 0.46, '#b81f2c', '#dc343f', '#f16958', '#fae7c8');
}, { w: 2.55, h: 1.95, res: 80, name: 'alice-rose-cluster' });
const roseClusterMat = H.printed(roseClusterPiece[0], roseClusterPiece[1], { res: 1.0 });
for (const side of [-1, 1]) {
  const roses = makeCard(roseClusterPiece[0], { materials: roseClusterMat, paper: H.paper, thickness: 0.065, edgeWidth: 0.038, seed: 320 + side });
  roses.position.set(side * 2.05, -0.02, 0.22);
  roses.scale.set(side * 0.88, 0.88, 1);
  birthdayHinge.add(roses);
}

// ---- 10. Paper Life: Snowflakes + Golden Wonderland Sparkles ------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: 3.6, seed: 25, wind: [0.55, 0.3], box:{w:7,d:11,h:5.6} });
life.fallers({ count: 145, cut: 'flake', colors: ['#ffffff', '#eaf3ff', '#fff4d6'], size: [0.04, 0.095], fall: [0.28, 0.55], sway: 0.18, wind:.21 });
life.motes({ count: isPhone ? 18 : 28, colors: [C.amberGlow, C.goldHi, '#86f2e8'], size: [0.055, 0.09], height: [0.5, 4.4], glow: 0.95 });
H.onStep((t, dt) => life.update(dt, H.target));
H.onRestart(() => life.reset(H.target));

// ---- 11. 4-Act Choreography: Girl, Flapping Butterfly, Blooming Petals, Dynamic Mood & Camera ---------------------
let filmOn = false;

function girlState(t) {
  const s = filmOn ? Math.min(FILM, Math.max(0, t)) : 0;
  let z, x, y = 0, rock = 0;
  if (s < 11.2) {
    // Act I: Little girl waits quietly in the mossy woodland clearing while the butterfly finds her and lands on her shoulder (s=7.8..10.6)!
    z = START_Z;
    x = pathX(z);
    const greet = smootherstep(7.8, 8.6, s) * (1 - smootherstep(10.0, 10.9, s));
    y = greet * Math.abs(Math.sin(s * 6.0)) * 0.14 + (1 - greet) * Math.abs(Math.sin(s * 2.2)) * 0.03;
    rock = greet * Math.sin(s * 5.2) * 0.06 + (1 - greet) * Math.sin(s * 2.0) * 0.02;
  } else if (s < 28.0) {
    // Act II: Following the butterfly weaving joyfully through the mossy woodcut forest & archway (z = START_Z -> CAKE_Z + 10.2)
    const u = smootherstep(11.2, 28.0, s);
    z = START_Z + ((CAKE_Z + 10.2) - START_Z) * u;
    const approach = smootherstep(23.5, 28.0, s);
    const weave = Math.sin(u * Math.PI * 3.0) * 0.65 * (1 - approach) * smootherstep(0, 0.15, u);
    x = pathX(z) * (1 - approach) + CLR_X * approach + weave;
    y = Math.abs(Math.sin(s * 7.4)) * 0.25;
    rock = Math.sin(s * 7.4) * 0.08;
  } else {
    // Walk up the gilded steps and through the two pierced walls.
    const walk = smootherstep(31, 38, s);
    z = CAKE_Z + 10.2 - 27.2 * walk;
    x = CLR_X;
    const floor = 2.24 * smootherstep(8.9, 5.35, z - CAKE_Z) * smootherstep(-9, -5.4, z - CAKE_Z);
    const cheerStep = Math.sin(walk * Math.PI);
    const cheer = smootherstep(38.0, 39.0, s) * (1 - smootherstep(43.2, 45.0, s));
    y = floor + cheerStep * Math.abs(Math.sin(s * 8.8)) * 0.19 + cheer * Math.abs(Math.sin(s * 8.4)) * 0.36 + (1 - cheer) * Math.abs(Math.sin(s * 2.4)) * 0.05;
    rock = cheer * Math.sin(s * 8.4) * 0.09 + (1 - cheer) * Math.sin(s * 2.2) * 0.025;
  }
  return { x, y, z, rock };
}

function butterflyState(t) {
  const s = filmOn ? Math.min(FILM, Math.max(0, t)) : 0;
  const gs = girlState(s);
  // Exact right-shoulder perch on the little girl's yellow coat shoulder/sleeve
  const shX = gs.x + 0.68, shY = gs.y + 1.56, shZ = gs.z + 0.14;
  let x, y, z, yaw = 0, flapHz = 24, flapAmp = 0.85, scale = 0.46;
  if (!filmOn) {
    // True wide establishing shot: delicate glowing butterfly hovering above the mossy woodcut forest canopy!
    x = -4.2; y = 7.4; z = START_Z + 11.2; yaw = 0.55; flapHz = 18; flapAmp = 0.78; scale = 0.50;
  } else if (s < 7.8) {
    // Swoop from wide forest treetops through the trees right down onto the little girl's right shoulder!
    const u = smootherstep(0.0, 7.8, s);
    const arc = Math.sin(u * Math.PI);
    x = -4.2 * (1 - u) + shX * u + Math.sin(u * Math.PI * 2.0) * 1.9 * arc;
    y = 7.4 * (1 - u) + shY * u + arc * 0.65 + Math.sin(s * 3.8) * 0.18 * (1 - u);
    z = (START_Z + 11.2) * (1 - u) + shZ * u;
    yaw = 0.5 * (1 - u) + Math.cos(u * Math.PI * 2.0) * 0.45 * arc;
    flapHz = 24 - 16 * smootherstep(6.2, 7.8, s);
    flapAmp = 0.85 - 0.55 * smootherstep(6.4, 7.8, s);
    scale = 0.50 - 0.14 * smootherstep(5.5, 7.8, s);
  } else if (s < 10.6) {
    // Tender moment: dainty butterfly perched right on the little girl's right shoulder with gentle wingbeats!
    x = shX;
    y = shY + Math.sin(s * 3.2) * 0.02;
    z = shZ;
    yaw = 0.32 + Math.sin(s * 1.6) * 0.1;
    flapHz = 6.5;
    flapAmp = 0.28;
    scale = 0.36;
  } else if (s < 13.0) {
    // Joyful lift-off from her shoulder, dancing ahead to invite her into the woods!
    const u = smootherstep(10.6, 13.0, s);
    const leadZ = gs.z - 3.6;
    const leadX = pathX(leadZ) + Math.sin(s * 2.3) * 1.45;
    x = shX * (1 - u) + leadX * u;
    y = shY * (1 - u) + (2.75 + Math.sin(s * 3.8) * 0.35) * u + Math.sin(u * Math.PI) * 0.65;
    z = shZ * (1 - u) + leadZ * u;
    yaw = Math.atan2(Math.cos(s * 2.3) * 1.4, -2.5) * u + 0.32 * (1 - u);
    flapHz = 10 + 16 * u;
    flapAmp = 0.32 + 0.53 * u;
    scale = 0.36 + 0.10 * u;
  } else if (s < 28.0) {
    // Weaving playfully ahead of the little girl through the woodland & giant mushroom archway!
    const u = smootherstep(13.0, 28.0, s);
    const approach = smootherstep(23.0, 28.0, s);
    z = gs.z - 3.6 - Math.sin(u * Math.PI) * 1.0;
    x = (pathX(z) * (1 - approach) + CLR_X * approach) + Math.sin(s * 2.3) * (1.55 - approach * 0.45);
    y = 2.65 + Math.sin(s * 3.6) * 0.45 + smootherstep(24, 27.5, s) * 1.1;
    yaw = Math.atan2(Math.cos(s * 2.3) * 1.5, -2.5);
  } else if (s < 36.5) {
    const enter = smootherstep(29, 32.6, s);
    x = CLR_X + Math.sin(s * 2.4) * (1.4 - enter * 0.92);
    z = gs.z - 3.6;
    y = 3.75 + 1.05 * enter + 0.19 * Math.sin(s * 3.8);
    yaw = 0.4 * Math.sin(s * 2);
  } else {
    x = CLR_X + 1.5 * Math.sin(s * 1.3); y = 4.3 + 0.38 * Math.sin(s * 2.2); z = gs.z - 1.4;
    yaw = 0.28; flapHz = 13; flapAmp = 0.7;
  }
  return { x, y, z, yaw, flapHz, flapAmp, scale };
}

// Smooth color interpolation for Soft Mossy Woodland Meadow -> Warm Golden Candlelit Cake World!
const colKeyCool = new T.Color('#fff6e4'), colKeyWarm = new T.Color('#ffebc8');
const colFillCool = new T.Color('#c2d8bd'), colFillWarm = new T.Color('#f0c898');
const colHazeCool = new T.Color('#c6d6c1'), colHazeWarm = new T.Color('#e8d2b2');
const colSkyCool = new T.Color('#cfe0cb'), colSkyWarm = new T.Color('#f0dcc0');
const tmpColor = new T.Color();

const cam = (t) => {
  const s = filmOn ? Math.min(FILM, Math.max(0, t)) : 0;
  const gs = girlState(s);
  const bs = butterflyState(s);

  // Act I cinematic progression:
  //   1) True wide establishing vista discovering the glowing butterfly high above the mossy woods (s = 0 .. 2.4)
  //   2) Glide smoothly along the butterfly's POV down through the trees toward the little girl (s = 2.4 .. 8.2)
  //   3) Intimate close-up as butterfly perches delicately on her right shoulder (s = 8.2 .. 10.8)
  //   4) Pull back and weave gracefully through the mossy woodland behind girl & butterfly (s = 10.8 .. 28)
  const pov = smootherstep(0.3, 4.4, s);
  const land = smootherstep(6.0, 8.6, s);
  const weave = smootherstep(10.6, 14.8, s);
  const cake = smootherstep(22, 28, s);
  const entry = smootherstep(31, 35, s);
  const party = smootherstep(35, 39, s);

  const widePos = [-6.4, 21.5, START_Z + 36.5];
  const wideTgt = [-3.6, 6.2, START_Z + 7.2];

  const bPovPos = [bs.x * 0.78 + 0.55 * land, 6.0 + (1 - land) * 4.2, bs.z + 11.2 + (1 - land) * 4.8];
  const bPovTgt = [bs.x * (1 - land * 0.45) + gs.x * (land * 0.45), bs.y * (1 - land * 0.15) + 1.95 * (land * 0.15), bs.z - 1.2];

  const act1Pos = widePos.map((v, i) => v * (1 - pov) + bPovPos[i] * pov);
  const act1Tgt = wideTgt.map((v, i) => v * (1 - pov) + bPovTgt[i] * pov);

  // Woodland adventure weave -> Cake World -> Railway Village Finale
  const swayX = Math.sin(s * 0.95) * 1.15 * (1 - cake);
  const advTgt = [gs.x + swayX * 0.55, 2.85 + cake * 1.06 + party * 0.9, gs.z - 3.3 - cake * 2.1];
  const advPos = [gs.x + swayX, 12.2 + cake * 5.1 - 12.1 * entry + 7.6 * party, gs.z + 19.8 + cake * 14.2 - 21 * entry + 19 * party];

  const tgt = act1Tgt.map((v, i) => v * (1 - weave) + advTgt[i] * weave);
  const pos = act1Pos.map((v, i) => v * (1 - weave) + advPos[i] * weave);
  const dist = Math.hypot(...pos.map((v, i) => v - tgt[i]));
  const focus = !filmOn ? [-2.6, 5.2, START_Z + 5.2] : (s < 8.5 ? [bs.x, bs.y, bs.z] : [gs.x, 2, gs.z]);
  // Calibrated xikhar/papercraft tilt-shift macro lens (sharp subject band + soft miniature bokeh far & near!)
  const focusBand = s >= 42.5 ? 0.36 : 0.34;
  const maxBlur = s >= 42.5 ? 5.6 : 6.2;
  return { tgt, pos, dist, yaw: 0, pitchDeg: 20, focus, focusBand, maxBlur };
};

const continuity = checkContinuity(cam, { duration: FILM, fps: 30, maxPosStep: 2.2, maxDistStep: 2.0 });
if (!continuity.ok) console.warn('camera path', continuity.issues);

H.setCameraController((t, dt, ctx) => {
  const s = filmOn ? Math.min(FILM, Math.max(0, t)) : 0;
  // 1) Update 10-Card 3D Striding Paper-Doll Little Girl (boots & arms swing naturally with stride!)
  const gs = girlState(t);
  girlH.group.position.set(gs.x, 0.03 + gs.y, gs.z);
  girlHop.rotation.z = gs.rock * 0.72;
  const walking = (s > 11.2 && s < 28.0) || (s > 31.0 && s < 38.0);
  const stridePhase = s * 7.6;
  const strideAmp = walking ? 0.34 : 0.0;
  leftLegPivot.rotation.x = Math.sin(stridePhase) * strideAmp;
  rightLegPivot.rotation.x = -Math.sin(stridePhase) * strideAmp;
  leftArmPivot.rotation.x = -Math.sin(stridePhase) * strideAmp * 0.7;
  rightArmPivot.rotation.x = Math.sin(stridePhase) * strideAmp * 0.7;
  // Gentle yaw into path curves when weaving through the woods
  const nextGs = girlState(Math.min(FILM, s + 0.15));
  const dxWalk = nextGs.x - gs.x;
  girlRig.rotation.y = walking ? Math.max(-0.28, Math.min(0.28, -dxWalk * 1.4)) : 0;

  // 2) Update 3D Hinged Flapping Butterfly
  const bs = butterflyState(t);
  butterflyRig.position.set(bs.x, bs.y, bs.z);
  butterflyRig.rotation.y = bs.yaw;
  butterflyRig.scale.setScalar(bs.scale ?? 1.0);
  const flap = Math.sin((filmOn ? t : performance.now() * 0.001) * bs.flapHz) * (bs.flapAmp ?? 0.85);
  rightWingPivot.rotation.z = 0.22 + flap;
  leftWingPivot.rotation.z = -(0.22 + flap);

  // 3) Keep pedestal & cake heart hidden until Act III reveal (zero flat net clutter before t=27.9 s!), then bloom the 8 green petals!
  pedestalNode.visible = s >= 27.9 && s < 34.9;
  stairs.visible=pedestalNode.visible;
  stairs.scale.y=Math.max(.001,smootherstep(28.3,29.45,s));
  express.tick(s,gs.z);
  flash.style.opacity=String(smootherstep(34.3,34.89,s)*(1-smootherstep(34.94,35.65,s)));
  for (const h of villageProps) h.group.visible=s>=34.9;
  for (const h of surpriseFriends) h.group.visible=s>=38;
  const refZ = s < 10.5 ? Math.max(gs.z, bs.z) : gs.z;
  for (const h of forest) {
    const dz = h.z - refZ;
    h.group.visible = dz < 7.5 && dz > -48 && s < 34.9;
    if (h.group.visible) {
      // Part the foreground as it passes the lens, preserving sight of the butterfly & girl on bends.
      const side = Math.sign(h.x - pathX(h.z));
      h.group.position.x = h.x + side * 6 * smootherstep(0.6, 7.2, dz);
    }
  }
  for (let i=1;i<cakePedestalAct.length;i++) cakePedestalAct[i].group.visible=s>=34.9;
  // Pop-up fanned vintage playing cards「生日快乐」hinge upright & fan out smoothly like an Alice card hand!
  const bu = smootherstep(42.8, 44.3, s);
  const fanU = smootherstep(43.1, 44.7, s);
  birthdayPopup.visible = s >= 42.8;
  if (birthdayPopup.visible) {
    const bounce = Math.sin(bu * Math.PI) * 0.14 * (1 - bu * 0.45);
    birthdayHinge.rotation.x = -Math.PI / 2 * (1 - bu) - 0.16 * bu + bounce;
    const sc = 0.56 + 0.20 * bu;
    birthdayPopup.scale.setScalar(sc);
    for (const fc of birthdayFanCards) {
      fc.pivot.position.x = fc.targetX * fanU;
      fc.pivot.position.y = 0.04 + fc.targetY * fanU;
      fc.pivot.rotation.z = fc.targetRot * fanU;
    }
  }
  cakeHeartNode.visible = s >= 29.1;
  for (const { pivot, idx } of petalPivots) {
    const startT = 29.2 + idx * 0.12;
    const p = smootherstep(startT, startT + 1.0, s);
    if (p <= 0.001) {
      pivot.scale.setScalar(0.001);
    } else {
      const spring = p + Math.sin(p * Math.PI) * 0.09;
      pivot.scale.setScalar(Math.min(1.04, spring));
      pivot.rotation.x = -0.14 * (1 - p); // plump 8-lobe mousse cushions puff smoothly upright into a flower ring!
    }
  }
  // Smoothly bloom the braided cream wreath, flowers, stars & gold pearls right on top of the velvet dome (no upright flip!)
  const cp = smootherstep(30.15, 31.05, s);
  crownOrnamentGroup.visible = cp > 0.001;
  crownOrnamentGroup.scale.setScalar(cp <= 0.001 ? 0.001 : Math.min(1.04, cp + Math.sin(cp * Math.PI) * 0.06));

  // 4) Smoothly warm lighting & atmosphere from Mossy Woodland Meadow -> Candlelit Cake World (calibrated to matte papercraft exposure & chroma!)
  const warm = smootherstep(24.0, 31.5, s);
  if (ctx.lights?.key) {
    ctx.lights.key.color.copy(colKeyCool).lerp(colKeyWarm, warm);
    ctx.lights.key.intensity = 2.02 + warm * 0.22;
  }
  if (ctx.lights?.fill) ctx.lights.fill.color.copy(colFillCool).lerp(colFillWarm, warm);
  if (ctx.lights?.hemi) ctx.lights.hemi.color.copy(colSkyCool).lerp(colSkyWarm, warm);
  tmpColor.copy(colHazeCool).lerp(colHazeWarm, warm);
  if (H.scene.background && H.scene.background.isColor) H.scene.background.copy(tmpColor);
  ctx.post.o.haze = '#' + tmpColor.getHexString();
  ctx.post.o.saturation = 0.95 - warm * 0.04;
  ctx.post.o.exposure = 0.89 + warm * 0.02;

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

// Preserve the gate pose across the first frame of playback and replays.
H.onRestart(() => {
  girlH.reset(1);
  forest.forEach((h) => h.reset(1));
});
H.cue(28.0, () => { if (filmOn) { rise(cakePedestalAct, 0.08); player.chime([65, 69, 72, 77, 81, 84], { vel: 0.11, step: 0.07 }); } });
H.cue(29.2, () => { if (filmOn) rise(cakeHeartAct, 0.1); });
H.cue(30.3, () => { if (filmOn) { rise(cakeCrownAct, 0.025); player.chime([69, 72, 77, 81, 84], { vel: 0.11, step: 0.065 }); } });
H.cue(33, () => villageProps.forEach(h=>h.reset(1)));
H.cue(38.0, () => { if (filmOn) { rise(surpriseFriends, 0.12); player.chime([69, 72, 77, 81, 84], { vel: 0.12, step: 0.065 }); } });
H.cue(43.2, () => { if (filmOn) { player.chime([72, 77, 81, 84], { vel: 0.11, step: 0.075 }); } });
H.cue(47.0, () => { if (filmOn) { player.chime([72, 77, 81, 84, 89], { vel: 0.12, step: 0.08 }); } });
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
forest.forEach((h) => h.reset(1));
if (Q.has('play') || Q.has('capture')) {
  beginFilm();
} else {
  gateEl.hidden = false;
}
window.__egift = { beginFilm, replayFilm, film: FILM, cam, girlState, butterflyState };
