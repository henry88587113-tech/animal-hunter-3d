// 🐾 AI 동물 헌터 3D — 동물 16종 도감 데이터 (한국어 · English 동시 학습)
// · 각 동물: 서식지(zone) · 숲속 실제 좌표(spot) · 한/영 이름 · 명령 문장 · 메아리 교정 예문 · 검색 키워드
// · 희귀도 대신 "서식지 4곳" (숲 · 하늘/나무 · 연못 · 꽃밭 초원)으로 나눠 16종을 고르게 배치했습니다.
export const ZONES = {
  forest: { id: 'forest', emoji: '🌳', ko: '숲속', en: 'forest' },
  sky: { id: 'sky', emoji: '☁️', ko: '하늘과 나무 위', en: 'sky' },
  pond: { id: 'pond', emoji: '💧', ko: '연못가', en: 'pond' },
  meadow: { id: 'meadow', emoji: '🌼', ko: '꽃밭 초원', en: 'meadow' },
};

// 연못 (3D 월드 좌표 · forest3d.js 와 공유)
export const POND = { x: 10, z: 12, r: 5.4, bank: 0.9 };
export const WORLD_RADIUS = 25;

export const ANIMALS = [
  {
    id: 'rabbit', emoji: '🐰', zone: 'forest', color: '#f3ece2', accent: '#ff9fb8',
    spot: { x: -10, z: -9 }, face: 0.8, stopR: 2.4,
    ko: {
      name: '토끼', phrase: '토끼 찾아!', hint: '🌳 숲속에 있어요 · 하얀색',
      echo: '하얀 토끼를 찾았어요!', desc: '하얀 토끼는 풀밭에서 깡충깡충 뛰어요.',
      keywords: ['토끼', '토깽이', '하얀 토끼', '흰 토끼'],
    },
    en: {
      name: 'rabbit', phrase: 'Find the rabbit!', hint: '🌳 In the forest · white',
      echo: 'I found a white rabbit!', desc: 'A white rabbit hops across the grass.',
      keywords: ['rabbit', 'bunny', 'white rabbit'],
    },
  },
  {
    id: 'squirrel', emoji: '🐿️', zone: 'forest', color: '#c96a2e', accent: '#f7c58f',
    spot: { x: -16, z: -13 }, face: 0.6, stopR: 2.3,
    ko: {
      name: '다람쥐', phrase: '다람쥐 찾아!', hint: '🌳 숲속에 있어요 · 갈색',
      echo: '갈색 다람쥐를 찾았어요!', desc: '다람쥐는 도토리를 좋아하고 꼬리가 복슬복슬해요.',
      keywords: ['다람쥐', '다람'],
    },
    en: {
      name: 'squirrel', phrase: 'Find the squirrel!', hint: '🌳 In the forest · brown',
      echo: 'I found a brown squirrel!', desc: 'A squirrel loves acorns and has a fluffy tail.',
      keywords: ['squirrel'],
    },
  },
  {
    id: 'fox', emoji: '🦊', zone: 'forest', color: '#e7742d', accent: '#ffe0c2',
    spot: { x: -20, z: -5 }, face: 1.2, stopR: 2.5,
    ko: {
      name: '여우', phrase: '여우 찾아!', hint: '🌳 숲속에 있어요 · 주황색',
      echo: '주황 여우를 찾았어요!', desc: '여우는 꼬리가 아주 길고 뾰족한 귀가 있어요.',
      keywords: ['여우'],
    },
    en: {
      name: 'fox', phrase: 'Find the fox!', hint: '🌳 In the forest · orange',
      echo: 'I found an orange fox!', desc: 'A fox has a long tail and pointy ears.',
      keywords: ['fox'],
    },
  },
  {
    id: 'deer', emoji: '🦌', zone: 'forest', color: '#c58b55', accent: '#f4e3c8',
    spot: { x: -9, z: -17 }, face: 0.5, stopR: 2.9,
    ko: {
      name: '사슴', phrase: '사슴 찾아!', hint: '🌳 숲속에 있어요 · 점박이 갈색',
      echo: '점박이 사슴을 찾았어요!', desc: '사슴은 멋진 뿔이 있고 등에 하얀 점이 있어요.',
      keywords: ['사슴', '노루'],
    },
    en: {
      name: 'deer', phrase: 'Find the deer!', hint: '🌳 In the forest · spotted brown',
      echo: 'I found a spotted deer!', desc: 'A deer has antlers and white spots on its back.',
      keywords: ['deer', 'fawn'],
    },
  },
  {
    id: 'bear', emoji: '🐻', zone: 'forest', color: '#8b5a33', accent: '#d9b48a',
    spot: { x: -19, z: -19 }, face: 0.8, stopR: 3.3,
    ko: {
      name: '곰', phrase: '곰 찾아!', hint: '🌳 숲속에 있어요 · 큰 갈색',
      echo: '큰 갈색 곰을 찾았어요!', desc: '곰은 몸집이 크고 꿀을 좋아해요.',
      keywords: ['곰', '곰돌이', '큰 곰'],
    },
    en: {
      name: 'bear', phrase: 'Find the bear!', hint: '🌳 In the forest · big brown',
      echo: 'I found a big brown bear!', desc: 'A bear is big and loves honey.',
      keywords: ['bear', 'brown bear', 'teddy bear'],
    },
  },
  {
    id: 'bluebird', emoji: '🐦', zone: 'sky', color: '#3f8ee8', accent: '#d6ebff', fly: true,
    spot: { x: 13, z: -11, y: 3.1 }, face: 0, stopR: 3.0,
    ko: {
      name: '파란 새', phrase: '파란 새 찾아!', hint: '☁️ 나무 위 하늘에 있어요 · 파란색',
      echo: '파란 새를 찾았어요!', desc: '파란 새는 하늘을 날갯짝 펄럭이며 날아요.',
      keywords: ['파란 새', '파란색 새', '파란새', '파랑새', '푸른 새'],
    },
    en: {
      name: 'blue bird', phrase: 'Find the blue bird!', hint: '☁️ Up in the sky · blue',
      echo: 'I found a blue bird!', desc: 'A blue bird flaps its wings in the sky.',
      keywords: ['blue bird', 'bluebird'],
    },
  },
  {
    id: 'redbird', emoji: '🐦', zone: 'sky', color: '#e0413b', accent: '#ffd9d6', fly: true,
    spot: { x: 19, z: -8, y: 2.7 }, face: 0, stopR: 3.0,
    ko: {
      name: '빨간 새', phrase: '빨간 새 찾아!', hint: '☁️ 나무 위 하늘에 있어요 · 빨간색',
      echo: '빨간 새를 찾았어요!', desc: '빨간 새는 머리 위에 멋진 볏이 있어요.',
      keywords: ['빨간 새', '빨간색 새', '빨간새', '홍새'],
    },
    en: {
      name: 'red bird', phrase: 'Find the red bird!', hint: '☁️ Up in the sky · red',
      echo: 'I found a red bird!', desc: 'A red bird has a pointy crest on its head.',
      keywords: ['red bird', 'redbird', 'cardinal'],
    },
  },
  {
    id: 'owl', emoji: '🦉', zone: 'sky', color: '#9b7246', accent: '#f0dfc4',
    spot: { x: 21, z: -15 }, face: 0.9, stopR: 2.6,
    ko: {
      name: '올빼미', phrase: '올빼미 찾아!', hint: '☁️ 나무 그루터기 위 · 갈색',
      echo: '현명한 올빼미를 찾았어요!', desc: '올빼미는 눈이 크고 밤에 활동해요.',
      keywords: ['올빼미', '부엉이'],
    },
    en: {
      name: 'owl', phrase: 'Find the owl!', hint: '☁️ On a tree stump · brown',
      echo: 'I found a wise owl!', desc: 'An owl has big eyes and stays awake at night.',
      keywords: ['owl'],
    },
  },
  {
    id: 'butterfly', emoji: '🦋', zone: 'sky', color: '#d16bd6', accent: '#ffe1fb', fly: true,
    spot: { x: 8, z: -5, y: 1.4 }, face: 0, stopR: 2.5,
    ko: {
      name: '나비', phrase: '나비 찾아!', hint: '☁️ 꽃밭 위를 날아다녀요 · 알록달록',
      echo: '알록달록한 나비를 찾았어요!', desc: '나비는 알록달록한 날개로 꽃 사이를 날아요.',
      keywords: ['나비'],
    },
    en: {
      name: 'butterfly', phrase: 'Find the butterfly!', hint: '☁️ Fluttering over the flowers · colorful',
      echo: 'I found a colorful butterfly!', desc: 'A butterfly flies from flower to flower.',
      keywords: ['butterfly'],
    },
  },
  {
    id: 'duck', emoji: '🦆', zone: 'pond', color: '#ffd23f', accent: '#fff4c2', inWater: true,
    spot: { x: 12.5, z: 12.5, y: 0.12 }, face: 1.0, stopR: 2.6,
    ko: {
      name: '오리', phrase: '오리 찾아!', hint: '💧 연못 물 위에 있어요 · 노란색',
      echo: '노란 오리를 찾았어요!', desc: '노란 오리는 연못에서 둥실둥실 헤엄쳐요.',
      keywords: ['오리'],
    },
    en: {
      name: 'duck', phrase: 'Find the duck!', hint: '💧 On the pond · yellow',
      echo: 'I found a yellow duck!', desc: 'A yellow duck paddles around the pond.',
      keywords: ['duck', 'duckling'],
    },
  },
  {
    id: 'frog', emoji: '🐸', zone: 'pond', color: '#59b84a', accent: '#dcf5c9', inWater: true,
    spot: { x: 10.5, z: 14.5, y: 0.28 }, face: 1.2, stopR: 2.6,
    ko: {
      name: '개구리', phrase: '개구리 찾아!', hint: '💧 연못 연잎 위에 있어요 · 초록색',
      echo: '초록 개구리를 찾았어요!', desc: '초록 개구리는 연잎 위에서 개굴개굴 울어요.',
      keywords: ['개구리'],
    },
    en: {
      name: 'frog', phrase: 'Find the frog!', hint: '💧 On a lily pad · green',
      echo: 'I found a green frog!', desc: 'A green frog croaks on a lily pad.',
      keywords: ['frog'],
    },
  },
  {
    id: 'turtle', emoji: '🐢', zone: 'pond', color: '#5f9a4a', accent: '#e2f0cf',
    spot: { x: 16, z: 16.5 }, face: 0.8, stopR: 2.5,
    ko: {
      name: '거북이', phrase: '거북이 찾아!', hint: '💧 연못가 모래밭에 있어요 · 초록 등껍질',
      echo: '느긋한 거북이를 찾았어요!', desc: '거북이는 등껍질이 단단하고 아주 천천히 걸어요.',
      keywords: ['거북이', '거북'],
    },
    en: {
      name: 'turtle', phrase: 'Find the turtle!', hint: '💧 On the pond bank · green shell',
      echo: 'I found a slow turtle!', desc: 'A turtle has a hard shell and walks very slowly.',
      keywords: ['turtle', 'tortoise'],
    },
  },
  {
    id: 'goldfish', emoji: '🐠', zone: 'pond', color: '#ff8f2e', accent: '#ffd9b8', inWater: true,
    spot: { x: 7.5, z: 10.5, y: -0.06 }, face: 0, stopR: 2.8,
    ko: {
      name: '금붕어', phrase: '금붕어 찾아!', hint: '💧 연못 물속에 있어요 · 반짝이는 주황색',
      echo: '반짝이는 금붕어를 찾았어요!', desc: '금붕어는 반짝이는 비늘로 연못을 헤엄쳐요.',
      keywords: ['금붕어', '물고기', '붕어'],
    },
    en: {
      name: 'goldfish', phrase: 'Find the goldfish!', hint: '💧 In the pond water · shiny orange',
      echo: 'I found a shiny goldfish!', desc: 'A goldfish swims with shiny orange scales.',
      keywords: ['goldfish', 'fish'],
    },
  },
  {
    id: 'dog', emoji: '🐶', zone: 'meadow', color: '#d99a4e', accent: '#ffe9c7',
    spot: { x: -9, z: 9 }, face: 1.0, stopR: 2.4,
    ko: {
      name: '강아지', phrase: '강아지 찾아!', hint: '🌼 꽃밭 초원에 있어요 · 귀여운 연갈색',
      echo: '귀여운 강아지를 찾았어요!', desc: '강아지는 꼬리를 신나게 흔들어요.',
      keywords: ['강아지', '멍멍이', '개'],
    },
    en: {
      name: 'puppy', phrase: 'Find the puppy!', hint: '🌼 In the flower meadow · cute and tan',
      echo: 'I found a cute puppy!', desc: 'A puppy wags its tail happily.',
      keywords: ['dog', 'puppy', 'doggie'],
    },
  },
  {
    id: 'cat', emoji: '🐱', zone: 'meadow', color: '#e9a0b4', accent: '#ffe2ea',
    spot: { x: -14, z: 13 }, face: 0.8, stopR: 2.3,
    ko: {
      name: '고양이', phrase: '고양이 찾아!', hint: '🌼 꽃밭 초원에 있어요 · 하얀색',
      echo: '하얀 고양이를 찾았어요!', desc: '고양이는 조용히 앉아 꼬리를 살랑살랑 움직여요.',
      keywords: ['고양이', '야옹이', '냥이'],
    },
    en: {
      name: 'cat', phrase: 'Find the cat!', hint: '🌼 In the flower meadow · white',
      echo: 'I found a white cat!', desc: 'A cat sits quietly and swishes its tail.',
      keywords: ['cat', 'kitty', 'kitten'],
    },
  },
  {
    id: 'sheep', emoji: '🐑', zone: 'meadow', color: '#aab7cc', accent: '#eef2fb',
    spot: { x: -17, z: 5 }, face: 1.1, stopR: 2.6,
    ko: {
      name: '양', phrase: '양 찾아!', hint: '🌼 꽃밭 초원에 있어요 · 복슬복슬 흰색',
      echo: '복슬복슬 양을 찾았어요!', desc: '양은 복슬복슬한 털로 덮여 있어요.',
      keywords: ['양', '양이', '아기 양'],
    },
    en: {
      name: 'sheep', phrase: 'Find the sheep!', hint: '🌼 In the flower meadow · fluffy white',
      echo: 'I found a fluffy sheep!', desc: 'A sheep is covered in fluffy white wool.',
      keywords: ['sheep', 'lamb'],
    },
  },
];

export const ANIMAL_MAP = Object.fromEntries(ANIMALS.map((a) => [a.id, a]));
export const TOTAL_ANIMALS = ANIMALS.length;

// 학습 언어(ko/en)로 동물 데이터 고르기
export function loc(animal, lang, field) {
  const l = lang === 'en' ? animal.en : animal.ko;
  return l[field] ?? '';
}

// ---------- 말/입력 문장 → 동물 매칭 ----------
function cleanSpaced(raw) {
  return String(raw || '').toLowerCase().replace(/[.,!?~"'“”‘’·:;()\-]/g, ' ').replace(/\s+/g, ' ').trim();
}
function kwHit(textSpaced, textTight, kw) {
  const k = String(kw || '').toLowerCase().trim();
  if (!k) return 0;
  const tight = k.replace(/\s+/g, '');
  if (/[가-힣]/.test(k)) return textTight.includes(tight) ? tight.length : 0;
  // 영문은 단어 경계로 확인 (cat 이 catch 에 걸리지 않게)
  const re = new RegExp(`(^|[^a-z])${k.split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*')}([^a-z]|$)`);
  return re.test(textSpaced) ? tight.length : 0;
}

/**
 * 인식된 문장(후보 여러 개)에서 동물 찾기.
 * 가장 긴 키워드가 이긴다. (예: "고양이" 3 vs "양" 1 → 고양이 / "빨간 새" 4 vs "새" 1 → 빨간 새)
 * @returns {{ animal: object|null, genericBird: boolean, heard: string }}
 */
export function matchAnimal(utterances, lang = 'ko') {
  const list = Array.isArray(utterances) ? utterances : [utterances];
  let best = null; let bestLen = 0; let genericBird = false; let heard = '';
  for (const raw of list) {
    const s = cleanSpaced(raw);
    if (!s) continue;
    if (!heard) heard = s;
    const tight = s.replace(/ /g, '');
    // 현재 학습 언어 키워드에 살짝 가산점 (다른 언어로 말해도 인정!)
    for (const a of ANIMALS) {
      for (const lng of ['ko', 'en']) {
        for (const kw of a[lng].keywords) {
          let hit = kwHit(s, tight, kw);
          if (!hit) continue;
          if (lng === lang) hit += 0.5;
          if (hit > bestLen) { bestLen = hit; best = a; }
        }
      }
    }
    if (/(^|[^가-힣])새(를|가|야|$|[^가-힣])/.test(` ${s} `) || /(^|[^a-z])birds?([^a-z]|$)/.test(s)) {
      // 그냥 "새" 만 말한 경우 → 어떤 색인지 되물어요
      const hasColor = /(파란|파랑|푸른|빨간|홍|blue|red)/.test(s);
      if (!hasColor) genericBird = true;
    }
  }
  return { animal: best, genericBird: genericBird && !best, heard };
}

// 정답 그림 칩 3개 (정답 + 서로 다른 오답 2개)
export function rescueChoices(targetId, rng = Math.random) {
  const target = ANIMAL_MAP[targetId];
  const rest = ANIMALS.filter((a) => a.id !== targetId);
  // 같은 서식지에서 하나, 다른 서식지에서 하나를 섞어요
  const sameZone = rest.filter((a) => a.zone === target.zone);
  const otherZone = rest.filter((a) => a.zone !== target.zone);
  const pickOne = (arr) => arr[Math.floor(rng() * arr.length)];
  const d1 = pickOne(sameZone.length ? sameZone : otherZone);
  const pool2 = otherZone.filter((a) => a.id !== d1.id);
  const d2 = pickOne(pool2.length ? pool2 : rest.filter((a) => a.id !== d1.id));
  const arr = [target, d1, d2];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---------- 아바타가 설 자리 (동물 앞 stopR 거리 · 연못 속 동물은 연못가에서 바라봄) ----------
export function standPointFor(animal, from = { x: 0, z: 0 }) {
  const sp = animal.spot;
  if (animal.inWater) {
    // 연못 속 동물: 연못 중심 → 동물 방향으로 연못가 (연못 반지름 + 여유)
    const dx = sp.x - POND.x; const dz = sp.z - POND.z;
    const d = Math.hypot(dx, dz) || 1;
    const rr = POND.r + POND.bank;
    return { x: POND.x + (dx / d) * rr, z: POND.z + (dz / d) * rr };
  }
  // 땅 위 · 하늘 위 동물: 동물을 향해 다가온 쪽에서 stopR 만큼 떨어져 서기 (동물을 밟지 않아요)
  const r = animal.stopR || 2.4;
  const dx = from.x - sp.x; const dz = from.z - sp.z; const d = Math.hypot(dx, dz);
  if (d < 0.001 || d <= r) return { x: from.x, z: from.z };
  return { x: sp.x + (dx / d) * r, z: sp.z + (dz / d) * r };
}

// 연못을 피해 가는 경로 (직선이 연못을 가로지르면 둘레를 따라 돌아요)
export function pathAroundPond(from, to, clearance = 0.9) {
  const R = POND.r + clearance;
  const cx = POND.x; const cz = POND.z;
  const f = { x: from.x, z: from.z };
  const t = { x: to.x, z: to.z };
  const segDist = (() => {
    const vx = t.x - f.x; const vz = t.z - f.z;
    const len2 = vx * vx + vz * vz;
    if (len2 < 1e-6) return Math.hypot(f.x - cx, f.z - cz);
    let k = ((cx - f.x) * vx + (cz - f.z) * vz) / len2;
    k = Math.max(0, Math.min(1, k));
    return Math.hypot(f.x + vx * k - cx, f.z + vz * k - cz);
  })();
  const fIn = Math.hypot(f.x - cx, f.z - cz) < R;
  const tIn = Math.hypot(t.x - cx, t.z - cz) < R;
  if (segDist >= R && !fIn && !tIn) return [t];
  // 둘레를 따라 돌아가는 경유점
  const a1 = Math.atan2(f.z - cz, f.x - cx);
  const a2 = Math.atan2(t.z - cz, t.x - cx);
  let d = a2 - a1;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  const rr = R + 0.35;
  const pts = [];
  const steps = Math.max(2, Math.ceil(Math.abs(d) / 0.5));
  for (let i = 1; i < steps; i++) {
    const a = a1 + (d * i) / steps;
    pts.push({ x: cx + Math.cos(a) * rr, z: cz + Math.sin(a) * rr });
  }
  // 출발점이 연못 안이면 살짝 밖으로 먼저
  if (fIn) pts.unshift({ x: cx + Math.cos(a1) * rr, z: cz + Math.sin(a1) * rr });
  pts.push(t);
  return pts;
}
