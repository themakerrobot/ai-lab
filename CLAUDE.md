# ai-lab

초등 저학년용 인공지능 학습 웹 도구. 신규 서비스 — 예전 도구 · 주소 · 파일과의 호환은 두지 않는다.

## 수업 (사이트 구조)
- 입구 둘: 수업(선생님, `lesson/`) · 수업 참여(학생, `class/`). 상단바 · 첫 화면(`index.html`) 모두 이 둘만 (`menu.js` 의 `AILAB_DOORS`). 메뉴 넷(체험 · 가르치기 · 스스로 · 만들기)은 지웠다
- 수업 20개, 내용은 `shared/ui/lessons.js` 한 곳: 수업 흐름(단계 · 분 · 슬라이드 · 핵심) + 학생 실습 카드. 묶음 넷 `AILAB_LESSON_GROUPS`: AI 만나기 · 가르치기 · 스스로 배우기 · 만들기. 모두 1차시 40분, 긴 활동(운전 · AI 눈)은 ①② 두 수업
- 화면은 `shared/ui/lesson.js` 하나가 그린다: 첫 화면 `index.html` · 수업 목록 `lesson/index.html` · 수업 한 장 `lesson/view.html?n=` (지도안 인쇄) · 발표 `lesson/show.html?n=&s=` (상단바 없음, 슬라이드 인쇄 `&print=1`) · 학생 `class/index.html` (고르기) · `class/index.html?n=` (카드)
- 수업 번호(no)는 주소(?n=)에만 쓰고 화면에는 안 보인다. 학생은 참여 슬라이드의 QR(기기 카메라 앱으로 찍기)이나 수업 참여에서 그림을 눌러 들어온다. QR 은 `shared/vendor/qrcode/` 로 기기 안에서 그린다 (흰 바탕 · 검은 칸 고정)
- 슬라이드 ②번 = 학생 화면 ②번 카드. 카드는 활동 화면을 새 탭으로 연다. 슬라이드는 1280×720 으로 그리고 줄여 쓴다
- 수업 목록 · 학생 고르기는 수업 카드(괘선 그림판 + 제목), 수업 한 장 · 학생 카드 화면 머리는 같은 그림판을 크게. 묶음 색은 활동 색과 같다
- 학생 카드 단계는 실제 화면 단추 이름 그대로 (한 · 영 모두). 활동 화면 문구를 바꾸면 lessons.js 도 고친다
- 실시간 수업방(반 묶기)은 서버가 있어야 해서 하지 않는다

## 활동 (shared/ui/menu.js 의 `AILAB_ACTS`)
- 활동 하나 = HTML 한 장. 같은 화면을 여러 활동이 쓰면 주소에 `?a=활동` (예: `ai/play.html?a=look`)
- 활동 화면 머리의 이름 · 탭 제목 · 색은 `AILAB_ACTS` 에서. 색은 묶음(group): meet 빨간 펜 · teach 초록(ok) · self 갈색(line-d) · make 남색 펜 — nav.js 가 `body[data-menu]` 에 적어 `--acc` 가 바뀐다
- 활동 이름을 누르면 마지막으로 연 수업 참여 화면으로 (localStorage `ailab-class`)
- 보관함은 상단바 단추

## 폴더
- `index.html` 첫 화면 · `lesson/` 선생님 수업 (`lesson/lesson.css` 는 첫 화면 · class/ 도 쓴다) · `class/` 학생 수업 참여
- `ai/` 내 AI 만들기 · 시험 · 놀이 · 보관함 — 코드는 `ai/lib/`
- `act/` 활동 (운전 · AI 눈 · 색 로봇 · 글 · 공정 · 청소 · 진화 · AI 목소리 · 물건 찾기) — 코드는 `act/acts/<활동>/`
- 물건 찾기: easydetect ed-n(`shared/models/easydetect/`, Apache-2.0, huggingface leeyunjai/easydetect)을 onnxruntime-web(`shared/vendor/ort/`, wasm 단일 스레드)으로 돌린다. 640×640 입력, 한 장 0.4초 안팎(개발 PC). 예시 사진 12장은 `shared/assets/detect/` (AI 로 만든 사진 7 + Wikimedia Commons CC0 5, 출처 SOURCES.txt) — 공구는 일부러 AI 가 모르는 물건, 아침은 손만 보이는 사람(낮은 확신도) · 크루아상 → 샌드위치
- 손짓: 놀이 화면의 손은 손짓 인식기(`shared/models/gesture_recognizer.task`, MediaPipe · Apache-2.0, HF leeyunjai/themaker)로 본다 — 손 마디 + 엄지 척 · 엄지 아래 · 브이 · 검지 위로 · 사랑해. 신호는 `ai/lib/signals.js` (토큰 g+이름). 가르치기 · 시험 · 코딩 센서는 그대로 손 인식기
- `code/` 블록 · 파이썬 (서비스 워커 `code/sw.js`)
- `shared/` 공통: `css/themaker-ui.css`(킷 복사본) · `ui/`(상단바 nav.js · menu.js · lessons.js · lesson.js · icons.js · lab.css) · 글꼴 · 그림 · MediaPipe · QR(`vendor/`) · 모델(`models/`)
- 보관함: 가르친 AI 는 `ai/lib/project.js` Store(IndexedDB 'ai-lab'), 운전 AI · 코딩 작품은 `shared/ui/box.js`(IndexedDB 'ai-lab-box'). 보관함 화면 `ai/storage.html` 이 셋 다 보여 준다
- 코딩의 '내 AI' 는 `code/lib/my-ai.js` 가 보관함을 바로 읽고, 인식 · 분류는 `ai/lib/` 를 그대로 쓴다 (가르칠 때와 같은 계산)
- `tests/` 활동 모델 시험 (`node --test tests/*.test.mjs`) · `tools/check-links.mjs` 깨진 경로 검사 (lessons.js 카드 주소 포함)
- 화면이 부르는 우리 .js · .css 에는 내용 해시 꼬리표(`?v=`)가 붙는다. 파일을 바꾸면 커밋 전에 `node tools/stamp.mjs` (CI 가 `--check`). 앱 안 브라우저가 옛 공통 파일을 섞어 쓴 일이 있었다. JS 안의 import 는 꼬리표가 없다

## 화면을 더할 때
- 활동 화면 머리: `<header data-tab="고유이름" data-act="활동id"></header>` (입구 · 보관함 화면만 `data-menu="lesson|class|box"`)
- 스크립트: `../shared/ui/menu.js` → `../shared/ui/nav.js` 를 i18n.js · tour.js 보다 먼저
- CSS 차례: 킷 → 화면 app.css → `../shared/ui/lab.css` (마지막)
- 새 활동은 menu.js 의 `AILAB_ACTS` 에 넣고, icons.js 에 그림(펜 선 SVG)을 넣고, 어느 수업의 카드로 넣는다 (lessons.js)

## 제약
- 정적 웹(GitHub Pages), 서버 · 클라우드 API 없음. 설치판(exe)은 지금 범위에서 뺐다
- 사진 · 소리 · 영상은 기기 밖으로 보내지 않는다. 목소리(TTS)도 기기 안 목소리(localService)만
- 쓰는 사람은 초등 저학년 — 큰 카드 · 칩, 지금 맞는 것은 불 켜기, 한 화면에 할 일 하나. 문구는 해요체, 한 문장 20자 안팎
- 디자인: 킷 themakerrobot/themaker-ui 를 따른다. `shared/css/themaker-ui.css` 는 복사본 — 직접 고치지 말 것 (CI 가 v1.4.0 과 비교). 덮어쓰기는 `shared/ui/lab.css` 에, 킷 토큰 색만
  - 색: 입구 수업 빨간 펜 · 수업 참여 남색 펜, 활동은 묶음 색 (위 '활동'). `body[data-menu]` 가 `--acc` 를 바꿔 킷 컴포넌트가 따라간다
  - 그라디언트 · 이모지 장식 · 아이콘 상자 · 알약 꼬리표 같은 흔한 장식 대신 학습지(괘선 · 펜 선 그림 · 빨간 펜 메모)
- 옛 주소 안내 · 옛 파일 형식 지원 같은 하위 호환은 만들지 않는다. 지울 것은 지운다
- edge-lab(설치형 엣지 도구)과는 다른 제품이다. UX · UI 구성만 참고했고, 파일 형식 · 코드는 맞추지 않는다
- 화면 말: 모델 → AI, 포즈 → 몸, 옛 방 이름(학습실 · 시험실 · 놀이실) 대신 '내 AI 만들기 · 시험하기 · 놀이'
- UI 문구 한국어 우선, 새 문구는 영어도 같이 (menu.js · lessons.js 는 ko/en, 화면은 각 i18n.js · 코딩은 `CL_T(한, 영)` · Blockly 말은 `code/vendor/blockly/ko.js` · `en.js`, 가이드는 `data-lang` 두 판)
- 한 · 영 단추와 밝게 · 어둡게 단추는 nav.js 가 모든 화면에 단다. 말은 localStorage `language`, 테마는 `ailab-theme` — `shared/ui/boot.js` 가 `<head>` 에서 먼저 읽는다 (새 화면도 lab.css 다음 줄에 boot.js)
- 어둡게(칠판)는 `lab.css` 끝의 `:root[data-theme="dark"]` 가 킷 토큰 값만 바꾼다. 화면 CSS 에 `#fff` 대신 `var(--panel)`. 캔버스를 다시 그려야 하면 `ailab-theme` 이벤트를 듣는다
- 예상 결과(가이드 6장)는 개발 환경에서 잰 값이다. 활동 모델을 바꾸면 tests/ 와 함께 다시 재서 고친다
