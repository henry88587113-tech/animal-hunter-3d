// 🐾 AI 동물 헌터 3D — 0원 영구 저장소 (localStorage)
// · 도감(found) · 헷갈린 동물(confused) · 오늘 말한 문장 · 누적 놀이 시간 · 최근 기록(log)
// · 새로고침 · 앱을 껐다 켜도 그대로 남습니다. 서버·로그인·결제 0원.
import { ANIMALS, ANIMAL_MAP, TOTAL_ANIMALS } from '../data/animals.js?v=20261221-muse1';

const KEY = 'ah_v1';
const LANG_KEY = 'ah_learning_lang_v1';
const SLOW_KEY = 'ah_slow_v1';
const MAX_LOG = 200;

function pad(n) { return String(n).padStart(2, '0'); }
export function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function nowIso() { return new Date().toISOString(); }

function emptyRecords() {
  const t = nowIso();
  return {
    v: 1, createdAt: t, updatedAt: t,
    found: {}, confused: {},
    totals: { sentences: 0, voice: 0, typed: 0, attempts: 0, fails: 0, rescues: 0, playMs: 0 },
    daily: {}, log: [],
  };
}

function normalize(raw) {
  const base = emptyRecords();
  if (!raw || typeof raw !== 'object') return base;
  const out = Object.assign(base, raw);
  out.found = raw.found && typeof raw.found === 'object' ? raw.found : {};
  out.confused = raw.confused && typeof raw.confused === 'object' ? raw.confused : {};
  out.totals = Object.assign(base.totals, raw.totals || {});
  out.daily = raw.daily && typeof raw.daily === 'object' ? raw.daily : {};
  out.log = Array.isArray(raw.log) ? raw.log : [];
  return out;
}

export function loadRecords() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    return normalize(raw);
  } catch (_) { return emptyRecords(); }
}

export function saveRecords(s) {
  try {
    s.updatedAt = nowIso();
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch (_) { /* 저장 공간이 막혀도 게임은 계속 */ }
  return s;
}

export function resetAll() {
  const fresh = emptyRecords();
  saveRecords(fresh);
  return fresh;
}

// ---------- 학습 언어 (🇰🇷 한국어 | 🇺🇸 English) ----------
export function getLearningLang() {
  try { const v = localStorage.getItem(LANG_KEY); if (v === 'en' || v === 'ko') return v; } catch (_) {}
  return 'ko';
}
export function setLearningLang(lang) {
  const v = lang === 'en' ? 'en' : 'ko';
  try { localStorage.setItem(LANG_KEY, v); } catch (_) {}
  return v;
}

// ---------- 천천히 모드 (🐢 기본값 ON · 0.75배속 · 시간 제한 없음) ----------
export function getSlowMode() {
  try { const v = localStorage.getItem(SLOW_KEY); if (v === '0') return false; if (v === '1') return true; } catch (_) {}
  return true;
}
export function setSlowMode(on) {
  try { localStorage.setItem(SLOW_KEY, on ? '1' : '0'); } catch (_) {}
  return !!on;
}

// ---------- 기록 ----------
function ensureDay(s, dayKey) {
  if (!s.daily[dayKey]) s.daily[dayKey] = { sentences: 0, finds: 0, playMs: 0 };
  return s.daily[dayKey];
}

/** 인식 실패 (2번 실패하면 그림 칩 구제) — 감점 없음, 헷갈린 동물로 기록 */
export function recordFail(animalId) {
  const s = loadRecords();
  s.totals.fails = (s.totals.fails || 0) + 1;
  s.totals.attempts = (s.totals.attempts || 0) + 1;
  if (animalId) s.confused[animalId] = (s.confused[animalId] || 0) + 1;
  saveRecords(s);
  return s.confused[animalId] || 0;
}

/**
 * 동물 발견 → 도감 등록
 * @param {{animalId:string, lang:'ko'|'en', source:'voice'|'key'|'rescue', text?:string, tries?:number}} rec
 */
export function recordFind({ animalId, lang = 'ko', source = 'key', text = '', tries = 1, stars = 3 }) {
  const s = loadRecords();
  const t = nowIso();
  const day = ensureDay(s, todayKey());
  const prev = s.found[animalId];
  const st = Math.max(1, Math.min(3, Number(stars) || 3));
  s.found[animalId] = {
    count: (prev && prev.count ? prev.count : 0) + 1,
    stars: st, // 이번에 받은 별 (1~3개) — 도감·상세 카드에 그대로 표시
    bestStars: Math.max(st, (prev && prev.bestStars) || 0),
    firstAt: (prev && prev.firstAt) || t,
    lastAt: t,
  };
  const spoken = source === 'voice' || source === 'key';
  if (spoken) {
    s.totals.sentences += 1;
    day.sentences += 1;
    if (source === 'voice') s.totals.voice += 1;
    else s.totals.typed += 1;
    s.totals.attempts += 1;
    // 한 번에 말해서 찾으면 헷갈림 1칸 해소
    if (tries <= 1 && s.confused[animalId] > 0) s.confused[animalId] = Math.max(0, s.confused[animalId] - 1);
  } else if (source === 'rescue') {
    s.totals.rescues += 1;
    s.totals.attempts += 1;
    s.confused[animalId] = (s.confused[animalId] || 0) + 1;
  } else {
    // 직접 걸어가서 찾은 경우 (walk) — 문장 수·구제 수에는 넣지 않아요
    s.totals.attempts += 1;
  }
  day.finds += 1;
  s.log.push({ ts: t, animalId, lang, source, text: String(text || '').slice(0, 120), tries: Math.max(1, tries || 1), stars: st });
  if (s.log.length > MAX_LOG) s.log = s.log.slice(-MAX_LOG);
  saveRecords(s);
  return s;
}

/** 플레이 화면에 머문 시간 누적 (호출 쪽에서 5초에 한 번씩 저장) */
export function addPlayMs(ms, { persist = true } = {}) {
  if (!(ms > 0)) return;
  const s = loadRecords();
  s.totals.playMs = (s.totals.playMs || 0) + ms;
  ensureDay(s, todayKey()).playMs += ms;
  if (persist) saveRecords(s); else saveRecords(s);
  return s;
}

export function getFoundCount(s = loadRecords()) {
  return Object.keys(s.found).filter((id) => ANIMAL_MAP[id]).length;
}

export function summary(s = loadRecords()) {
  const d = todayKey();
  const today = s.daily[d] || { sentences: 0, finds: 0, playMs: 0 };
  const confusedTop = Object.entries(s.confused)
    .filter(([id, n]) => ANIMAL_MAP[id] && n > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([id, n]) => ({ id, count: n, animal: ANIMAL_MAP[id] }));
  const daily7 = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const dd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const k = todayKey(dd);
    daily7.push({ key: k, ...(s.daily[k] || { sentences: 0, finds: 0, playMs: 0 }) });
  }
  return {
    todayKey: d,
    todaySentences: today.sentences || 0,
    todayFinds: today.finds || 0,
    todayPlayMs: today.playMs || 0,
    totalSentences: s.totals.sentences || 0,
    voice: s.totals.voice || 0,
    typed: s.totals.typed || 0,
    rescues: s.totals.rescues || 0,
    fails: s.totals.fails || 0,
    playMs: s.totals.playMs || 0,
    foundCount: getFoundCount(s),
    totalAnimals: TOTAL_ANIMALS,
    confusedTop,
    recent: s.log.slice(-30).reverse(),
    daily7,
  };
}

/** 아직 못 찾은 동물만 (도감에 없는 동물) */
export function getUnfoundAnimals(animals = ANIMALS, records = null) {
  const s = records || loadRecords();
  return animals.filter((a) => !s.found[a.id]);
}

/** 16종 모두 찾았는지 (16/16 완성) */
export function isAllFound(animals = ANIMALS, records = null) {
  const s = records || loadRecords();
  return animals.length > 0 && animals.every((a) => !!s.found[a.id]);
}

/**
 * 다음에 출제할 동물 고르기
 * · 아직 못 찾은 동물(!found)이 1마리라도 남아 있으면 → 반드시 그 미발견 동물 중에서만 고른다 (찾은 동물 중복 출제 금지!)
 * · 자주 헷갈린 동물(confused) 우선 출제도 미발견 동물 안에서만
 * · 같은 동물 연속 방지 · 살짝 섞기
 * · 16종 모두 찾았으면 null → 플레이 화면이 완주 축하 팝업을 띄운다 (사용자가 직접 [다시 도전]·[자유 복습]을 누르기 전에는 중복 미션 없음)
 * @returns {object|null}
 */
export function pickTarget(animals = ANIMALS, lastId = null, records = null) {
  const s = records || loadRecords();
  const pool = animals.filter((a) => !s.found[a.id]);
  if (!pool.length) return null;
  function score(a) {
    let sc = 0;
    const c = s.confused[a.id] || 0;
    if (c > 0) sc += 100 + Math.min(60, c * 12);     // 자주 헷갈린 동물 → 미발견 동물 안에서 우선 출제
    if (a.id === lastId) sc -= 45;                      // 같은 동물 연속 방지
    sc += Math.random() * 4;                            // 살짝 섞기
    return sc;
  }
  return [...pool].sort((a, b) => score(b) - score(a))[0];
}

/** 자유 복습용 — 사용자가 [🎲 자유 복습하기]를 눌렀을 때만 찾은 동물도 포함해 모두에서 고르기 */
export function pickReviewTarget(animals = ANIMALS, lastId = null, records = null) {
  const s = records || loadRecords();
  if (!animals.length) return null;
  function score(a) {
    let sc = Math.random() * 10;
    const c = s.confused[a.id] || 0;
    if (c > 0) sc += 40 + Math.min(30, c * 6);         // 헷갈린 동물은 복습에서도 조금 더 자주
    const f = s.found[a.id];
    if (f && f.count) sc -= Math.min(18, f.count * 3); // 여러 번 만난 동물은 조금 덜 나오게
    if (a.id === lastId) sc -= 45;                      // 같은 동물 연속 방지
    return sc;
  }
  return [...animals].sort((a, b) => score(b) - score(a))[0];
}

/** [🔄 다시 도전하기] — 도감(found)만 비워 16종을 1/16부터 다시 모아요. 학습 기록(log·totals·daily·confused)은 그대로 남아요. */
export function resetChallenge() {
  const s = loadRecords();
  s.found = {};
  saveRecords(s);
  return s;
}

// ---------- 관리자 · 선생님 미리보기용 샘플 데이터 (가상의 기록) ----------
export function sampleLearners() {
  const t = Date.now();
  const iso = (minsAgo) => new Date(t - minsAgo * 60000).toISOString();
  return [
    {
      id: 'sample-jimin', demo: true, name: '지민 (초1 샘플)',
      found: { rabbit: 2, squirrel: 1, duck: 2, frog: 1, puppy: 3, cat: 1, sheep: 1, bluebird: 1 },
      confused: { fox: 3, bluebird: 2, turtle: 1 },
      sentences: 19, playMs: 11 * 60000 + 24000, lastAt: iso(3),
      log: [
        { ts: iso(3), animalId: 'sheep', lang: 'ko', source: 'voice', text: '양 찾아!', tries: 1 },
        { ts: iso(6), animalId: 'cat', lang: 'ko', source: 'key', text: '고양이 찾아', tries: 2 },
        { ts: iso(9), animalId: 'bluebird', lang: 'en', source: 'rescue', text: '', tries: 2 },
      ],
    },
    {
      id: 'sample-seoyun', demo: true, name: '서윤 (초2 샘플)',
      found: { rabbit: 1, fox: 2, deer: 1, bear: 1, owl: 1, butterfly: 2, goldfish: 1, turtle: 2, duck: 1 },
      confused: { bear: 2, owl: 1 },
      sentences: 26, playMs: 15 * 60000 + 50000, lastAt: iso(11),
      log: [
        { ts: iso(11), animalId: 'turtle', lang: 'ko', source: 'voice', text: '거북이 찾아!', tries: 1 },
        { ts: iso(14), animalId: 'goldfish', lang: 'en', source: 'key', text: 'Find the goldfish!', tries: 1 },
        { ts: iso(18), animalId: 'owl', lang: 'ko', source: 'rescue', text: '', tries: 2 },
      ],
    },
    {
      id: 'sample-sunja', demo: true, name: '순자 어르신 (70대 샘플)',
      found: { rabbit: 3, duck: 2, sheep: 2, cat: 2, puppy: 1, frog: 1 },
      confused: { squirrel: 2, deer: 1, redbird: 2 },
      sentences: 15, playMs: 13 * 60000 + 12000, lastAt: iso(21),
      log: [
        { ts: iso(21), animalId: 'frog', lang: 'ko', source: 'voice', text: '개구리', tries: 1 },
        { ts: iso(25), animalId: 'puppy', lang: 'ko', source: 'rescue', text: '', tries: 2 },
        { ts: iso(29), animalId: 'sheep', lang: 'ko', source: 'voice', text: '양 찾아', tries: 1 },
      ],
    },
    {
      id: 'sample-minh', demo: true, name: 'Minh (영어 학습 샘플)',
      found: { bluebird: 2, redbird: 2, butterfly: 1, goldfish: 2, frog: 1, turtle: 1, fox: 1 },
      confused: { redbird: 2, squirrel: 1 },
      sentences: 21, playMs: 9 * 60000 + 36000, lastAt: iso(34),
      log: [
        { ts: iso(34), animalId: 'fox', lang: 'en', source: 'voice', text: 'Find the fox!', tries: 1 },
        { ts: iso(37), animalId: 'turtle', lang: 'en', source: 'key', text: 'Find the turtle', tries: 1 },
        { ts: iso(40), animalId: 'redbird', lang: 'en', source: 'rescue', text: '', tries: 2 },
      ],
    },
  ];
}

/** 이 기기의 실제 기록을 관리자 행 형식으로 */
export function deviceLearnerRow(s = loadRecords()) {
  const sm = summary(s);
  return {
    id: 'device', demo: false, name: '이 기기 (실제 기록)',
    found: s.found, confused: s.confused,
    sentences: sm.totalSentences, playMs: sm.playMs, lastAt: s.updatedAt || null,
    log: sm.recent.slice(0, 6),
  };
}

/** 엑셀 · 관리자 요약용 동물 16종 집계 (실제 + 샘플 분리) */
export function animalBreakdown({ includeSample = true, records = null } = {}) {
  const s = records || loadRecords();
  const rows = ANIMALS.map((a) => ({
    id: a.id, emoji: a.emoji, nameKo: a.ko.name, nameEn: a.en.name, zone: a.zone,
    realFound: s.found[a.id]?.count || 0,
    realConfused: s.confused[a.id] || 0,
    realLastAt: s.found[a.id]?.lastAt || null,
    sampleFound: 0, sampleConfused: 0,
  }));
  const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
  if (includeSample) {
    sampleLearners().forEach((l) => {
      Object.entries(l.found).forEach(([id, n]) => { if (byId[id]) byId[id].sampleFound += n; });
      Object.entries(l.confused).forEach(([id, n]) => { if (byId[id]) byId[id].sampleConfused += n; });
    });
  }
  return rows;
}

export { ANIMALS, ANIMAL_MAP, TOTAL_ANIMALS };
