// ═══════════════════════════════════════════════════════════
// 입구 · 활동 이름 — 상단바(nav.js) · 첫 화면 · 수업이 읽는다
// ═══════════════════════════════════════════════════════════
// 사이트는 수업으로 들어간다: 선생님은 수업, 학생은 수업 참여 (수업 내용은 lessons.js).
// 활동 화면은 수업 카드가 새 탭으로 연다. 여기 활동 목록은 활동 화면 머리의 이름 · 탭 제목 · 색에 쓴다.
//   group : 활동 색 (수업 묶음과 같다) — meet 빨간 펜 · teach 초록 · self 갈색 · make 남색 펜
//   pages : 한 활동 안의 화면 여럿 (활동 이름 옆 작은 전환 단추)
// 같은 화면을 여러 활동이 쓰면 주소에 ?a=활동 (예: ai/play.html?a=look). href 는 사이트 맨 위 기준.

window.AILAB_DOORS = [
  { id: 'lesson', color: 'red',  ko: '수업',      en: 'Lessons', href: 'lesson/index.html',
    sub: { ko: '수업을 골라 띄워요.', en: 'Pick a lesson and present it.' }, note: { ko: '선생님', en: 'Teacher' } },
  { id: 'class',  color: 'blue', ko: '수업 참여', en: 'Join',    href: 'class/index.html',
    sub: { ko: 'QR을 찍거나 수업을 골라요.', en: 'Scan the QR or pick the lesson.' }, note: { ko: '학생', en: 'Student' } },
];

window.AILAB_ACTS = [
  // AI 만나기
  { id: 'look',  group: 'meet', ko: '손 · 얼굴 · 몸', en: 'Hand · face · body', href: 'ai/play.html?a=look' },
  { id: 'sound', group: 'meet', ko: '무슨 소리야?',   en: 'What sound?',        href: 'ai/play.html?a=sound' },
  { id: 'bg',    group: 'meet', ko: '배경 바꾸기',    en: 'New background',     href: 'ai/play.html?a=bg' },
  { id: 'cloak', group: 'meet', ko: '투명 망토',      en: 'Invisible cloak',    href: 'act/color.html?a=cloak' },
  { id: 'voice', group: 'meet', ko: 'AI 목소리',      en: 'AI voice',           href: 'act/voice.html' },
  { id: 'detect', group: 'meet', ko: '물건 찾기',     en: 'Object finder',      href: 'act/detect.html' },
  // 가르치기
  { id: 'myai',  group: 'teach', ko: '내 AI 만들기',     en: 'Make my AI',     href: 'ai/index.html',
    pages: [{ href: 'ai/index.html', ko: '가르치기', en: 'Teach' }, { href: 'ai/test.html', ko: '시험하기', en: 'Test' }] },
  { id: 'drive', group: 'teach', ko: '운전 따라 배우기', en: 'Learn to drive', href: 'act/drive.html' },
  { id: 'eye',   group: 'teach', ko: 'AI 눈 들여다보기', en: 'Inside AI eyes', href: 'act/eye.html' },
  { id: 'color', group: 'teach', ko: '색 로봇',          en: 'Color robot',    href: 'act/color.html' },
  { id: 'word',  group: 'teach', ko: '글 이어 쓰기',     en: 'Next letter',    href: 'act/word.html' },
  { id: 'fair',  group: 'teach', ko: '공정한 AI?',       en: 'Fair AI?',       href: 'act/fair.html' },
  // 스스로 배우기
  { id: 'cleaner', group: 'self', ko: '청소 로봇',     en: 'Cleaning robot',    href: 'act/cleaner.html' },
  { id: 'evolve',  group: 'self', ko: '진화하는 생물', en: 'Evolving creature', href: 'act/evolve.html' },
  // 만들기
  { id: 'flow',   group: 'make', ko: '순서도 놀이', en: 'Flow play', href: 'ai/play.html?a=flow' },
  { id: 'block',  group: 'make', ko: '블록 코딩',   en: 'Blocks',    href: 'code/index.html?mode=block' },
  { id: 'python', group: 'make', ko: '파이썬',      en: 'Python',    href: 'code/index.html?mode=python' },
];

// 보관함은 상단바 단추
window.AILAB_BOX = { href: 'ai/storage.html', ko: '보관함', en: 'My box' };
