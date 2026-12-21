// 🐾 AI 동물 헌터 3D — 전용 관리자 · 선생님 엑셀(.xlsx) 내보내기 (SheetJS 로컬 번들)
import {
  loadRecords, summary, deviceLearnerRow, sampleLearners, animalBreakdown, ANIMAL_MAP, TOTAL_ANIMALS,
} from './store.js?v=20261221-ctrl2';

function fmtDur(ms) {
  const s = Math.max(0, Math.round((ms || 0) / 1000));
  const m = Math.floor(s / 60); const r = s % 60;
  return m > 0 ? `${m}분 ${r}초` : `${r}초`;
}
function fmtTs(iso) {
  if (!iso) return '-';
  try { return new Date(iso).toLocaleString('ko-KR'); } catch (_) { return String(iso); }
}
function srcKo(src) {
  return src === 'voice' ? '말로' : src === 'key' ? '자판' : src === 'rescue' ? '그림 칩' : src === 'walk' ? '걸어가기' : (src || '-');
}

export function buildWorkbook({ includeSample = true, records = null } = {}) {
  const XLSX = window.XLSX;
  if (!XLSX) throw new Error('no-xlsx');
  const s = records || loadRecords();
  const sm = summary(s);
  const device = deviceLearnerRow(s);
  const learners = includeSample ? [...sampleLearners(), device] : [device];
  const animals = animalBreakdown({ includeSample, records: s });
  const wb = XLSX.utils.book_new();

  // 1) 요약
  const totalsFound = learners.reduce((n, l) => n + Object.keys(l.found || {}).length, 0);
  const totalsSentences = learners.reduce((n, l) => n + (l.sentences || 0), 0);
  const totalsPlay = learners.reduce((n, l) => n + (l.playMs || 0), 0);
  const summarySheet = [
    ['🐾 AI 동물 헌터 3D — 학습 기록 보고서'],
    ['생성 시각', new Date().toLocaleString('ko-KR')],
    ['포함 범위', includeSample ? `이 기기 실제 기록 + 샘플 학생 ${learners.length - 1}명` : '이 기기 실제 기록만'],
    [],
    ['지표', '값'],
    ['학습자 수', learners.length],
    ['모은 동물(칸)', totalsFound],
    ['전체 동물 수', TOTAL_ANIMALS],
    ['말한 문장', totalsSentences],
    ['누적 놀이 시간', fmtDur(totalsPlay)],
    ['누적 놀이 시간(분)', Math.round(totalsPlay / 60000)],
    [],
    ['[이 기기 실제 기록]'],
    ['오늘 말한 문장', sm.todaySentences],
    ['전체 말한 문장', sm.totalSentences],
    ['말로 찾은 문장', sm.voice],
    ['자판으로 찾은 문장', sm.typed],
    ['그림 칩 구제', sm.rescues],
    ['인식 실패 횟수', sm.fails],
    ['모은 동물', `${sm.foundCount}/${sm.totalAnimals}`],
    ['누적 놀이 시간', fmtDur(sm.playMs)],
    [],
    ['자주 헷갈린 동물', '헷갈린 횟수'],
    ...sm.confusedTop.map((c) => [`${c.animal.emoji} ${c.animal.ko.name} (${c.animal.en.name})`, c.count]),
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(summarySheet);
  ws1['!cols'] = [{ wch: 30 }, { wch: 44 }, { wch: 14 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, ws1, '요약');

  // 2) 학습자별
  const lHead = ['이름', '구분', '모은 동물', '말한 문장', '놀이 시간(초)', '놀이 시간', '헷갈린 동물 수', '최근 활동'];
  const lRows = learners.map((l) => [
    l.name, l.demo ? '샘플' : '실제 기록',
    Object.keys(l.found || {}).length, l.sentences || 0,
    Math.round((l.playMs || 0) / 1000), fmtDur(l.playMs),
    Object.values(l.confused || {}).reduce((a, b) => a + Number(b || 0), 0),
    fmtTs(l.lastAt),
  ]);
  const ws2 = XLSX.utils.aoa_to_sheet([lHead, ...lRows]);
  ws2['!cols'] = [{ wch: 24 }, { wch: 10 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, ws2, '학습자별');

  // 3) 동물별 16종
  const aHead = ['이모지', '동물(한국어)', 'Animal (English)', '서식지', '이 기기 발견', '이 기기 헷갈림', '샘플 발견', '샘플 헷갈림', '마지막 발견'];
  const aRows = animals.map((a) => [
    a.emoji, a.nameKo, a.nameEn, a.zone, a.realFound, a.realConfused, a.sampleFound, a.sampleConfused, fmtTs(a.realLastAt),
  ]);
  const ws3 = XLSX.utils.aoa_to_sheet([aHead, ...aRows]);
  ws3['!cols'] = [{ wch: 6 }, { wch: 12 }, { wch: 14 }, { wch: 10 }, { wch: 11 }, { wch: 12 }, { wch: 10 }, { wch: 11 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, ws3, '동물별');

  // 4) 학습 기록 (이 기기 + 샘플 로그)
  const logHead = ['시각', '학습자', '구분', '동물', '언어', '방법', '시도', '내가 말한 문장'];
  const logRows = [];
  learners.forEach((l) => {
    (l.log || []).forEach((g) => {
      const a = ANIMAL_MAP[g.animalId];
      logRows.push([
        fmtTs(g.ts), l.name, l.demo ? '샘플' : '실제 기록',
        a ? `${a.emoji} ${a.ko.name} / ${a.en.name}` : g.animalId,
        g.lang === 'en' ? 'English' : '한국어', srcKo(g.source), g.tries || 1, g.text || '',
      ]);
    });
  });
  const ws4 = XLSX.utils.aoa_to_sheet([logHead, ...logRows]);
  ws4['!cols'] = [{ wch: 22 }, { wch: 22 }, { wch: 10 }, { wch: 22 }, { wch: 10 }, { wch: 10 }, { wch: 6 }, { wch: 30 }];
  XLSX.utils.book_append_sheet(wb, ws4, '학습기록');

  // 5) 헷갈린 동물
  const cHead = ['학습자', '구분', '동물', '헷갈린 횟수'];
  const cRows = [];
  learners.forEach((l) => {
    Object.entries(l.confused || {}).forEach(([id, n]) => {
      if (!n) return;
      const a = ANIMAL_MAP[id];
      cRows.push([l.name, l.demo ? '샘플' : '실제 기록', a ? `${a.emoji} ${a.ko.name} / ${a.en.name}` : id, n]);
    });
  });
  cRows.sort((x, y) => y[3] - x[3]);
  const ws5 = XLSX.utils.aoa_to_sheet([cHead, ...cRows]);
  ws5['!cols'] = [{ wch: 24 }, { wch: 10 }, { wch: 24 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(wb, ws5, '헷갈린동물');

  // 6) 날짜별 (이 기기 최근 7일)
  const dHead = ['날짜', '말한 문장', '발견', '놀이 시간(초)'];
  const dRows = sm.daily7.map((d) => [d.key, d.sentences || 0, d.finds || 0, Math.round((d.playMs || 0) / 1000)]);
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([dHead, ...dRows]), '날짜별');

  return wb;
}

export function exportLearningReport({ includeSample = true, records = null } = {}) {
  const XLSX = window.XLSX;
  const wb = buildWorkbook({ includeSample, records });
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const filename = `AI동물헌터3D_학습기록_${stamp}.xlsx`;
  XLSX.writeFile(wb, filename);
  return { filename, sheets: wb.SheetNames };
}
