// 🐾 AI 동물 헌터 3D — 📖 내 동물 도감 (별 3개 카드 · 미발견 회색 카드 · 한/영 예문 듣기 [🔊])
import { t, esc } from '../core/i18n.js?v=20261221-muse1';
import { header, bindHeader, openHowTo, footer } from './common.js?v=20261221-muse1';
import * as sfx from '../core/sfx.js?v=20261221-muse1';
import { speak } from '../core/tts.js?v=20261221-muse1';
import * as store from '../core/store.js?v=20261221-muse1';
import { ANIMALS, ZONES, TOTAL_ANIMALS } from '../data/animals.js?v=20261221-muse1';

export function mountDex(root, { rerender } = {}) {
  const rec = store.loadRecords();
  const sm = store.summary(rec);
  const foundIds = Object.keys(rec.found).filter((id) => ANIMALS.some((a) => a.id === id));
  const pct = Math.round((foundIds.length / TOTAL_ANIMALS) * 100);
  const learningLang = store.getLearningLang();

  const cards = ANIMALS.map((a) => {
    const f = rec.found[a.id];
    const isFound = !!f;
    const st = f ? Math.max(1, Math.min(3, Number(f.bestStars || f.stars) || 3)) : 0;
    const confused = rec.confused[a.id] || 0;
    const zone = ZONES[a.zone];
    if (!isFound) {
      return `<div class="dex-card locked" data-animal="${a.id}" style="--c:${a.color};--a:${a.accent}">
        <div class="dc-art"><span class="dc-emoji">${a.emoji}</span><span class="dc-lock">?</span></div>
        <div class="dc-body">
          <div class="dc-zone">${zone.emoji} ${esc(t('dex.zone.' + a.zone))}</div>
          <h3 class="dc-name">??? <small>${esc(t('dex.notFound'))}</small></h3>
          <div class="dc-stars dim" aria-label="0/3">☆☆☆</div>
        </div>
      </div>`;
    }
    return `<div class="dex-card found" data-animal="${a.id}" style="--c:${a.color};--a:${a.accent}">
      <div class="dc-art"><span class="dc-emoji">${a.emoji}</span></div>
      <div class="dc-body">
        <div class="dc-top">
          <div class="dc-zone">${zone.emoji} ${esc(t('dex.zone.' + a.zone))}</div>
          ${confused > 0 ? `<span class="dc-confused" title="${esc(t('dex.confusedTag'))}">🐾 ${esc(t('dex.confusedTag'))} ${confused}</span>` : ''}
        </div>
        <h3 class="dc-name">${esc(a.ko.name)} <small>${esc(a.en.name)}</small></h3>
        <div class="dc-stars" aria-label="${esc(t('dex.starsAria', { n: st }))}">${'⭐'.repeat(st) + '☆'.repeat(3 - st)}</div>
        <p class="dc-desc">${esc(learningLang === 'en' ? a.en.desc : a.ko.desc)}</p>
        <div class="dc-echo ko ${learningLang === 'ko' ? 'main' : ''}">
          <span class="dc-flag">🇰🇷</span><b>${esc(a.ko.echo)}</b>
          <button type="button" class="dc-say" data-say="ko" data-id="${a.id}" aria-label="${esc(t('dex.listening'))}">🔊</button>
        </div>
        <div class="dc-echo en ${learningLang === 'en' ? 'main' : ''}">
          <span class="dc-flag">🇺🇸</span><b>${esc(a.en.echo)}</b>
          <button type="button" class="dc-say" data-say="en" data-id="${a.id}" aria-label="${esc(t('dex.listening'))}">🔊</button>
        </div>
        <div class="dc-meta">⭐ ${esc(t('dex.times', { n: f.count || 1 }))} · ${esc(t('dex.found'))}</div>
      </div>
    </div>`;
  }).join('');

  root.innerHTML = `
  <div class="page notranslate" translate="no">
    ${header('dex')}
    <main class="page-main">
      <section class="page-head">
        <div>
          <h1>${esc(t('dex.title'))}</h1>
          <p>${esc(t('dex.sub'))}</p>
        </div>
        <div class="dex-progress">
          <div class="dp-top"><b>${esc(t('dex.progress', { f: foundIds.length, t: TOTAL_ANIMALS }))}</b><span>${pct}%</span></div>
          <div class="hp-bar"><i style="width:${pct}%"></i></div>
        </div>
      </section>

      ${foundIds.length === 0 ? `<div class="empty-cta">
        <span>${esc(t('dex.emptyHint'))}</span>
        <a class="btn btn-hero" href="#/play">${esc(t('dex.goPlay'))}</a>
      </div>` : ''}

      <div class="dex-legend">💡 ${esc(t('dex.legend'))}</div>
      <div class="dex-grid" id="dex-grid">${cards}</div>

      <section class="dex-summary">
        <div class="ds-card"><span>${esc(t('hist.foundCount'))}</span><b>${foundIds.length} / ${TOTAL_ANIMALS}</b></div>
        <div class="ds-card"><span>${esc(t('hist.todaySentences'))}</span><b>${sm.todaySentences}</b></div>
        <div class="ds-card"><span>${esc(t('hist.confusedTitle'))}</span><b>${sm.confusedTop.length ? sm.confusedTop.slice(0, 3).map((c) => c.animal.emoji + ' ' + esc(learningLang === 'en' ? c.animal.en.name : c.animal.ko.name)).join(' · ') : '0'}</b></div>
        <a class="ds-card ds-link" href="#/history"><span>${esc(t('hist.title'))}</span><b>→</b></a>
      </section>
    </main>
    ${footer()}
  </div>`;

  bindHeader(root, { rerender });

  root.querySelectorAll('.dc-say').forEach((b) => b.addEventListener('click', () => {
    sfx.sfxTap();
    const a = ANIMALS.find((x) => x.id === b.dataset.id);
    if (!a) return;
    const lang = b.dataset.say === 'en' ? 'en' : 'ko';
    speak(lang === 'en' ? a.en.echo : a.ko.echo, lang, { rate: 0.85, tag: 'dex' });
  }));
  return () => {};
}
