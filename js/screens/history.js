// 🐾 AI 동물 헌터 3D — 📊 학습 이력 (오늘 말한 문장 · 모은 동물 · 자주 헷갈린 동물 · 누적 놀이 시간 · 기록 초기화)
import { t, esc } from '../core/i18n.js?v=20261221-ctrl4';
import { header, bindHeader, footer } from './common.js?v=20261221-ctrl4';
import { openModal, closeModal, toast, ICON_X } from '../core/ui.js?v=20261221-ctrl4';
import * as sfx from '../core/sfx.js?v=20261221-ctrl4';
import * as store from '../core/store.js?v=20261221-ctrl4';
import { ANIMAL_MAP, TOTAL_ANIMALS } from '../data/animals.js?v=20261221-ctrl4';

function fmtDur(ms) {
  const s = Math.max(0, Math.round((ms || 0) / 1000));
  const m = Math.floor(s / 60); const r = s % 60;
  if (m >= 60) return `${Math.floor(m / 60)}h ${m % 60}m`;
  return m > 0 ? `${m}${t('common.min')} ${r}${t('common.sec')}` : `${r}${t('common.sec')}`;
}
function fmtClock(iso) {
  try {
    const d = new Date(iso);
    return `${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch (_) { return '—'; }
}

export function mountHistory(root, { rerender } = {}) {
  const rec = store.loadRecords();
  const sm = store.summary(rec);
  const lang = store.getLearningLang();
  const nameOf = (a) => (lang === 'en' ? a.en.name : a.ko.name);

  const confusedHtml = sm.confusedTop.length
    ? sm.confusedTop.map((c) => `
        <div class="conf-row">
          <span class="conf-emoji" style="background:${c.animal.accent}">${c.animal.emoji}</span>
          <div class="conf-body"><b>${esc(c.animal.ko.name)} <small>${esc(c.animal.en.name)}</small></b>
            <span class="conf-bar"><i style="width:${Math.min(100, c.count * 25)}%"></i></span></div>
          <span class="conf-count">${esc(t('hist.timesN', { n: c.count }))}</span>
        </div>`).join('')
    : `<div class="conf-empty">🎉 ${esc(t('hist.confusedNone'))}</div>`;

  const recentRows = sm.recent.length
    ? sm.recent.slice(0, 20).map((g) => {
        const a = ANIMAL_MAP[g.animalId];
        const modeCls = g.source === 'rescue' ? 'rescue' : g.source === 'voice' ? 'voice' : g.source === 'walk' ? 'walk' : 'key';
        const modeTxt = t(g.source === 'rescue' ? 'hist.modeRescue' : g.source === 'voice' ? 'hist.modeVoice' : g.source === 'walk' ? 'hist.modeWalk' : 'hist.modeKey');
        return `<tr>
          <td class="hr-time">${esc(fmtClock(g.ts))}</td>
          <td class="hr-animal">${a ? `${a.emoji} ${esc(a.ko.name)} <small>${esc(a.en.name)}</small>` : esc(g.animalId)}</td>
          <td><span class="hr-lang">${g.lang === 'en' ? '🇺🇸 English' : '🇰🇷 한국어'}</span></td>
          <td><span class="hr-mode ${modeCls}">${esc(modeTxt)}</span></td>
          <td class="hr-text">${esc(g.text || '—')}</td>
        </tr>`;
      }).join('')
    : `<tr><td colspan="5" class="hr-empty">${esc(t('hist.recentEmpty'))}</td></tr>`;

  const maxDaily = Math.max(1, ...sm.daily7.map((d) => d.sentences || 0));
  const dailyHtml = sm.daily7.map((d) => `
    <div class="day-col" title="${d.key}">
      <div class="day-bar"><i style="height:${Math.round(((d.sentences || 0) / maxDaily) * 100)}%"></i></div>
      <b>${d.sentences || 0}</b>
      <span>${d.key.slice(5).replace('-', '.')}</span>
    </div>`).join('');

  root.innerHTML = `
  <div class="page notranslate" translate="no">
    ${header('history')}
    <main class="page-main">
      <section class="page-head">
        <div>
          <h1>${esc(t('hist.title'))}</h1>
          <p>${esc(t('hist.sub'))}</p>
        </div>
        <div class="row">
          <a class="btn btn-hero" href="#/play">🌲 ${esc(t('nav.play').replace('🌲 ', ''))}</a>
          <button type="button" class="btn btn-white" id="hist-reset-btn">${esc(t('hist.reset'))}</button>
        </div>
      </section>

      <section class="stat-grid">
        <div class="stat-card s1"><span>${esc(t('hist.todaySentences'))}</span><b id="st-today">${sm.todaySentences}</b><small>${esc(t('hist.totalSentences'))} ${sm.totalSentences}</small></div>
        <div class="stat-card s2"><span>${esc(t('hist.foundCount'))}</span><b id="st-found">${sm.foundCount} / ${sm.totalAnimals}</b><small>${esc(t('dex.progress', { f: sm.foundCount, t: TOTAL_ANIMALS }))}</small></div>
        <div class="stat-card s3"><span>${esc(t('hist.playTime'))}</span><b id="st-time">${esc(fmtDur(sm.playMs))}</b><small>🎤 ${sm.voice} · ⌨️ ${sm.typed} · 🖼️ ${sm.rescues}</small></div>
        <div class="stat-card s4"><span>${esc(t('hist.confusedTitle'))}</span><b>${sm.confusedTop.length}</b><small>${esc(t('hist.confusedSub'))}</small></div>
      </section>

      <div class="hist-cols">
        <section class="panel">
          <h2>🐾 ${esc(t('hist.confusedTitle'))}</h2>
          <p class="panel-sub">${esc(t('hist.confusedSub'))}</p>
          <div class="conf-list">${confusedHtml}</div>
        </section>
        <section class="panel">
          <h2>📅 ${esc(t('hist.dailyTitle'))}</h2>
          <p class="panel-sub">${esc(t('hist.colText'))} (${esc(lang === 'en' ? 'English' : '한국어')})</p>
          <div class="day-chart">${dailyHtml}</div>
        </section>
      </div>

      <section class="panel">
        <h2>🕒 ${esc(t('hist.recent'))}</h2>
        <div class="table-wrap">
          <table class="hist-table">
            <thead><tr>
              <th>${esc(t('hist.colTime'))}</th><th>${esc(t('hist.colAnimal'))}</th><th>${esc(t('hist.colLang'))}</th><th>${esc(t('hist.colMode'))}</th><th>${esc(t('hist.colText'))}</th>
            </tr></thead>
            <tbody>${recentRows}</tbody>
          </table>
        </div>
      </section>
      <p class="dex-legend">💡 ${esc(t('hist.sub'))}</p>
    </main>
    ${footer()}
  </div>`;

  bindHeader(root, { rerender });

  root.querySelector('#hist-reset-btn')?.addEventListener('click', () => {
    sfx.sfxTap();
    openModal(`
      <button class="x" data-close aria-label="${esc(t('common.close'))}">${ICON_X}</button>
      <h3>🗑️ ${esc(t('hist.resetTitle'))}</h3>
      <p style="margin-top:8px">${esc(t('hist.resetBody'))}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
        <button type="button" class="btn btn-red" id="reset-yes">${esc(t('hist.resetYes'))}</button>
        <button type="button" class="btn btn-white" data-close>${esc(t('common.cancel'))}</button>
      </div>`);
    document.querySelector('#reset-yes')?.addEventListener('click', () => {
      store.resetAll();
      closeModal();
      toast(t('hist.resetDone'), 1800);
      if (rerender) rerender();
    });
  });

  return () => {};
}

export { fmtDur };
