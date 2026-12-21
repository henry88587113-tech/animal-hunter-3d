// 🐾 AI 동물 헌터 3D — 홈(랜딩): 첫 화면에서 3D 숲으로 바로 출발!
import { t, esc } from '../core/i18n.js?v=20261221-ctrl4';
import { header, bindHeader, openHowTo, footer } from './common.js?v=20261221-ctrl4';
import { summary, TOTAL_ANIMALS } from '../core/store.js?v=20261221-ctrl4';

export function mountHome(root, { rerender } = {}) {
  const sm = summary();
  const pct = Math.round((sm.foundCount / TOTAL_ANIMALS) * 100);
  const weird = ['🐰', '🦊', '🦌', '🐻', '🦉', '🦋', '🦆', '🐸', '🐢', '🐠', '🐶', '🐱', '🐑', '🐿️'];
  const chips = weird.map((e, i) => `<span class="hero-pet" style="--i:${i}" aria-hidden="true">${e}</span>`).join('');
  const steps = [1, 2, 3].map((i) => `
    <div class="safe-step s${i}">
      <div class="ss-num">${i}</div>
      <h3>${esc(t(`home.step${i}t`))}</h3>
      <p>${esc(t(`home.step${i}d`))}</p>
    </div>`).join('');
  const feats = [1, 2, 3, 4, 5, 6].map((i) => `
    <div class="feat-card">
      <h3>${esc(t(`home.f${i}t`))}</h3>
      <p>${esc(t(`home.f${i}d`))}</p>
    </div>`).join('');

  root.innerHTML = `
  <div class="landing notranslate" translate="no">
    ${header('home')}
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-copy">
          <span class="hero-badge">${esc(t('home.badge'))}</span>
          <h1>${esc(t('home.title'))}</h1>
          <p class="hero-lead">${esc(t('home.lead'))}</p>
          <div class="hero-cta">
            <a class="btn btn-hero btn-xl" href="#/play" id="cta-play">${esc(t('home.ctaPlay'))}</a>
            <a class="btn btn-white" href="#/dex" id="cta-dex">${esc(t('home.ctaDex'))}</a>
            <a class="btn btn-white btn-ghosty" href="#/play?mode=2d" id="cta-2d">${esc(t('home.cta2d'))}</a>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><b>16</b><span>${esc(t('home.statAnimals'))}</span></div>
            <div class="hero-stat"><b>7</b><span>${esc(t('home.statLangs'))}</span></div>
            <div class="hero-stat"><b>0원</b><span>${esc(t('home.statFree'))}</span></div>
            <div class="hero-stat"><b>∞</b><span>${esc(t('home.statSafe'))}</span></div>
          </div>
          ${sm.foundCount > 0 ? `
          <div class="hero-progress">
            <div class="hp-label">${esc(t('dex.progress', { f: sm.foundCount, t: TOTAL_ANIMALS }))}</div>
            <div class="hp-bar"><i style="width:${pct}%"></i></div>
          </div>` : ''}
        </div>
        <div class="hero-visual" id="hero-visual">
          <img class="hero-img" src="./assets/hero-forest.jpg" alt="AI 동물 헌터 3D 숲속 미리보기" onerror="this.style.display='none'">
          <div class="hero-scene-fallback" aria-hidden="true">🌳🦊🌲🦋🌳🐰🌿</div>
          <div class="hero-chips" aria-hidden="true">${chips}</div>
          <div class="hero-tagline">🔊 → 🎤 → 🐾</div>
        </div>
      </div>
    </section>

    <section class="section" id="steps">
      <div class="section-head">
        <div>
          <div class="kicker">SAFE 3-STEP LOOP</div>
          <h2>${esc(t('home.stepsTitle'))}</h2>
        </div>
      </div>
      <div class="safe-grid">${steps}</div>
    </section>

    <section class="section" id="features">
      <div class="section-head">
        <div>
          <div class="kicker">FEATURES</div>
          <h2>${esc(t('home.featTitle'))}</h2>
        </div>
      </div>
      <div class="feat-grid">${feats}</div>
    </section>

    <section class="section quick-row">
      <a class="quick-card" href="#/dex"><b>📖 ${esc(t('nav.dex').replace('📖 ', ''))}</b><span>${esc(t('dex.sub'))}</span></a>
      <a class="quick-card" href="#/history"><b>📊 ${esc(t('nav.history').replace('📊 ', ''))}</b><span>${esc(t('hist.sub'))}</span></a>
      <a class="quick-card" href="#/admin"><b>⚙️ ${esc(t('nav.admin').replace('⚙️ ', ''))}</b><span>${esc(t('admin.sub'))}</span></a>
      <button type="button" class="quick-card qc-btn" id="home-how"><b>❓ ${esc(t('nav.guide').replace('❓ ', ''))}</b><span>${esc(t('how.title'))}</span></button>
    </section>
    ${footer()}
  </div>`;

  bindHeader(root, { rerender });
  root.querySelector('#home-how')?.addEventListener('click', openHowTo);
  return () => {};
}
