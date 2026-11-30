// ═══════════════════════════════════════════════════════════
// 수업 — 선생님 수업 목록 · 수업 한 장 · 발표 · 학생 수업 참여가 전부 이것 하나를 읽는다
// ═══════════════════════════════════════════════════════════
// 수업 하나 = 수업 번호 하나(no). 학생은 '수업 참여' 에서 이 번호를 넣는다.
//   phases : 수업 흐름. 단계마다 분(min) · 슬라이드(slides) · 핵심 한 줄(key)
//   cards  : 학생 화면의 실습 카드. 슬라이드의 { t:'card', n:3 } = 학생 화면 ③번 카드
//   soon   : 아직 안 만든 수업 (목록에 흐리게만 나온다)
// 슬라이드 종류 (그리는 법은 shared/ui/lesson.js):
//   title  수업 첫 장                    ask   질문 하나 (q · hint)
//   two    두 가지 비교 (a · b, b 가 답)  steps 차례 (items: h · s)
//   join   각자 기기로 들어오기 (번호)     card  학생 화면 n번 카드
//   key    핵심 한 줄 (text)
//   note   어느 슬라이드에나 — 빨간 펜 '참고' 메모
// 문구: 해요체, 한 문장 20자 안팎. ko · en 같이.

window.AILAB_LESSONS = [
  {
    id: 'rps', no: 101,
    ko: '가위바위보 AI 만들기', en: 'Rock-paper-scissors AI',
    sub: { ko: '예시를 보여 주면 AI가 배워요.', en: 'Show examples, and AI learns.' },
    grade: { ko: '초등 저학년부터', en: 'Lower elementary up' },
    min: 40,
    icon: 'myai',
    phases: [
      {
        ko: '생각 열기', en: 'Warm-up', min: 5,
        slides: [
          { t: 'title', note: { ko: '처음 5분은 기기를 덮고 이야기해요.', en: 'Keep devices closed for the first 5 minutes.' } },
          { t: 'ask',
            q: { ko: '컴퓨터는 가위바위보를 어떻게 알까요?', en: 'How can a computer tell rock, paper, scissors?' },
            hint: { ko: '손 모양은 사람마다 달라요.', en: 'Every hand looks a little different.' } },
        ],
        key: { ko: 'AI도 배워야 알아요.', en: 'AI has to learn, too.' },
      },
      {
        ko: 'AI가 보는 법', en: 'How AI sees', min: 10,
        slides: [
          { t: 'join', note: { ko: '들어온 뒤에는 선생님 화면을 봐요.', en: 'After joining, look at the teacher’s screen.' } },
          { t: 'card', n: 1, note: { ko: '카메라를 허용해 달라고 물어요. 허용을 눌러요.', en: 'The browser asks for the camera. Press Allow.' } },
          { t: 'card', n: 2 },
          { t: 'ask',
            q: { ko: 'AI는 손을 어떻게 볼까요?', en: 'How does AI see a hand?' },
            hint: { ko: '손가락 마디를 점으로 봐요.', en: 'It sees finger joints as dots.' } },
        ],
        key: { ko: 'AI는 손을 점과 선으로 봐요.', en: 'AI sees a hand as dots and lines.' },
      },
      {
        ko: '가르치는 법', en: 'How to teach', min: 5,
        slides: [
          { t: 'two',
            title: { ko: '두 가지 방법', en: 'Two ways' },
            a: { h: { ko: '규칙으로', en: 'With rules' },
                 lines: [{ ko: '사람이 정해 줘요.', en: 'People write the rules.' }, { ko: '“손가락 2개면 가위”', en: '“Two fingers = scissors”' }] },
            b: { h: { ko: '예시로', en: 'With examples' }, tag: { ko: '머신러닝', en: 'Machine learning' },
                 lines: [{ ko: '손 사진을 많이 보여 줘요.', en: 'Show many hand photos.' }, { ko: '닮은 점은 AI가 찾아요.', en: 'AI finds what is alike.' }] } },
          { t: 'steps',
            title: { ko: 'AI를 가르치는 차례', en: 'Steps to teach AI' },
            items: [
              { h: { ko: '종류 만들기', en: 'Make kinds' },    s: { ko: '가위 · 바위 · 보', en: 'Rock · paper · scissors' } },
              { h: { ko: '예시 모으기', en: 'Collect' },       s: { ko: '손을 보여 줘요', en: 'Show your hand' } },
              { h: { ko: '배우기', en: 'Learn' },              s: { ko: 'AI가 닮은 점을 찾아요', en: 'AI finds what is alike' } },
              { h: { ko: '시험하기', en: 'Test' },             s: { ko: '새 손도 맞힐까?', en: 'Can it guess a new hand?' } },
            ],
            note: { ko: '내 AI 만들기 화면도 이 차례예요.', en: 'The Make my AI screen follows these steps.' } },
        ],
        key: { ko: 'AI는 예시로 배워요.', en: 'AI learns from examples.' },
      },
      {
        ko: '내 AI 만들기', en: 'Make my AI', min: 15,
        slides: [
          { t: 'card', n: 3, note: { ko: '종류마다 예시를 비슷한 수로 모아요.', en: 'Collect about the same number for each kind.' } },
          { t: 'card', n: 4 },
          { t: 'card', n: 5 },
        ],
        key: { ko: '예시를 고르게 모으면 잘 맞혀요.', en: 'Even examples, better guesses.' },
      },
      {
        ko: '정리', en: 'Wrap-up', min: 5,
        slides: [
          { t: 'ask',
            q: { ko: '바위 예시만 많으면 어떻게 될까요?', en: 'What if there are only rock examples?' },
            hint: { ko: '내 AI로 해 본 것을 말해 봐요.', en: 'Tell what happened with your AI.' } },
          { t: 'key',
            text: { ko: 'AI는 예시로 배워요. 예시를 고르게 모아요.', en: 'AI learns from examples. Collect them evenly.' },
            note: { ko: '저장한 AI는 다음 시간에 또 써요.', en: 'We use the saved AI again next time.' } },
        ],
        key: { ko: '예시가 고르면 AI도 고르게 맞혀요.', en: 'Even examples make a fair AI.' },
      },
    ],
    cards: [
      { n: 1, act: 'look', href: 'ai/play.html?m=try&a=look',
        ko: '손 · 얼굴 · 몸', en: 'Hand · face · body',
        what: { ko: 'AI가 내 손을 따라와요.', en: 'AI follows your hand.' },
        needs: { ko: '카메라', en: 'Camera' },
        steps: {
          ko: ['카메라 켜기를 눌러요.', '손을 보여 줘요. 점이 따라와요.', '손가락을 하나씩 접어 봐요.', '왼쪽에서 얼굴 · 몸도 켜 봐요.'],
          en: ['Press Turn on camera.', 'Show your hand. Dots follow it.', 'Fold your fingers one by one.', 'Turn on face and body on the left.'],
        } },
      { n: 2, act: 'sound', href: 'ai/play.html?m=try&a=sound',
        ko: '무슨 소리야?', en: 'What sound?',
        what: { ko: 'AI가 소리를 알아맞혀요.', en: 'AI names the sound.' },
        needs: { ko: '마이크', en: 'Mic' },
        steps: {
          ko: ['마이크를 허용해요.', '박수를 쳐 봐요.', '휘파람 · 말소리도 내 봐요.'],
          en: ['Allow the microphone.', 'Clap your hands.', 'Try whistling and talking.'],
        } },
      { n: 3, act: 'myai', href: 'ai/index.html',
        ko: '내 AI 만들기', en: 'Make my AI',
        what: { ko: '가위바위보를 AI에게 가르쳐요.', en: 'Teach AI rock-paper-scissors.' },
        needs: { ko: '카메라', en: 'Camera' },
        steps: {
          ko: ['왼쪽에서 손을 골라요.', '가위 · 바위 · 보 종류를 만들어요.', '카메라 켜기를 눌러요.', '종류를 누르고, 꾹 눌러서 예시를 모아요.', '배우기 시작을 눌러요.', 'AI 이름을 쓰고 저장해요.'],
          en: ['Choose Hand on the left.', 'Make kinds: rock, paper, scissors.', 'Press Turn on camera.', 'Pick a kind, then hold to collect.', 'Press Start teaching.', 'Name your AI and save it.'],
        } },
      { n: 4, act: 'myai', href: 'ai/test.html',
        ko: '시험하기', en: 'Test it',
        what: { ko: '처음 보는 손도 맞힐까요?', en: 'Can it guess a new hand?' },
        needs: { ko: '카메라', en: 'Camera' },
        steps: {
          ko: ['저장한 내 AI를 골라요.', '카메라 켜기를 눌러요.', '가위 · 바위 · 보를 내 봐요.', '틀리면 예시를 더 모아요.'],
          en: ['Pick the AI you saved.', 'Press Turn on camera.', 'Show rock, paper or scissors.', 'If it is wrong, collect more.'],
        } },
      { n: 5, act: 'bg', href: 'ai/play.html?m=try&a=bg', extra: true,
        ko: '배경 바꾸기', en: 'New background',
        what: { ko: '나만 남기고 배경을 바꿔요.', en: 'Keep you, change the background.' },
        needs: { ko: '카메라', en: 'Camera' },
        steps: {
          ko: ['카메라 켜기를 눌러요.', '아래에서 지우개 · 흐리기를 골라요.', '색도 바꿔 봐요.'],
          en: ['Press Turn on camera.', 'Pick Eraser or Blur below.', 'Try a color too.'],
        } },
    ],
  },

  // ── 아직 만들지 않은 수업 (가이드 9장 흐름) ──
  { id: 'flow', no: 102, soon: true, icon: 'flow',    ko: '규칙으로 놀아요',     en: 'Play with rules',   sub: { ko: '내 AI로 “이러면 저래!”', en: 'If this, then that — with my AI' } },
  { id: 'block', no: 103, soon: true, icon: 'block',  ko: '블록으로 말하는 AI',  en: 'Talking AI blocks',  sub: { ko: '블록을 끼워 작품을 만들어요.', en: 'Snap blocks to build.' } },
  { id: 'drive', no: 104, soon: true, icon: 'drive',  ko: '운전 따라 배우기',    en: 'Learn to drive',     sub: { ko: '골고루 보여 줘야 잘 달려요.', en: 'Show it every curve.' } },
  { id: 'clean', no: 105, soon: true, icon: 'cleaner', ko: '청소 로봇',          en: 'Cleaning robot',     sub: { ko: '정답 대신 점수를 줘요.', en: 'Points instead of answers.' } },
  { id: 'fair',  no: 106, soon: true, icon: 'fair',   ko: '공정한 AI?',          en: 'Fair AI?',           sub: { ko: '기록이 틀리면 AI도 틀려요.', en: 'Wrong records, wrong AI.' } },
];
