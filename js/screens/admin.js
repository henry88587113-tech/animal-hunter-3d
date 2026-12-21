// 🐾 AI 동물 헌터 3D — ⚙️ 전용 관리자 · 선생님 미리보기 (샘플 데이터 배지 + 실제 기록 전환 + 엑셀 .xlsx 내보내기)
import { t, esc } from '../core/i18n.js?v=20261221-ctrl2';
import { header, bindHeader, footer } from './common.js?v=20261221-ctrl2';
import { openModal, closeModal, toast, ICON_X } from '../core/ui.js?v=20261221-ctrl2';
import * as sfx from '../core/sfx.js?v=20261221-ctrl2';
import * as store from '../core/store.js?v=20261221-ctrl2';
import { exportLearningReport } from '../core/excel.js?v=20261221-ctrl2';
import { ANIMAL_MAP, ZONES, TOTAL_ANIMALS } from '../data/animals.js?v=20261221-ctrl2';

function fmtDur(ms) {
  const s = Math.max(0, Math.round((ms || 0) / 1000));
  const m = Math.floor(s / 60); const r = s % 60;
  return m > 0 ? `${m}분 ${r}초` : `${r}초`;
}
function fmtTs(iso) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch (_) { return '—'; }
}
function srcLabel(s) {
  return s === 'rescue' ? t('hist.modeRescue') : s === 'voice' ? t('hist.modeVoice') : s === 'walk' ? t('hist.modeWalk') : t('hist.modeKey');
}

export function mountAdmin(root, { rerender } = {}) {
  let includeSample = true;

  root.innerHTML = `
  <div class="page notranslate" translate="no">
    ${header('admin')}
    <main class="page-main" id="admin-main"></main>
    ${footer()}
  </div>`;
  const main = root.querySelector('#admin-main');

  function draw() {
    const rec = store.loadRecords();
    const sm = store.summary(rec);
    const device = store.deviceLearnerRow(rec);
    const samples = store.sampleLearners();
    const learners = includeSample ? [...samples, device] : [device];
    const animals = store.animalBreakdown({ includeSample, records: rec });

    const totalFound = learners.reduce((n, l) => n + Object.keys(l.found || {}).length, 0);
    const totalSent = learners.reduce((n, l) => n + (l.sentences || 0), 0);
    const totalPlay = learners.reduce((n, l) => n + (l.playMs || 0), 0);

    const learnerRows = learners.map((l) => {
      const confusedN = Object.values(l.confused || {}).reduce((a, b) => a + Number(b || 0), 0);
      const top = Object.entries(l.confused || {}).sort((a, b) => b[1] - a[1]).slice(0, 2)
        .map(([id, n]) => `${ANIMAL_MAP[id] ? ANIMAL_MAP[id].emoji : ''} ${n}`).join(' ');
      return `<tr class="${l.demo ? 'is-demo' : 'is-real'}">
        <td><b>${esc(l.name)}</b></td>
        <td><span class="tag ${l.demo ? 'tag-sample' : 'tag-real'}">${esc(l.demo ? t('admin.sampleLearner') : t('admin.realLearner'))}</span></td>
        <td>${Object.keys(l.found || {}).length} / ${TOTAL_ANIMALS}</td>
        <td>${l.sentences || 0}</td>
        <td>${esc(fmtDur(l.playMs))}</td>
        <td>${confusedN}${top ? ` <small>(${esc(top)})</small>` : ''}</td>
        <td>${esc(fmtTs(l.lastAt))}</td>
      </tr>`;
    }).join('');

    const animalRows = animals.map((a) => `
      <tr class="${a.realFound || a.realConfused ? 'has-real' : (a.sampleFound ? 'only-sample' : '')}">
        <td><span class="at-emoji" style="background:${ANIMAL_MAP[a.id].accent}">${a.emoji}</span> <b>${esc(a.nameKo)}</b> <small>${esc(a.nameEn)}</small></td>
        <td>${ZONES[a.zone].emoji} ${esc(t('dex.zone.' + a.zone))}</td>
        <td><b>${a.realFound}</b></td>
        <td>${a.realConfused ? `<span class="warn-num">${a.realConfused}</span>` : 0}</td>
        ${includeSample ? `<td class="sample-col">${a.sampleFound}</td>` : ''}
        <td>${esc(fmtTs(a.realLastAt))}</td>
      </tr>`).join('');

    const logRows = [];
    learners.forEach((l) => {
      (l.log || []).slice(0, 8).forEach((g) => {
        const a = ANIMAL_MAP[g.animalId];
        logRows.push(`<tr class="${l.demo ? 'is-demo' : 'is-real'}">
          <td>${esc(fmtTs(g.ts))}</td>
          <td>${esc(l.name)}</td>
          <td>${a ? `${a.emoji} ${esc(a.ko.name)}` : esc(g.animalId)}</td>
          <td>${g.lang === 'en' ? '🇺🇸' : '🇰🇷'} ${g.lang === 'en' ? 'English' : '한국어'}</td>
          <td>${esc(srcLabel(g.source))}</td>
          <td class="adm-text">${esc(g.text || '—')}</td>
        </tr>`);
      });
    });
    const logHtml = logRows.length ? logRows.join('') : `<tr><td colspan="6" class="hr-empty">${esc(t('admin.noData'))}</td></tr>`;

    main.innerHTML = `
      <section class="page-head">
        <div>
          <h1>${esc(t('admin.title'))}</h1>
          <p>${esc(t('admin.sub'))}</p>
        </div>
        <div class="row admin-actions">
          <div class="seg" role="group" aria-label="data mode">
            <button type="button" class="seg-btn ${includeSample ? 'on' : ''}" id="adm-sample" aria-pressed="${includeSample}">🧪 ${esc(t('admin.toggleSample'))}</button>
            <button type="button" class="seg-btn ${!includeSample ? 'on' : ''}" id="adm-real" aria-pressed="${!includeSample}">✅ ${esc(t('admin.toggleReal'))}</button>
          </div>
          <button type="button" class="btn btn-hero" id="adm-export">${esc(t('admin.export'))}</button>
        </div>
      </section>

      <div class="adm-badge ${includeSample ? 'sample' : 'real'}" id="adm-badge">${includeSample ? '🧪 ' + esc(t('admin.sampleBadge')) : '✅ ' + esc(t('admin.realBadge'))}</div>
      ${includeSample ? `<p class="adm-note">${esc(t('admin.sampleNote'))}</p>` : ''}

      <section class="stat-grid">
        <div class="stat-card s1"><span>${esc(t('admin.totalLearners'))}</span><b>${learners.length}</b><small>${includeSample ? esc(t('admin.sampleLearner')) + ' ' + samples.length + ' + ' + esc(t('admin.realLearner')) + ' 1' : esc(t('admin.realLearner'))}</small></div>
        <div class="stat-card s2"><span>${esc(t('admin.totalFound'))}</span><b>${totalFound}</b><small>/ ${learners.length * TOTAL_ANIMALS}</small></div>
        <div class="stat-card s3"><span>${esc(t('admin.totalSentences'))}</span><b>${totalSent}</b><small>${esc(t('admin.deviceRecord'))}: ${sm.totalSentences}</small></div>
        <div class="stat-card s4"><span>${esc(t('admin.totalPlay'))}</span><b>${esc(fmtDur(totalPlay))}</b><small>${esc(t('admin.deviceRecord'))}: ${esc(fmtDur(sm.playMs))}</small></div>
      </section>

      <section class="panel">
        <h2>👩‍🏫 ${esc(t('admin.learners'))}</h2>
        <div class="table-wrap">
          <table class="adm-table">
            <thead><tr>
              <th>${esc(t('admin.colName'))}</th><th>${esc(t('admin.colType'))}</th><th>${esc(t('admin.colFound'))}</th><th>${esc(t('admin.colSentences'))}</th><th>${esc(t('admin.colPlay'))}</th><th>${esc(t('admin.colConfused'))}</th><th>${esc(t('admin.colLast'))}</th>
            </tr></thead>
            <tbody>${learnerRows}</tbody>
          </table>
        </div>
      </section>

      <section class="panel">
        <h2>🐾 ${esc(t('admin.animalTable'))}</h2>
        <div class="table-wrap">
          <table class="adm-table">
            <thead><tr>
              <th>${esc(t('admin.colAnimal'))}</th><th>${esc(t('admin.colZone'))}</th><th>${esc(t('admin.colFoundN'))}</th><th>${esc(t('admin.colWrongN'))}</th>
              ${includeSample ? `<th class="sample-col">${esc(t('admin.sampleLearner'))}</th>` : ''}
              <th>${esc(t('admin.colLast'))}</th>
            </tr></thead>
            <tbody>${animalRows}</tbody>
          </table>
        </div>
      </section>

      <section class="panel">
        <h2>🕒 ${esc(t('admin.logTable'))}</h2>
        <div class="table-wrap">
          <table class="adm-table">
            <thead><tr>
              <th>${esc(t('hist.colTime'))}</th><th>${esc(t('admin.colName'))}</th><th>${esc(t('admin.colAnimal'))}</th><th>${esc(t('hist.colLang'))}</th><th>${esc(t('hist.colMode'))}</th><th>${esc(t('hist.colText'))}</th>
            </tr></thead>
            <tbody>${logHtml}</tbody>
          </table>
        </div>
      </section>

      <div class="row" style="margin-top:14px">
        <button type="button" class="btn btn-white" id="adm-reset">${esc(t('admin.reset'))}</button>
        <button type="button" class="btn btn-hero" id="adm-export2">${esc(t('admin.export'))}</button>
      </div>`;

    main.querySelector('#adm-sample')?.addEventListener('click', () => { sfx.sfxTap(); includeSample = true; draw(); });
    main.querySelector('#adm-real')?.addEventListener('click', () => { sfx.sfxTap(); includeSample = false; draw(); });
    main.querySelectorAll('#adm-export, #adm-export2').forEach((b) => b.addEventListener('click', doExport));
    main.querySelector('#adm-reset')?.addEventListener('click', () => {
      sfx.sfxTap();
      openModal(`
        <button class="x" data-close aria-label="${esc(t('common.close'))}">${ICON_X}</button>
        <h3>🗑️ ${esc(t('hist.resetTitle'))}</h3>
        <p style="margin-top:8px">${esc(t('hist.resetBody'))}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
          <button type="button" class="btn btn-red" id="adm-reset-yes">${esc(t('hist.resetYes'))}</button>
          <button type="button" class="btn btn-white" data-close>${esc(t('common.cancel'))}</button>
        </div>`);
      document.querySelector('#adm-reset-yes')?.addEventListener('click', () => {
        store.resetAll(); closeModal(); toast(t('hist.resetDone'), 1800); draw();
      });
    });
  }

  function doExport() {
    sfx.sfxTap();
    try {
      const rec = store.loadRecords();
      const res = exportLearningReport({ includeSample, records: rec });
      toast(`📊 ${t('admin.exported')} (${res.sheets.length} sheets)`, 2400);
      window.__ahLastExport = { ok: true, ...res, ts: Date.now(), includeSample };
    } catch (e) {
      console.warn('[excel]', e);
      toast(t('admin.exportFail'), 2600);
      window.__ahLastExport = { ok: false, error: String(e && e.message), ts: Date.now() };
    }
  }

  bindHeader(root, { rerender });
  draw();

  window.__ahAdmin = {
    get includeSample() { return includeSample; },
    setSample(on) { includeSample = !!on; draw(); },
    export: () => { doExport(); return window.__ahLastExport; },
  };

  return () => { try { delete window.__ahAdmin; } catch (_) { window.__ahAdmin = null; } };
}
