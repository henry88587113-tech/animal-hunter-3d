// 🐾 AI 동물 헌터 3D — 살아 숨 쉬는 3D 숲 (하늘 그라데이션 · 구름 · 햇살 · 연못 · 흐르는 냇물 · 흔들리는 나무 · 꽃밭 · 나비/꽃잎 파티클)
// · 모든 것이 코드로 만든 절차적 3D (외부 모델·이미지 파일 0개 → 0원 · 빠른 로딩)
// · 동물 16종은 animals3d.js 가 만들고, 이 파일이 숲속 실제 좌표·비행·헤엄·발견 축하를 담당합니다.
import { THREE, canvasTex, std, makeLabelSprite } from './engine.js?v=20261221-muse1';
import { ANIMALS, ANIMAL_MAP, POND, WORLD_RADIUS } from '../data/animals.js?v=20261221-muse1';
import { buildAnimal } from './animals3d.js?v=20261221-muse1';

export const SPAWN = { x: 0, z: 6 };

// 시드 고정 난수 → 새로고침해도 숲 배치가 똑같이 예뻐요
function makeRng(seed = 20261220) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const FLYERS = new Set(['bluebird', 'redbird', 'butterfly']);
const SWIMMERS = { duck: 0.8, goldfish: 1.35 };
const PERCH = { owl: 1.02 };

export function createForest(stage) {
  const { scene, camera } = stage;
  const rng = makeRng(20261220);
  const updaters = [];
  const timers = [];

  // ================= 하늘 · 해 · 구름 =================
  const skyGeo = new THREE.SphereGeometry(150, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      top: { value: new THREE.Color('#3584dc') },
      mid: { value: new THREE.Color('#9ed6ff') },
      bot: { value: new THREE.Color('#f0fbff') },
    },
    vertexShader: 'varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vPos; uniform vec3 top; uniform vec3 mid; uniform vec3 bot;
      void main(){ float h = normalize(vPos).y;
        vec3 c = h > 0.22 ? mix(mid, top, clamp((h - 0.22) / 0.62, 0.0, 1.0)) : mix(bot, mid, clamp((h + 0.06) / 0.28, 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  scene.add(sky);

  // 해님 글로우
  const sunTex = canvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,240,1)');
    g.addColorStop(0.18, 'rgba(255,246,190,0.95)');
    g.addColorStop(0.45, 'rgba(255,230,150,0.35)');
    g.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  const sunSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  sunSprite.position.set(-52, 62, -95); sunSprite.scale.set(60, 60, 1);
  scene.add(sunSprite);

  // 구름 (소프트 캔버스 텍스처)
  const cloudTex = canvasTex(512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const puffs = [[150, 150, 74], [230, 120, 86], [320, 135, 78], [390, 160, 62], [255, 170, 92], [190, 175, 64]];
    puffs.forEach(([x, y, r]) => {
      const g = ctx.createRadialGradient(x, y - r * 0.2, r * 0.15, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,0.98)');
      g.addColorStop(0.6, 'rgba(255,255,255,0.82)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });
  });
  const clouds = [];
  for (let i = 0; i < 9; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
    const ang = (i / 9) * Math.PI * 2 + rng() * 0.5;
    const rad = 70 + rng() * 45;
    sp.position.set(Math.cos(ang) * rad, 26 + rng() * 16, Math.sin(ang) * rad);
    const sc = 20 + rng() * 16;
    sp.scale.set(sc, sc * 0.5, 1);
    scene.add(sp);
    clouds.push({ sp, speed: 0.25 + rng() * 0.35 });
  }

  // 먼 산 · 언덕 (카메라 지형 높이 계산용으로 hillList 에도 기록)
  const hillList = [];
  const hillMat1 = std('#7fb6a4', { rough: 1 , flat: true }); const hillMat2 = std('#6da58f', { rough: 1, flat: true });
  const hillGeo = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2 + rng() * 0.3;
    const rad = 64 + rng() * 18;
    const m = new THREE.Mesh(hillGeo, i % 2 ? hillMat1 : hillMat2);
    const r = 13 + rng() * 12;
    const rx = r * 1.5, ry = r * 0.55, rz = r * 1.2;
    m.scale.set(rx, ry, rz);
    const hx = Math.cos(ang) * rad; const hz = Math.sin(ang) * rad;
    m.position.set(hx, -1.5, hz);
    hillList.push({ x: hx, y: -1.5, z: hz, rx, ry, rz });
    scene.add(m);
  }
  // 지형(언덕) 높이: 카메라가 언덕 속으로 들어가지 않게 y 하한을 잡는 데 씁니다.
  function terrainAt(x, z) {
    let h = 0;
    for (const hl of hillList) {
      const dx = (x - hl.x) / hl.rx; const dz = (z - hl.z) / hl.rz;
      const d2 = dx * dx + dz * dz;
      if (d2 < 1) h = Math.max(h, hl.y + hl.ry * Math.sqrt(1 - d2));
    }
    return h;
  }

  // ================= 조명 =================
  const hemi = new THREE.HemisphereLight('#d9efff', '#86b866', 1.25);
  scene.add(hemi);
  const ambient = new THREE.AmbientLight('#ffffff', 0.32);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight('#fff2d2', 2.15);
  sun.position.set(-16, 28, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -30; sun.shadow.camera.right = 30;
  sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -30;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 90;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035;
  scene.add(sun); scene.add(sun.target);
  updaters.push(() => { sun.position.set(SPAWN.x - 16, 28, SPAWN.z + 10); sun.target.position.set(0, 0, 0); });

  // ================= 땅 (잔디 + 오솔길 + 흙길) =================
  const worldToUv = (x, z) => [((x + 40) / 80) * 1024, ((z + 40) / 80) * 1024];
  const groundTex = canvasTex(1024, 1024, (ctx, w, h) => {
    // 기본 잔디 그라데이션
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#7cc35a'); g.addColorStop(0.5, '#86cc62'); g.addColorStop(1, '#75bc55');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // 얼룩얼룩 잔디 패치
    for (let i = 0; i < 900; i++) {
      const x = rng() * w; const y = rng() * h; const r = 6 + rng() * 26;
      ctx.fillStyle = ['rgba(107,181,76,0.35)', 'rgba(143,209,107,0.32)', 'rgba(96,170,70,0.28)', 'rgba(160,216,120,0.22)'][i % 4];
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, rng() * Math.PI, 0, Math.PI * 2); ctx.fill();
    }
    // 숲속 바닥은 살짝 짙은 초록
    const [fx, fy] = worldToUv(-16, -16);
    const fg = ctx.createRadialGradient(fx, fy, 20, fx, fy, 300);
    fg.addColorStop(0, 'rgba(64,132,58,0.45)'); fg.addColorStop(1, 'rgba(64,132,58,0)');
    ctx.fillStyle = fg; ctx.fillRect(0, 0, w, h);
    // 오솔길 (부드러운 흙길)
    const path = (pts, width) => {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(120,94,52,0.22)'; ctx.lineWidth = width + 12;
      ctx.beginPath(); pts.forEach(([x, z], i) => { const [u, v] = worldToUv(x, z); i ? ctx.lineTo(u, v) : ctx.moveTo(u, v); }); ctx.stroke();
      ctx.strokeStyle = '#d9c18b'; ctx.lineWidth = width;
      ctx.beginPath(); pts.forEach(([x, z], i) => { const [u, v] = worldToUv(x, z); i ? ctx.lineTo(u, v) : ctx.moveTo(u, v); }); ctx.stroke();
      ctx.strokeStyle = 'rgba(236,219,176,0.7)'; ctx.lineWidth = width * 0.45;
      ctx.beginPath(); pts.forEach(([x, z], i) => { const [u, v] = worldToUv(x, z); i ? ctx.lineTo(u, v) : ctx.moveTo(u, v); }); ctx.stroke();
    };
    path([[0, 6], [0, 0], [-1, -5], [-5, -8], [-10, -9]], 20);
    path([[0, 0], [-4, 4], [-8, 8], [-10, 9]], 18);
    path([[-1, 0], [3, 2.5], [5.5, 6], [6.7, 8.4]], 18);
    path([[0, -2], [4, -4], [8, -5.2]], 16);
    path([[0, -3], [5, -6.5], [10, -9.5], [13, -11]], 16);
    path([[0, 6], [4, 8], [6, 9.5]], 18);
    // 작은 꽃 점들
    for (let i = 0; i < 520; i++) {
      const x = rng() * w; const y = rng() * h;
      ctx.fillStyle = ['rgba(255,255,255,0.75)', 'rgba(255,224,102,0.8)', 'rgba(255,150,190,0.75)', 'rgba(190,160,255,0.7)'][i % 4];
      ctx.beginPath(); ctx.arc(x, y, 1.6 + rng() * 1.6, 0, Math.PI * 2); ctx.fill();
    }
  });
  const groundMat = new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.95, metalness: 0 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80, 1, 1), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // ================= 연못 · 냇물 (흐르는 물) =================
  const waterTex = canvasTex(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#59b9ea'); g.addColorStop(0.5, '#3ea6e0'); g.addColorStop(1, '#4fb2ea');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const y = rng() * h; const x = rng() * w; const len = 30 + rng() * 90;
      ctx.strokeStyle = `rgba(255,255,255,${0.1 + rng() * 0.22})`; ctx.lineWidth = 1.5 + rng() * 2.5;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + len * 0.3, y - 8, x + len * 0.6, y + 8, x + len, y);
      ctx.stroke();
    }
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(rng() * w, rng() * h, 1 + rng() * 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }, { repeat: [1.6, 1.6] });
  // 연못가 모래 둑
  const sandMat = std('#e9d7a2', { rough: 0.95 });
  const sandRing = new THREE.Mesh(new THREE.RingGeometry(POND.r - 0.2, POND.r + 1.6, 56), sandMat);
  sandRing.rotation.x = -Math.PI / 2; sandRing.position.set(POND.x, 0.025, POND.z); sandRing.receiveShadow = true;
  scene.add(sandRing);
  const wetRing = new THREE.Mesh(new THREE.RingGeometry(POND.r - 0.35, POND.r + 0.1, 56), std('#c9b47f', { rough: 0.9 }));
  wetRing.rotation.x = -Math.PI / 2; wetRing.position.set(POND.x, 0.03, POND.z);
  scene.add(wetRing);
  // 물 표면
  const waterMat = new THREE.MeshStandardMaterial({ map: waterTex, transparent: true, opacity: 0.78, roughness: 0.12, metalness: 0.08, color: '#dff6ff', depthWrite: false });
  const pond = new THREE.Mesh(new THREE.CircleGeometry(POND.r, 56), waterMat);
  pond.rotation.x = -Math.PI / 2; pond.position.set(POND.x, 0.06, POND.z);
  scene.add(pond);
  // 물속 바닥 (깊어 보이게)
  const pondBed = new THREE.Mesh(new THREE.CircleGeometry(POND.r - 0.1, 40), std('#2f86b8', { rough: 1 }));
  pondBed.rotation.x = -Math.PI / 2; pondBed.position.set(POND.x, 0.015, POND.z);
  scene.add(pondBed);

  // 냇물: 연못에서 숲 밖으로 굽이굽이 흐르는 리본
  const streamTex = canvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#63c3ee'); g.addColorStop(1, '#48ace2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = `rgba(255,255,255,${0.14 + rng() * 0.25})`; ctx.lineWidth = 2 + rng() * 2;
      const y = rng() * h; ctx.beginPath(); ctx.moveTo(rng() * w * 0.5, y); ctx.lineTo(rng() * w * 0.5 + w * 0.5, y + 12); ctx.stroke();
    }
  }, { repeat: [1, 3] });
  const streamMat = new THREE.MeshStandardMaterial({ map: streamTex, transparent: true, opacity: 0.82, roughness: 0.15, metalness: 0.05, color: '#e2f8ff', side: THREE.DoubleSide, depthWrite: false });
  const streamPts = [[POND.x + 4.6, POND.z + 2.6], [17.5, 17.6], [21, 19.2], [25.5, 19.8], [30, 18.4], [36, 20.5]];
  const curve = new THREE.CatmullRomCurve3(streamPts.map(([x, z]) => new THREE.Vector3(x, 0.05, z)));
  {
    const N = 48; const halfW = (i) => 1.45 + Math.sin(i * 0.4) * 0.25;
    const pos = []; const uv = []; const idx = [];
    for (let i = 0; i <= N; i++) {
      const p = curve.getPoint(i / N); const tg = curve.getTangent(i / N);
      const nx = -tg.z; const nz = tg.x; const w = halfW(i);
      pos.push(p.x + nx * w, 0.055, p.z + nz * w, p.x - nx * w, 0.055, p.z - nz * w);
      uv.push(0, i / N * 3, 1, i / N * 3);
      if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    sg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    sg.setIndex(idx); sg.computeVertexNormals();
    scene.add(new THREE.Mesh(sg, streamMat));
  }
  // 연잎 · 연꽃
  const lilyMat = std('#3f9d4a', { rough: 0.7 }); const lotusMat = std('#ff9fc4', { rough: 0.6 });
  const lilies = [[POND.x - 0.6, POND.z + 1.9, 0.62], [POND.x + 2.2, POND.z - 1.9, 0.55], [POND.x - 2.6, POND.z - 0.5, 0.5], [POND.x + 1.2, POND.z + 3.0, 0.45], [POND.x + 2.6, POND.z + 1.6, 0.42]];
  lilies.forEach(([x, z, r], i) => {
    const pad = new THREE.Mesh(new THREE.CircleGeometry(r, 20, 0.3, Math.PI * 2 - 0.6), lilyMat);
    pad.rotation.x = -Math.PI / 2; pad.rotation.z = i * 1.3; pad.position.set(x, 0.085, z);
    scene.add(pad);
    if (i % 2 === 0) {
      const fl = new THREE.Group(); fl.position.set(x, 0.12, z);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), lotusMat);
        petal.position.set(Math.cos(a) * 0.11, 0.06, Math.sin(a) * 0.11);
        petal.scale.set(1.0, 0.5, 0.62);
        petal.rotation.set(0.5, -a, 0);
        fl.add(petal);
      }
      fl.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), std('#ffe066')));
      scene.add(fl);
    }
  });
  // 개구리가 앉을 연잎 (frog 자리)
  const frogSpot = ANIMAL_MAP.frog.spot;
  const frogPad = new THREE.Mesh(new THREE.CircleGeometry(0.72, 22, 0.2, Math.PI * 2 - 0.4), lilyMat);
  frogPad.rotation.x = -Math.PI / 2; frogPad.position.set(frogSpot.x, 0.1, frogSpot.z);
  scene.add(frogPad);
  // 연못가 돌 · 갈대
  const rockMat = std('#a7aeb3', { rough: 0.85, flat: true }); const rockMat2 = std('#8f989e', { rough: 0.85, flat: true });
  const rockGeo = new THREE.IcosahedronGeometry(1, 0);
  const addRock = (x, z, r, mat = rockMat) => {
    const m = new THREE.Mesh(rockGeo, mat); m.position.set(x, r * 0.42, z);
    m.scale.set(r * 1.15, r * 0.8, r); m.rotation.y = rng() * 3; m.castShadow = true; m.receiveShadow = true; scene.add(m); return m;
  };
  for (let i = 0; i < 14; i++) {
    const a = rng() * Math.PI * 2; const rr = POND.r + 0.5 + rng() * 0.9;
    addRock(POND.x + Math.cos(a) * rr, POND.z + Math.sin(a) * rr, 0.28 + rng() * 0.3, i % 2 ? rockMat : rockMat2);
  }
  // stream 돌
  for (let i = 0; i < 10; i++) {
    const tt = 0.12 + (i / 10) * 0.8; const p = curve.getPoint(tt); const tg = curve.getTangent(tt);
    const side = i % 2 ? 1 : -1; const off = 1.75 + rng() * 0.5;
    addRock(p.x - tg.z * off * side, p.z + tg.x * off * side, 0.25 + rng() * 0.3, i % 2 ? rockMat2 : rockMat);
  }
  // 갈대 (연못가)
  const reedMat = std('#4f9a3f', { rough: 0.8 }); const cattailMat = std('#6b4423', { rough: 0.85 });
  for (let i = 0; i < 26; i++) {
    const a = rng() * Math.PI * 2; const rr = POND.r + 0.25 + rng() * 0.8;
    const x = POND.x + Math.cos(a) * rr; const z = POND.z + Math.sin(a) * rr;
    if (Math.hypot(x - frogSpot.x, z - frogSpot.z) < 1.2) continue;
    const hgt = 1.2 + rng() * 0.9;
    const reed = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, hgt, 5), reedMat);
    reed.position.set(x, hgt / 2, z); reed.rotation.z = (rng() - 0.5) * 0.25; reed.castShadow = true; scene.add(reed);
    if (i % 3 === 0) {
      const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.2, 4, 8), cattailMat);
      tip.position.set(x - Math.sin(reed.rotation.z) * hgt * 0.45, hgt * 0.93, z); tip.castShadow = true; scene.add(tip);
    }
  }

  // ================= 나무 · 덤불 =================
  const foliageMats = ['#3f8f3f', '#4fa34a', '#5fb85a', '#2f7d3a', '#6cc063'].map((c) => std(c, { rough: 0.92, flat: true }));
  const pineMats = ['#2f7a4a', '#3a8a55', '#276b3f'].map((c) => std(c, { rough: 0.92, flat: true }));
  const trunkMat = std('#7a5230', { rough: 0.9 }); const trunkMat2 = std('#6b4527', { rough: 0.9 });
  const blobGeo = new THREE.IcosahedronGeometry(1, 1);
  const trunkGeo = new THREE.CylinderGeometry(0.62, 1, 1, 9);
  const coneGeo = new THREE.ConeGeometry(1, 1, 12);
  const swayers = [];
  const obstacles = []; // {x, z, r}
  const camBlockers = []; // {x, z, r, y0, y1} — 카메라가 나무·덤불 속으로 들어가지 않게 (드래그해도 화면을 가리지 않게)

  function addBroadleaf(x, z, scale) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const h = 2.5 * scale;
    const trunk = new THREE.Mesh(trunkGeo, rng() > 0.5 ? trunkMat : trunkMat2);
    trunk.scale.set(0.3 * scale, h, 0.3 * scale); trunk.position.y = h / 2; trunk.castShadow = true; trunk.receiveShadow = true;
    g.add(trunk);
    const crown = new THREE.Group(); crown.position.y = h + 0.85 * scale; g.add(crown);
    const blobs = [[0, 0, 0, 1.35], [0.95, -0.25, 0.25, 1.0], [-0.9, -0.2, -0.2, 1.05], [0.15, 0.85, -0.15, 0.95], [-0.35, 0.35, 0.8, 0.85], [0.4, 0.2, -0.85, 0.85]];
    blobs.forEach(([bx, by, bz, r], i) => {
      const m = new THREE.Mesh(blobGeo, foliageMats[(i + Math.floor(rng() * 5)) % 5]);
      m.position.set(bx * scale, by * scale, bz * scale);
      m.scale.set(r * scale * 1.12, r * scale * 0.95, r * scale * 1.08);
      m.rotation.set(rng() * 3, rng() * 3, rng() * 3);
      m.castShadow = true; crown.add(m);
    });
    g.userData.sway = { node: crown, phase: rng() * 6.28, amt: 0.035 + rng() * 0.02 };
    swayers.push(g);
    scene.add(g); obstacles.push({ x, z, r: 0.75 * scale });
    camBlockers.push({ x, z, r: 2.75 * scale, y0: Math.max(0.4, 0.9 * scale), y1: h + 0.85 * scale + 2.4 * scale, g });
    return g;
  }
  function addPine(x, z, scale) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const h = 1.7 * scale;
    const trunk = new THREE.Mesh(trunkGeo, trunkMat2);
    trunk.scale.set(0.26 * scale, h, 0.26 * scale); trunk.position.y = h / 2; trunk.castShadow = true; g.add(trunk);
    const crown = new THREE.Group(); crown.position.y = h; g.add(crown);
    [1.55, 1.2, 0.85].forEach((r, i) => {
      const m = new THREE.Mesh(coneGeo, pineMats[i % 3]);
      m.scale.set(r * scale, 1.65 * scale, r * scale);
      m.position.y = (0.6 + i * 0.92) * scale;
      m.rotation.y = rng() * 3; m.castShadow = true; crown.add(m);
    });
    g.userData.sway = { node: crown, phase: rng() * 6.28, amt: 0.028 + rng() * 0.015 };
    swayers.push(g);
    scene.add(g); obstacles.push({ x, z, r: 0.7 * scale });
    camBlockers.push({ x, z, r: 1.65 * scale, y0: h, y1: h + 3.35 * scale, g });
    return g;
  }

  const animalSpots = ANIMALS.map((a) => ({ x: a.spot.x, z: a.spot.z }));
  const nearSpot = (x, z, d) => animalSpots.some((s) => Math.hypot(s.x - x, s.z - z) < d);
  const inPond = (x, z, pad = 1.8) => Math.hypot(x - POND.x, z - POND.z) < POND.r + pad;
  const nearStream = (x, z, pad = 2.2) => {
    for (let i = 0; i <= 10; i++) { const p = curve.getPoint(i / 10); if (Math.hypot(p.x - x, p.z - z) < pad) return true; }
    return false;
  };
  const spotFree = (x, z, r = 1.5) => Math.hypot(x - SPAWN.x, z - SPAWN.z) > 5.5 && Math.hypot(x, z) > 5.5 && !inPond(x, z) && !nearStream(x, z) && !nearSpot(x, z, 2.4) && !obstacles.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + r);

  // 숲 구역 (북서쪽) — 활엽수 + 소나무
  let placed = 0; let guard = 0;
  while (placed < 17 && guard++ < 400) {
    const x = -26 + rng() * 23; const z = -26 + rng() * 23;
    if (!spotFree(x, z, 1.7)) continue;
    if (rng() < 0.3) addPine(x, z, 1.05 + rng() * 0.4); else addBroadleaf(x, z, 0.95 + rng() * 0.45);
    placed++;
  }
  // 하늘/나무 구역 (북동쪽)
  placed = 0; guard = 0;
  while (placed < 10 && guard++ < 400) {
    const x = 4 + rng() * 22; const z = -26 + rng() * 20;
    if (!spotFree(x, z, 1.7)) continue;
    if (rng() < 0.2) addPine(x, z, 1.0 + rng() * 0.35); else addBroadleaf(x, z, 0.95 + rng() * 0.5);
    placed++;
  }
  // 초원 가장자리 나무 몇 그루
  addBroadleaf(-23, 12, 1.25); addBroadleaf(-24, 2, 1.1); addBroadleaf(-6, 22, 1.2);
  // 숲 둘레 배경 나무 (원형)
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rng() * 0.12;
    const rr = 30 + rng() * 8;
    const x = Math.cos(a) * rr; const z = Math.sin(a) * rr;
    if (Math.hypot(x - POND.x, z - POND.z) < POND.r + 4) continue;
    if (nearStream(x, z, 3)) continue;
    if (rng() < 0.35) addPine(x, z, 1.3 + rng() * 0.5); else addBroadleaf(x, z, 1.35 + rng() * 0.55);
  }

  // 올빼미 그루터기
  {
    const sp = ANIMAL_MAP.owl.spot;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 1.0, 14), trunkMat);
    st.position.set(sp.x, 0.5, sp.z); st.castShadow = true; st.receiveShadow = true; scene.add(st);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.08, 14), std('#d9b98a', { rough: 0.9 }));
    top.position.set(sp.x, 1.0, sp.z); scene.add(top);
    for (let i = 0; i < 5; i++) { const a = i * 1.26; addRock(sp.x + Math.cos(a) * 0.75, sp.z + Math.sin(a) * 0.75, 0.2 + rng() * 0.12, i % 2 ? rockMat : rockMat2); }
  }

  // 덤불 (동글동글)
  const bushMats = ['#3a8a3e', '#4a9a48', '#2f7a36'].map((c) => std(c, { rough: 0.92, flat: true }));
  for (let i = 0; i < 16; i++) {
    let x = 0; let z = 0; let ok = false;
    for (let k = 0; k < 30 && !ok; k++) {
      const a = rng() * Math.PI * 2; const rr = 8 + rng() * 15;
      x = Math.cos(a) * rr; z = Math.sin(a) * rr;
      ok = !inPond(x, z) && !nearStream(x, z) && !nearSpot(x, z, 1.8) && Math.hypot(x - SPAWN.x, z - SPAWN.z) > 6;
    }
    if (!ok) continue;
    const g = new THREE.Group(); g.position.set(x, 0, z);
    [[0, 0.45, 0, 0.62], [0.5, 0.38, 0.12, 0.46], [-0.45, 0.4, -0.1, 0.5]].forEach(([bx, by, bz, r], k) => {
      const m = new THREE.Mesh(blobGeo, bushMats[k % 3]); m.position.set(bx, by, bz);
      m.scale.set(r, r * 0.82, r); m.rotation.y = rng() * 3; m.castShadow = true; g.add(m);
    });
    // 덤불 꽃 몇 송이
    for (let k = 0; k < 3; k++) {
      const fm = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), std(['#ff7aa8', '#ffe066', '#ffffff'][k], { rough: 0.7 }));
      fm.position.set((rng() - 0.5) * 0.9, 0.72 + rng() * 0.2, (rng() - 0.5) * 0.8); g.add(fm);
    }
    scene.add(g);
  }

  // 표지판 (스폰 근처)
  {
    const sx = -2.6; const sz = 3.2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.7, 8), trunkMat2);
    post.position.set(sx, 0.85, sz); post.castShadow = true; scene.add(post);
    const label = makeLabelSprite('ANIMAL HUNTER 3D', { bg: 'rgba(255,248,225,0.96)', color: '#3b5a1f', border: '#ffb347', fontSize: 44, scale: 1.5 });
    label.position.set(sx, 1.85, sz); scene.add(label);
  }

  // ================= 꽃밭 · 풀숲 (InstancedMesh) =================
  const flowerPalette = ['#ff7aa8', '#ffd23f', '#ff8f4d', '#b384ff', '#ffffff', '#ff5b6a', '#62c8ff'];
  const flowerCount = 250;
  const petalGeo = new THREE.IcosahedronGeometry(0.115, 0);
  const petalMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 });
  const bloom = new THREE.InstancedMesh(petalGeo, petalMat, flowerCount);
  const centerMat = new THREE.MeshStandardMaterial({ color: '#ffd93b', roughness: 0.6 });
  const center = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 6, 5), centerMat, flowerCount);
  const stemMat = new THREE.MeshStandardMaterial({ color: '#4f9a3f', roughness: 0.85 });
  const stem = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.016, 0.022, 0.3, 5), stemMat, flowerCount);
  const dummy = new THREE.Object3D(); const col = new THREE.Color();
  let fc = 0; let fg = 0;
  while (fc < flowerCount && fg++ < 3000) {
    let x; let z;
    if (rng() < 0.62) { // 꽃밭 초원 (남서쪽)
      x = -23 + rng() * 20; z = -1 + rng() * 21;
    } else { // 숲·개울가·스크린 주변 솜털꽃
      const a = rng() * Math.PI * 2; const rr = 6 + rng() * 20; x = Math.cos(a) * rr; z = Math.sin(a) * rr;
    }
    if (inPond(x, z, 1.5) || nearStream(x, z, 1.6) || Math.hypot(x - SPAWN.x, z - SPAWN.z) < 2.5 || nearSpot(x, z, 1.5)) continue;
    const y = 0.16 + rng() * 0.12;
    dummy.position.set(x, y, z); dummy.rotation.set(0, rng() * 6.28, 0); dummy.scale.setScalar(0.8 + rng() * 0.6); dummy.updateMatrix();
    bloom.setMatrixAt(fc, dummy.matrix); bloom.setColorAt(fc, col.set(flowerPalette[Math.floor(rng() * flowerPalette.length)]));
    dummy.position.set(x, y + 0.12, z); dummy.scale.setScalar(0.85); dummy.updateMatrix(); center.setMatrixAt(fc, dummy.matrix);
    dummy.position.set(x, 0.15, z); dummy.scale.setScalar(1); dummy.updateMatrix(); stem.setMatrixAt(fc, dummy.matrix);
    fc++;
  }
  bloom.count = fc; center.count = fc; stem.count = fc;
  if (bloom.instanceColor) bloom.instanceColor.needsUpdate = true;
  bloom.castShadow = false; center.castShadow = false; stem.castShadow = false;
  scene.add(bloom, center, stem);

  // 풀숲 (작은 풀 포기)
  const grassCount = 420;
  const grassMat = new THREE.MeshStandardMaterial({ color: '#6fc24d', roughness: 0.9 });
  const grass = new THREE.InstancedMesh(new THREE.ConeGeometry(0.09, 0.42, 4), grassMat, grassCount);
  let gc = 0; let gg = 0;
  while (gc < grassCount && gg++ < 4000) {
    const a = rng() * Math.PI * 2; const rr = 3 + rng() * 29; const x = Math.cos(a) * rr; const z = Math.sin(a) * rr;
    if (inPond(x, z, 1.0) || nearStream(x, z, 1.3)) continue;
    dummy.position.set(x, 0.18, z); dummy.rotation.set((rng() - 0.5) * 0.3, rng() * 6.28, (rng() - 0.5) * 0.3); dummy.scale.set(1 + rng() * 0.7, 0.8 + rng() * 0.8, 1 + rng() * 0.7); dummy.updateMatrix();
    grass.setMatrixAt(gc, dummy.matrix); grass.setColorAt(gc, col.set(['#6fc24d', '#5fb543', '#7fd05a', '#57a83e'][gc % 4]));
    gc++;
  }
  grass.count = gc; if (grass.instanceColor) grass.instanceColor.needsUpdate = true;
  scene.add(grass);

  // 숲속 버섯 몇 개
  for (let i = 0; i < 9; i++) {
    let x; let z; let ok = false;
    for (let k = 0; k < 20 && !ok; k++) { x = -24 + rng() * 18; z = -24 + rng() * 18; ok = !nearSpot(x, z, 1.6) && !obstacles.some((o) => Math.hypot(o.x - x, o.z - z) < 1.0); }
    if (!ok) continue;
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.22, 7), std('#f2e6cf', { rough: 0.9 })); st.position.set(x, 0.11, z); scene.add(st);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), std('#e2564a', { rough: 0.7 })); cap.position.set(x, 0.2, z); cap.scale.y = 0.7; scene.add(cap);
  }

  // ================= 동물 16종 =================
  // 비율 정상화: 강아지·고양이·나비 등 작은 동물이 아바타만큼 커 보이지 않게 실제 크기 비율로 조정
  const ANIMAL_SCALE = { rabbit: 0.82, squirrel: 0.85, fox: 0.9, deer: 0.95, bear: 1.0, bluebird: 1.0, redbird: 1.0, owl: 0.9, butterfly: 0.42, duck: 0.85, frog: 0.85, turtle: 0.85, goldfish: 0.9, dog: 0.62, cat: 0.68, sheep: 0.82 };
  const animals = {};
  ANIMALS.forEach((def, idx) => {
    const built = buildAnimal(def.id);
    if (!built) return;
    const g = built.group;
    g.userData.animalId = def.id;
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
    const baseY = PERCH[def.id] || (def.spot.y ?? 0);
    const ascale = ANIMAL_SCALE[def.id] || 1;
    g.position.set(def.spot.x, baseY, def.spot.z);
    g.rotation.y = def.face || 0;
    g.scale.setScalar(ascale);
    scene.add(g);

    // 바닥 반짝 링 (현재 미션 동물 표시)
    const groundY = def.inWater ? 0.12 : 0.05;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.22, 40),
      new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(def.spot.x, groundY + 0.01, def.spot.z);
    ring.visible = false;
    scene.add(ring);
    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(1.32, 1.42, 40),
      new THREE.MeshBasicMaterial({ color: '#fff6c8', transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false })
    );
    ring2.rotation.x = -Math.PI / 2; ring2.position.set(def.spot.x, groundY + 0.012, def.spot.z); ring2.visible = false;
    scene.add(ring2);

    // 물음표 핀 (어디로 가는지 살짝 알려 주는 표시)
    const pin = makeLabelSprite('?', { bg: '#ffcf5a', color: '#5a3b00', border: '#ffffff', fontSize: 86, scale: 0.95 });
    pin.position.set(def.spot.x, baseY + (def.id === 'deer' ? 2.9 : def.id === 'bear' ? 2.5 : def.id === 'owl' ? 1.85 : 2.2), def.spot.z);
    pin.visible = false;
    scene.add(pin);

    // 발견 후 이름표
    const foundLabel = makeLabelSprite(`${def.ko.name} · ${def.en.name}`, { bg: 'rgba(255,255,255,0.95)', color: '#29521f', border: '#7bd06a', fontSize: 46, scale: 1.05 });
    const labelY = def.id === 'deer' ? 2.55 : def.id === 'bear' ? 2.3 : def.id === 'owl' ? 1.6 : def.id === 'butterfly' ? 0.9 : (def.fly ? 0.85 : 1.65);
    foundLabel.position.set(0, labelY, 0);
    foundLabel.scale.multiplyScalar(1 / ascale); // 라벨은 동물 크기와 상관없이 원래 크기로
    foundLabel.visible = false;
    g.add(foundLabel);

    animals[def.id] = {
      def, built, group: g, baseY, ring, ring2, pin, label: foundLabel,
      phase: idx * 0.7 + rng() * 2,
      prev: { x: def.spot.x, z: def.spot.z },
      happyUntil: 0, target: false, found: false,
    };
  });

  // ================= 목표 방향 안내 화살표 (바닥 빛나는 화살표) =================
  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(0, -0.62); arrowShape.lineTo(0.46, 0.08); arrowShape.lineTo(0.2, 0.08);
  arrowShape.lineTo(0.2, 0.56); arrowShape.lineTo(-0.2, 0.56); arrowShape.lineTo(-0.2, 0.08);
  arrowShape.lineTo(-0.46, 0.08); arrowShape.closePath();
  const arrowGeo = new THREE.ShapeGeometry(arrowShape);
  const guideMat1 = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
  const guideMat2 = new THREE.MeshBasicMaterial({ color: '#fff7c2', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
  const guideArrow = new THREE.Group();
  const gGlow = new THREE.Mesh(arrowGeo, guideMat2); gGlow.rotation.x = -Math.PI / 2; gGlow.scale.set(1.6, 1.6, 1.6); gGlow.position.y = 0.004; guideArrow.add(gGlow);
  const gTip = new THREE.Mesh(arrowGeo, guideMat1); gTip.rotation.x = -Math.PI / 2; guideArrow.add(gTip);
  guideArrow.visible = false;
  scene.add(guideArrow);
  let guideTargetId = null;

  // ================= 파티클: 꽃잎 · 반딧불 · 폭죽 =================
  const dotTex = canvasTex(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  // 꽃잎 (분홍·흰색) 60개
  const PETAL_N = 60;
  const petalPos = new Float32Array(PETAL_N * 3); const petalCol = new Float32Array(PETAL_N * 3);
  const petalData = [];
  for (let i = 0; i < PETAL_N; i++) {
    const x = (rng() - 0.5) * 44; const z = (rng() - 0.5) * 44; const y = 1 + rng() * 9;
    petalPos.set([x, y, z], i * 3);
    const c = new THREE.Color(['#ffc2dd', '#ffffff', '#ffd7ea', '#ffe9b8'][i % 4]);
    petalCol.set([c.r, c.g, c.b], i * 3);
    petalData.push({ vx: 0.25 + rng() * 0.35, vy: -(0.22 + rng() * 0.2), vz: (rng() - 0.5) * 0.3, ph: rng() * 6.28 });
  }
  const petalGeoP = new THREE.BufferGeometry();
  petalGeoP.setAttribute('position', new THREE.BufferAttribute(petalPos, 3));
  petalGeoP.setAttribute('color', new THREE.BufferAttribute(petalCol, 3));
  const petalPoints = new THREE.Points(petalGeoP, new THREE.PointsMaterial({ size: 0.28, map: dotTex, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, sizeAttenuation: true }));
  scene.add(petalPoints);

  // 반딧불 (연못·숲 위 반짝)
  const FLY_N = 34;
  const flyPos = new Float32Array(FLY_N * 3); const flyData = [];
  for (let i = 0; i < FLY_N; i++) {
    const a = rng() * Math.PI * 2; const rr = 5 + rng() * 20;
    const bx = Math.cos(a) * rr; const bz = Math.sin(a) * rr; const by = 0.6 + rng() * 2.6;
    flyPos.set([bx, by, bz], i * 3);
    flyData.push({ bx, by, bz, ph: rng() * 6.28, sp: 0.4 + rng() * 0.6 });
  }
  const flyGeo = new THREE.BufferGeometry();
  flyGeo.setAttribute('position', new THREE.BufferAttribute(flyPos, 3));
  const flyMat = new THREE.PointsMaterial({ size: 0.3, map: dotTex, color: '#fff2a8', transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
  const fireflies = new THREE.Points(flyGeo, flyMat);
  scene.add(fireflies);

  // 작은 나비 4마리 (분위기용)
  const miniFlutters = [];
  const flutterPalette = ['#ffe066', '#ffd0e8', '#c9b6ff', '#bfe9ff'];
  for (let i = 0; i < 4; i++) {
    const fg = new THREE.Group();
    const matW = std(flutterPalette[i], { rough: 0.6, double: true });
    const wl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), matW); wl.scale.set(1.2, 0.16, 0.9); wl.position.x = -0.1;
    const wr = wl.clone(); wr.position.x = 0.1;
    fg.add(wl, wr);
    const cx = -16 + rng() * 26; const cz = -12 + rng() * 26;
    fg.position.set(cx, 1.1 + rng() * 0.8, cz);
    scene.add(fg);
    miniFlutters.push({ g: fg, wl, wr, cx, cz, ph: rng() * 6.28, sp: 0.5 + rng() * 0.5, r: 1.2 + rng() * 1.8 });
  }

  // 폭죽 버스트
  const bursts = [];
  const burstPalette = ['#ffd23f', '#ff7aa8', '#62c8ff', '#8ef07a', '#c9a6ff', '#ffffff'];
  function burst(x, y, z, count = 90) {
    const pos = new Float32Array(count * 3); const col = new Float32Array(count * 3); const vel = [];
    for (let i = 0; i < count; i++) {
      pos.set([x, y, z], i * 3);
      const c = new THREE.Color(burstPalette[i % burstPalette.length]); col.set([c.r, c.g, c.b], i * 3);
      const a = Math.random() * Math.PI * 2; const up = 1.5 + Math.random() * 3.6; const sp = 1.2 + Math.random() * 2.8;
      vel.push({ x: Math.cos(a) * sp, y: up, z: Math.sin(a) * sp });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: 0.34, map: dotTex, vertexColors: true, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    bursts.push({ pts, geo, mat, vel, age: 0, life: 1.7 });
    if (bursts.length > 5) { const b = bursts.shift(); scene.remove(b.pts); b.geo.dispose(); b.mat.dispose(); }
  }
  // 충격파 링
  const pulses = [];
  function pulseRing(x, y, z, color = '#ffe066') {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); scene.add(m);
    pulses.push({ m, age: 0, life: 1.1 });
  }

  // ================= 카메라 (3인칭 추적 + 드래그 회전) =================
  // 지형 높이 기준 카메라 y 하한 클램프 — 드래그해도 언덕 속으로 들어가 화면을 가리지 않아요.
  const CAM_MIN_DIST = 6.5, CAM_MAX_DIST = 15, CAM_CLEARANCE = 1.5;
  const cam = { yaw: 0, dist: 10.5, height: 6.0, target: new THREE.Vector3(SPAWN.x, 1.5, SPAWN.z) };
  let avatarRef = null;
  function setAvatar(av) { avatarRef = av; }
  // 카메라 시선(아바타 → 카메라)을 가리는 나무는 잠시 숨겨서 화면이 가려지지 않게 해요 (심즈처럼)
  const _camRayV = new THREE.Vector3();
  function updateOccluders() {
    const tx = cam.target.x; const ty = cam.target.y; const tz = cam.target.z;
    const vx = camera.position.x - tx; const vy = camera.position.y - ty; const vz = camera.position.z - tz;
    const len2 = vx * vx + vy * vy + vz * vz || 1;
    for (const bk of camBlockers) {
      if (!bk.g) continue;
      const dx = bk.x - tx; const dy = (bk.y0 + bk.y1) * 0.5 - ty; const dz = bk.z - tz;
      let tt = (dx * vx + dy * vy + dz * vz) / len2;
      tt = Math.max(0.04, Math.min(0.96, tt));
      const px = tx + vx * tt; const py = ty + vy * tt; const pz = tz + vz * tt;
      const inY = py > bk.y0 - 0.35 && py < bk.y1 + 0.45;
      const dd = Math.hypot(px - bk.x, pz - bk.z);
      // 아바타 바로 뒤에 붙어 있는 나무는 숨기지 않아요 (아바타가 나무 옆에 서 있어도 보이게)
      const blocking = inY && dd < bk.r * 0.95;
      if (bk.g.visible === blocking) bk.g.visible = !blocking;
    }
  }
  function updateCamera(dt) {
    const p = avatarRef ? avatarRef.position : { x: SPAWN.x, y: 0, z: SPAWN.z };
    const dist = Math.max(CAM_MIN_DIST, Math.min(CAM_MAX_DIST, cam.dist));
    const ty = 1.55;
    const cx = p.x + Math.sin(cam.yaw) * dist;
    const cz = p.z + Math.cos(cam.yaw) * dist;
    const groundAtDesired = terrainAt(cx, cz);
    const desired = new THREE.Vector3(cx, Math.max(cam.height, groundAtDesired + CAM_CLEARANCE + 0.9), cz);
    camera.position.lerp(desired, 1 - Math.exp(-dt * 3.2));
    // 지형(언덕) 높이 기준 y 하한 클램프 — 보간 중에도 언덕 속으로 절대 들어가지 않아요
    const floorY = Math.max(1.8, terrainAt(camera.position.x, camera.position.z) + CAM_CLEARANCE);
    if (camera.position.y < floorY) camera.position.y = floorY;
    cam.target.lerp(new THREE.Vector3(p.x, ty, p.z), 1 - Math.exp(-dt * 4.5));
    camera.lookAt(cam.target);
    updateOccluders();
  }
  camera.position.set(SPAWN.x, Math.max(cam.height, terrainAt(SPAWN.x, SPAWN.z + cam.dist) + CAM_CLEARANCE + 0.9), SPAWN.z + cam.dist);
  camera.lookAt(SPAWN.x, 1.55, SPAWN.z);

  // ================= 메인 업데이트 =================
  let elapsed = 0;
  function update(dt, t) {
    elapsed = t;
    // 나무 흔들림
    swayers.forEach((g) => {
      const s = g.userData.sway; if (!s) return;
      s.node.rotation.z = Math.sin(t * 0.9 + s.phase) * s.amt;
      s.node.rotation.x = Math.sin(t * 0.7 + s.phase * 1.3) * s.amt * 0.6;
    });
    // 물결 · 구름
    waterTex.offset.x = (t * 0.012) % 1; waterTex.offset.y = (t * 0.02) % 1;
    streamTex.offset.y = -(t * 0.25) % 1;
    pond.rotation.z = Math.sin(t * 0.2) * 0.02;
    clouds.forEach((c) => { c.sp.position.x += c.speed * dt; if (c.sp.position.x > 130) c.sp.position.x = -130; });
    // 꽃잎
    {
      const arr = petalGeoP.attributes.position.array;
      for (let i = 0; i < PETAL_N; i++) {
        const d = petalData[i]; const ix = i * 3;
        arr[ix] += (d.vx + Math.sin(t * 0.8 + d.ph) * 0.35) * dt;
        arr[ix + 1] += d.vy * dt;
        arr[ix + 2] += (d.vz + Math.cos(t * 0.7 + d.ph) * 0.35) * dt;
        if (arr[ix + 1] < 0.15) { arr[ix] = (Math.random() - 0.5) * 44; arr[ix + 1] = 7 + Math.random() * 4; arr[ix + 2] = (Math.random() - 0.5) * 44; }
        if (arr[ix] > 24) arr[ix] = -24; if (arr[ix] < -24) arr[ix] = 24;
      }
      petalGeoP.attributes.position.needsUpdate = true;
    }
    // 반딧불
    {
      const arr = flyGeo.attributes.position.array;
      for (let i = 0; i < FLY_N; i++) {
        const d = flyData[i]; const ix = i * 3;
        arr[ix] = d.bx + Math.sin(t * d.sp + d.ph) * 1.3;
        arr[ix + 1] = d.by + Math.sin(t * d.sp * 1.4 + d.ph) * 0.45;
        arr[ix + 2] = d.bz + Math.cos(t * d.sp * 0.8 + d.ph) * 1.3;
      }
      flyGeo.attributes.position.needsUpdate = true;
      flyMat.opacity = 0.7 + Math.sin(t * 2.1) * 0.25;
    }
    // 작은 나비들
    miniFlutters.forEach((m) => {
      const a = t * m.sp + m.ph;
      m.g.position.set(m.cx + Math.sin(a) * m.r, 1.1 + Math.sin(a * 2.3) * 0.45, m.cz + Math.cos(a * 1.4) * m.r);
      m.g.rotation.y = a + Math.PI / 2;
      const fl = Math.sin(t * 16 + m.ph) * 0.9;
      m.wl.rotation.y = -0.4 - fl; m.wr.rotation.y = 0.4 + fl;
    });

    // 동물들
    for (const id in animals) {
      const a = animals[id]; const def = a.def;
      const happy = t < a.happyUntil;
      a.built.update(t + a.phase, dt, { happy, target: a.target });
      if (def.fly) {
        const sp = def.spot;
        let ox; let oz; let oy;
        if (def.id === 'butterfly') {
          ox = Math.sin(t * 0.75 + a.phase) * 2.1; oz = Math.sin((t * 0.75 + a.phase) * 2) * 1.1;
          oy = a.baseY + Math.sin(t * 2.2 + a.phase) * 0.28 + (happy ? Math.abs(Math.sin(t * 8)) * 0.5 : 0);
        } else {
          ox = Math.cos(t * 0.42 + a.phase) * 2.5; oz = Math.sin(t * 0.42 + a.phase) * 2.5;
          oy = a.baseY + Math.sin(t * 1.5 + a.phase) * 0.32 + (happy ? Math.abs(Math.sin(t * 7)) * 0.55 : 0);
        }
        const nx = sp.x + ox; const nz = sp.z + oz;
        const dx = nx - a.prev.x; const dz = nz - a.prev.z;
        if (Math.hypot(dx, dz) > 0.0005) a.group.rotation.y = Math.atan2(dx, dz);
        a.group.position.set(nx, oy, nz);
        a.prev.x = nx; a.prev.z = nz;
      } else if (def.id in SWIMMERS) {
        const sp = def.spot; const r = SWIMMERS[def.id]; const w = def.id === 'goldfish' ? 0.55 : 0.32;
        const nx = sp.x + Math.cos(t * w + a.phase) * r; const nz = sp.z + Math.sin(t * w + a.phase) * r;
        const dx = nx - a.prev.x; const dz = nz - a.prev.z;
        if (Math.hypot(dx, dz) > 0.0003) a.group.rotation.y = Math.atan2(dx, dz) + (def.id === 'goldfish' ? 0 : Math.PI / 2 * 0);
        a.group.position.set(nx, a.baseY + Math.sin(t * 1.8 + a.phase) * 0.04 + (happy ? Math.abs(Math.sin(t * 6)) * 0.18 : 0), nz);
        if (happy) a.group.position.y += 0.1;
        a.prev.x = nx; a.prev.z = nz;
      } else if (def.id === 'turtle') {
        const sp = def.spot; const r = 1.1; const w = 0.16;
        const nx = sp.x + Math.cos(t * w + a.phase) * r; const nz = sp.z + Math.sin(t * w + a.phase) * r;
        const dx = nx - a.prev.x; const dz = nz - a.prev.z;
        if (Math.hypot(dx, dz) > 0.0001) a.group.rotation.y = Math.atan2(dx, dz);
        a.group.position.set(nx, happy ? Math.abs(Math.sin(t * 5)) * 0.1 : 0, nz);
        a.prev.x = nx; a.prev.z = nz;
      } else {
        a.group.position.y = a.baseY;
      }
      // 타깃 링 반짝임
      if (a.ring.visible) {
        const k = 0.5 + Math.sin(t * 3.4) * 0.5;
        a.ring.material.opacity = 0.55 + k * 0.45;
        a.ring.scale.setScalar(1 + Math.sin(t * 2.6) * 0.07);
        a.ring2.rotation.z = t * 0.5;
        a.ring2.material.opacity = 0.3 + (1 - k) * 0.5;
        a.pin.position.y = a.baseY + (def.id === 'deer' ? 2.9 : def.id === 'bear' ? 2.5 : def.id === 'owl' ? 1.85 : 2.2) + Math.sin(t * 3) * 0.12;
      }
      // 발견 라벨 살짝 둥둥
      if (a.label.visible) a.label.position.y += 0;
    }
    // 폭죽
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]; b.age += dt;
      const arr = b.geo.attributes.position.array;
      for (let j = 0; j < b.vel.length; j++) {
        const v = b.vel[j]; const k = j * 3;
        v.y -= 4.6 * dt; v.x *= (1 - dt * 0.9); v.z *= (1 - dt * 0.9);
        arr[k] += v.x * dt; arr[k + 1] += v.y * dt; arr[k + 2] += v.z * dt;
        if (arr[k + 1] < 0.05) { arr[k + 1] = 0.05; v.y = 0; }
      }
      b.geo.attributes.position.needsUpdate = true;
      b.mat.opacity = Math.max(0, 1 - b.age / b.life);
      if (b.age >= b.life) { scene.remove(b.pts); b.geo.dispose(); b.mat.dispose(); bursts.splice(i, 1); }
    }
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i]; p.age += dt; const k = p.age / p.life;
      p.m.scale.setScalar(1 + k * 5.5); p.m.material.opacity = Math.max(0, 0.95 * (1 - k));
      if (k >= 1) { scene.remove(p.m); p.m.geometry.dispose(); p.m.material.dispose(); pulses.splice(i, 1); }
    }
    // 목표 동물 방향 안내 화살표 (아바타 앞 바닥에 떠서 목표를 가리켜요)
    if (guideTargetId && avatarRef) {
      const a = animals[guideTargetId];
      if (a && a.target) {
        let tx = a.def.spot.x; let tz = a.def.spot.z;
        if (a.def.inWater) {
          const dx0 = tx - POND.x; const dz0 = tz - POND.z; const d0 = Math.hypot(dx0, dz0) || 1;
          tx = POND.x + (dx0 / d0) * (POND.r + POND.bank); tz = POND.z + (dz0 / d0) * (POND.r + POND.bank);
        }
        const ax = avatarRef.position.x; const az = avatarRef.position.z;
        const dx = tx - ax; const dz = tz - az; const dist = Math.hypot(dx, dz);
        const show = dist > (a.def.stopR || 2.4) + 0.7;
        guideArrow.visible = show;
        if (show) {
          const ux = dx / dist; const uz = dz / dist;
          const step = 1.9 + Math.sin(t * 4.4) * 0.22;
          guideArrow.position.set(ax + ux * step, 0.1, az + uz * step);
          guideArrow.rotation.y = Math.atan2(ux, uz);
          const k = 0.5 + Math.sin(t * 4.4) * 0.5;
          guideMat1.opacity = 0.62 + k * 0.38;
          guideMat2.opacity = 0.22 + (1 - k) * 0.4;
          guideArrow.scale.setScalar(0.95 + Math.sin(t * 4.4) * 0.08);
        }
      } else guideArrow.visible = false;
    } else guideArrow.visible = false;
    updateCamera(dt);
  }
  stage.addUpdate(update);

  // ================= 공개 API =================
  function setTarget(id) {
    guideTargetId = id && animals[id] ? id : null;
    for (const k in animals) {
      const a = animals[k]; const on = k === id;
      a.target = on;
      a.ring.visible = on; a.ring2.visible = on; a.pin.visible = on;
    }
    if (!guideTargetId) guideArrow.visible = false;
  }
  function setFound(id, on = true) {
    const a = animals[id]; if (!a) return;
    a.found = on; a.label.visible = on;
  }
  function celebrate(id, tNow = elapsed) {
    const a = animals[id]; if (!a) return;
    a.happyUntil = tNow + 4.2;
    const p = a.group.position;
    const fy = Math.max(0.4, (a.def.inWater ? 0.4 : a.baseY));
    burst(p.x, fy + (a.def.id === 'deer' ? 1.8 : a.def.id === 'bear' ? 1.6 : 1.0), p.z, 110);
    burst(p.x, fy + 2.2, p.z, 60);
    pulseRing(a.def.spot.x, a.def.inWater ? 0.14 : 0.06, a.def.spot.z, '#ffe066');
    pulseRing(a.def.spot.x, a.def.inWater ? 0.15 : 0.07, a.def.spot.z, '#ff9fc4');
  }
  function dispose() { timers.forEach((t) => clearTimeout(t)); }

  return { animals, setTarget, setFound, celebrate, burst, pulseRing, setAvatar, cam, update, dispose, SPAWN, obstacles, guideArrow,
    terrainAt: (x, z) => +terrainAt(x, z).toFixed(3),
    cameraInfo: () => ({
      x: +camera.position.x.toFixed(3), y: +camera.position.y.toFixed(3), z: +camera.position.z.toFixed(3),
      terrain: +terrainAt(camera.position.x, camera.position.z).toFixed(3),
      terrainDesired: +terrainAt(camera.position.x + Math.sin(cam.yaw) * Math.max(CAM_MIN_DIST, Math.min(CAM_MAX_DIST, cam.dist)), camera.position.z + Math.cos(cam.yaw) * Math.max(CAM_MIN_DIST, Math.min(CAM_MAX_DIST, cam.dist))).toFixed(3),
      clearance: +(camera.position.y - terrainAt(camera.position.x, camera.position.z)).toFixed(3),
      dist3d: +Math.hypot(camera.position.x - cam.target.x, camera.position.y - cam.target.y, camera.position.z - cam.target.z).toFixed(3),
      distSetting: cam.dist, yaw: cam.yaw,
      blockers: camBlockers.length,
    }),
  };
}
