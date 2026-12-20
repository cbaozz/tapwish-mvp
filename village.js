// Layered die-cut cardstock cut-outs in separate depth planes. Paint once; only move the paper.
export function village(T, scene, x) {
  const world = new T.Group();
  world.position.set(x, 0, -51);
  scene.add(world);

  // Muted matte storybook paper inks (no neon clipping; honours papercraft skill Law 7!)
  const red = '#b62e39', redHi = '#cb454b', wine = '#6e192b';
  const gold = '#e3b247', goldHi = '#f3d780', goldDeep = '#a57222';
  const navy = '#1b3161', navyHi = '#294684', navyDeep = '#112042';
  const teal = '#2a6f74', ink = '#1e1918', snow = '#f2ead8', cream = '#efe3c6';

  let seed = 253;
  const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);

  // Build an authentic papercraft cardstock cut-out (Law 5: thin dark cut edge + lit-side lip ONLY, NO sticker halo!):
  function print(w, h, px, py, pz, paint, parent = world, ppu = 72, opts = {}) {
    const { cardstock = true, thickness = 0.14 } = opts;
    const cw = Math.round(w * ppu), ch = Math.round(h * ppu);

    // Offscreen artwork & emissive glow canvases
    const art = document.createElement('canvas');
    art.width = cw; art.height = ch;
    const g = art.getContext('2d');
    const em = document.createElement('canvas');
    em.width = cw; em.height = ch;
    const eg = em.getContext('2d');

    const setup = (ctx) => {
      ctx.scale(ppu, ppu);
      ctx.translate(w / 2, h);
      ctx.scale(1, -1);
    };
    setup(g);
    setup(eg);

    const fill = (color, ctx = g) => { ctx.fillStyle = color; ctx.fill(); };
    const box = (bx, by, bw, bh, color, r = 0) => {
      g.beginPath(); g.roundRect(bx, by, bw, bh, r); fill(color);
    };
    const oval = (ox, oy, a, b, color) => {
      g.beginPath(); g.ellipse(ox, oy, a, b, 0, 0, Math.PI * 2); fill(color);
    };
    const poly = (color, ...p) => {
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.closePath(); fill(color);
    };
    const star = (sx, sy, rOut, rIn, color, pts = 5) => {
      g.beginPath();
      for (let i = 0; i < pts * 2; i++) {
        const a = (i * Math.PI) / pts + Math.PI / 2;
        const r = i % 2 === 0 ? rOut : rIn;
        g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
      }
      g.closePath(); fill(color);
    };
    const glowRect = (gx, gy, gw, gh, col = '#ffdf78', r = 0.08) => {
      eg.beginPath(); eg.roundRect(gx, gy, gw, gh, r); fill(col, eg);
    };
    const glowOval = (gx, gy, a, b, col = '#ffe896') => {
      eg.beginPath(); eg.ellipse(gx, gy, a, b, 0, 0, Math.PI * 2); fill(col, eg);
    };
    const archWin = (wx, wy, ww, wh, frame = gold) => {
      const r = ww * 0.5;
      const bodyH = Math.max(0.05, wh - r);
      g.beginPath();
      g.moveTo(wx - 0.05, wy - 0.04); g.lineTo(wx + ww + 0.05, wy - 0.04);
      g.lineTo(wx + ww + 0.05, wy + bodyH); g.arc(wx + r, wy + bodyH, r + 0.05, 0, Math.PI);
      g.closePath(); fill(frame);
      g.shadowColor = '#ffb426'; g.shadowBlur = 12;
      g.beginPath();
      g.moveTo(wx, wy); g.lineTo(wx + ww, wy);
      g.lineTo(wx + ww, wy + bodyH); g.arc(wx + r, wy + bodyH, r, 0, Math.PI);
      g.closePath(); fill('#fff3aa');
      g.shadowBlur = 0;
      box(wx + r - 0.025, wy, 0.05, wh, navyDeep);
      box(wx, wy + wh * 0.45, ww, 0.045, navyDeep);
      // Warm emissive window glow
      eg.beginPath();
      eg.moveTo(wx, wy); eg.lineTo(wx + ww, wy);
      eg.lineTo(wx + ww, wy + bodyH); eg.arc(wx + r, wy + bodyH, r, 0, Math.PI);
      eg.closePath(); fill('#ffd86e', eg);
    };
    const window = (wx, wy, ww, wh) => {
      box(wx - 0.05, wy - 0.05, ww + 0.1, wh + 0.1, wine, 0.1);
      g.shadowColor = '#ffae20'; g.shadowBlur = 10;
      box(wx, wy, ww, wh, '#fff2a6', 0.08);
      g.shadowBlur = 0;
      box(wx + ww / 2 - 0.02, wy, 0.04, wh, '#e78d30');
      box(wx, wy + wh * 0.52, ww, 0.04, '#e78d30');
      glowRect(wx, wy, ww, wh, '#ffd86e', 0.08);
    };

    paint(box, oval, poly, window, g, { star, archWin, glowRect, glowOval });

    // Rich tactile cardstock paper-fiber & subtle tooth grain inside painted pixels
    g.globalCompositeOperation = 'source-atop';
    for (let j = 0; j < w * h * 260; j++) {
      g.fillStyle = rand() > 0.48 ? 'rgba(255, 250, 236, 0.18)' : 'rgba(38, 24, 18, 0.12)';
      g.fillRect((rand() - 0.5) * w, rand() * h, rand() * 0.09 + 0.015, 0.018);
    }
    g.globalCompositeOperation = 'source-over';

    if (!cardstock) {
      const map = new T.CanvasTexture(art);
      map.colorSpace = T.SRGBColorSpace;
      const mesh = new T.Mesh(
        new T.PlaneGeometry(w, h).translate(0, h / 2, 0),
        new T.MeshBasicMaterial({ map, alphaTest: 0.35 })
      );
      mesh.position.set(px, py, pz);
      parent.add(mesh);
      return mesh;
    }

    // Build authentic papercraft cut edge (Law 5): thin dark-brown silhouette line + directional pale lip ONLY on upper-left lit side (ZERO even white sticker halo!)
    const out = document.createElement('canvas');
    out.width = cw; out.height = ch;
    const og = out.getContext('2d');

    const makeTint = (col) => {
      const sc = document.createElement('canvas');
      sc.width = cw; sc.height = ch;
      const sg = sc.getContext('2d');
      sg.drawImage(art, 0, 0);
      sg.globalCompositeOperation = 'source-in';
      sg.fillStyle = col;
      sg.fillRect(0, 0, cw, ch);
      return sc;
    };

    const sepiaSil = makeTint('#281911');
    const litLipSil = makeTint('#f2e5cb');
    const kraftSil = makeTint('#b89a6e');

    // 1) Crisp 2.0px dark-sepia printed cut-edge right on silhouette
    const edgeR = 2.0;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      og.drawImage(sepiaSil, Math.cos(a) * edgeR, Math.sin(a) * edgeR);
    }
    // 2) Subtle warm paper highlight lip ONLY along the upper-left key-lit rim (never a 360° white sticker halo)
    og.drawImage(litLipSil, -1.6, -1.6);
    // 3) Matte printed collage artwork on top
    og.drawImage(art, 0, 0);

    // Tactile kraft-edge backing texture matching exact cut silhouette
    const edgeCanvas = document.createElement('canvas');
    edgeCanvas.width = cw; edgeCanvas.height = ch;
    const edg = edgeCanvas.getContext('2d');
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      edg.drawImage(kraftSil, Math.cos(a) * edgeR, Math.sin(a) * edgeR);
    }
    edg.drawImage(kraftSil, 0, 0);

    const map = new T.CanvasTexture(out);
    map.colorSpace = T.SRGBColorSpace;
    const emMap = new T.CanvasTexture(em);
    emMap.colorSpace = T.SRGBColorSpace;
    const edgeMap = new T.CanvasTexture(edgeCanvas);
    edgeMap.colorSpace = T.SRGBColorSpace;

    const geo = new T.PlaneGeometry(w, h).translate(0, h / 2, 0);
    const frontMat = new T.MeshLambertMaterial({
      map,
      emissive: new T.Color('#ffe4a8'),
      emissiveMap: emMap,
      emissiveIntensity: 0.46,
      alphaTest: 0.38,
    });
    const backMat = new T.MeshLambertMaterial({
      map: edgeMap,
      color: '#cfb285',
      alphaTest: 0.38,
    });
    const backDeepMat = new T.MeshLambertMaterial({
      map: edgeMap,
      color: '#7f6440',
      alphaTest: 0.38,
    });

    const cardGroup = new T.Group();
    cardGroup.position.set(px, py, pz);
    const frontMesh = new T.Mesh(geo, frontMat);
    frontMesh.castShadow = true;
    frontMesh.receiveShadow = true;
    cardGroup.add(frontMesh);

    // Physical 3D layered cardboard thickness slabs behind the front face!
    const midSlab = new T.Mesh(geo, backMat);
    midSlab.position.set(0.025, -0.02, -thickness * 0.5);
    const backSlab = new T.Mesh(geo, backDeepMat);
    backSlab.position.set(0.05, -0.04, -thickness);
    cardGroup.add(midSlab, backSlab);

    // Expose front material on group for cloud opacity animation compatibility
    cardGroup.userData.frontMat = frontMat;
    cardGroup.userData.backMats = [backMat, backDeepMat];
    parent.add(cardGroup);
    return cardGroup;
  }

  // 1. Enchanted Deep Winter-Night Sky Backdrop (seamless painted paper sky)
  const sky = print(32, 26, 0, -1, -26, (b, o, p, win, g, { star }) => {
    const dusk = g.createLinearGradient(0, 0, 0, 26);
    dusk.addColorStop(0, '#96bce0');
    dusk.addColorStop(0.28, '#365899');
    dusk.addColorStop(0.65, '#192f69');
    dusk.addColorStop(1, '#0c183c');
    b(-16, 0, 32, 26, dusk);
    for (let j = 0; j < 240; j++) {
      const sx = rand() * 32 - 16, sy = 9 + rand() * 16.5, r = 0.025 + rand() * 0.055;
      o(sx, sy, r, r, '#fff5ce');
      if (j % 9 === 0) star(sx, sy, 0.17, 0.055, goldHi, 4);
    }
    g.shadowColor = '#fff4ba';
    g.shadowBlur = 70;
    o(-5.6, 16.1, 1.5, 1.5, '#fff2be');
    g.shadowBlur = 0;
    for (let i = -14; i <= 14; i += 2.2) {
      o(i, 0, 5.2, 3.6 + rand() * 2.5, '#688fc2');
    }
    for (let i = -13; i <= 13; i += 2.6) {
      o(i, 0, 4.6, 2.1 + rand() * 1.6, '#b7d4ee');
    }
  }, world, 52, { cardstock: false });
  sky.removeFromParent();
  sky.position.set(x, -1, -77);
  scene.add(sky);

  // 2. Royal Midnight-Navy & Gilded-Gold Round-Tower Winter Castle (Die-cut layered cardstock!)
  print(21, 19, 0, 0, -21, (b, o, p, win, g, { star, archWin, glowOval }) => {
    b(-7.6, 0, 15.2, 7.6, navyDeep);
    b(-7.6, 7.1, 15.2, 0.24, gold);
    b(-7.6, 7.34, 15.2, 0.26, snow);
    for (let cx = -6.8; cx <= 6.8; cx += 1.7) {
      archWin(cx - 0.34, 4.4, 0.68, 1.55, goldDeep);
    }

    const drawSpireTower = (tx, th, r, hasClock = false) => {
      g.save();
      g.translate(tx, 0);
      const grad = g.createLinearGradient(-r, 0, r, 0);
      grad.addColorStop(0, navyDeep);
      grad.addColorStop(0.35, navyHi);
      grad.addColorStop(0.72, navy);
      grad.addColorStop(1, navyDeep);
      b(-r, 0, r * 2, th, grad);
      b(-r, 0, 0.1, th, goldDeep);
      b(r - 0.1, 0, 0.1, th, goldDeep);
      for (const bandY of [th * 0.36, th * 0.64, th - 0.26]) {
        b(-r - 0.08, bandY, r * 2 + 0.16, 0.16, gold, 0.04);
      }
      for (const wy of [th * 0.42, th * 0.69]) {
        const ww = r * 0.56, wh = 1.38;
        archWin(-r * 0.66, wy, ww, wh, gold);
        archWin(r * 0.1, wy, ww, wh, gold);
      }
      b(-r - 0.18, th - 0.12, r * 2 + 0.36, 0.22, wine);
      b(-r - 0.22, th + 0.02, r * 2 + 0.44, 0.14, gold);
      const top = th + r * 2.15;
      p(navyDeep, -r * 1.24, th + 0.14, 0, top, r * 1.24, th + 0.14);
      p(navyHi, -r * 0.62, th + 0.14, 0, top, r * 0.22, th + 0.14);
      for (let j = 1; j < 4; j++) {
        const a = 1 - j / 4;
        b(-1.22 * r * a, th + 0.14 + j * r * 0.52, 2.44 * r * a, 0.08, gold, 0.03);
      }
      b(-1.28 * r, th + 0.06, 2.56 * r, 0.2, snow, 0.09);
      b(-0.045, top - 0.15, 0.09, 1.25, gold);
      star(0, top + 0.12, 0.22, 0.09, goldHi, 5);
      p(red, 0.04, top + 1.05, 1.15, top + 0.78, 0.04, top + 0.5);
      if (hasClock) {
        o(0, th - 1.15, 0.68, 0.68, gold);
        o(0, th - 1.15, 0.56, 0.56, '#fff6cc');
        glowOval(tx, th - 1.15, 0.52, 0.52, '#ffe89c');
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          o(Math.cos(a) * 0.45, th - 1.15 + Math.sin(a) * 0.45, 0.035, 0.035, ink);
        }
        b(-0.035, th - 1.15, 0.07, 0.38, ink);
        b(0, th - 1.18, 0.28, 0.065, ink);
      }
      g.restore();
    };

    drawSpireTower(-7.1, 8.8, 1.05, false);
    drawSpireTower(7.1, 9.0, 1.05, false);
    drawSpireTower(-4.7, 11.4, 1.38, true);
    drawSpireTower(4.8, 11.2, 1.35, false);

    // Grand cylindrical central round keep tower
    {
      const r = 3.15, h = 12.6;
      const cyl = g.createLinearGradient(-r, 0, r, 0);
      cyl.addColorStop(0, navyDeep);
      cyl.addColorStop(0.22, navy);
      cyl.addColorStop(0.5, '#2b4f9e');
      cyl.addColorStop(0.8, navy);
      cyl.addColorStop(1, navyDeep);
      b(-r, 0, r * 2, h, cyl);

      for (const rx of [-r + 0.08, -r * 0.54, 0, r * 0.54, r - 0.14]) {
        b(rx - 0.06, 0, 0.12, h, goldDeep);
        b(rx - 0.025, 0, 0.05, h, goldHi);
      }
      for (const by of [4.2, 7.65, 11.25]) {
        b(-r - 0.14, by, r * 2 + 0.28, 0.22, gold, 0.05);
        b(-r - 0.1, by - 0.16, r * 2 + 0.2, 0.14, navyDeep);
        for (let sx = -r + 0.45; sx <= r - 0.45; sx += 0.9) {
          star(sx, by + 0.11, 0.085, 0.035, snow, 4);
        }
      }
      for (const tier of [{ y: 4.75, wh: 2.35 }, { y: 8.2, wh: 2.45 }]) {
        for (const [wx, ww] of [[-2.52, 0.72], [-1.36, 0.92], [0.44, 0.92], [1.8, 0.72]]) {
          archWin(wx, tier.y, ww, tier.wh, gold);
        }
      }
      star(0, 11.82, 0.34, 0.14, goldHi, 8);
      o(0, 11.82, 0.12, 0.12, snow);

      b(-r - 0.28, h - 0.15, r * 2 + 0.56, 0.38, wine, 0.08);
      b(-r - 0.34, h + 0.14, r * 2 + 0.68, 0.2, gold, 0.07);
      o(0, h + 0.48, r * 1.06, 1.05, goldDeep);
      o(0, h + 0.62, r * 0.98, 0.92, '#f5d47a');
      o(0, h + 0.8, r * 0.82, 0.62, snow);
      for (let i = -4; i <= 4; i++) {
        const px = i * 0.76;
        p(navy, px - 0.22, h + 0.3, px, h + 0.96, px + 0.22, h + 0.3);
        o(px, h + 0.98, 0.07, 0.07, goldHi);
      }
      b(-0.06, h + 1.15, 0.12, 1.9, gold);
      star(0, h + 3.05, 0.34, 0.14, goldHi, 5);
      p(red, 0.06, h + 2.8, 1.35, h + 2.48, 0.06, h + 2.16);
    }
  }, world, 74, { rimPx: 4, thickness: 0.22 });

  // 3. Snowy Midnight-Blue Pines & Cozy Glowing Village Cottages (Die-cut cardstock!)
  print(23, 6.6, 0, 0, -17, (b, o, p, win, g, { archWin }) => {
    for (const [hx, hw, hh] of [[-7.2, 2.3, 2.6], [-3.8, 2.1, 2.4], [3.6, 2.2, 2.5], [7.3, 2.3, 2.7]]) {
      b(hx - hw / 2, 0, hw, hh, navy);
      b(hx - hw / 2, 0, hw * 0.22, hh, navyDeep);
      b(hx - hw / 2 - 0.08, hh - 0.08, hw + 0.16, 0.12, gold);
      p(navyDeep, hx - hw * 0.64, hh, hx, hh + 1.45, hx + hw * 0.64, hh);
      p(snow, hx - hw * 0.64, hh + 0.06, hx, hh + 1.52, hx + hw * 0.64, hh + 0.06);
      p(navyHi, hx - hw * 0.5, hh, hx, hh + 1.15, hx + hw * 0.5, hh);
      archWin(hx - 0.55, 0.9, 0.44, 0.95, gold);
      archWin(hx + 0.12, 0.9, 0.44, 0.95, gold);
    }
    for (let j = 0; j < 20; j++) {
      const px = -10.5 + j * 1.12, ph = 1.6 + rand() * 3.2;
      p(j % 2 ? '#1c4469' : '#235c6b', px - 0.85, 0, px, ph, px + 0.85, 0);
      p('#e8f6ff', px - 0.38, ph * 0.56, px, ph, px + 0.38, ph * 0.56);
    }
    o(0, 0, 11.5, 1.25, '#c5def5');
    o(1.5, 0, 9.2, 0.78, snow);
  }, world, 64, { rimPx: 3.5, thickness: 0.16 });

  // 4. Ornate Midnight-Navy & Gilded-Gold Double-Arched Viaduct Bridge (Die-cut layered cardstock!)
  print(26, 6.4, 0, 0, -13, (b, o, p, win, g, { star, glowRect }) => {
    const bg = g.createLinearGradient(0, 0, 0, 5.6);
    bg.addColorStop(0, navyDeep);
    bg.addColorStop(0.5, navy);
    bg.addColorStop(1, navyHi);
    b(-13, 0, 26, 5.55, bg);

    for (let px = -10; px <= 10; px += 4) {
      b(px - 0.35, 0, 0.7, 5.4, navyDeep);
      b(px - 0.08, 0.2, 0.16, 4.9, goldDeep);
      const bCol = (Math.abs(px) / 4) % 2 === 0 ? red : teal;
      p(gold, px - 0.36, 4.55, px + 0.36, 4.55, px + 0.36, 3.22, px, 2.86, px - 0.36, 3.22);
      p(bCol, px - 0.29, 4.48, px + 0.29, 4.48, px + 0.29, 3.27, px, 2.97, px - 0.29, 3.27);
      star(px, 3.82, 0.18, 0.07, goldHi, 6);
    }

    for (let i = -12; i <= 12; i += 4) {
      o(i, 2.05, 1.78, 1.78, gold);
      b(i - 1.78, 0, 3.56, 2.05, gold);
      o(i, 2.05, 1.65, 1.65, navyDeep);
      b(i - 1.65, 0, 3.3, 2.05, navyDeep);
      g.globalCompositeOperation = 'destination-out';
      o(i, 2.05, 1.48, 1.48, '#000');
      b(i - 1.48, 0, 2.96, 2.05, '#000');
      g.globalCompositeOperation = 'source-over';

      b(i - 0.03, 3.12, 0.06, 0.44, gold);
      g.shadowColor = '#ffb426';
      g.shadowBlur = 16;
      b(i - 0.19, 2.66, 0.38, 0.46, '#fff4ad', 0.09);
      g.shadowBlur = 0;
      glowRect(i - 0.18, 2.68, 0.36, 0.42, '#ffe078', 0.08);
      b(i - 0.23, 3.08, 0.46, 0.09, gold, 0.03);
      b(i - 0.21, 2.6, 0.42, 0.08, gold, 0.03);

      for (const dx of [-1.05, 0, 1.05]) {
        const ax = i + dx;
        o(ax, 4.46, 0.36, 0.36, gold);
        b(ax - 0.36, 4.02, 0.72, 0.44, gold);
        o(ax, 4.46, 0.27, 0.27, navyDeep);
        b(ax - 0.27, 4.04, 0.54, 0.42, navyDeep);
        if (dx === 0) star(ax, 4.42, 0.13, 0.05, goldHi, 4);
      }
    }

    b(-13, 4.92, 26, 0.16, gold);
    b(-13, 5.14, 26, 0.18, '#5a3222');
    for (let sx = -12.8; sx < 12.8; sx += 0.45) {
      b(sx, 5.14, 0.18, 0.22, goldDeep);
    }
    b(-13, 5.34, 26, 0.13, snow);
    for (let rx = -12.8; rx < 12.8; rx += 0.55) {
      b(rx, 5.42, 0.06, 0.38, ink);
    }
    b(-13, 5.76, 26, 0.11, gold);
  }, world, 80, { rimPx: 3.5, thickness: 0.2 });

  // 5. 4-CAR HERO FOX CONDUCTOR MAIL EXPRESS TRAIN (Die-cut layered cardstock with extra Gift & Tree Carriage!)
  const train = print(18.6, 4.8, 0, 5.26, -12.66, (b, o, p, win, g, { star, glowOval }) => {
    const drawWheel = (wx, r) => {
      o(wx, r + 0.04, r, r, ink);
      o(wx, r + 0.04, r * 0.85, r * 0.85, gold);
      o(wx, r + 0.04, r * 0.66, r * 0.66, navyDeep);
      g.strokeStyle = goldHi;
      g.lineWidth = 0.065;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        g.beginPath();
        g.moveTo(wx, r + 0.04);
        g.lineTo(wx + Math.cos(a) * r * 0.72, r + 0.04 + Math.sin(a) * r * 0.72);
        g.stroke();
      }
      o(wx, r + 0.04, r * 0.26, r * 0.26, red);
      o(wx, r + 0.04, r * 0.12, r * 0.12, goldHi);
    };

    // --- Car 4 (NEW! Festive Gift & Mini-Christmas-Tree Carriage: -8.9 .. -6.05) ---
    b(-8.9, 0.56, 2.85, 0.62, navyDeep, 0.08);
    b(-8.84, 0.64, 2.73, 0.46, teal, 0.06);
    b(-8.94, 1.04, 2.93, 0.15, gold, 0.05);
    for (let sx = -8.55; sx <= -6.45; sx += 0.7) star(sx, 0.86, 0.1, 0.04, goldHi, 4);
    // Cute decorated mini spruce tree on left of gift car
    p('#2d5a34', -8.55, 1.18, -7.9, 2.82, -7.25, 1.18);
    p('#3f7842', -8.4, 1.64, -7.9, 2.95, -7.4, 1.64);
    p('#4e8b4d', -8.25, 2.15, -7.9, 3.05, -7.55, 2.15);
    o(-8.08, 1.75, 0.09, 0.09, red); o(-7.74, 2.1, 0.09, 0.09, goldHi); o(-7.95, 2.48, 0.08, 0.08, red);
    star(-7.9, 3.12, 0.24, 0.1, goldHi, 5);
    // Stacked colorful ribbon-wrapped birthday presents on right of gift car
    b(-7.22, 1.18, 0.98, 0.96, red, 0.06);
    b(-6.79, 1.18, 0.13, 0.96, goldHi); b(-7.22, 1.59, 0.98, 0.13, goldHi);
    b(-7.05, 2.14, 0.68, 0.62, '#e89d34', 0.06);
    b(-6.76, 2.14, 0.11, 0.62, red); b(-7.05, 2.4, 0.68, 0.11, red);
    o(-6.8, 2.82, 0.11, 0.08, red); o(-6.62, 2.82, 0.11, 0.08, red);
    drawWheel(-8.22, 0.42);
    drawWheel(-6.7, 0.42);

    // Couplings between all 4 cars
    b(-6.12, 0.88, 0.44, 0.16, goldDeep);
    b(-3.26, 0.88, 0.44, 0.16, goldDeep);
    b(0.76, 0.88, 0.56, 0.18, goldDeep);

    // --- Car 3 (Cozy Glowing Postal Coach: -5.75 .. -3.22) ---
    b(-5.75, 0.62, 2.52, 1.84, wine, 0.08);
    b(-5.67, 0.76, 2.36, 1.58, red, 0.06);
    b(-5.83, 2.36, 2.68, 0.34, navy, 0.08);
    b(-5.85, 2.62, 2.72, 0.12, gold, 0.05);
    b(-5.7, 2.72, 2.42, 0.13, snow, 0.06);
    win(-5.4, 1.24, 0.76, 0.88);
    win(-4.32, 1.24, 0.76, 0.88);
    b(-5.75, 0.96, 2.52, 0.1, gold);
    drawWheel(-5.12, 0.42);
    drawWheel(-3.84, 0.42);

    // --- Car 2 (ICONIC GIANT WAX-SEALED ENVELOPE MAIL CAR: -2.9 .. +0.84) ---
    b(-2.9, 0.56, 3.74, 0.66, navyDeep, 0.08);
    b(-2.84, 0.64, 3.62, 0.5, red, 0.06);
    b(-2.94, 1.08, 3.82, 0.16, gold, 0.05);
    for (let dx = -2.55; dx <= 0.45; dx += 0.75) {
      b(dx, 0.72, 0.36, 0.28, teal, 0.04);
      star(dx + 0.18, 0.86, 0.1, 0.04, goldHi, 4);
    }
    drawWheel(-2.15, 0.46);
    drawWheel(0.05, 0.46);

    g.save();
    g.translate(-1.02, 2.35);
    g.rotate(0.05);
    const ew = 3.25, eh = 2.15;
    b(-ew / 2 - 0.08, -eh / 2 - 0.08, ew + 0.16, eh + 0.16, goldDeep, 0.1);
    b(-ew / 2, -eh / 2, ew, eh, cream, 0.07);
    p('#ecddb9', -ew / 2, -eh / 2, 0, 0.12, ew / 2, -eh / 2);
    p('#fffaf0', -ew / 2, eh / 2, 0, -0.18, ew / 2, eh / 2);
    g.strokeStyle = ink;
    g.lineWidth = 0.055;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-ew / 2, -eh / 2); g.lineTo(0, 0.08); g.lineTo(ew / 2, -eh / 2);
    g.moveTo(-ew / 2, eh / 2); g.lineTo(0, -0.14); g.lineTo(ew / 2, eh / 2);
    g.stroke();
    g.strokeStyle = red;
    g.lineWidth = 0.07;
    g.strokeRect(-ew / 2 + 0.12, -eh / 2 + 0.12, ew - 0.24, eh - 0.24);
    o(0, -0.02, 0.46, 0.46, gold);
    o(0, -0.02, 0.39, 0.39, red);
    star(0, -0.02, 0.26, 0.11, goldHi, 5);
    g.restore();

    // --- Car 1 (HERO CRIMSON & GOLD FOX CONDUCTOR LOCOMOTIVE: +1.35 .. +7.65) ---
    const L = 1.2;
    b(0.18 + L, 0.62, 5.75, 0.48, navyDeep, 0.08);
    b(0.24 + L, 0.7, 5.62, 0.36, red, 0.06);
    b(0.14 + L, 1.0, 5.85, 0.14, gold, 0.04);
    for (let sx = 0.55 + L; sx <= 5.55 + L; sx += 0.5) {
      star(sx, 0.88, 0.08, 0.03, goldHi, 4);
    }
    p(navyDeep, 5.65 + L, 0.32, 6.45 + L, 0.32, 5.72 + L, 1.12);
    p(gold, 5.72 + L, 0.42, 6.32 + L, 0.42, 5.76 + L, 1.02);

    b(0.28 + L, 1.08, 2.44, 2.38, ink, 0.08);
    b(0.35 + L, 1.14, 2.3, 2.26, red, 0.06);
    b(0.35 + L, 1.14, 2.3, 0.58, wine, 0.04);
    b(0.28 + L, 1.66, 2.44, 0.12, gold);
    b(0.5 + L, 1.84, 1.98, 1.46, gold, 0.12);
    b(0.6 + L, 1.94, 1.78, 1.26, '#364d8c', 0.08);

    // Cute orange fox conductor waving in the cab window!
    g.save();
    g.translate(1.48 + L, 2.0);
    b(-0.52, -0.06, 1.04, 0.44, teal, 0.18);
    b(-0.46, 0.06, 0.92, 0.09, goldHi);
    b(-0.32, -0.04, 0.64, 0.28, '#fff7e8', 0.12);
    o(0.56, 0.28, 0.16, 0.18, '#eb7a26');
    o(0.58, 0.33, 0.1, 0.09, '#fff7ea');
    o(0, 0.62, 0.56, 0.46, ink);
    o(0, 0.62, 0.51, 0.41, '#f28329');
    p(ink, -0.44, 0.78, -0.68, 1.24, -0.18, 0.96);
    p('#f28329', -0.41, 0.81, -0.62, 1.18, -0.22, 0.95);
    p('#ffe4be', -0.39, 0.84, -0.54, 1.09, -0.28, 0.94);
    p(ink, 0.44, 0.78, 0.68, 1.24, 0.18, 0.96);
    p('#f28329', 0.41, 0.81, 0.62, 1.18, 0.22, 0.95);
    p('#ffe4be', 0.39, 0.84, 0.54, 1.09, 0.28, 0.94);
    o(-0.24, 0.46, 0.28, 0.19, '#fff8ed');
    o(0.24, 0.46, 0.28, 0.19, '#fff8ed');
    o(0, 0.45, 0.24, 0.18, '#fff8ed');
    o(-0.19, 0.64, 0.075, 0.09, ink);
    o(0.19, 0.64, 0.075, 0.09, ink);
    o(-0.17, 0.67, 0.028, 0.028, '#fff');
    o(0.21, 0.67, 0.028, 0.028, '#fff');
    o(-0.32, 0.52, 0.07, 0.04, '#f69a94');
    o(0.32, 0.52, 0.07, 0.04, '#f69a94');
    o(0, 0.51, 0.075, 0.055, ink);
    g.strokeStyle = ink;
    g.lineWidth = 0.045;
    g.beginPath();
    g.arc(0, 0.47, 0.11, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
    p(navyDeep, -0.44, 0.94, 0.44, 0.94, 0.52, 1.24, -0.52, 1.24);
    b(-0.48, 0.92, 0.96, 0.12, gold, 0.04);
    b(-0.56, 0.87, 1.12, 0.09, ink, 0.04);
    o(0, 1.11, 0.16, 0.16, red);
    star(0, 1.11, 0.11, 0.045, goldHi, 5);
    g.restore();

    p(ink, 0.02 + L, 3.36, 2.94 + L, 3.36, 2.74 + L, 3.84, 0.2 + L, 3.84);
    p(navy, 0.1 + L, 3.42, 2.86 + L, 3.42, 2.68 + L, 3.78, 0.26 + L, 3.78);
    b(0.06 + L, 3.36, 2.84, 0.12, gold, 0.04);
    b(0.24 + L, 3.72, 2.46, 0.14, snow, 0.06);
    for (let rx = 0.36 + L; rx <= 2.6 + L; rx += 0.45) {
      star(rx, 3.58, 0.075, 0.03, goldHi, 4);
    }

    b(2.68 + L, 1.16, 3.08, 1.62, ink, 0.2);
    const boilG = g.createLinearGradient(0, 1.2, 0, 2.72);
    boilG.addColorStop(0, wine);
    boilG.addColorStop(0.35, red);
    boilG.addColorStop(0.78, redHi);
    boilG.addColorStop(1, red);
    b(2.72 + L, 1.22, 2.98, 1.5, boilG, 0.16);
    o(3.38 + L, 2.72, 0.42, 0.46, gold);
    o(3.38 + L, 2.78, 0.3, 0.32, goldHi);
    for (const bx of [2.76 + L, 4.02 + L, 5.18 + L]) {
      b(bx, 1.18, 0.18, 1.58, gold, 0.04);
      b(bx + 0.05, 1.2, 0.06, 1.54, goldHi);
    }
    o(3.48 + L, 1.94, 0.62, 0.36, gold);
    o(3.48 + L, 1.94, 0.52, 0.28, navyDeep);
    p(goldHi, 2.94 + L, 1.94, 3.24 + L, 2.08, 3.24 + L, 1.8);
    p(goldHi, 4.02 + L, 1.94, 3.72 + L, 2.08, 3.72 + L, 1.8);
    star(3.48 + L, 1.94, 0.22, 0.09, goldHi, 5);

    p(ink, 4.44 + L, 2.66, 5.06 + L, 2.66, 5.26 + L, 4.08, 4.24 + L, 4.08);
    p(navy, 4.5 + L, 2.72, 5.0 + L, 2.72, 5.18 + L, 4.0, 4.32 + L, 4.0);
    b(4.2 + L, 3.92, 1.1, 0.22, gold, 0.06);
    b(4.36 + L, 2.68, 0.78, 0.22, red, 0.05);
    b(4.42 + L, 3.28, 0.66, 0.1, gold);
    star(4.75 + L, 3.62, 0.17, 0.07, goldHi, 5);

    b(5.65 + L, 1.56, 0.22, 0.76, gold, 0.05);
    g.shadowColor = '#fff199';
    g.shadowBlur = 18;
    o(5.9 + L, 1.94, 0.24, 0.32, '#fff9c4');
    g.shadowBlur = 0;
    glowOval(5.9 + L, 1.94, 0.24, 0.32, '#fff3aa');

    drawWheel(1.05 + L, 0.64);
    drawWheel(2.68 + L, 0.64);
    drawWheel(4.48 + L, 0.64);
    drawWheel(5.52 + L, 0.42);
    b(0.95 + L, 0.58, 3.65, 0.15, goldHi, 0.06);
    b(0.95 + L, 0.58, 3.65, 0.05, goldDeep);
  }, world, 88, { thickness: 0.18 });

  // Physical 3D folded cardboard volume boxes behind the 4-car Express Train + real 3D open viaduct railway deck!
  const boxMat = (col) => new T.MeshLambertMaterial({ color: col });
  const addTrainBox = (bx, by, bw, bh, bd, col) => {
    const m = new T.Mesh(new T.BoxGeometry(bw, bh, bd), boxMat(col));
    m.position.set(bx, by, -bd / 2 - 0.14);
    m.castShadow = true;
    m.receiveShadow = true;
    train.add(m);
  };
  addTrainBox(2.65, 2.28, 2.38, 2.35, 0.92, '#7d1b28');   // Car 1 cab 3D folded box
  addTrainBox(5.4, 1.92, 2.95, 1.48, 0.86, '#8f222e');    // Car 1 boiler 3D box
  addTrainBox(-1.02, 2.18, 3.22, 2.02, 0.82, '#d8c59e');  // Car 2 giant envelope 3D cardboard mail box
  addTrainBox(-4.48, 1.66, 2.48, 1.92, 0.88, '#7a1929');  // Car 3 postal coach 3D box
  addTrainBox(-7.48, 0.96, 2.74, 0.52, 0.86, '#1f5a5f');  // Car 4 flatbed 3D deck box

  // Real 3D horizontal printed-paper viaduct track deck (open archways stay 100% clear so snow & pines show through!)
  const viaductDeck = new T.Mesh(new T.BoxGeometry(23.6, 0.28, 1.85), boxMat('#2a3f68'));
  viaductDeck.position.set(0, 6.84, -14.75);
  viaductDeck.receiveShadow = true;
  world.add(viaductDeck);

  // Soft lilac-navy grounded contact shadow ovals under Santa & foreground snow plaza pieces (Law 3!)
  const addShadowPool = (sx, sz, rx, rz, op = 0.28) => {
    const sh = new T.Mesh(
      new T.CircleGeometry(1, 24),
      new T.MeshBasicMaterial({ color: '#45557a', transparent: true, opacity: op, depthWrite: false })
    );
    sh.rotation.x = -Math.PI / 2;
    sh.scale.set(rx, rz, 1);
    sh.position.set(sx, 0.025, sz);
    world.add(sh);
  };
  addShadowPool(2.85, -6.85, 1.45, 0.65, 0.32); // Santa contact shadow
  addShadowPool(-4.9, -11.4, 2.4, 1.1, 0.26);   // Left cottage contact shadow
  addShadowPool(4.9, -11.4, 2.4, 1.1, 0.26);    // Right cottage contact shadow

  // 6. Die-Cut Paper Steam Clouds & Star Snowflakes puffing from the Fox Express chimney!
  const clouds = Array.from({ length: 7 }, (_, idx) =>
    print(1.8, 1.4, 0, 0, -12.56, (b, o, p, win, g, { star }) => {
      if (idx % 2 === 0) {
        o(0, 0.65, 0.56, 0.36, snow);
        o(-0.26, 0.76, 0.34, 0.3, '#eef6ff');
        o(0.26, 0.72, 0.32, 0.28, snow);
      } else {
        star(0, 0.7, 0.48, 0.22, '#e3efff', 6);
        star(0, 0.7, 0.38, 0.17, snow, 6);
      }
    }, world, 64, { rimPx: 2.5, thickness: 0.06 })
  );

  // 7. Jolly Waving Santa in Foreground Snow Plaza (Die-cut thick cardstock cutout matching the woodland friends!)
  const santa = print(4, 4.8, 2.85, 0, -6.85, (b, o, p) => {
    for (const i of [-1, 1]) {
      o(i * 0.49, 0.23, 0.47, 0.22, ink);
      b(i * 0.48 - 0.23, 0.28, 0.46, 0.62, red);
    }
    o(-0.98, 1.75, 0.28, 0.71, red);
    o(-1, 1.22, 0.27, 0.28, ink);
    o(0, 1.59, 1, 1.17, red);
    b(-0.93, 0.7, 1.86, 0.27, snow, 0.12);
    b(-0.99, 1.35, 1.98, 0.25, ink);
    b(-0.24, 1.28, 0.48, 0.39, gold, 0.04);
    b(-0.13, 1.37, 0.26, 0.21, ink);
    o(0, 2.6, 0.91, 0.94, snow);
    o(0, 2.95, 0.69, 0.54, '#ffbf93');
    for (const i of [-1, 1]) {
      o(0.28 * i, 3, 0.075, 0.09, ink);
      o(i * 0.47, 2.78, 0.16, 0.09, '#fa7869');
      o(0.28 * i, 2.54, 0.43, 0.17, 'white');
    }
    o(0, 2.34, 0.17, 0.12, wine);
    o(0, 2.43, 0.2, 0.08, snow);
    o(0, 2.74, 0.2, 0.16, '#f27758');
    for (let j = 0; j < 7; j++) o((j - 3) * 0.21, 1.8 + (j - 3) ** 2 * 0.045, 0.21, 0.21, snow);
    p(red, -0.83, 3.28, -0.4, 4.25, 0.23, 4.6, 1.15, 3.76, 0.62, 3.88, 0.81, 3.31);
    b(-0.89, 3.23, 1.78, 0.32, snow, 0.15);
    o(1.12, 3.78, 0.24, 0.24, snow);
  }, world, 74, { rimPx: 4.5, thickness: 0.16 });
  const arm = print(1, 1.68, 0.72, 2.03, 0.08, (b, o) => {
    o(0, 0.52, 0.27, 0.61, red);
    o(0, 1.29, 0.26, 0.31, ink);
    o(-0.23, 1.21, 0.13, 0.15, ink);
    b(-0.31, 0.91, 0.62, 0.25, snow, 0.08);
  }, santa, 74, { rimPx: 3.5, thickness: 0.08 });

  // Trail & Village Warm Lantern Posts (Die-cut cardstock!)
  const lamp = print(1.5, 3, 0, 0, 0, (b, o, p, win) => {
    b(-0.08, 0, 0.16, 2, ink);
    b(-0.22, 0, 0.44, 0.24, navyHi);
    b(-0.35, 1.6, 0.7, 0.93, ink, 0.07);
    win(-0.25, 1.71, 0.5, 0.74);
    p(red, -0.48, 2.52, 0, 2.96, 0.48, 2.52);
    o(0, 2.96, 0.1, 0.1, gold);
  }, scene, 68, { rimPx: 3, thickness: 0.08 });
  lamp.removeFromParent();
  const posts = [];

  return {
    lantern(lx, lz) {
      const node = lamp.clone();
      node.position.set(lx, 0, lz);
      scene.add(node);
      posts.push(node);
    },
    tick(s, girlZ) {
      world.visible = s >= 34.9;
      for (const post of posts) {
        const behind = post.position.z - girlZ;
        post.visible = (post.position.z < -50) === world.visible && behind < 6;
        post.scale.setScalar(Math.min(1, Math.max(0.001, (6 - behind) / 2)));
      }
      // Choreograph 4-Car Fox Express Mail Train so all 4 cars glide smoothly across the gilded arches!
      train.position.x = (((s - 35) * 0.98 + 1.0) % 29) - 13.8;
      clouds.forEach((c, i) => {
        const u = (s * 0.58 + i / clouds.length) % 1;
        c.position.set(
          train.position.x + 5.95 - 3.6 * u,
          9.05 + u * 2.4 + 0.12 * Math.sin(10 * u + i),
          -12.56
        );
        c.rotation.z = u * (i % 2 ? 1.4 : -0.5);
        c.scale.setScalar(0.32 + u * 0.72);
        const op = Math.min(1, u * 5) * (1 - u * u);
        c.userData.frontMat.transparent = true;
        c.userData.frontMat.opacity = op;
        for (const bm of c.userData.backMats) {
          bm.transparent = true;
          bm.opacity = op;
        }
      });
      arm.rotation.z = -0.52 + 0.43 * Math.sin(4.2 * s);
    },
  };
}
