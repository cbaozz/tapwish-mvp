// Printed cut-outs in separate depth planes. Paint once; only move the paper.
export function village(T, scene, x) {
  const world = new T.Group();
  world.position.set(x, 0, -51);
  scene.add(world);
  const red = '#cf2439', wine = '#811b37', gold = '#ffce60', blue = '#214588', ink = '#172748', snow = '#fff9ec';
  let seed=253;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function print(w,h,px,py,pz,paint,parent=world) {
    const c = document.createElement('canvas');
    c.width = w*64; c.height = h*64;
    const g = c.getContext('2d');
    g.scale(64,64); g.translate(w/2,h); g.scale(1,-1);
    const fill = color => { g.fillStyle=color; g.fill(); };
    const box = (x,y,w,h,color,r=0) => { g.beginPath(); g.roundRect(x,y,w,h,r); fill(color); };
    const oval = (x,y,a,b,color) => { g.beginPath(); g.ellipse(x,y,a,b,0,0,Math.PI*2); fill(color); };
    const poly = (color,...p) => { g.beginPath(); for(let i=0;i<p.length;i+=2) g.lineTo(p[i],p[i+1]); fill(color); };
    const window = (x,y,w,h) => {
      box(x-.05,y-.05,w+.1,h+.1,wine,.12);
      g.shadowColor='#ffae20'; g.shadowBlur=13;
      box(x,y,w,h,'#fff2a6',.1); g.shadowBlur=0;
      box(x+w/2-.02,y,.04,h,'#e78d30'); box(x,y+h*.52,w,.04,'#e78d30');
    };
    paint(box,oval,poly,window,g);
    // Ink grain and faint paper fibres soften the printed shapes.
    g.globalCompositeOperation='source-atop';
    for(let j=0;j<w*h*175;j++) {
      g.fillStyle=rand()>.5?'#ffffff25':'#482c4519';
      g.fillRect((rand()-.5)*w,rand()*h,rand()*.08,.018);
    }
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    const mesh = new T.Mesh(new T.PlaneGeometry(w,h).translate(0,h/2,0),
      new T.MeshBasicMaterial({map,alphaTest:.35}));
    mesh.position.set(px,py,pz); parent.add(mesh);
    return mesh;
  }
  const sky = print(31,26,0,-1,-26,(b,o,p,win,g)=>{
    const dusk=g.createLinearGradient(0,0,0,25);
    dusk.addColorStop(0,'#ffdcac'); dusk.addColorStop(.42,'#8caeda'); dusk.addColorStop(1,'#263878');
    b(-16,0,32,26,dusk);
    for(let j=0;j<220;j++){
      const a=rand()*32-16, y=9+rand()*17, r=.02+rand()*.06;
      o(a,y,r,r,'#fff5ce');
      if(j%7===0){b(a-.02,y-.21,.04,.42,snow); b(a-.16,y-.02,.32,.04,snow)}
    }
    g.shadowColor='#fff5be'; g.shadowBlur=65;
    o(-5.3,15.5,1.58,1.58,'#fff1bc'); g.shadowBlur=0;
    for(let i=-14;i<=14;i+=2) {
      o(i,0,5,4+rand()*3,'#cbe1f4');
    }
  });
  sky.removeFromParent();
  sky.position.set(x,-1,-77);
  scene.add(sky);
  print(19,17,0,0,-21,(b,o,p,win,g)=>{
    b(-7,0,14,8,'#e78668');
    for(const [i,h,r] of [[-5,10,1.1],[4.7,11,1.2],[0,12,1.7],[-2.7,9,1],[2.5,8.6,1],[-6.8,7.8,.8],[6.6,8,.8]]) {
      g.save(); g.translate(i,0);
      b(-r,0,r*2,h,'#ffc487'); b(-r,0,r*.38,h,'#d47666'); b(.6*r,0,.4*r,h,'#ffdf9e');
      for(let y=h-1.8;y>3;y-=1.8) for(const j of [-.4,.4]) win(j*r-.24,y,.48,1.03);
      b(-r-.13,h-.27,2*r+.26,.34,wine);
      b(-r-.16,h-.1,2*r+.32,.13,gold);
      for(let j=0;j<6;j++) b(-r+j*r/3,h-.55,r*.19,.32,'#b64945',.06);
      const top=h+r*2;
      p(blue,-r*1.25,h,0,top,r*1.25,h);
      p('#4a81c7',-.6*r,h,0,top,.2*r,h);
      p('#1b2961',.6*r,h,0,top,1.25*r,h);
      for(let j=1;j<4;j++){
        const a=1-j/4;
        b(-1.25*r*a,h+j*r*.5,2.5*r*a,.07,gold,.035);
      }
      b(-1.28*r,h-.04,2.56*r,.17,snow,.08);
      b(-.04,top-.2,.08,1.35,gold); o(0,top,.14,.14,gold);
      p(red,0,top+1.1,1.3,top+.78,0,top+.44);
      g.restore();
    }
    o(0,11,.8,.8,wine); o(0,11,.65,.65,'#fff6bf');
    b(-.04,11,.08,.5,ink); b(0,10.96,.35,.08,ink);
  });
  print(22,6,0,0,-17,(b,o,p)=>{
    for(let j=0;j<22;j++){
      const x=j-11,h=1.4+rand()*3.8;
      p(j%2?'#1e5b65':'#28796a',x-1,0,x,h,x+1,0);
      p('#ecfbff',x-.43,h*.55,x,h,x+.43,h*.55);
    }
    o(0,0,11,1.3,'#c7dcf5'); o(2,0,9,.82,snow);
  });
  print(26,6,0,0,-13,(b,o,p,win,g)=>{
    b(-13,0,26,5,blue);
    for(let i=-12;i<=12;i+=4) {
      for(const [r,col] of [[1.85,gold],[1.73,ink],[1.57,snow]]) {
        if(col===snow) g.globalCompositeOperation='destination-out';
        o(i,2,r,r,col); b(i-r,0,r*2,2,col);
        g.globalCompositeOperation='source-over';
      }
      o(i,4.23,.21,.21,gold); o(i,4.23,.11,.11,snow);
    }
    b(-13,4.62,26,.16,gold); b(-13,4.86,26,.16,snow);
    for(let i=-13;i<13;i+=.6) b(i,5,.065,.37,ink);
    b(-13,5.32,26,.09,gold);
  });
  const train=print(14,3,0,5,-12.8,(b,o,p,win)=>{
    for(let i=-6.9;i<3;i+=3.35) {
      b(i,.4,3.24,1.56,wine,.1); b(i,.66,3.24,1.23,red,.08);
      b(i-.03,1.89,3.3,.2,ink,.09); b(i,2.02,3.2,.14,snow,.07);
      for(let j=0;j<4;j++) win(i+.15+j*.77,.97,.58,.75);
      b(i,.73,3.24,.1,gold);
    }
    b(3.18,.42,3.72,.38,ink); b(3.24,.68,1.35,1.57,red);
    win(3.45,1.17,.83,.84); b(3.1,2.2,1.62,.22,gold,.09);
    b(5.88,1.5,.43,1.01,ink); b(5.76,2.31,.68,.22,red);
    b(4.53,.77,2.07,.91,red,.18);
    for(const i of [4.6,5.4,6.34]) b(i,.78,.13,.92,gold);
    o(6.68,1.19,.2,.24,'#fff7a7');
    for(const i of [-6.2,-4.4,-2.85,-1.05,.5,2.3,3.94,5.12,6.23]) {
      const r=i>3?.49:.34;
      o(i,r,r,r,ink); o(i,r,r*.78,r*.78,gold); o(i,r,r*.56,r*.56,wine);
    }
    b(3.9,.44,2.42,.09,snow);
  });
  const clouds = Array.from({length:6},()=>print(2,1,0,0,-12.7,(b,o)=>{
    o(0,.43,.92,.34,snow); o(-.2,.62,.46,.38,snow);
  }));
  const santa=print(4,4.8,2.85,0,-6.85,(b,o,p)=>{
    for(const i of [-1,1]) {
      o(i*.49,.23,.47,.22,ink); b(i*.48-.23,.28,.46,.62,red);
    }
    o(-.98,1.75,.28,.71,red); o(-1,1.22,.27,.28,ink);
    o(0,1.59,1,1.17,red); b(-.93,.7,1.86,.27,snow,.12);
    b(-.99,1.35,1.98,.25,ink); b(-.24,1.28,.48,.39,gold,.04); b(-.13,1.37,.26,.21,ink);
    o(0,2.6,.91,.94,snow); o(0,2.95,.69,.54,'#ffbf93');
    for(const i of [-1,1]) {
      o(.28*i,3,.075,.09,ink); o(i*.47,2.78,.16,.09,'#fa7869');
      o(.28*i,2.54,.43,.17,'white');
    }
    o(0,2.34,.17,.12,wine); o(0,2.43,.2,.08,snow); o(0,2.74,.2,.16,'#f27758');
    for(let j=0;j<7;j++) o((j-3)*.21,1.8+(j-3)**2*.045,.21,.21,snow);
    p(red,-.83,3.28,-.4,4.25,.23,4.6,1.15,3.76,.62,3.88,.81,3.31);
    b(-.89,3.23,1.78,.32,snow,.15); o(1.12,3.78,.24,.24,snow);
  });
  const arm=print(1,1.68,.72,2.03,.04,(b,o)=>{
    o(0,.52,.27,.61,red); o(0,1.29,.26,.31,ink); o(-.23,1.21,.13,.15,ink); b(-.31,.91,.62,.25,snow,.08);
  },santa);
  const lamp=print(1.5,3,0,0,0,(b,o,p,win)=>{
    b(-.08,0,.16,2,ink); b(-.22,0,.44,.24,blue); b(-.35,1.6,.7,.93,ink,.07);
    win(-.25,1.71,.5,.74); p(red,-.48,2.52,0,2.96,.48,2.52); o(0,2.96,.1,.1,gold);
  },scene);
  lamp.removeFromParent();
  const posts=[];
  return {
    lantern(x,z) { const node=lamp.clone(); node.position.set(x,0,z); scene.add(node); posts.push(node); },
    tick(s,girlZ) {
      world.visible=s>=34.9;
      for(const post of posts) {
        const behind=post.position.z-girlZ;
        post.visible=(post.position.z< -50)===world.visible && behind<6;
        post.scale.setScalar(Math.min(1,Math.max(.001,(6-behind)/2)));
      }
      train.position.x=((s-35)*1.94+4)%30-15;
      clouds.forEach((c,i)=>{
        const u=(s*.61+i/6)%1;
        c.position.set(train.position.x+6.1-3.2*u,7.5+u*1.75+.08*Math.sin(12*u),-12.7);
        c.scale.setScalar(.26+u*.72);
        c.material.transparent=true; c.material.opacity=1-u*u;
      });
      arm.rotation.z=-.52+.43*Math.sin(4.2*s);
    }
  };
}
