# 🐾 AI 동물 헌터 3D (AI Animal Hunter 3D)

**라이브**: https://henry88587113-tech.github.io/animal-hunter-3d/

> "토끼 찾아!" 하고 말하면 3D 아바타가 살아 숨 쉬는 숲속을 걸어가 동물을 찾아요.
> 초1 · 70대 어르신도 안심하고 놀 수 있는 **3단계 안심 루프** + **한국어·영어 동시 학습** + **도감 16종** + **학습 이력**.
> 무료 · 로그인 없음 · 설치 없이 브라우저에서 바로 · 7개국어 UI · 추가 비용 0원.

---

## ✨ 새 UX (성헌님 피드백 반영)

- **기본 3D 화면은 시원하게 뻥 뚫림** — 미션/도감 패널은 기본 접힘! 3D 캐릭터를 가리는 큰 패널·말풍선 없음
- 맨 위 **1줄 내비 배지**: `📍 지금 할 일: 강아지 찾아 걸어가 보세요!` (English 학습이면 `To do now: find the cat — walk to it!`)
  - 배지를 누르면 미션 카드(문장·힌트·힌트 횟수)가 살짝 펼쳐짐
- **목표 방향 안내** — 아바타 앞 바닥에 빛나는 화살표 + 목표 동물 발밑 반짝이는 링 + `?` 핀
- **가까이 가면 하단에 `[👆 클릭하세요]` 큰 버튼 1개만 쏙** → 누르면 발견/메아리 교정/도감 팝업!
- **PC 자유 이동**: `WASD` / 방향키를 **꾹 누르면 부드럽게 연속 이동**(한 번에 1칸 점프 없음) · **바닥을 클릭해도 그곳으로 걸어가요**
- 말/자판 명령(`토끼 찾아!` / `Find the rabbit!`)을 하면 아바타가 **숲속 실제 좌표**로 자동으로 걸어가요

## 🎮 안심 3단계 루프 (초1 · 70대)

1. **`[🔊 AI 듣기]`** — 또박또박 **0.75배속 TTS**로 미션 문장을 먼저 들려줘요
2. **`[🎤 따라 말하기]`** — 아주 큰 마이크 버튼 하나! (미지원 브라우저는 자판 모드로 안내)
3. **2번 인식 실패 시 자동 구제** — 혼내거나 감점하지 않아요. `"비슷했어요! 아래 그림을 눌러도 돼요"` + **큰 그림 칩 3개** → 누르면 바로 아바타가 걸어가 발견 + 반짝임·폭죽 + **도감 등록!**
- **메아리 교정**: 어설프게 말해도 `"하얀 토끼를 찾았어요!"` / `"I found a white rabbit!"`로 부드럽게 되받아 말하고 음성으로 들려줘요
- **천천히 모드 기본 ON · 시간 제한 없음** (TTS 0.75배속)
- **한/영 1버튼** `[🇰🇷 한국어 | 🇺🇸 English]` — 질문 · 마이크 인식 언어(`ko-KR` / `en-US`) · AI 듣기 발음 · 메아리 교정 · 도감 이름/예문이 통째로 전환

## 🐾 동물 16종 (3D · 서식지 4곳)

| 서식지 | 동물 |
| --- | --- |
| 🌳 숲속 | 토끼 · 다람쥐 · 여우 · 사슴 · 곰 |
| ☁️ 하늘과 나무 위 | 파란 새 · 빨간 새 · 올빼미 · 나비 |
| 💧 연못가 | 오리 · 개구리 · 거북이 · 금붕어 |
| 🌼 꽃밭 초원 | 강아지 · 고양이 · 양 |

각 동물은 고유 색상·모양·움직임(깡충 뛰기 · 날갯짓 · 헤엄치기 · 꼬리 흔들기 · 숨쉬기 · 발견 시 반짝임)을 가진 **절차적 3D 모델**입니다 (외부 모델 파일 0개).

## 📖 도감 · 📊 학습 이력 (localStorage 0원 영구 저장)

- **도감**: 수집한 동물 카드 갤러리 (별 3개 / 회색 미발견 / 한·영 예문 다시 듣기 `[🔊]`)
- **학습 이력**: 오늘 말한 문장 수 · 모은 동물 수 · **자주 헷갈린 동물(다음 판에 자동 우선 출제!)** · 누적 플레이 시간 · 날짜별 기록 · 최근 학습 로그 · 기록 초기화
- **전용 관리자/선생님 미리보기**: 샘플 데이터 배지 · 실제 기록 전환 · **엑셀(.xlsx) 내보내기** (요약 · 학습자별 · 동물별 · 학습기록 · 헷갈린동물 · 날짜별)

## 🌐 공통 표준 (기존 6개 3D 저장소와 동일)

1. **`🌐 한국어 ▾` 7개국어 드롭다운** (KO·EN·JA·ZH·VI·ID·ES, 44px 큰 터치 버튼, 1280px 헤더 겹침 0px)
2. **`[🎤 말로 움직이기 | ⌨️ 자판으로 움직이기]` 2모드** (`control-mode.js` + `action-queue.js` + `voice.js`)
3. **WebGL 실패 시 2D 안전 우회** (`webgl-fallback.js` → `#/play?mode=2d` 2D 그림 칩 모드로 도감·학습 이력까지 완벽 플레이)
4. **`error-reporter.js`**(실시간 오류 수집기, `runtime_errors`) · **`🏠 홈` → https://henry88587113-tech.github.io/playon-3d/#/** · PWA `📲 앱 설치` · `sw.js` network-first

## 🗂 구조

```
index.html · manifest.webmanifest · sw.js
css/style.css
assets/icon-192.png · icon-512.png · hero-forest.jpg (실제 3D 화면 캡처)
js/app.js                        # 라우터 (#/ , #/play , #/play?mode=2d , #/dex , #/history , #/admin)
js/core/  i18n · ui · sfx · pwa · tts · store · excel · voice · action-queue · control-mode · error-reporter · webgl-fallback
js/data/  animals.js (동물 16종 데이터·매칭·경로) · i18n-dict.js (7개국어 UI)
js/three/ engine.js · avatar.js · animals3d.js (동물 16종 3D) · forest3d.js (숲·연못·냇물·꽃밭·파티클·안내 화살표)
js/screens/ common · home · play · dex · history · admin
js/vendor/ three.module.min.js (r160) · xlsx.full.min.js
```

## ✅ 검증 (Playwright 실측 · 2026-12-20)

- 데스크톱 1280 / 모바일 390 / 360px: 가로 넘침 0px, 콘솔·404 0건, 헤더 겹침 0px
- 한/영 전환 · `[🔊 AI 듣기 0.75배속]` · 텍스트/음성 명령 → 아바타 실제 좌표 이동 → `[👆 클릭하세요]` → 발견 → 도감 등록 → 새로고침 후 이력 유지
- 2회 실패 → 그림 칩 구제 → 발견, 헷갈린 동물 다음 판 자동 우선 출제
- WASD/방향키 꾹 → 부드러운 연속 이동 · 바닥 클릭 이동
- WebGL 차단 → 2D 안전 우회 화면 → 2D 그림 칩 모드 플레이
- 관리자: 샘플/실제 전환 · 엑셀(.xlsx) 6시트 내보내기
- 스크린샷: `downloads/qa-animal-hunter/` (`home-desktop.png` · `play-3d-desktop.png` · `play-ko-rescue-mobile.png` · `dex-history-desktop.png` · `play-en-desktop.png` · `webgl-2d-fallback.png`)

© 2026 AI ANIMAL HUNTER 3D · PLAY ON 3D
