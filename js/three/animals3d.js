// 🐾 AI 동물 헌터 3D — 동물 16종 3D 모델 (절차적 생성 · 외부 모델 파일 0개 · 0원)
// · 각 동물 고유 색상 · 모양 · 움직임(숨쉬기 · 깡충 뛰기 · 날갯짓 · 헤엄치기 · 꼬리 흔들기 · 반짝임)
// · buildAnimal(id) → { group, update(t, dt, state), fly? }
//   state = { happy: boolean(발견 축하!), target: boolean }
import { THREE, std, canvasTex } from './engine.js?v=20261221-ctrl4';

function E(geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (o.rx) m.rotation.x = o.rx;
  if (o.ry) m.rotation.y = o.ry;
  if (o.rz) m.rotation.z = o.rz;
  m.scale.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1);
  m.castShadow = o.noShadow ? false : true;
  m.receiveShadow = false;
  return m;
}
const sph = (r, w = 18, h = 14) => new THREE.SphereGeometry(r, w, h);
const cap = (r, len, rs = 6, cs = 14) => new THREE.CapsuleGeometry(r, len, rs, cs);
const cone = (r, h, seg = 14) => new THREE.ConeGeometry(r, h, seg);
const cyl = (rt, rb, h, seg = 16) => new THREE.CylinderGeometry(rt, rb, h, seg);

const DARK = () => std('#1c1512', { rough: 0.35 });
const WHITE = () => std('#ffffff', { rough: 0.5 });
function eyes(parent, { x = 0.1, y = 0.03, z = 0.2, r = 0.04, gap = null } = {}) {
  const g = gap ?? x;
  [-1, 1].forEach((s) => {
    parent.add(E(sph(r, 12, 10), DARK(), s * g, y, z));
    parent.add(E(sph(r * 0.34, 8, 6), WHITE(), s * g + r * 0.28, y + r * 0.32, z + r * 0.86));
  });
}
function blush(parent, { x = 0.15, y = -0.05, z = 0.18, r = 0.05, color = '#ffb3c1' } = {}) {
  [-1, 1].forEach((s) => parent.add(E(sph(r, 10, 8), std(color, { rough: 1 }), s * x, y, z, { sx: 1, sy: 0.62, sz: 0.4 })));
}

// ---------------------------------------------------------------- 1. 토끼
function bRabbit() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const mWhite = std('#f7f3eb', { rough: 0.92 }); const mPink = std('#ffb3c7', { rough: 0.85 });
  const body = E(sph(0.36, 20, 16), mWhite, 0, 0.46, 0, { sx: 0.92, sy: 1.0, sz: 1.15 }); bob.add(body);
  const head = new THREE.Group(); head.position.set(0, 0.86, 0.24); bob.add(head);
  head.add(E(sph(0.28, 20, 16), mWhite, 0, 0, 0, { sy: 0.95 }));
  const earL = new THREE.Group(); earL.position.set(-0.11, 0.2, -0.02); head.add(earL);
  const earR = new THREE.Group(); earR.position.set(0.11, 0.2, -0.02); head.add(earR);
  [earL, earR].forEach((e, i) => {
    e.rotation.z = i === 0 ? 0.16 : -0.16;
    e.add(E(cap(0.07, 0.26, 6, 12), mWhite, 0, 0.19, 0));
    e.add(E(cap(0.036, 0.2, 6, 10), mPink, 0, 0.19, 0.045));
  });
  eyes(head, { gap: 0.105, y: 0.03, z: 0.235, r: 0.045 });
  head.add(E(sph(0.042, 10, 8), mPink, 0, -0.03, 0.27, { sx: 1.2, sy: 0.8, sz: 0.7 }));
  head.add(E(sph(0.032, 8, 6), mPink, 0, -0.095, 0.24, { sx: 1.1, sy: 0.5, sz: 0.4 }));
  blush(head, { x: 0.17, y: -0.05, z: 0.19, r: 0.05, color: '#ffc2d0' });
  [-1, 1].forEach((s) => {
    bob.add(E(sph(0.13, 14, 10), mWhite, s * 0.16, 0.07, 0.28, { sx: 0.9, sy: 0.55, sz: 1.5 }));
    bob.add(E(cap(0.055, 0.1, 5, 10), mWhite, s * 0.14, 0.34, 0.3, { rx: 0.5 }));
  });
  bob.add(E(sph(0.12, 12, 10), std('#ffffff', { rough: 1 }), 0, 0.48, -0.44));
  const update = (t, dt, s = {}) => {
    const ph = (t * (s.happy ? 2.4 : 1.55)) % 1;
    const hop = s.happy ? Math.abs(Math.sin(t * 7)) * 0.34 : (ph < 0.42 ? Math.sin((ph / 0.42) * Math.PI) * 0.2 : 0);
    bob.position.y = hop;
    const wig = Math.sin(t * 3.1) * 0.07 + (s.happy ? Math.sin(t * 9) * 0.12 : 0);
    earL.rotation.z = 0.16 + wig; earR.rotation.z = -0.16 + wig * 0.6;
    earL.rotation.x = Math.sin(t * 2.1) * 0.08;
    body.scale.set(0.92 + Math.sin(t * 2.2) * 0.015, 1.0 + Math.sin(t * 2.2) * 0.02, 1.15);
    head.rotation.z = Math.sin(t * 0.9) * 0.06;
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 2. 다람쥐
function bSquirrel() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const fur = std('#c9682a', { rough: 0.88 }); const light = std('#f3d2a6', { rough: 0.9 });
  const body = E(sph(0.25, 18, 14), fur, 0, 0.38, 0, { sx: 0.95, sy: 1.1, sz: 0.95 }); bob.add(body);
  bob.add(E(sph(0.17, 14, 12), light, 0, 0.35, 0.14, { sy: 1.05, sz: 0.55 }));
  const head = new THREE.Group(); head.position.set(0, 0.68, 0.12); bob.add(head);
  head.add(E(sph(0.22, 18, 14), fur, 0, 0, 0));
  head.add(E(sph(0.115, 12, 10), light, 0, -0.04, 0.17, { sz: 0.8 }));
  [-1, 1].forEach((s) => {
    head.add(E(cone(0.07, 0.15, 10), fur, s * 0.13, 0.2, 0, { rz: -s * 0.2 }));
    head.add(E(sph(0.035, 8, 6), light, s * 0.13, 0.2, 0.035));
  });
  eyes(head, { gap: 0.09, y: 0.03, z: 0.195, r: 0.04 });
  head.add(E(sph(0.032, 10, 8), std('#5a2f1a', { rough: 0.5 }), 0, -0.035, 0.262, { sx: 1.1, sy: 0.9, sz: 0.8 }));
  const tail = new THREE.Group(); tail.position.set(0, 0.42, -0.22); bob.add(tail);
  tail.add(E(sph(0.2, 14, 12), fur, 0, 0.05, -0.12, { sx: 0.9, sy: 1.0, sz: 1.1 }));
  tail.add(E(sph(0.22, 14, 12), fur, 0, 0.34, -0.2, { sx: 0.95, sy: 1.05, sz: 1.0 }));
  tail.add(E(sph(0.16, 12, 10), std('#e8a25e'), 0, 0.58, -0.16));
  [-1, 1].forEach((s) => bob.add(E(sph(0.085, 10, 8), fur, s * 0.12, 0.06, 0.12, { sx: 0.8, sy: 0.6, sz: 1.4 })));
  const acorn = new THREE.Group(); acorn.position.set(0, 0.45, 0.28); bob.add(acorn);
  acorn.add(E(sph(0.065, 12, 10), std('#b06a2c', { rough: 0.7 }), 0, 0, 0, { sy: 1.15 }));
  acorn.add(E(sph(0.072, 12, 8), std('#7a4a1e', { rough: 0.9 }), 0, 0.045, 0, { sy: 0.55 }));
  acorn.add(E(cyl(0.01, 0.012, 0.05, 6), std('#7a4a1e'), 0, 0.1, 0));
  const update = (t, dt, s = {}) => {
    const ph = (t * (s.happy ? 3.2 : 2.0)) % 1;
    const hop = s.happy ? Math.abs(Math.sin(t * 8)) * 0.3 : (ph < 0.35 ? Math.sin((ph / 0.35) * Math.PI) * 0.16 : (ph > 0.45 && ph < 0.75 ? Math.sin(((ph - 0.45) / 0.3) * Math.PI) * 0.1 : 0));
    bob.position.y = hop;
    tail.rotation.z = Math.sin(t * 2.4) * 0.12; tail.rotation.x = Math.sin(t * 1.7) * 0.08;
    acorn.position.y = 0.45 + Math.abs(Math.sin(t * 4)) * 0.02;
    head.rotation.z = Math.sin(t * 1.3) * 0.09; head.rotation.y = Math.sin(t * 0.8) * 0.2;
    body.scale.set(0.95 + Math.sin(t * 2.5) * 0.015, 1.1 + Math.sin(t * 2.5) * 0.02, 0.95);
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 3. 여우
function bFox() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const orange = std('#e7742d', { rough: 0.85 }); const cream = std('#fff1dd', { rough: 0.9 }); const darkP = std('#3a2a22', { rough: 0.8 });
  const body = E(sph(0.28, 18, 14), orange, 0, 0.52, 0, { sx: 0.9, sy: 0.9, sz: 1.3 }); bob.add(body);
  bob.add(E(sph(0.2, 14, 12), cream, 0, 0.45, 0.14, { sy: 0.8, sz: 0.8 }));
  const head = new THREE.Group(); head.position.set(0, 0.82, 0.3); bob.add(head);
  head.add(E(sph(0.25, 18, 14), orange, 0, 0, 0, { sy: 0.95 }));
  head.add(E(cone(0.115, 0.26, 14), cream, 0, -0.055, 0.25, { rx: Math.PI / 2 }));
  head.add(E(sph(0.045, 12, 10), DARK(), 0, -0.055, 0.39));
  [-1, 1].forEach((s) => {
    head.add(E(cone(0.105, 0.24, 12), orange, s * 0.15, 0.23, 0, { rz: -s * 0.18 }));
    head.add(E(cone(0.055, 0.14, 10), darkP, s * 0.15, 0.215, 0.035, { rz: -s * 0.18 }));
    head.add(E(sph(0.08, 10, 8), cream, s * 0.14, -0.07, 0.12, { sx: 0.8, sy: 0.7, sz: 0.8 }));
  });
  eyes(head, { gap: 0.1, y: 0.04, z: 0.205, r: 0.04 });
  [-1, 1].forEach((s) => [-1, 1].forEach((f) => bob.add(E(cap(0.055, 0.24, 5, 10), darkP, s * 0.15, 0.17, f * 0.22))));
  const tail = new THREE.Group(); tail.position.set(0, 0.55, -0.32); bob.add(tail);
  tail.add(E(cap(0.15, 0.42, 8, 14), orange, 0, 0.08, -0.22, { rx: -1.05 }));
  tail.add(E(sph(0.15, 14, 12), orange, 0, 0.3, -0.42, { sz: 1.2 }));
  tail.add(E(sph(0.115, 12, 10), cream, 0, 0.44, -0.52));
  const update = (t, dt, s = {}) => {
    bob.position.y = Math.abs(Math.sin(t * (s.happy ? 9 : 1.6))) * (s.happy ? 0.16 : 0.03);
    tail.rotation.z = Math.sin(t * 2.2) * 0.2; tail.rotation.x = Math.sin(t * 1.6) * 0.06;
    head.rotation.z = Math.sin(t * 1.1) * 0.07; head.rotation.y = Math.sin(t * 0.7) * 0.15;
    body.scale.set(0.9 + Math.sin(t * 2.6) * 0.015, 0.9 + Math.sin(t * 2.6) * 0.02, 1.3);
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 4. 사슴
function bDeer() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const tan = std('#c58b55', { rough: 0.86 }); const cream = std('#f6ead8', { rough: 0.9 }); const antler = std('#8a6a45', { rough: 0.8 });
  const body = E(sph(0.34, 20, 16), tan, 0, 1.0, 0, { sx: 0.92, sy: 1.0, sz: 1.4 }); bob.add(body);
  bob.add(E(sph(0.24, 14, 12), cream, 0, 0.9, 0.14, { sy: 0.8, sz: 0.9 }));
  [[-0.16, 1.22, -0.12], [0.14, 1.24, 0.02], [0.02, 1.26, -0.3], [-0.1, 1.12, -0.38], [0.18, 1.12, -0.22], [-0.2, 1.1, 0.16]].forEach(([x, y, z]) => bob.add(E(sph(0.045, 8, 6), std('#fff7e8', { rough: 0.9 }), x, y, z, { sy: 0.5 })));
  const neck = new THREE.Group(); neck.position.set(0, 1.2, 0.3); bob.add(neck);
  neck.add(E(cap(0.115, 0.34, 6, 12), tan, 0, 0.16, 0.06, { rx: 0.35 }));
  const head = new THREE.Group(); head.position.set(0, 0.42, 0.2); neck.add(head);
  head.add(E(sph(0.2, 18, 14), tan, 0, 0, 0, { sy: 0.92, sz: 1.08 }));
  head.add(E(sph(0.125, 12, 10), cream, 0, -0.06, 0.14, { sy: 0.8, sz: 1.0 }));
  head.add(E(sph(0.045, 10, 8), DARK(), 0, -0.04, 0.27, { sx: 1.1, sy: 0.85, sz: 0.8 }));
  [-1, 1].forEach((s) => {
    head.add(E(sph(0.07, 10, 8), tan, s * 0.2, 0.1, -0.02, { sx: 1.5, sy: 0.55, sz: 0.8, rz: -s * 0.4 }));
  });
  eyes(head, { gap: 0.1, y: 0.03, z: 0.17, r: 0.04 });
  [-1, 1].forEach((s) => {
    const a = new THREE.Group(); a.position.set(s * 0.09, 0.16, 0.02); head.add(a);
    a.add(E(cyl(0.022, 0.03, 0.36, 8), antler, s * 0.04, 0.18, 0, { rz: -s * 0.25 }));
    a.add(E(cyl(0.016, 0.022, 0.2, 6), antler, s * 0.14, 0.24, 0, { rz: -s * 0.9 }));
    a.add(E(cyl(0.016, 0.022, 0.18, 6), antler, 0, 0.32, -0.06, { rx: 0.7 }));
  });
  [-1, 1].forEach((s) => [-1, 1].forEach((f) => {
    const leg = new THREE.Group(); leg.position.set(s * 0.17, 0.7, f * 0.34); bob.add(leg);
    leg.add(E(cyl(0.055, 0.045, 0.68, 10), tan, 0, -0.34, 0));
    leg.add(E(sph(0.065, 10, 8), std('#5a3f2a'), 0, -0.68, 0.02, { sy: 0.6, sz: 1.2 }));
  }));
  bob.add(E(sph(0.09, 10, 8), cream, 0, 1.08, -0.46, { sz: 0.7 }));
  const update = (t, dt, s = {}) => {
    const graze = s.happy ? 0 : Math.max(0, Math.sin(t * 0.55)) * 0.45;
    neck.rotation.x = graze * 0.75;
    head.rotation.x = graze * 0.25;
    head.rotation.z = Math.sin(t * 0.8) * 0.05;
    bob.position.y = s.happy ? Math.abs(Math.sin(t * 6)) * 0.1 : 0;
    body.scale.set(0.92 + Math.sin(t * 1.9) * 0.012, 1.0 + Math.sin(t * 1.9) * 0.018, 1.4);
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 5. 곰
function bBear() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const brown = std('#8b5a33', { rough: 0.9 }); const light = std('#c99a6b', { rough: 0.9 });
  const body = E(sph(0.52, 22, 18), brown, 0, 0.66, 0, { sx: 1.0, sy: 0.95, sz: 1.1 }); bob.add(body);
  bob.add(E(sph(0.33, 16, 12), light, 0, 0.6, 0.28, { sy: 0.95, sz: 0.6 }));
  const head = new THREE.Group(); head.position.set(0, 1.2, 0.2); bob.add(head);
  head.add(E(sph(0.36, 22, 16), brown, 0, 0, 0));
  head.add(E(sph(0.17, 14, 12), light, 0, -0.08, 0.3, { sy: 0.8, sz: 0.9 }));
  head.add(E(sph(0.07, 12, 10), DARK(), 0, -0.05, 0.44, { sx: 1.2, sy: 0.85 }));
  [-1, 1].forEach((s) => {
    head.add(E(sph(0.12, 14, 10), brown, s * 0.27, 0.28, -0.02));
    head.add(E(sph(0.07, 12, 10), light, s * 0.27, 0.28, 0.03));
  });
  eyes(head, { gap: 0.13, y: 0.05, z: 0.32, r: 0.045 });
  blush(head, { x: 0.23, y: -0.05, z: 0.26, r: 0.06, color: '#e8a07a' });
  const armL = new THREE.Group(); armL.position.set(-0.5, 0.82, 0.05); bob.add(armL);
  const armR = new THREE.Group(); armR.position.set(0.5, 0.82, 0.05); bob.add(armR);
  [armL, armR].forEach((a) => { a.add(E(cap(0.13, 0.3, 6, 12), brown, 0, -0.2, 0.05)); a.add(E(sph(0.13, 12, 10), brown, 0, -0.42, 0.08)); });
  armL.rotation.z = -0.25; armR.rotation.z = 0.25;
  [-1, 1].forEach((s) => {
    bob.add(E(cap(0.16, 0.22, 6, 12), brown, s * 0.26, 0.2, 0.02));
    bob.add(E(sph(0.17, 12, 10), brown, s * 0.26, 0.05, 0.14, { sy: 0.55, sz: 1.3 }));
    bob.add(E(sph(0.07, 8, 6), std('#d9b48a', { rough: 0.9 }), s * 0.26, 0.09, 0.27, { sy: 0.4, sz: 0.5 }));
  });
  bob.add(E(sph(0.1, 10, 8), brown, 0, 0.72, -0.56));
  const update = (t, dt, s = {}) => {
    const br = 1 + Math.sin(t * 1.8) * 0.025;
    body.scale.set(1.0 * br, 0.95 * br, 1.1 * br);
    head.rotation.z = Math.sin(t * 0.7) * 0.07;
    head.rotation.y = Math.sin(t * 0.45) * 0.18;
    if (s.happy) {
      armR.rotation.z = 2.4 + Math.sin(t * 10) * 0.4;
      bob.position.y = Math.abs(Math.sin(t * 4.5)) * 0.12;
    } else {
      armR.rotation.z = 0.25 + Math.sin(t * 1.2) * 0.06;
      bob.position.y = 0;
    }
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 6/7. 새 (파란 새 · 빨간 새)
function bBird(cfg) {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const mBody = std(cfg.body, { rough: 0.82 }); const mWing = std(cfg.wing, { rough: 0.82 }); const mBelly = std(cfg.belly, { rough: 0.88 }); const mBeak = std(cfg.beak, { rough: 0.5 });
  const body = E(sph(0.23, 18, 14), mBody, 0, 0, 0, { sx: 0.92, sy: 0.92, sz: 1.2 }); bob.add(body);
  bob.add(E(sph(0.17, 14, 12), mBelly, 0, -0.07, 0.05, { sy: 0.85, sz: 1.05 }));
  const head = new THREE.Group(); head.position.set(0, 0.16, 0.2); bob.add(head);
  head.add(E(sph(0.155, 16, 12), mBody, 0, 0, 0));
  head.add(E(cone(0.045, 0.14, 10), mBeak, 0, -0.01, 0.2, { rx: Math.PI / 2 }));
  [-1, 1].forEach((s) => {
    head.add(E(sph(0.032, 10, 8), DARK(), s * 0.075, 0.03, 0.12));
    head.add(E(sph(0.011, 6, 5), WHITE(), s * 0.065, 0.043, 0.142));
  });
  if (cfg.crest) head.add(E(cone(0.05, 0.17, 10), mBody, 0, 0.2, -0.02, { rx: -0.35 }));
  if (cfg.mask) [-1, 1].forEach((s) => head.add(E(sph(0.05, 10, 8), std('#2a2220', { rough: 0.6 }), s * 0.07, 0.01, 0.1, { sx: 1.2, sy: 0.9, sz: 0.5 })));
  const wingL = new THREE.Group(); wingL.position.set(-0.2, 0.02, 0); bob.add(wingL);
  const wingR = new THREE.Group(); wingR.position.set(0.2, 0.02, 0); bob.add(wingR);
  [wingL, wingR].forEach((w, i) => {
    const s = i === 0 ? -1 : 1;
    w.add(E(sph(0.2, 12, 8), mWing, s * 0.16, 0, -0.02, { sx: 1.0, sy: 0.18, sz: 0.75 }));
    w.add(E(sph(0.12, 10, 8), mWing, s * 0.3, -0.02, 0.14, { sx: 1.1, sy: 0.16, sz: 0.65 }));
    if (cfg.wingTip) w.add(E(sph(0.08, 8, 6), std(cfg.wingTip), s * 0.3, -0.035, 0.24, { sx: 1.1, sy: 0.14, sz: 0.6 }));
  });
  const tail = new THREE.Group(); tail.position.set(0, 0.02, -0.26); bob.add(tail);
  [-0.35, 0, 0.35].forEach((ry) => tail.add(E(new THREE.BoxGeometry(0.09, 0.03, 0.28), mWing, Math.sin(ry) * 0.08, 0, -0.12, { ry, rx: -0.25 })));
  [-1, 1].forEach((s) => bob.add(E(cyl(0.014, 0.014, 0.12, 6), mBeak, s * 0.07, -0.28, 0.02)));
  const update = (t, dt, s = {}) => {
    const fl = Math.sin(t * (s.happy ? 17 : 12));
    wingL.rotation.z = -0.25 - fl * (s.happy ? 1.15 : 0.75);
    wingR.rotation.z = 0.25 + fl * (s.happy ? 1.15 : 0.75);
    bob.rotation.x = Math.sin(t * 1.3) * 0.06;
    bob.position.y = Math.sin(t * 2.1) * 0.06;
    tail.rotation.x = Math.sin(t * 2.2) * 0.08;
  };
  return { group: g, update, fly: true };
}

// ---------------------------------------------------------------- 8. 올빼미
function bOwl() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const brown = std('#9b7246', { rough: 0.9 }); const cream = std('#f3e3c6', { rough: 0.9 }); const gold = std('#ffcf3f', { rough: 0.35 }); const orange = std('#f29a2e', { rough: 0.5 });
  const body = E(sph(0.34, 20, 16), brown, 0, 0.42, 0, { sx: 0.95, sy: 1.25, sz: 0.9 }); bob.add(body);
  bob.add(E(sph(0.26, 16, 12), cream, 0, 0.38, 0.12, { sx: 0.9, sy: 1.15, sz: 0.65 }));
  [[0, 0.5, 0.3], [-0.12, 0.36, 0.305], [0.12, 0.36, 0.305], [0, 0.24, 0.315]].forEach(([x, y, z]) => bob.add(E(sph(0.035, 8, 6), std('#c69a68'), x, y, z, { sy: 0.8, sz: 0.4 })));
  const head = new THREE.Group(); head.position.set(0, 0.9, 0.02); bob.add(head);
  head.add(E(sph(0.29, 20, 16), brown, 0, 0, 0, { sy: 0.95 }));
  [-1, 1].forEach((s) => head.add(E(cone(0.075, 0.2, 10), brown, s * 0.19, 0.25, 0, { rz: -s * 0.45 })));
  [-1, 1].forEach((s) => {
    head.add(E(sph(0.155, 16, 12), cream, s * 0.115, 0.02, 0.17, { sz: 0.45 }));
    head.add(E(sph(0.085, 14, 12), gold, s * 0.115, 0.02, 0.225, { sz: 0.4 }));
    head.add(E(sph(0.048, 12, 10), DARK(), s * 0.115, 0.02, 0.255, { sz: 0.6 }));
    head.add(E(sph(0.016, 6, 5), WHITE(), s * 0.115 + 0.02, 0.045, 0.275));
  });
  head.add(E(cone(0.05, 0.12, 8), orange, 0, -0.07, 0.27, { rx: Math.PI / 2 }));
  [-1, 1].forEach((s) => bob.add(E(sph(0.2, 12, 10), std('#845c36'), s * 0.3, 0.44, -0.02, { sx: 0.35, sy: 1.05, sz: 0.8, rz: -s * 0.12 })));
  [-1, 1].forEach((s) => { bob.add(E(cyl(0.022, 0.022, 0.12, 6), orange, s * 0.11, 0.06, 0.16)); bob.add(E(sph(0.05, 8, 6), orange, s * 0.11, 0.03, 0.2, { sy: 0.4, sz: 1.3 })); });
  const update = (t, dt, s = {}) => {
    head.rotation.y = Math.sin(t * 0.8) * 0.45;
    head.rotation.z = Math.sin(t * 0.5) * 0.09;
    bob.position.y = s.happy ? Math.abs(Math.sin(t * 6)) * 0.14 : Math.sin(t * 1.6) * 0.02;
    body.scale.set(0.95 + Math.sin(t * 1.8) * 0.015, 1.25 + Math.sin(t * 1.8) * 0.02, 0.9);
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 9. 나비
function bButterfly() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const mBody = std('#3a2a3f', { rough: 0.6 });
  const mUp = std('#ff6fb5', { rough: 0.55, double: true, emissive: '#ff2f8f', ei: 0.18 });
  const mUpIn = std('#b46bd8', { rough: 0.55, double: true });
  const mLow = std('#ffb347', { rough: 0.55, double: true, emissive: '#ff8a1f', ei: 0.15 });
  const mDot = std('#fff3a8', { rough: 0.4, double: true, emissive: '#ffe066', ei: 0.3 });

  // 몸통 (z축 방향) + 머리 + 더듬이
  bob.add(E(cap(0.035, 0.2, 6, 10), mBody, 0, 0, 0, { rx: Math.PI / 2 }));
  bob.add(E(sph(0.055, 12, 10), mBody, 0, 0.01, 0.16));
  [-1, 1].forEach((s) => {
    bob.add(E(cyl(0.008, 0.008, 0.18, 5), mBody, s * 0.05, 0.1, 0.24, { rx: 0.7, rz: -s * 0.35 }));
    bob.add(E(sph(0.022, 8, 6), mDot, s * 0.085, 0.17, 0.32));
    bob.add(E(sph(0.02, 8, 6), DARK(), s * 0.035, 0.025, 0.2));
  });

  // 날개 (ShapeGeometry) — 위날개 / 아래날개
  function upperShape() {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.bezierCurveTo(0.08, 0.42, 0.72, 0.62, 0.86, 0.22);
    sh.bezierCurveTo(0.92, -0.02, 0.5, -0.16, 0, -0.04);
    sh.closePath();
    return new THREE.ShapeGeometry(sh, 14);
  }
  function lowerShape() {
    const sh = new THREE.Shape();
    sh.moveTo(0, -0.02);
    sh.bezierCurveTo(0.5, -0.14, 0.62, -0.5, 0.36, -0.58);
    sh.bezierCurveTo(0.16, -0.62, 0.04, -0.3, 0, -0.04);
    sh.closePath();
    return new THREE.ShapeGeometry(sh, 14);
  }
  const wings = [];
  [-1, 1].forEach((s) => {
    const w = new THREE.Group(); w.position.set(0, 0.02, 0); w.scale.x = s; bob.add(w); wings.push({ w, s });
    const up = E(upperShape(), mUp, 0, 0, 0); up.rotation.x = -Math.PI / 2; w.add(up);
    const upIn = E(upperShape(), mUpIn, 0, 0, 0.001, { sx: 0.62, sy: 0.62 }); upIn.rotation.x = -Math.PI / 2; w.add(upIn);
    const low = E(lowerShape(), mLow, 0, 0, -0.001); low.rotation.x = -Math.PI / 2; w.add(low);
    [[0.5, 0.26, 0.07], [0.68, 0.16, 0.05], [0.36, 0.42, 0.055], [0.3, -0.34, 0.055], [0.46, -0.46, 0.04]].forEach(([x, z, r]) => {
      const d = E(sph(r, 10, 8), mDot, x, 0.012, -z, { sy: 0.25 }); w.add(d);
    });
  });
  const update = (t, dt, s = {}) => {
    const flap = 0.25 + Math.sin(t * (s.happy ? 20 : 15)) * 0.95;
    wings.forEach(({ w, s: side }) => { w.rotation.z = side * flap; });
    bob.rotation.x = Math.sin(t * 2.3) * 0.12;
    bob.position.y = Math.sin(t * 2.6) * 0.08;
  };
  return { group: g, update, fly: true, flyStyle: 'figure8' };
}

// ---------------------------------------------------------------- 10. 오리
function bDuck() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const yellow = std('#ffd23f', { rough: 0.82 }); const orange = std('#ff8a1f', { rough: 0.5 });
  const body = E(sph(0.3, 20, 16), yellow, 0, 0.3, 0, { sx: 1.0, sy: 0.85, sz: 1.25 }); bob.add(body);
  bob.add(E(sph(0.2, 14, 12), std('#fff1b8', { rough: 0.88 }), 0, 0.25, 0.12, { sy: 0.8, sz: 0.9 }));
  const head = new THREE.Group(); head.position.set(0, 0.62, 0.26); bob.add(head);
  head.add(E(sph(0.21, 18, 14), yellow, 0, 0, 0));
  // bill
  head.add(E(sph(0.11, 12, 10), orange, 0, -0.05, 0.22, { sx: 1.15, sy: 0.38, sz: 1.25 }));
  head.add(E(sph(0.08, 10, 8), std('#ffb347', { rough: 0.5 }), 0, -0.075, 0.22, { sx: 1.05, sy: 0.22, sz: 1.0 }));
  eyes(head, { gap: 0.095, y: 0.04, z: 0.165, r: 0.035 });
  blush(head, { x: 0.15, y: -0.02, z: 0.135, r: 0.04, color: '#ffb38a' });
  [-1, 1].forEach((s) => bob.add(E(sph(0.17, 12, 10), std('#ffdf6b', { rough: 0.85 }), s * 0.26, 0.32, -0.02, { sx: 0.3, sy: 0.68, sz: 0.95, rz: -s * 0.15 })));
  bob.add(E(cone(0.1, 0.2, 10), yellow, 0, 0.44, -0.4, { rx: -0.9 }));
  const update = (t, dt, s = {}) => {
    bob.position.y = Math.sin(t * 1.7) * 0.045 + (s.happy ? Math.abs(Math.sin(t * 6)) * 0.14 : 0);
    bob.rotation.z = Math.sin(t * 1.2) * 0.07;
    head.rotation.y = Math.sin(t * 0.9) * 0.25;
    head.rotation.z = Math.sin(t * 0.7) * 0.06;
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 11. 개구리
function bFrog() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const green = std('#59b84a', { rough: 0.8 }); const belly = std('#e9f5b6', { rough: 0.9 }); const pink = std('#ffd0a6', { rough: 0.6 });
  const body = E(sph(0.3, 20, 14), green, 0, 0.32, 0, { sx: 1.1, sy: 0.82, sz: 1.0 }); bob.add(body);
  bob.add(E(sph(0.21, 14, 10), belly, 0, 0.26, 0.12, { sx: 1.05, sy: 0.75, sz: 0.65 }));
  const head = new THREE.Group(); head.position.set(0, 0.44, 0.12); bob.add(head);
  head.add(E(sph(0.22, 18, 12), green, 0, 0, 0, { sx: 1.15, sy: 0.72, sz: 0.95 }));
  // big eyes on top
  const eyeL = new THREE.Group(); eyeL.position.set(-0.14, 0.15, 0.06); head.add(eyeL);
  const eyeR = new THREE.Group(); eyeR.position.set(0.14, 0.15, 0.06); head.add(eyeR);
  [eyeL, eyeR].forEach((e) => {
    e.add(E(sph(0.1, 14, 12), std('#fffdf0', { rough: 0.4 }), 0, 0, 0));
    e.add(E(sph(0.055, 12, 10), DARK(), 0, 0.005, 0.055));
    e.add(E(sph(0.018, 6, 5), WHITE(), 0.025, 0.03, 0.085));
    e.add(E(sph(0.085, 12, 8), green, 0, -0.015, -0.03, { sy: 0.55 }));
  });
  // smile
  const smile = E(new THREE.TorusGeometry(0.11, 0.016, 6, 14, Math.PI), std('#2f6b2a', { rough: 0.6 }), 0, -0.02, 0.205, { rx: 0.12, rz: Math.PI });
  head.add(smile);
  blush(head, { x: 0.17, y: -0.04, z: 0.13, r: 0.04, color: '#ffb3a1' });
  // throat sac
  const throat = E(sph(0.1, 12, 10), pink, 0, -0.08, 0.19, { sy: 0.7, sz: 0.8 }); head.add(throat);
  // legs
  [-1, 1].forEach((s) => {
    bob.add(E(cap(0.07, 0.16, 5, 10), green, s * 0.3, 0.16, -0.02, { rx: 0.5, rz: s * 0.5 }));
    bob.add(E(sph(0.1, 10, 8), green, s * 0.34, 0.05, 0.16, { sx: 0.9, sy: 0.45, sz: 1.35 }));
    bob.add(E(cap(0.045, 0.1, 5, 8), green, s * 0.16, 0.14, 0.26, { rx: 0.9 }));
    bob.add(E(sph(0.06, 8, 6), green, s * 0.17, 0.04, 0.32, { sx: 0.9, sy: 0.4, sz: 1.1 }));
  });
  const update = (t, dt, s = {}) => {
    const cyc = (t * 0.42) % 1;
    const hop = s.happy ? Math.abs(Math.sin(t * 9)) * 0.3 : (cyc < 0.12 ? Math.sin((cyc / 0.12) * Math.PI) * 0.26 : 0);
    bob.position.y = hop;
    const croak = !s.happy && cyc > 0.12 && cyc < 0.3 ? Math.max(0, Math.sin(((cyc - 0.12) / 0.18) * Math.PI)) : 0;
    throat.scale.set(1 + croak * 0.5, 0.7 + croak * 0.55, 0.8 + croak * 0.4);
    body.scale.set(1.1 + Math.sin(t * 2.4) * 0.015, 0.82 + Math.sin(t * 2.4) * 0.02, 1.0);
    head.rotation.z = Math.sin(t * 0.8) * 0.06;
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 12. 거북이
function bTurtle() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const shell = std('#6f8f3c', { rough: 0.7 }); const shellDark = std('#4f6f2a', { rough: 0.75 }); const skin = std('#8fc46a', { rough: 0.8 }); const bellyM = std('#e9d9a8', { rough: 0.85 });
  const shellMesh = E(sph(0.4, 22, 16), shell, 0, 0.36, 0, { sx: 1.0, sy: 0.68, sz: 1.18 }); bob.add(shellMesh);
  // shell scutes (hex-ish pattern of flattened spheres)
  const scutes = [[0, 0.64, 0, 0.16], [0, 0.6, 0.26, 0.12], [0, 0.6, -0.26, 0.12], [-0.2, 0.52, 0.12, 0.11], [0.2, 0.52, 0.12, 0.11], [-0.2, 0.52, -0.14, 0.11], [0.2, 0.52, -0.14, 0.11], [-0.26, 0.44, 0.3, 0.09], [0.26, 0.44, 0.3, 0.09]];
  scutes.forEach(([x, y, z, r]) => bob.add(E(sph(r, 10, 8), shellDark, x, y, z, { sy: 0.45 })));
  bob.add(E(sph(0.38, 18, 12), bellyM, 0, 0.22, 0, { sx: 0.96, sy: 0.3, sz: 1.14 }));
  // head
  const head = new THREE.Group(); head.position.set(0, 0.4, 0.46); bob.add(head);
  head.add(E(sph(0.16, 16, 12), skin, 0, 0, 0, { sx: 0.95, sy: 0.9, sz: 1.15 }));
  head.add(E(sph(0.13, 12, 10), skin, 0, -0.03, 0.12, { sx: 0.85, sy: 0.72, sz: 0.85 }));
  eyes(head, { gap: 0.075, y: 0.035, z: 0.135, r: 0.032 });
  head.add(E(sph(0.02, 8, 6), std('#3c6b2a'), 0, -0.02, 0.24, { sx: 0.9, sy: 0.7 }));
  blush(head, { x: 0.1, y: -0.03, z: 0.09, r: 0.03, color: '#ffc09a' });
  // legs
  [-1, 1].forEach((s) => {
    [-1, 1].forEach((f) => bob.add(E(cap(0.075, 0.12, 5, 10), skin, s * 0.33, 0.13, f * 0.24, { rz: s * 0.5 })));
  });
  bob.add(E(cone(0.05, 0.16, 8), skin, 0, 0.26, -0.5, { rx: -1.2 }));
  const update = (t, dt, s = {}) => {
    head.position.z = 0.46 + (s.happy ? Math.sin(t * 5) * 0.06 : Math.sin(t * 0.9) * 0.03);
    head.rotation.y = Math.sin(t * 0.55) * 0.25;
    bob.rotation.z = Math.sin(t * (s.happy ? 5 : 1.5)) * (s.happy ? 0.06 : 0.018);
    bob.position.y = s.happy ? Math.abs(Math.sin(t * 5)) * 0.12 : 0;
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 13. 금붕어
function bGoldfish() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const orange = std('#ff8f2e', { rough: 0.4, metal: 0.15, emissive: '#ff6a00', ei: 0.12 }); const light = std('#ffc36b', { rough: 0.45 }); const finM = std('#ffb05a', { rough: 0.5, opacity: 0.82, double: true });
  const body = E(sph(0.22, 18, 14), orange, 0, 0, 0, { sx: 0.78, sy: 0.95, sz: 1.35 }); bob.add(body);
  bob.add(E(sph(0.17, 14, 12), light, 0, -0.03, 0.04, { sx: 0.72, sy: 0.82, sz: 1.1 }));
  // eyes on sides
  [-1, 1].forEach((s) => {
    bob.add(E(sph(0.05, 12, 10), std('#fffdf0', { rough: 0.3 }), s * 0.14, 0.05, 0.2));
    bob.add(E(sph(0.028, 10, 8), DARK(), s * 0.175, 0.05, 0.22));
  });
  bob.add(E(sph(0.035, 8, 6), std('#ff6a3d', { rough: 0.5 }), 0, -0.03, 0.3, { sx: 1.1, sy: 0.5 }));
  // flowing tail fin (two planes)
  const tail = new THREE.Group(); tail.position.set(0, 0, -0.28); bob.add(tail);
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0); finShape.bezierCurveTo(-0.1, 0.25, -0.5, 0.42, -0.62, 0.12); finShape.bezierCurveTo(-0.5, 0, -0.5, -0.05, -0.66, -0.2); finShape.bezierCurveTo(-0.42, -0.44, -0.1, -0.25, 0, 0); finShape.closePath();
  const finGeo = new THREE.ShapeGeometry(finShape, 10);
  const f1 = E(finGeo, finM, 0, 0, 0); f1.rotation.y = Math.PI / 2; tail.add(f1);
  const f2 = E(finGeo, finM, 0, 0, 0, { sx: 0.8, sy: 0.8 }); f2.rotation.y = Math.PI / 2 - 0.45; tail.add(f2);
  // dorsal fin
  const dorsal = E(sph(0.12, 10, 8), finM, 0, 0.22, -0.04, { sx: 0.18, sy: 0.75, sz: 1.4 });
  bob.add(dorsal);
  // side fins
  [-1, 1].forEach((s) => bob.add(E(sph(0.09, 8, 6), finM, s * 0.19, -0.07, 0.05, { sx: 0.5, sy: 0.2, sz: 0.9, rz: -s * 0.4 })));
  const update = (t, dt, s = {}) => {
    tail.rotation.y = Math.sin(t * (s.happy ? 10 : 6)) * 0.45;
    body.rotation.y = Math.sin(t * 3.2) * 0.08;
    dorsal.rotation.x = Math.sin(t * 3.5) * 0.15;
    bob.position.y = Math.sin(t * 2.2) * 0.04 + (s.happy ? Math.abs(Math.sin(t * 6)) * 0.18 : 0);
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 14. 강아지
function bDog() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const fur = std('#d99a4e', { rough: 0.88 }); const cream = std('#ffe9c7', { rough: 0.9 }); const brownD = std('#a86f2e', { rough: 0.85 });
  const body = E(sph(0.28, 20, 16), fur, 0, 0.46, 0, { sx: 0.95, sy: 0.95, sz: 1.3 }); bob.add(body);
  bob.add(E(sph(0.2, 14, 12), cream, 0, 0.4, 0.13, { sy: 0.85, sz: 0.85 }));
  const head = new THREE.Group(); head.position.set(0, 0.78, 0.3); bob.add(head);
  head.add(E(sph(0.25, 20, 16), fur, 0, 0, 0, { sy: 0.95 }));
  head.add(E(sph(0.13, 12, 10), cream, 0, -0.07, 0.2, { sy: 0.8, sz: 0.95 }));
  head.add(E(sph(0.05, 12, 10), DARK(), 0, -0.045, 0.32, { sx: 1.15, sy: 0.85 }));
  // floppy ears
  const earL = new THREE.Group(); earL.position.set(-0.22, 0.12, 0.0); head.add(earL);
  const earR = new THREE.Group(); earR.position.set(0.22, 0.12, 0.0); head.add(earR);
  [earL, earR].forEach((e, i) => {
    const s = i === 0 ? -1 : 1;
    e.add(E(cap(0.075, 0.2, 6, 12), brownD, 0, -0.1, 0, { rz: s * 0.28 }));
  });
  eyes(head, { gap: 0.1, y: 0.04, z: 0.205, r: 0.042 });
  // tongue
  head.add(E(sph(0.045, 10, 8), std('#ff7a8a', { rough: 0.5 }), 0, -0.15, 0.27, { sx: 0.8, sy: 0.5, sz: 0.9 }));
  blush(head, { x: 0.17, y: -0.05, z: 0.16, r: 0.045, color: '#ffb38a' });
  // legs
  [-1, 1].forEach((s) => [-1, 1].forEach((f) => {
    bob.add(E(cap(0.065, 0.22, 5, 10), fur, s * 0.16, 0.18, f * 0.24));
    bob.add(E(sph(0.075, 10, 8), cream, s * 0.16, 0.04, f * 0.27, { sy: 0.55, sz: 1.2 }));
  }));
  // tail (wag)
  const tail = new THREE.Group(); tail.position.set(0, 0.56, -0.36); bob.add(tail);
  tail.add(E(cap(0.05, 0.22, 5, 10), fur, 0, 0.1, -0.06, { rx: -0.7 }));
  tail.add(E(sph(0.055, 8, 6), cream, 0, 0.22, -0.14));
  const update = (t, dt, s = {}) => {
    const speed = s.happy ? 16 : 9;
    tail.rotation.z = Math.sin(t * speed) * (s.happy ? 0.5 : 0.3);
    bob.position.y = s.happy ? Math.abs(Math.sin(t * 6)) * 0.16 : Math.abs(Math.sin(t * 2.2)) * 0.02;
    head.rotation.z = Math.sin(t * 1.4) * 0.08;
    head.rotation.x = Math.sin(t * 1.1) * 0.04;
    body.scale.set(0.95 + Math.sin(t * 2.6) * 0.015, 0.95 + Math.sin(t * 2.6) * 0.02, 1.3);
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 15. 고양이
function bCat() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const white = std('#f6f1e9', { rough: 0.92 }); const orangeP = std('#e8a24c', { rough: 0.9 }); const pink = std('#ffb3c7', { rough: 0.8 });
  const body = E(sph(0.25, 20, 16), white, 0, 0.44, 0, { sx: 0.95, sy: 1.0, sz: 1.15 }); bob.add(body);
  // orange calico patch
  bob.add(E(sph(0.16, 12, 10), orangeP, 0.12, 0.56, -0.12, { sx: 0.85, sy: 0.55, sz: 0.8 }));
  bob.add(E(sph(0.11, 10, 8), orangeP, -0.16, 0.5, 0.1, { sx: 0.5, sy: 0.8, sz: 0.8 }));
  bob.add(E(sph(0.17, 14, 12), std('#fffaf2', { rough: 0.9 }), 0, 0.38, 0.14, { sy: 0.85, sz: 0.6 }));
  const head = new THREE.Group(); head.position.set(0, 0.82, 0.16); bob.add(head);
  head.add(E(sph(0.235, 20, 16), white, 0, 0, 0, { sy: 0.92 }));
  // ears
  [-1, 1].forEach((s) => {
    head.add(E(cone(0.095, 0.18, 10), white, s * 0.15, 0.2, -0.01, { rz: -s * 0.22 }));
    head.add(E(cone(0.05, 0.1, 8), pink, s * 0.15, 0.19, 0.025, { rz: -s * 0.22 }));
  });
  // orange ear patch
  head.add(E(sph(0.09, 10, 8), orangeP, 0.13, 0.14, 0.04, { sx: 0.8, sy: 0.6, sz: 0.7 }));
  eyes(head, { gap: 0.1, y: 0.02, z: 0.195, r: 0.042 });
  head.add(E(sph(0.03, 8, 6), pink, 0, -0.05, 0.225, { sx: 1.1, sy: 0.8 }));
  // mouth w
  head.add(E(sph(0.03, 8, 6), std('#b4808a', { rough: 0.8 }), -0.025, -0.09, 0.21, { sx: 1.1, sy: 0.35, sz: 0.4 }));
  head.add(E(sph(0.03, 8, 6), std('#b4808a', { rough: 0.8 }), 0.025, -0.09, 0.21, { sx: 1.1, sy: 0.35, sz: 0.4 }));
  // whiskers (thin white bars)
  [-1, 1].forEach((s) => {
    [-0.03, 0.02].forEach((dy, i) => head.add(E(new THREE.BoxGeometry(0.16, 0.008, 0.008), std('#ffffff', { rough: 0.5 }), s * 0.2, -0.045 + dy, 0.16, { ry: s * 0.35, rz: s * (i ? 0.2 : -0.08) })));
  });
  blush(head, { x: 0.15, y: -0.06, z: 0.16, r: 0.042, color: '#ffc2d0' });
  // front paws
  [-1, 1].forEach((s) => bob.add(E(sph(0.075, 10, 8), white, s * 0.1, 0.06, 0.24, { sx: 0.9, sy: 0.7, sz: 1.3 })));
  // curled tail
  const tail = new THREE.Group(); tail.position.set(0, 0.42, -0.26); bob.add(tail);
  tail.add(E(cap(0.055, 0.18, 5, 10), orangeP, 0, 0.12, -0.1, { rx: -0.5 }));
  tail.add(E(cap(0.055, 0.2, 5, 10), orangeP, 0, 0.38, -0.1, { rx: 0.15 }));
  tail.add(E(sph(0.06, 8, 6), orangeP, 0, 0.52, -0.04));
  const update = (t, dt, s = {}) => {
    tail.rotation.z = Math.sin(t * (s.happy ? 6 : 1.8)) * 0.3;
    tail.rotation.x = Math.sin(t * 1.2) * 0.08;
    head.rotation.z = Math.sin(t * 0.9) * 0.12;
    head.rotation.y = Math.sin(t * 0.6) * 0.2;
    bob.position.y = s.happy ? Math.abs(Math.sin(t * 6)) * 0.16 : 0;
    body.scale.set(0.95 + Math.sin(t * 2.1) * 0.015, 1.0 + Math.sin(t * 2.1) * 0.02, 1.15);
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 16. 양
function bSheep() {
  const g = new THREE.Group(); const bob = new THREE.Group(); g.add(bob);
  const wool = std('#fbfaf4', { rough: 1.0 }); const wool2 = std('#eeeade', { rough: 1.0 }); const skin = std('#5a5560', { rough: 0.8 }); const pink = std('#ffb3c7', { rough: 0.8 });
  const body = new THREE.Group(); body.position.set(0, 0.62, 0); bob.add(body);
  [[0, 0.05, 0, 0.34], [-0.26, 0.02, 0.1, 0.25], [0.26, 0.02, -0.06, 0.25], [0.1, 0.24, -0.08, 0.24], [-0.14, 0.22, -0.1, 0.23], [-0.06, 0.02, -0.3, 0.24], [0.12, 0.06, 0.26, 0.23], [-0.2, 0.1, 0.24, 0.2], [0.02, 0.26, 0.14, 0.22]].forEach(([x, y, z, r], i) => {
    body.add(E(sph(r, 14, 12), i % 2 ? wool2 : wool, x, y, z, { flat: false }));
  });
  // legs
  [-1, 1].forEach((s) => [-1, 1].forEach((f) => {
    bob.add(E(cyl(0.05, 0.045, 0.42, 10), skin, s * 0.16, 0.21, f * 0.17));
    bob.add(E(sph(0.06, 8, 6), DARK(), s * 0.16, 0.02, f * 0.17 + 0.01, { sy: 0.5, sz: 1.15 }));
  }));
  // head
  const head = new THREE.Group(); head.position.set(0, 0.92, 0.36); bob.add(head);
  head.add(E(sph(0.17, 16, 12), skin, 0, 0, 0, { sx: 0.95, sy: 0.95, sz: 1.15 }));
  head.add(E(sph(0.13, 12, 10), wool, 0, 0.12, -0.04, { sx: 1.15, sy: 0.75, sz: 1.0 }));
  // ears
  [-1, 1].forEach((s) => head.add(E(sph(0.08, 10, 8), skin, s * 0.17, 0.04, 0, { sx: 0.75, sy: 0.45, sz: 1.25, rz: -s * 0.35 })));
  eyes(head, { gap: 0.08, y: 0.03, z: 0.15, r: 0.032 });
  head.add(E(sph(0.025, 8, 6), pink, 0, -0.04, 0.185, { sx: 1.2, sy: 0.75 }));
  blush(head, { x: 0.11, y: -0.03, z: 0.12, r: 0.035, color: '#ffc2d0' });
  // tail puff
  bob.add(E(sph(0.09, 10, 8), wool, 0, 0.62, -0.42));
  const update = (t, dt, s = {}) => {
    const graze = s.happy ? 0 : Math.max(0, Math.sin(t * 0.6 + 0.8)) * 0.5;
    head.rotation.x = graze * 0.9;
    head.position.y = 0.92 - graze * 0.1;
    head.rotation.z = Math.sin(t * 0.9) * 0.07;
    bob.position.y = s.happy ? Math.abs(Math.sin(t * 6)) * 0.14 : 0;
    body.scale.set(1 + Math.sin(t * 1.8) * 0.02, 1 + Math.sin(t * 1.8) * 0.03, 1 + Math.sin(t * 1.8) * 0.015);
  };
  return { group: g, update };
}

// ---------------------------------------------------------------- 빌더 선택
const BUILDERS = {
  rabbit: bRabbit, squirrel: bSquirrel, fox: bFox, deer: bDeer, bear: bBear,
  bluebird: () => bBird({ body: '#3f8ee8', wing: '#2f75cc', belly: '#f3f9ff', beak: '#ff9c2e', wingTip: '#bfe0ff' }),
  redbird: () => bBird({ body: '#e0413b', wing: '#b92d28', belly: '#fff0ea', beak: '#ffc43f', crest: true, mask: true, wingTip: '#ffd76b' }),
  owl: bOwl, butterfly: bButterfly, duck: bDuck, frog: bFrog, turtle: bTurtle,
  goldfish: bGoldfish, dog: bDog, cat: bCat, sheep: bSheep,
};

export function buildAnimal(id) {
  const fn = BUILDERS[id];
  if (!fn) return null;
  return fn();
}
