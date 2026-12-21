// 🐾 AI 동물 헌터 3D — 3D 숲 플레이 화면
// · 기본 3D 화면은 시원하게 뻥 뚫림: 맨 위 1줄 내비 배지(📍 지금 할 일) + 바닥 빛나는 화살표/링
// · PC: WASD / 방향키를 꾹 누르면 부드럽게 연속 이동 · 바닥을 눌러도 그곳으로 걸어가요 · 말/자판 명령이면 아바타가 자동으로 찾아가요
// · 동물 앞에 가까이 가면 하단에 [👆 클릭하세요] 큰 버튼 1개만 쏙 → 누르면 발견/도감 팝업!
// · [🔊 AI 듣기 0.75배속] · [🎤 따라 말하기] · 2번 실패하면 그림 칩 구제 · 메아리 교정 · 한/영 1버튼 · 천천히 모드
import { createStage, THREE } from '../three/engine.js?v=20261221-muse1';
import { createAvatar } from '../three/avatar.js?v=20261221-muse1';
import { createForest, SPAWN } from '../three/forest3d.js?v=20261221-muse1';
import { t, tFor, esc } from '../core/i18n.js?v=20261221-muse1';
import { toast, ICON_X, openModal, closeModal } from '../core/ui.js?v=20261221-muse1';
import * as sfx from '../core/sfx.js?v=20261221-muse1';
import { speak, stopSpeak } from '../core/tts.js?v=20261221-muse1';
import * as store from '../core/store.js?v=20261221-muse1';
import { speechSupported, createRecognizer, SPEECH_LANG } from '../core/voice.js?v=20261221-muse1';
import { mountModeToggle, getControlMode } from '../core/control-mode.js?v=20261221-muse1';
import { reportWebGLError, showWebGLFallback, isWebGLError } from '../core/webgl-fallback.js?v=20261221-muse1';
import { header, bindHeader } from './common.js?v=20261221-muse1';
import {
  ANIMALS, ANIMAL_MAP, TOTAL_ANIMALS, POND, matchAnimal, rescueChoices, standPointFor, pathAroundPond, loc,
} from '../data/animals.js?v=20261221-muse1';

const PHASE = { ASK: 'ask', WALK: 'walk', MEET: 'meet', FOUND: 'found', DONE: 'done' };
const MOVE_KEYS = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' };
const WORLD_LIMIT = 24.5;

export function mountPlay(root, { query = {}, rerender } = {}) {
  let cleaned = false;
  const cleanups = [];
  const S = {
    lang: store.getLearningLang(),
    slow: store.getSlowMode(),
    targetId: null, lastId: null,
    failCount: 0, attempts: 0, round: 0,
    phase: PHASE.ASK,
    listening: false,
    use2d: query.mode === '2d',
    src: null, rawText: '',
    manualWalking: false,
    playMsAcc: 0,
    review: false, // [🎲 자유 복습하기]를 누른 뒤에만 true — 그때만 찾은 동물도 다시 출제
  };

  // ---------- 화면 뼈대 (3D 화면은 시원하게, 패널은 기본 접힘!) ----------
  root.innerHTML = `
  <div class="play-page notranslate" translate="no">
    ${header('play')}
    <main class="play-main" id="play-main">
      <div class="stage-box" id="stage-box">
        ${S.use2d ? '' : `<canvas id="forest-canvas" aria-label="${esc(t('play.canvasAria'))}"></canvas>`}
        <div class="board2d hidden" id="board2d"></div>

        <div class="hud-top">
          <button type="button" class="nav-badge" id="nav-badge" aria-expanded="false" title="${esc(t('play.hint'))}">
            <span class="nb-ico" aria-hidden="true">📍</span>
            <span class="nb-text" id="nav-text"></span>
            <span class="nb-caret" aria-hidden="true">▾</span>
          </button>
          <div class="hud-actions">
            <div class="learn-lang" role="group" aria-label="Learning language">
              <button type="button" class="ll-btn" data-learn="ko">🇰🇷 ${esc(t('play.langKo').replace('🇰🇷 ', ''))}</button>
              <button type="button" class="ll-btn" data-learn="en">🇺🇸 English</button>
            </div>
            <button type="button" class="hud-pill slow-btn" id="slow-toggle"></button>
            <a class="hud-pill hud-found" id="hud-found-pill" href="#/dex" title="${esc(t('nav.dex'))}">📖 <b id="hud-found"></b></a>
          </div>
        </div>

        <div class="mission-card hidden" id="mission-card">
          <div class="mc-top"><span class="mc-kicker">${esc(t('play.targetLabel'))}</span><span class="mc-round" id="mission-round"></span></div>
          <div class="mc-phrase" id="mission-phrase"></div>
          <div class="mc-hint" id="mission-hint"></div>
          <div class="mc-dots" id="mission-dots"></div>
          ${S.use2d ? '' : `<div class="mc-walkhint">⌨️ ${esc(t('play.walkHint'))}</div>`}
        </div>

        <button type="button" class="click-here-btn hidden" id="click-here">
          <span class="ch-ico" aria-hidden="true">👆</span>
          <span class="ch-txt"><b>${esc(t('play.clickHere'))}</b><small>${esc(t('play.clickHereSub'))}</small></span>
        </button>

        <div class="found-card hidden" id="found-card"></div>
        <div class="found-card complete-card hidden" id="complete-card"></div>

        <div class="cam-ctl" id="pg-camctl" role="group" aria-label="${esc(t('cam.group'))}">
          <button type="button" class="cam-btn" data-cam="left" aria-label="${esc(t('cam.left'))}" title="${esc(t('cam.left'))}">◀</button>
          <button type="button" class="cam-btn cam-reset" data-cam="reset" aria-label="${esc(t('cam.reset'))}" title="${esc(t('cam.reset'))}">🔄</button>
          <button type="button" class="cam-btn" data-cam="right" aria-label="${esc(t('cam.right'))}" title="${esc(t('cam.right'))}">▶</button>
        </div>

        <div class="kbd-pad" id="ah-kbdpad" role="group" aria-label="move pad">
          <button type="button" class="kp-btn kp-up" data-kdir="up" aria-label="up">▲</button>
          <button type="button" class="kp-btn kp-left" data-kdir="left" aria-label="left">◀</button>
          <span class="kp-mid" aria-hidden="true">${esc(t('play.movePad'))}</span>
          <button type="button" class="kp-btn kp-right" data-kdir="right" aria-label="right">▶</button>
          <button type="button" class="kp-btn kp-down" data-kdir="down" aria-label="down">▼</button>
        </div>
      </div>

      <section class="control-dock" id="control-dock">
        <div class="dock-inner">
          <div class="dock-bubble" id="play-bubble" role="status" aria-live="polite"></div>

          <div class="rescue-box hidden" id="rescue-box">
            <div class="rescue-head"><b id="rescue-title"></b><span id="rescue-sub"></span></div>
            <div class="rescue-chips" id="rescue-chips"></div>
          </div>

          <div class="vmode-row">
            <div id="vmode-host" class="vmode-host"></div>
            <div class="vmode-right">
              <button id="btn-chips" class="btn-chips-mini" type="button" title="${esc(t('play.pickChip'))}">🖼️ ${esc(t('play.pickChip').replace('🖼️ ', ''))}</button>
              <a class="dock-quit" href="#/">${esc(t('play.exit'))}</a>
            </div>
          </div>

          <div class="dock-main">
            <button class="btn-listen" id="btn-listen" type="button"><b>${esc(t('play.listen'))}</b><small id="listen-sub">${esc(t('play.listenSub'))}</small></button>
            <div class="voice-only">
              <button class="btn-mic" id="btn-mic" type="button"><span class="mic-ico" aria-hidden="true">🎤</span><span class="mic-txt"><b>${esc(t('play.speak'))}</b><small>${esc(t('play.speakSub'))}</small></span></button>
            </div>
            <div class="key-only">
              <input id="cmd-input" type="text" autocomplete="off" enterkeyhint="send" placeholder="${esc(t('play.typePh'))}" aria-label="${esc(t('play.typePh'))}">
              <button id="btn-send" class="btn btn-green" type="button">${esc(t('play.send'))}</button>
            </div>
          </div>
          <div class="voice-alt" id="voice-alt">
            <button type="button" class="voice-alt-toggle" id="voice-alt-toggle" aria-expanded="false">${esc(t('play.textAlt'))}</button>
            <div class="voice-alt-row hidden" id="voice-alt-row">
              <input id="cmd-input-alt" type="text" autocomplete="off" enterkeyhint="send" placeholder="${esc(t('play.typePh'))}" aria-label="${esc(t('play.typePh'))}">
              <button id="btn-send-alt" class="btn btn-green" type="button">${esc(t('play.send'))}</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>`;

  const $ = (s) => root.querySelector(s);
  const el = {
    stageBox: $('#stage-box'), canvas: $('#forest-canvas'), board2d: $('#board2d'),
    navBadge: $('#nav-badge'), navText: $('#nav-text'),
    hudFound: $('#hud-found'), slowToggle: $('#slow-toggle'),
    missionCard: $('#mission-card'), missionPhrase: $('#mission-phrase'), missionHint: $('#mission-hint'),
    missionRound: $('#mission-round'), missionDots: $('#mission-dots'),
    clickHere: $('#click-here'),
    bubble: $('#play-bubble'), foundCard: $('#found-card'), completeCard: $('#complete-card'),
    rescueBox: $('#rescue-box'), rescueTitle: $('#rescue-title'), rescueSub: $('#rescue-sub'), rescueChips: $('#rescue-chips'),
    btnListen: $('#btn-listen'), btnMic: $('#btn-mic'), cmdInput: $('#cmd-input'), btnSend: $('#btn-send'), btnChips: $('#btn-chips'),
    vmodeHost: $('#vmode-host'),
    kbdPad: $('#ah-kbdpad'), voiceAlt: $('#voice-alt'), voiceAltToggle: $('#voice-alt-toggle'), voiceAltRow: $('#voice-alt-row'), cmdInputAlt: $('#cmd-input-alt'), btnSendAlt: $('#btn-send-alt'),
  };

  // ---------- 3D 스테이지 (또는 2D 그림판) ----------
  let stage = null; let forest = null; let avatar = null;
  let board = null; // 2D 보드 핸들
  const pressed = new Set();
  const inputDir = { x: 0, y: 0, active: false };
  let manualActive = false;
  let av2d = { x: SPAWN.x, z: SPAWN.z };

  function mount2DBoard() {
    el.board2d.classList.remove('hidden');
    el.board2d.innerHTML = `
      <div class="b2d-pond"></div>
      <div class="b2d-avatar" id="b2d-avatar">🧒</div>
      <div class="b2d-hint">🎨 ${esc(t('play.2dBadge'))} · ${esc(t('play.keyModeHint'))}</div>`;
    const tiles = {};
    const toPos = (x, z) => ({
      left: 6 + ((x + 25) / 50) * 88,
      top: 8 + ((z + 25) / 50) * 78,
    });
    ANIMALS.forEach((a) => {
      const p = toPos(a.spot.x, a.spot.z);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tile2d';
      b.dataset.animal = a.id;
      b.style.left = p.left + '%'; b.style.top = p.top + '%';
      b.style.setProperty('--c', a.color); b.style.setProperty('--a', a.accent);
      b.innerHTML = `<span class="t2e">${a.emoji}</span><span class="t2n">${esc(loc(a, S.lang, 'name'))}</span>`;
      b.addEventListener('click', () => onTileClick(a.id));
      el.board2d.appendChild(b);
      tiles[a.id] = b;
    });
    const av = $('#b2d-avatar');
    const sp = toPos(SPAWN.x, SPAWN.z);
    av.style.left = sp.left + '%'; av.style.top = sp.top + '%';
    const found = store.loadRecords().found;
    ANIMALS.forEach((a) => { if (found[a.id]) tiles[a.id].classList.add('found'); });

    board = {
      setTarget(id) { Object.values(tiles).forEach((b) => b.classList.toggle('target', b.dataset.animal === id)); },
      refreshNames() { ANIMALS.forEach((a) => { const n = tiles[a.id].querySelector('.t2n'); if (n) n.textContent = loc(a, S.lang, 'name'); }); },
      walkTo(animal) {
        return new Promise((resolve) => {
          const p = toPos(animal.spot.x, animal.spot.z);
          av.classList.add('walking');
          av.style.left = p.left + '%'; av.style.top = p.top + '%';
          av2d = { x: animal.spot.x, z: animal.spot.z };
          setTimeout(() => { av.classList.remove('walking'); resolve(); }, 950);
        });
      },
      avatarPos: () => ({ ...av2d }),
      markFound(id) {
        const b = tiles[id]; if (!b) return;
        b.classList.add('found'); b.classList.remove('target');
        b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
        const c = document.createElement('span'); c.className = 't2-confetti'; c.textContent = '✨🎉✨'; b.appendChild(c);
        setTimeout(() => c.remove(), 1800);
      },
      clearFound() {
        ANIMALS.forEach((a) => { const b = tiles[a.id]; if (b) b.classList.remove('found', 'target', 'pop'); });
      },
    };
  }

  function setup3D() {
    const canvas = el.canvas;
    try {
      stage = createStage(canvas, { shadowSize: 1536, pixelRatioCap: 1.5 });
    } catch (err) {
      if (!isWebGLError(err)) throw err;
      reportWebGLError(err);
      showWebGLFallback(root, {
        error: err,
        onRetry: () => location.reload(),
        on2d: () => { location.hash = '#/play?mode=2d'; },
      });
      return false;
    }
    stage.resize();
    if (query.low === '1') { try { stage.setLowQuality(true); } catch (_) {} } // 느린 기기·QA용 가벼운 3D
    forest = createForest(stage);
    avatar = createAvatar({});
    avatar.root.position.set(SPAWN.x, 0, SPAWN.z);
    avatar.turn(Math.PI); // 북쪽 숲을 바라봄
    stage.scene.add(avatar.root);
    forest.setAvatar(avatar);
    stage.addUpdate((dt, t, realDt) => {
      if (rotHold) { const nowRot = performance.now(); const rdt = Math.min(0.12, Math.max(0, (nowRot - (rotHold.last || nowRot)) / 1000)); rotHold.last = nowRot; const d = rotHold.dir * ROT_SPEED * rdt; camYawAdd(d); rotHold.applied += Math.abs(d); }
      stepManual(dt, realDt);
      avatar.update(dt, t, realDt);
      checkProximity();
    });
    stage.start();

    // 카메라 드래그 회전 (마우스 · 터치) + 바닥 탭 이동
    let drag = null;
    const raycaster = new THREE.Raycaster();
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    canvas.addEventListener('pointerdown', (e) => {
      if (drag) return; // 20261221-ctrl1: 이미 시점을 돌리는 손가락이 있으면 다른 손가락은 무시 (멀티터치 안전)
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: forest.cam.yaw, moved: 0 };
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(e.clientY - drag.y));
      if (drag.moved > 5) forest.cam.yaw = drag.yaw - dx * 0.006;
    });
    const endDrag = (e) => {
      if (!drag || (e && e.pointerId != null && e.pointerId !== drag.id)) return;
      if (drag.moved < 6 && e && e.type === 'pointerup') tapToMove(e, raycaster, groundPlane, hit);
      drag = null;
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', (e) => { if (!drag || e.pointerId === drag.id) drag = null; });
    canvas.addEventListener('wheel', (e) => { forest.cam.dist = Math.max(6.5, Math.min(15, forest.cam.dist + Math.sign(e.deltaY) * 0.8)); }, { passive: true });
    cleanups.push(() => { try { stage.dispose(); } catch (_) {} });

    // PC 키보드: WASD / 방향키를 꾹 누르면 부드럽게 연속 이동
    const onKeyDown = (e) => {
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
      if (!MOVE_KEYS[e.code]) return;
      if (S.phase === PHASE.FOUND || S.phase === PHASE.DONE) return;
      if (document.getElementById('modal-root')?.style.display === 'flex') return;
      pressed.add(e.code);
      e.preventDefault();
    };
    const onKeyUp = (e) => { pressed.delete(e.code); };
    const onBlur = () => pressed.clear();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    cleanups.push(() => { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('blur', onBlur); });

    // 이미 찾은 동물 이름표
    const rec = store.loadRecords();
    Object.keys(rec.found).forEach((id) => forest.setFound(id, true));
    return true;
  }

  // ---------- 키보드 · D팩 연속 이동 ----------
  function keyDir() {
    let mx = 0; let mz = 0;
    pressed.forEach((code) => {
      const k = MOVE_KEYS[code];
      if (k === 'up') mz += 1; else if (k === 'down') mz -= 1; else if (k === 'right') mx += 1; else if (k === 'left') mx -= 1;
    });
    if (inputDir.active) { mx += inputDir.x; mz += inputDir.y; }
    if (!mx && !mz) return null;
    const yaw = forest.cam.yaw;
    const fx = -Math.sin(yaw); const fz = -Math.cos(yaw); // 카메라가 보는 앞쪽
    const rx = -fz; const rz = fx;                            // 화면 오른쪽
    let dx = fx * mz + rx * mx; let dz = fz * mz + rz * mx;
    const len = Math.hypot(dx, dz) || 1;
    return { x: dx / len, z: dz / len };
  }
  function stepManual(dt, realDt) {
    if (!avatar || S.phase === PHASE.FOUND || S.phase === PHASE.DONE) return;
    const dir = keyDir();
    if (dir) {
      if (avatar.isMoving) avatar.cancelWalk();
      if (S.phase === PHASE.WALK) { S.phase = PHASE.ASK; setClickHere(false); updateNav(); }
      const speed = S.slow ? 3.6 : 4.4;
      const dist = speed * realDt;
      let nx = avatar.position.x + dir.x * dist;
      let nz = avatar.position.z + dir.z * dist;
      // 연못에 들어가지 않게 (벽에 닿으면 미끄러지듯)
      const R = POND.r + 0.8;
      if (Math.hypot(nx - POND.x, nz - POND.z) < R) {
        if (Math.hypot(nx - POND.x, avatar.position.z - POND.z) >= R) nz = avatar.position.z;
        else if (Math.hypot(avatar.position.x - POND.x, nz - POND.z) >= R) nx = avatar.position.x;
        else { nx = avatar.position.x; nz = avatar.position.z; }
      }
      const rr = Math.hypot(nx, nz);
      if (rr > WORLD_LIMIT) { nx = (nx / rr) * WORLD_LIMIT; nz = (nz / rr) * WORLD_LIMIT; }
      avatar.position.set(nx, 0, nz);
      avatar.faceDir(dir.x, dir.z, dt * 2.2);
      avatar.setWalking(true);
      manualActive = true;
    } else if (manualActive) {
      manualActive = false;
      avatar.setWalking(false);
    }
  }

  // ---------- 바닥을 눌러도 그곳으로 걸어가요 ----------
  function tapToMove(e, raycaster, plane, out) {
    if (!stage || !avatar || S.phase === PHASE.FOUND || S.phase === PHASE.DONE) return;
    const r = el.canvas.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = -((e.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera({ x: nx, y: ny }, stage.camera);
    if (!raycaster.ray.intersectPlane(plane, out)) return;
    let tx = out.x; let tz = out.z;
    // 연못 밖으로 보정
    const R = POND.r + 1.1;
    const pd = Math.hypot(tx - POND.x, tz - POND.z);
    if (pd < R) {
      const k = R / (pd || 1);
      tx = POND.x + (tx - POND.x) * k; tz = POND.z + (tz - POND.z) * k;
    }
    const rr = Math.hypot(tx, tz);
    if (rr > WORLD_LIMIT) { tx = (tx / rr) * WORLD_LIMIT; tz = (tz / rr) * WORLD_LIMIT; }
    // 목표 동물을 눌렀으면 그 앞에 딱 서도록
    const target = ANIMAL_MAP[S.targetId];
    if (target) {
      const sp = target.spot;
      if (Math.hypot(tx - sp.x, tz - sp.z) < (target.stopR || 2.4) + 0.6) {
        const st = standPointFor(target, { x: avatar.position.x, z: avatar.position.z });
        tx = st.x; tz = st.z;
      }
    }
    const from = { x: avatar.position.x, z: avatar.position.z };
    if (Math.hypot(tx - from.x, tz - from.z) < 0.6) return;
    const pts = pathAroundPond(from, { x: tx, z: tz }, 0.9).map((p) => ({ x: p.x, y: 0, z: p.z }));
    if (S.phase === PHASE.WALK) S.phase = PHASE.ASK;
    avatar.walkPath(pts, { speed: S.slow ? 3.8 : 4.6 });
    sfx.sfxTap();
  }

  // ---------- 가까이 가면 [👆 클릭하세요] ----------
  function checkProximity() {
    if (!avatar || !S.targetId || S.phase === PHASE.FOUND || S.phase === PHASE.WALK) return;
    const a = ANIMAL_MAP[S.targetId];
    const stand = standPointFor(a, { x: avatar.position.x, z: avatar.position.z });
    const d = Math.hypot(avatar.position.x - stand.x, avatar.position.z - stand.z);
    if (S.phase === PHASE.ASK && d < 1.9) enterMeet();
    else if (S.phase === PHASE.MEET && d > 3.8) leaveMeet();
  }
  function enterMeet() {
    if (S.phase === PHASE.FOUND || S.phase === PHASE.DONE) return;
    S.phase = PHASE.MEET;
    if (!S.src) S.src = 'walk';
    setClickHere(true);
    updateNav();
    if (avatar && !avatar.isMoving) avatar.play('point');
    sfx.sfxPop();
    setBubble(''); // 하단 [👆 클릭하세요] 버튼 1개만 쏙 — 안내는 내비 배지가 해요
  }
  function leaveMeet() {
    S.phase = PHASE.ASK;
    setClickHere(false);
    updateNav();
    setBubble('');
  }
  function setClickHere(on) {
    el.clickHere.classList.toggle('hidden', !on);
    if (on) { el.clickHere.classList.remove('pop'); void el.clickHere.offsetWidth; el.clickHere.classList.add('pop'); }
  }

  // ---------- UI 반영 ----------
  function L(field, animal = ANIMAL_MAP[S.targetId]) {
    if (!animal) return '';
    return loc(animal, S.lang, field);
  }
  function updateSlowUi() {
    const compact = (window.innerWidth || 1280) <= 430; // 좁은 폰에서는 '🐢 ON' 로 짧게
    el.slowToggle.textContent = compact
      ? (S.slow ? '🐢 ON' : '⚡ OFF')
      : (S.slow ? '🐢 ' + t('play.slowOn').replace('🐢 ', '') : '⚡ ' + t('play.slowOff').replace('⚡ ', ''));
    el.slowToggle.classList.toggle('on', S.slow);
    document.body.classList.toggle('slow-mode', !!S.slow);
  }
  function applyCompactLabels() {
    const compact = (window.innerWidth || 1280) <= 430;
    el.btnChips.textContent = compact ? '🖼️' : '🖼️ ' + t('play.pickChip').replace('🖼️ ', '');
    el.btnChips.setAttribute('aria-label', t('play.pickChip'));
    el.vmodeHost.querySelectorAll('.vm-btn').forEach((b) => {
      const voice = b.dataset.vmode === 'voice';
      b.textContent = compact ? (voice ? '🎤 ' + t('play.labelVoice').replace('🎤 ', '').split(' ')[0] : '⌨️ ' + t('play.labelKey').replace('⌨️ ', '').split(' ')[0])
        : (voice ? t('play.labelVoice') : t('play.labelKey'));
    });
  }
  const onResizeSlow = () => { updateSlowUi(); applyCompactLabels(); };
  window.addEventListener('resize', onResizeSlow);
  cleanups.push(() => window.removeEventListener('resize', onResizeSlow));
  function updateLangUi() {
    root.querySelectorAll('.ll-btn').forEach((b) => {
      const on = b.dataset.learn === S.lang;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function updateHud() {
    el.hudFound.textContent = t('play.hudFound', { n: store.getFoundCount(), t: TOTAL_ANIMALS });
  }
  function updateNav() {
    if (S.phase === PHASE.DONE) { el.navText.textContent = t('play.navComplete'); return; }
    const a = ANIMAL_MAP[S.targetId];
    if (!a) { el.navText.textContent = ''; return; }
    // 안내 문구는 UI 언어로, 동물 이름(학습 내용)은 배우는 언어로 보여 줘요.
    if (S.phase === PHASE.MEET) el.navText.textContent = t('play.navArrived');
    else if (S.phase === PHASE.FOUND) el.navText.textContent = t('play.navFound', { name: loc(a, S.lang, 'name') });
    else el.navText.textContent = t('play.navGo', { name: loc(a, S.lang, 'name') });
  }
  function updateMissionUi() {
    const a = ANIMAL_MAP[S.targetId]; if (!a) return;
    el.missionPhrase.textContent = L('phrase', a);
    el.missionHint.textContent = L('hint', a);
    el.missionRound.textContent = S.review ? t('play.reviewOn') : t('play.round', { n: Math.max(1, S.round) });
    el.missionDots.innerHTML = `<span class="md-label">${esc(t('play.hint'))}</span>` +
      [0, 1].map((i) => `<span class="md-dot ${i < S.failCount ? 'used' : ''}">🐾</span>`).join('');
  }
  function setBubble(text, kind = 'info') {
    el.bubble.textContent = text || '';
    el.bubble.className = 'dock-bubble' + (text ? ' show' : '') + ' b-' + kind;
  }
  function setControlsEnabled(on) {
    el.btnMic.disabled = !on;
    el.btnListen.disabled = !on;
    el.cmdInput.disabled = !on;
    el.btnSend.disabled = !on;
    el.btnChips.disabled = !on;
  }
  function setMissionOpen(open) {
    el.missionCard.classList.toggle('hidden', !open);
    el.navBadge.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  // ---------- 라운드 시작 ----------
  let ttsSeq = 0;
  function speakSafe(text, lang, { rate, tag } = {}) {
    const r = rate ?? (S.slow ? 0.75 : 1.0);
    const seq = ++ttsSeq;
    return speak(text, lang, { rate: r, tag, seq });
  }

  function startRound() {
    stopSpeak();
    el.foundCard.classList.add('hidden');
    el.foundCard.innerHTML = '';
    el.completeCard.classList.add('hidden');
    el.completeCard.innerHTML = '';
    el.rescueBox.classList.add('hidden');
    el.rescueChips.innerHTML = '';
    setBubble('');
    setClickHere(false);
    setMissionOpen(false);
    pressed.clear(); manualActive = false; releasePad();
    S.failCount = 0; S.attempts = 0; S.src = null; S.rawText = ''; S.lastStars = 0;
    // 16종 모두 찾았어요 → 사용자가 [🔄 다시 도전하기]·[🎲 자유 복습하기]를 직접 누르기 전에는
    // 같은 동물을 중복으로 다시 출제하지 않고 완주 축하 팝업만 보여 줘요.
    if (!S.review && store.isAllFound(ANIMALS)) { showComplete(); return; }
    const pick = S.review ? store.pickReviewTarget(ANIMALS, S.lastId) : store.pickTarget(ANIMALS, S.lastId);
    if (!pick) { S.review = false; showComplete(); return; } // 안전장치
    S.phase = PHASE.ASK;
    S.round += 1;
    S.targetId = pick.id; S.lastId = pick.id;
    updateMissionUi();
    updateNav();
    setControlsEnabled(true);
    if (forest) forest.setTarget(S.targetId);
    if (board) board.setTarget(S.targetId);
    if (avatar) { avatar.stop(); }
    el.btnMic.classList.remove('listening');
  }

  // ---------- 16/16 완주 축하 · 다시 도전 · 자유 복습 ----------
  let completeModalOpen = false;

  function completeInnerHtml() {
    return `
      <div class="cp-emoji" aria-hidden="true">🏆🎉</div>
      <div class="fc-kicker">${esc(t('play.completeKicker'))}</div>
      <h2 class="fc-name">${esc(t('play.completeTitle'))}</h2>
      <p class="fc-desc">${esc(t('play.completeSub'))}</p>
      <div class="cp-actions">
        <button type="button" class="btn btn-hero btn-xl" data-cp="retry">${esc(t('play.retry'))}</button>
        <button type="button" class="btn btn-white btn-xl" data-cp="review">${esc(t('play.review'))}</button>
      </div>
      <div class="fc-note">${esc(t('play.retryNote'))}</div>`;
  }

  function bindCompleteButtons(scope) {
    if (!scope) return;
    scope.querySelectorAll('[data-cp]').forEach((b) => b.addEventListener('click', () => {
      const act = b.dataset.cp;
      closeCompletePopup();
      sfx.sfxTap();
      if (act === 'retry') startRetry();
      else if (act === 'review') startReview();
    }));
  }

  function renderCompleteCard() {
    el.completeCard.innerHTML = `
      <div class="fc-inner cp-inner">
        ${completeInnerHtml()}
        <div class="fc-actions"><a class="btn btn-white" href="#/dex">📖 ${esc(t('nav.dex').replace('📖 ', ''))}</a></div>
      </div>`;
    el.completeCard.classList.remove('hidden');
    bindCompleteButtons(el.completeCard);
  }

  function openCompletePopup() {
    openModal(`<div class="cp-modal">${completeInnerHtml()}</div>`, { cls: 'complete-modal' });
    const mr = document.getElementById('modal-root');
    if (mr) {
      mr.onclick = null; // 바깥을 잘못 눌러도 꺼지지 않게 — 버튼을 직접 눌러요 (Esc를 누르면 아래 완주 카드가 그대로 보여요)
      bindCompleteButtons(mr);
    }
    completeModalOpen = true;
  }

  function closeCompletePopup() {
    if (!completeModalOpen) return;
    completeModalOpen = false;
    try { closeModal(); } catch (_) {}
    renderCompleteCard(); // 팝업을 닫아도(버튼을 누르거나 Esc) 아래에 완주 카드가 남아 선택을 기다려요
  }

  function showComplete() {
    S.phase = PHASE.DONE;
    S.targetId = null;
    S.listening = false;
    pressed.clear(); manualActive = false;
    if (avatar) avatar.stop();
    setClickHere(false);
    setControlsEnabled(false);
    setMissionOpen(false);
    el.foundCard.classList.add('hidden');
    el.foundCard.innerHTML = '';
    el.rescueBox.classList.add('hidden');
    if (forest) forest.setTarget(null);
    if (board) board.setTarget(null);
    updateHud();
    updateNav();
    openCompletePopup(); // 먼저 축하 팝업(모달)만 — 닫으면(Esc) 아래에 완주 카드가 나타나요
    try { sfx.sfxFanfare(); } catch (_) {}
    speakSafe(tFor(S.lang, 'play.completeSay'), S.lang, { tag: 'complete' });
  }

  const onCompleteKey = (e) => {
    if ((e.key === 'Escape' || e.key === 'Esc') && completeModalOpen) closeCompletePopup();
  };
  window.addEventListener('keydown', onCompleteKey);
  cleanups.push(() => window.removeEventListener('keydown', onCompleteKey));

  function startRetry() {
    S.review = false;
    S.round = 0;
    S.lastId = null;
    el.completeCard.classList.add('hidden');
    el.completeCard.innerHTML = '';
    store.resetChallenge(); // 도감(found)만 새로 — 학습 기록(log·totals·daily)은 그대로
    if (forest) ANIMALS.forEach((a) => forest.setFound(a.id, false));
    if (board && board.clearFound) board.clearFound();
    updateHud();
    toast(t('play.retryToast'), 2000);
    startRound();
  }

  function startReview() {
    S.review = true;
    startRound();
    toast(t('play.reviewToast'), 2200);
  }

  // ---------- 1단계: 🔊 AI 듣기 (0.75배속) ----------
  function onListen() {
    if (S.phase === PHASE.FOUND || S.phase === PHASE.DONE) return;
    const a = ANIMAL_MAP[S.targetId]; if (!a) return;
    sfx.sfxTap();
    el.btnListen.classList.remove('pulse'); void el.btnListen.offsetWidth; el.btnListen.classList.add('pulse');
    speakSafe(L('phrase', a), S.lang, { tag: 'mission' });
  }

  // ---------- 2단계: 🎤 따라 말하기 ----------
  let recog = null;
  function onMic() {
    if (S.phase !== PHASE.ASK && S.phase !== PHASE.MEET) return;
    if (S.phase === PHASE.MEET) leaveMeet(); // 다시 말해서 자동으로 찾아가게
    if (!speechSupported()) {
      setBubble(t('play.micUnsupported'), 'hint');
      toast(t('play.micUnsupported'), 3200);
      return;
    }
    if (S.listening) { try { recog && recog.stop(); } catch (_) {} return; }
    stopSpeak();
    sfx.sfxTap();
    const langTag = SPEECH_LANG[S.lang] || 'ko-KR';
    recog = createRecognizer({
      lang: langTag,
      onStart: () => {
        S.listening = true;
        el.btnMic.classList.add('listening');
        setBubble(t('play.listening'), 'info');
        if (avatar) avatar.play('listen');
      },
      onResult: (text, alts) => {
        const list = (alts && alts.length) ? alts : [text];
        handleUtterance(list, 'voice');
      },
      onError: (code) => {
        if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'network') setBubble(t('play.micDenied'), 'hint');
        else if (code === 'no-speech') setBubble(t('play.tryAgain'), 'info');
        else setBubble(t('play.tryAgain'), 'info');
      },
      onEnd: () => {
        S.listening = false;
        el.btnMic.classList.remove('listening');
        if (avatar && !avatar.isMoving && S.phase !== PHASE.MEET) avatar.play('idle');
      },
    });
    if (!recog) { setBubble(t('play.micUnsupported'), 'hint'); return; }
    try {
      recog.start();
      // 시작하자마자 듣고 있음 안내 (브라우저가 onstart 를 늦게 보내는 경우에도 화면이 멈추지 않음)
      S.listening = true;
      el.btnMic.classList.add('listening');
      setBubble(t('play.listening'), 'info');
      if (avatar) avatar.play('listen');
    } catch (_) {}
  }

  // ---------- 명령 해석 ----------
  function handleUtterance(alts, source = 'key') {
    if (S.phase !== PHASE.ASK && S.phase !== PHASE.MEET) return;
    if (S.phase === PHASE.MEET) leaveMeet();
    const target = ANIMAL_MAP[S.targetId];
    const list = Array.isArray(alts) ? alts : [alts];
    const raw = String(list[0] || '').trim();
    if (!raw && source === 'key') return;
    stopSpeak();
    S.attempts += 1;
    const m = matchAnimal(list, S.lang);
    if (m.animal && m.animal.id === target.id) {
      beginWalk(target, source, raw);
      return;
    }
    // ---- 실패: 절대 혼내지 않아요! ----
    store.recordFail(target.id);
    S.failCount += 1;
    sfx.sfxSoft();
    if (m.animal && m.animal.id !== target.id) {
      const other = loc(m.animal, S.lang, 'name');
      setBubble(t('play.otherAnimal', { other, name: loc(target, S.lang, 'name') }), 'hint');
    } else if (m.genericBird) {
      setBubble(t('play.genericBird'), 'hint');
    } else {
      setBubble(`${t('play.tryAgain')} “${L('phrase', target)}”`, 'hint');
    }
    updateMissionUi();
    speakSafe(L('phrase', target), S.lang, { tag: 'retry' });
    if (S.failCount >= 2) showRescue();
  }

  function showRescue() {
    el.rescueTitle.textContent = t('play.rescueTitle');
    el.rescueSub.textContent = t('play.rescueSub');
    const choices = rescueChoices(S.targetId);
    el.rescueChips.innerHTML = choices.map((a) => `
      <button type="button" class="chip" data-animal="${a.id}" style="--c:${a.color};--a:${a.accent}">
        <span class="chip-emoji">${a.emoji}</span>
        <span class="chip-name">${esc(loc(a, S.lang, 'name'))}</span>
      </button>`).join('');
    el.rescueChips.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => onChipPick(b.dataset.animal)));
    el.rescueBox.classList.remove('hidden');
    speakSafe(t('play.rescueTitle'), S.lang, { tag: 'rescue' });
  }

  function onChipPick(id) {
    if (S.phase !== PHASE.ASK && S.phase !== PHASE.MEET) return;
    const target = ANIMAL_MAP[S.targetId];
    if (id === target.id) {
      sfx.sfxPop();
      beginWalk(target, 'rescue', '');
    } else {
      const other = ANIMAL_MAP[id];
      setBubble(t('play.whichOne', { other: loc(other, S.lang, 'name') }), 'hint');
      sfx.sfxSoft();
    }
  }
  function onTileClick(id) { if (S.phase === PHASE.ASK || S.phase === PHASE.MEET) onChipPick(id); }

  // ---------- 3단계: 아바타가 실제 좌표로 걸어가 → 앞에서 [👆 클릭하세요] → 발견 ----------
  function beginWalk(animal, source, raw) {
    S.phase = PHASE.WALK; S.src = source; S.rawText = raw || '';
    el.rescueBox.classList.add('hidden');
    setClickHere(false);
    setControlsEnabled(false);
    setBubble(t('play.walking'), 'info');
    updateNav();
    if (source === 'rescue') S.attempts = Math.max(S.attempts, 2);
    if (source !== 'rescue') sfx.sfxCorrect();
    if (S.use2d && board) {
      board.walkTo(animal).then(() => { if (!cleaned) enterMeet(); });
      return;
    }
    if (!forest || !avatar) { enterMeet(); return; }
    const from = { x: avatar.position.x, z: avatar.position.z };
    const stand = standPointFor(animal, from);
    const points = pathAroundPond(from, stand, 0.9).map((p) => ({ x: p.x, y: 0, z: p.z }));
    const speed = S.slow ? 3.8 : 4.6;
    avatar.walkPath(points, {
      speed,
      onArrive: () => {
        if (cleaned) return;
        avatar.faceTo(animal.spot.x, animal.spot.z);
        enterMeet();
      },
    });
  }

  function discover() {
    // 실제로 동물 앞에 도착해서 [👆 클릭하세요]를 눌렀을 때만 발견! (걸어가는 중·동물이 안 보이는 먼 거리에서는 발견되지 않아요)
    if (S.phase !== PHASE.MEET) return;
    const animal = ANIMAL_MAP[S.targetId];
    if (!animal) return;
    let near = false;
    if (S.use2d && board) {
      const av = board.avatarPos ? board.avatarPos() : null;
      near = !!av && Math.hypot(av.x - animal.spot.x, av.z - animal.spot.z) < 4.2;
    } else if (avatar) {
      const stand = standPointFor(animal, { x: avatar.position.x, z: avatar.position.z });
      near = Math.hypot(avatar.position.x - stand.x, avatar.position.z - stand.z) < 4.0;
    }
    if (!near) { leaveMeet(); return; }
    S.phase = PHASE.FOUND;
    setClickHere(false);
    setMissionOpen(false);
    el.rescueBox.classList.add('hidden');
    setControlsEnabled(false);
    try { if (recog && recog.abort) recog.abort(); } catch (_) {}
    S.listening = false; el.btnMic.classList.remove('listening');
    const tries = Math.max(1, S.attempts || 1);
    const source = S.src || 'walk';
    // 별: 한 번에 말해서 찾으면 3개 · 두 번째에 맞히면 2개 · 그림 칩 구제/직접 걸어가기는 1~2개
    let stars = 1;
    if (source === 'voice' || source === 'key') stars = tries <= 1 ? 3 : tries === 2 ? 2 : 1;
    else if (source === 'walk') stars = 2;
    store.recordFind({ animalId: animal.id, lang: S.lang, source, text: S.rawText, tries, stars });
    sfx.sfxFanfare();
    setTimeout(() => { if (!cleaned) sfx.sfxSparkle(); }, 220);
    if (forest) {
      forest.setTarget(null);
      forest.setFound(animal.id, true);
      forest.celebrate(animal.id);
    }
    if (avatar) avatar.play('celebrate');
    if (board) board.markFound(animal.id);
    updateHud();
    updateNav();
    setBubble('');
    renderFoundCard(animal, source, stars);
    const echo = loc(animal, S.lang, 'echo');
    speakSafe(echo, S.lang, { tag: 'echo' });
  }

  function renderFoundCard(animal, source, stars = 3) {
    const starStr = '⭐'.repeat(Math.max(1, Math.min(3, stars))) + '☆'.repeat(3 - Math.max(1, Math.min(3, stars)));
    const otherLang = S.lang === 'ko' ? 'en' : 'ko';
    const allFound = store.isAllFound(ANIMALS);
    const echo = loc(animal, S.lang, 'echo');
    const echoOther = loc(animal, otherLang, 'echo');
    const name = loc(animal, S.lang, 'name');
    const nameOther = loc(animal, otherLang, 'name');
    const desc = loc(animal, S.lang, 'desc');
    el.foundCard.innerHTML = `
      <div class="fc-inner" style="--c:${animal.color};--a:${animal.accent}">
        <button type="button" class="fc-x" id="fc-x" aria-label="${esc(t('common.close'))}">${ICON_X}</button>
        <div class="fc-emoji" aria-hidden="true">${animal.emoji}</div>
        <div class="fc-kicker">🎉 ${esc(t('play.foundTitle'))} <span class="fc-stars" aria-label="${esc(t('dex.starsAria', { n: stars }))}">${starStr}</span></div>
        <h2 class="fc-name">${esc(name)} <small>${esc(nameOther)}</small></h2>
        <p class="fc-desc">${esc(desc)}</p>
        <div class="fc-echo">
          <div class="fc-echo-label">🔊 ${esc(t('play.echoTitle'))}</div>
          <div class="fc-echo-main">${esc(echo)}</div>
          <div class="fc-echo-row">
            <button type="button" class="fc-say" data-say="primary">🔊 ${esc(t('play.listenAgain'))}</button>
            <button type="button" class="fc-say" data-say="other">🔊 ${esc(t('play.echoOther'))}: <b>${esc(echoOther)}</b></button>
          </div>
        </div>
        <div class="fc-actions">
          <button type="button" class="btn btn-hero btn-xl" id="fc-next">${esc(allFound ? t('play.nextComplete') : t('play.next'))}</button>
          <a class="btn btn-white" href="#/dex">📖 ${esc(t('nav.dex').replace('📖 ', ''))}</a>
        </div>
        <div class="fc-note">${esc(t('play.discovered'))}${source === 'rescue' ? ' · 🖼️ ' + esc(t('play.pickChip').replace('🖼️ ', '')) : ''}${source === 'walk' ? ' · 🚶 ' + esc(t('hist.modeWalk').replace('🚶 ', '')) : ''}</div>
      </div>`;
    el.foundCard.classList.remove('hidden');
    el.foundCard.querySelector('#fc-next')?.addEventListener('click', () => { if (!cleaned) startRound(); });
    el.foundCard.querySelector('#fc-x')?.addEventListener('click', () => {
      el.foundCard.classList.add('hidden');
      if (allFound) startRound(); // 16/16 완성 — 16번째 카드를 닫으면 바로 완주 축하 팝업
    });
    el.foundCard.querySelectorAll('.fc-say').forEach((b) => b.addEventListener('click', () => {
      sfx.sfxTap();
      if (b.dataset.say === 'primary') speakSafe(echo, S.lang, { tag: 'echo-again' });
      else speakSafe(echoOther, otherLang, { tag: 'echo-other', rate: S.slow ? 0.8 : 1.0 });
    }));
  }

  // ---------- 언어 · 천천히 토글 ----------
  function setLearningLang(lang) {
    const v = store.setLearningLang(lang);
    if (v === S.lang) return;
    S.lang = v;
    stopSpeak();
    updateLangUi();
    updateMissionUi();
    updateNav();
    if (board) board.refreshNames();
    if (!el.rescueBox.classList.contains('hidden')) {
      el.rescueChips.querySelectorAll('.chip').forEach((b) => {
        const a = ANIMAL_MAP[b.dataset.animal]; if (a) b.querySelector('.chip-name').textContent = loc(a, S.lang, 'name');
      });
    }
    if (S.phase === PHASE.FOUND && S.targetId) {
      renderFoundCard(ANIMAL_MAP[S.targetId], S.src || 'walk', S.lastStars || 3);
      speakSafe(L('echo'), S.lang, { tag: 'echo-lang' });
    } else if (S.phase === PHASE.ASK || S.phase === PHASE.MEET) {
      speakSafe(L('phrase'), S.lang, { tag: 'mission-lang' });
    }
    toast(S.lang === 'en' ? t('toast.learnEn') : t('toast.learnKo'), 1600);
  }
  function toggleSlow() {
    S.slow = store.setSlowMode(!S.slow);
    updateSlowUi();
    sfx.sfxTap();
    toast(S.slow ? t('play.slowOn') : t('play.slowOff'), 1500);
  }

  // ---------- 이벤트 연결 ----------
  el.navBadge.addEventListener('click', () => { sfx.sfxTap(); setMissionOpen(el.missionCard.classList.contains('hidden')); });
  el.btnListen.addEventListener('click', onListen);
  el.btnMic.addEventListener('click', onMic);
  el.clickHere.addEventListener('click', () => { sfx.sfxTap(); discover(); });
  el.btnSend.addEventListener('click', () => {
    const v = el.cmdInput.value.trim(); el.cmdInput.value = '';
    if (v) handleUtterance([v], 'key');
  });
  el.cmdInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); el.btnSend.click(); } });
  el.btnChips.addEventListener('click', () => {
    if (S.phase !== PHASE.ASK && S.phase !== PHASE.MEET) return;
    sfx.sfxTap();
    if (el.rescueBox.classList.contains('hidden')) showRescue(); else el.rescueBox.classList.add('hidden');
  });
  // 음성 모드에서도 자판 입력 대안을 열 수 있게 (접근성·마이크 안 되는 환경)
  const submitAlt = () => {
    const v = (el.cmdInputAlt && el.cmdInputAlt.value || '').trim();
    if (!v) { try { el.cmdInputAlt.focus(); } catch (_) {} return; }
    el.cmdInputAlt.value = '';
    handleUtterance([v], 'key');
  };
  el.voiceAltToggle?.addEventListener('click', () => {
    sfx.sfxTap();
    const open = el.voiceAltRow.classList.toggle('hidden') === false;
    el.voiceAltToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) setTimeout(() => { try { el.cmdInputAlt.focus(); } catch (_) {} }, 50);
  });
  el.btnSendAlt?.addEventListener('click', submitAlt);
  el.cmdInputAlt?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitAlt(); } });

  // ---------- 데스크톱·모바일 D패드 (누르고 있으면 계속 이동 · 톡 누르면 한 걸음) ----------
  const KDIR = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };
  let padHold = null;
  function releasePad() { inputDir.active = false; inputDir.x = 0; inputDir.y = 0; padHold = null; root.querySelectorAll('.kp-btn.active').forEach((b) => b.classList.remove('active')); }
  root.querySelectorAll('.kp-btn').forEach((btn) => {
    const dir = btn.dataset.kdir;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (S.phase === PHASE.FOUND || S.phase === PHASE.DONE) return;
      if (S.use2d) return;
      const v = KDIR[dir]; if (!v) return;
      if (avatar && avatar.isMoving) avatar.cancelWalk();
      if (S.phase === PHASE.WALK) { S.phase = PHASE.ASK; setClickHere(false); updateNav(); }
      inputDir.x = v[0]; inputDir.y = v[1]; inputDir.active = true;
      padHold = { dir, t: performance.now() };
      btn.classList.add('active');
      try { btn.setPointerCapture(e.pointerId); } catch (_) {}
    });
    const end = () => { btn.classList.remove('active'); if (padHold && padHold.dir === dir) releasePad(); };
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('pointerleave', () => { if (padHold && padHold.dir === dir) releasePad(); });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });
  if (S.use2d) root.querySelector('.play-page')?.classList.add('is-2d');
  root.querySelectorAll('.ll-btn').forEach((b) => b.addEventListener('click', () => setLearningLang(b.dataset.learn)));
  el.slowToggle.addEventListener('click', toggleSlow);

  // ---------- 오른쪽 시선 회전 필(◀ 🔄 ▶) — 톡(≈30°) · 꾹(연속) · 🔄 정면 복귀 (20261221-ctrl1) ----------
  const ROT_SPEED = 2.1, ROT_TAP_STEP = 0.52;
  let rotHold = null;
  const camCtl = root.querySelector('#pg-camctl');
  function camObj() { return forest ? forest.cam : null; }
  function camYawAdd(d) { const c = camObj(); if (c) c.yaw += d; }
  function endRotHold(e) {
    if (!rotHold) return;
    if (e && e.pointerId != null && rotHold.id != null && e.pointerId !== rotHold.id) return;
    const { btn, applied, dir } = rotHold;
    rotHold = null; btn.classList.remove('active');
    if (applied < ROT_TAP_STEP) camYawAdd(dir * (ROT_TAP_STEP - applied));
  }
  camCtl?.querySelectorAll('.cam-btn').forEach((btn) => {
    const kind = btn.dataset.cam;
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    if (kind === 'reset') {
      btn.addEventListener('click', (e) => {
        e.preventDefault(); try { btn.blur(); } catch (_) {}
        camYawAdd(-(camObj() ? camObj().yaw || 0 : 0));
      });
      return;
    }
    const dir = kind === 'left' ? 1 : -1; // ◀ = 시점 왼쪽 · ▶ = 시점 오른쪽
    btn.addEventListener('pointerdown', (e) => {
      if (e.button != null && e.button > 0) return;
      e.preventDefault();
      try { btn.setPointerCapture && btn.setPointerCapture(e.pointerId); } catch (_) {}
      if (rotHold && rotHold.btn) rotHold.btn.classList.remove('active');
      rotHold = { dir, id: e.pointerId, btn, applied: 0 };
      btn.classList.add('active');
    });
    btn.addEventListener('pointerup', endRotHold);
    btn.addEventListener('pointercancel', endRotHold);
    btn.addEventListener('lostpointercapture', endRotHold);
  });

  // 공통 2모드 토글 [🎤 말로 움직이기 | ⌨️ 자판으로 움직이기]
  const modeToggle = mountModeToggle(el.vmodeHost, {
    voiceLabel: t('play.labelVoice'), keyLabel: t('play.labelKey'),
    onChange: (m) => { if (m === 'key') setTimeout(() => { try { el.cmdInput.focus(); } catch (_) {} }, 60); },
  });
  cleanups.push(() => { try { modeToggle && modeToggle.apply && null; } catch (_) {} });
  applyCompactLabels();

  // 플레이 시간 누적 (5초마다 저장)
  const playTimer = setInterval(() => {
    if (cleaned) return;
    if (document.visibilityState === 'hidden') return;
    S.playMsAcc += 5000;
    if (S.playMsAcc >= 5000) { try { store.addPlayMs(S.playMsAcc); } catch (_) {} S.playMsAcc = 0; }
  }, 5000);
  cleanups.push(() => { clearInterval(playTimer); if (S.playMsAcc > 0) { try { store.addPlayMs(S.playMsAcc); } catch (_) {} S.playMsAcc = 0; } });

  // ---------- 시작 ----------
  bindHeader(root, { rerender });
  updateSlowUi();
  updateLangUi();
  updateHud();

  if (S.use2d) {
    mount2DBoard();
  } else {
    const ok = setup3D();
    if (!ok) {
      return () => { cleaned = true; };
    }
  }

  startRound();

  // QA · 디버그 훅
  window.__ahPlay = {
    state: () => ({
      targetId: S.targetId, phase: S.phase, failCount: S.failCount, attempts: S.attempts,
      lang: S.lang, slow: S.slow, round: S.round, use2d: S.use2d,
      review: !!S.review, completeOpen: completeModalOpen,
      completeCard: !el.completeCard.classList.contains('hidden'),
      foundCount: store.getFoundCount(),
      rescueOpen: !el.rescueBox.classList.contains('hidden'),
      foundOpen: !el.foundCard.classList.contains('hidden'),
      clickHere: !el.clickHere.classList.contains('hidden'),
      missionOpen: !el.missionCard.classList.contains('hidden'),
      listening: S.listening, mode: getControlMode(),
    }),
    avatar: () => (avatar ? { x: +avatar.position.x.toFixed(2), y: +avatar.position.y.toFixed(2), z: +avatar.position.z.toFixed(2), anim: avatar.animName, moving: avatar.isMoving } : null),
    forest: () => forest,
    stage: () => stage, THREE,
    terrainAt: (x, z) => (forest && forest.terrainAt ? forest.terrainAt(x, z) : 0),
    cameraInfo: () => (forest && forest.cameraInfo ? forest.cameraInfo() : null),
    setYaw: (y) => { if (forest && forest.cam) forest.cam.yaw = Number(y) || 0; },
    teleport: (x, z) => { if (avatar) { avatar.cancelWalk(); avatar.position.set(x, 0, z); } },
    navText: () => el.navText.textContent,
    boardTiles: () => [...root.querySelectorAll('.tile2d')].map((b) => ({ id: b.dataset.animal, target: b.classList.contains('target'), found: b.classList.contains('found'), left: b.style.left, top: b.style.top })),
    avatar2d: () => { const a = root.querySelector('#b2d-avatar'); return a ? { left: a.style.left, top: a.style.top } : null; },
    send: (text) => handleUtterance([text], 'key'),
    mic: (text) => handleUtterance(Array.isArray(text) ? text : [text], 'voice'),
    listen: () => onListen(),
    next: () => startRound(),
    retry: () => startRetry(),
    review: () => startReview(),
    clickDiscover: () => discover(),
    pickChip: (id) => onChipPick(id),
    chips: () => [...root.querySelectorAll('#rescue-chips .chip')].map((b) => b.dataset.animal),
    setLang: (l) => setLearningLang(l),
    toggleSlow: () => toggleSlow(),
    store,
  };

  return () => {
    cleaned = true;
    pressed.clear();
    try { stopSpeak(); } catch (_) {}
    try { if (recog) recog.abort && recog.abort(); } catch (_) {}
    if (window.__ahPlay) { try { delete window.__ahPlay; } catch (_) { window.__ahPlay = null; } }
    cleanups.forEach((fn) => { try { fn(); } catch (_) {} });
  };
}
