// ═══════════════════════════════════════════════════════════
// 수업 — 선생님 수업 목록 · 수업 한 장 · 발표 · 학생 수업 참여가 전부 이것 하나를 읽는다
// ═══════════════════════════════════════════════════════════
// 수업 하나 = 수업 번호 하나(no) — 주소(?n=)에만 쓴다. 학생은 참여 슬라이드의 QR 을 찍거나 '수업 참여' 에서 고른다.
//   group  : 수업 목록의 묶음 (AILAB_LESSON_GROUPS)
//   phases : 수업 흐름. 단계마다 분(min) · 슬라이드(slides) · 핵심 한 줄(key)
//   cards  : 학생 화면의 실습 카드. 슬라이드의 { t:'card', n:3 } = 학생 화면 ③번 카드
//            steps 는 실제 화면의 단추 이름 그대로 쓴다 (화면 문구를 바꾸면 여기도 고친다)
//   soon   : 아직 안 만든 수업 (목록에 흐리게만 나온다)
// 슬라이드 종류 (그리는 법은 shared/ui/lesson.js):
//   title  수업 첫 장                    ask   질문 하나 (q · hint)
//   two    두 가지 비교 (a · b, b 가 답)  steps 차례 (items: h · s)
//   join   각자 기기로 들어오기 (번호)     card  학생 화면 n번 카드
//   key    핵심 한 줄 (text)
//   note   어느 슬라이드에나 — 빨간 펜 '참고' 메모
// 문구: 해요체, 한 문장 20자 안팎. ko · en 같이.

(function () {
  const k = (ko, en) => ({ ko, en });
  const S = (ko, en) => ({ ko, en });                     // 카드 단계 (배열 둘)
  const title = note => ({ t: 'title', note: note || k('처음 5분은 기기를 덮고 이야기해요.', 'Keep devices closed for the first 5 minutes.') });
  const join = () => ({ t: 'join', note: k('들어온 뒤에는 선생님 화면을 봐요.', 'After joining, look at the teacher’s screen.') });
  const ask = (q, hint, note) => ({ t: 'ask', q, hint, note });
  const card = (n, note) => ({ t: 'card', n, note });
  const key = (text, note) => ({ t: 'key', text, note });
  const two = (t, a, b) => ({ t: 'two', title: t, a, b });
  const steps = (t, items, note) => ({ t: 'steps', title: t, items, note });
  const ph = (name, min, slides, keyLine) => ({ ko: name.ko, en: name.en, min, slides, key: keyLine });

  const LOW = k('초등 저학년부터', 'Lower elementary up');
  const MID = k('초등 중학년부터', 'Middle elementary up');
  const HIGH = k('초등 고학년부터', 'Upper elementary up');
  const CAMS = k('카메라 또는 예시 사진', 'Camera or sample photo');
  const CAM = k('카메라', 'Camera'), MIC = k('마이크', 'Mic'), SPK = k('스피커', 'Speaker'), NONE = k('없음', 'Nothing'), KEYS = k('방향키 · 화면 단추', 'Arrow keys · on-screen buttons');

  // 자주 쓰는 실습 카드
  const C = {
    look: (n, extra) => ({ n, act: 'look', href: 'ai/play.html?a=look', extra,
      ko: '손 · 얼굴 · 몸', en: 'Hand · face · body', what: k('AI가 내 손을 따라와요.', 'AI follows your hand.'), needs: CAM,
      steps: S(['카메라 켜기를 눌러요.', '손을 보여 줘요. 점이 따라와요.', '손가락을 하나씩 접어 봐요.', '왼쪽에서 얼굴 · 몸도 켜 봐요.'],
               ['Press Turn camera on.', 'Show your hand. Dots follow it.', 'Fold your fingers one by one.', 'Turn on face and body on the left.']) }),
    sound: (n, extra) => ({ n, act: 'sound', href: 'ai/play.html?a=sound', extra,
      ko: '무슨 소리야?', en: 'What sound?', what: k('AI가 소리를 알아맞혀요.', 'AI names the sound.'), needs: MIC,
      steps: S(['마이크를 허용해요.', '박수를 쳐 봐요.', '휘파람 · 말소리도 내 봐요.'],
               ['Allow the microphone.', 'Clap your hands.', 'Try whistling and talking.']) }),
    bg: (n, extra) => ({ n, act: 'bg', href: 'ai/play.html?a=bg', extra,
      ko: '배경 바꾸기', en: 'New background', what: k('나만 남기고 배경을 바꿔요.', 'Keep you, change the background.'), needs: CAM,
      steps: S(['카메라 켜기를 눌러요.', '아래에서 지우개 · 흐리기를 골라요.', '초록 · 파랑으로도 바꿔 봐요.'],
               ['Press Turn camera on.', 'Pick Eraser or Blur below.', 'Try Green or Blue too.']) }),
    voice: (n, extra) => ({ n, act: 'voice', href: 'act/voice.html', extra,
      ko: 'AI 목소리', en: 'AI voice', what: k('쓴 글을 AI가 읽어요.', 'AI reads your words aloud.'), needs: SPK,
      steps: S(['하고 싶은 말을 써요.', '읽어 줘요를 눌러요.', '빠르기 · 높낮이를 바꿔 봐요.', '누구 목소리로?에서 목소리를 바꿔요.'],
               ['Write what you want to say.', 'Press Read it.', 'Change speed and pitch.', 'Pick a voice under Whose voice?']) }),
    myai: (n, mode, kinds, extra) => {
      const M = {
        hand:  { ko: '손을', en: 'Hand', cam: true },
        face:  { ko: '얼굴을', en: 'Face', cam: true },
        sound: { ko: '소리를', en: 'Sound', cam: false },
      }[mode];
      return { n, act: 'myai', href: 'ai/index.html', extra,
        ko: '내 AI 만들기', en: 'Make my AI', what: k(kinds.ko + '를 AI에게 가르쳐요.', 'Teach AI: ' + kinds.en + '.'), needs: M.cam ? CAM : MIC,
        steps: S(['왼쪽에서 ' + M.ko + ' 골라요.',
                  kinds.ko + ' 종류를 만들어요.',
                  M.cam ? '카메라 켜기를 눌러요.' : '마이크 켜기를 눌러요.',
                  M.cam ? '종류를 누르고, 꾹 눌러서 예시를 모아요.' : '종류를 누르고, 꾹 눌러서 소리를 모아요.',
                  '배우기 시작을 눌러요.', 'AI 이름을 쓰고 저장해요.'],
                 ['Choose ' + M.en + ' on the left.', 'Make kinds: ' + kinds.en + '.',
                  M.cam ? 'Press Turn camera on.' : 'Press Turn mic on.',
                  M.cam ? 'Pick a kind, then hold to collect.' : 'Pick a kind, then hold to collect sounds.',
                  'Press Start teaching.', 'Name your AI and save it.']) };
    },
    test: (n, mode, tryWhat) => ({ n, act: 'myai', href: 'ai/test.html',
      ko: '시험하기', en: 'Test it', what: k('처음 보는 것도 맞힐까요?', 'Can it guess something new?'), needs: mode === 'sound' ? MIC : CAM,
      steps: S(['저장한 내 AI를 골라요.', mode === 'sound' ? '마이크 켜기를 눌러요.' : '카메라 켜기를 눌러요.', tryWhat.ko, '틀리면 예시를 더 모아요.'],
               ['Pick the AI you saved.', mode === 'sound' ? 'Press Turn mic on.' : 'Press Turn camera on.', tryWhat.en, 'If it is wrong, collect more.']) }),
  };

  window.AILAB_LESSON_GROUPS = [
    { id: 'meet',  ko: 'AI 만나기',     en: 'Meet AI',       sub: k('AI가 보고 듣고 말해요.', 'AI that sees, hears and speaks.') },
    { id: 'teach', ko: '가르치기',      en: 'Teach',         sub: k('예시를 보여 주면 배워요.', 'Show examples, AI learns.') },
    { id: 'self',  ko: '스스로 배우기', en: 'Self-learning', sub: k('정답 대신 점수를 줘요.', 'Points instead of answers.') },
    { id: 'make',  ko: '만들기',        en: 'Make',          sub: k('내 AI로 작품을 만들어요.', 'Build with your AI.') },
  ];

  window.AILAB_LESSONS = [
    // ══════════ AI 만나기 ══════════
    { id: 'rps', no: 101, group: 'meet', icon: 'myai', min: 40, grade: LOW,
      ko: '가위바위보 AI 만들기', en: 'Rock-paper-scissors AI', sub: k('예시를 보여 주면 AI가 배워요.', 'Show examples, and AI learns.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('컴퓨터는 가위바위보를 어떻게 알까요?', 'How can a computer tell rock, paper, scissors?'), k('손 모양은 사람마다 달라요.', 'Every hand looks a little different.'))],
          k('AI도 배워야 알아요.', 'AI has to learn, too.')),
        ph(k('AI가 보는 법', 'How AI sees'), 10, [join(),
          card(1, k('카메라를 허용해 달라고 물어요. 허용을 눌러요.', 'The browser asks for the camera. Press Allow.')), card(2),
          ask(k('AI는 손을 어떻게 볼까요?', 'How does AI see a hand?'), k('손가락 마디를 점으로 봐요.', 'It sees finger joints as dots.'))],
          k('AI는 손을 점과 선으로 봐요.', 'AI sees a hand as dots and lines.')),
        ph(k('가르치는 법', 'How to teach'), 5, [
          two(k('두 가지 방법', 'Two ways'),
            { h: k('규칙으로', 'With rules'), lines: [k('사람이 정해 줘요.', 'People write the rules.'), k('“손가락 2개면 가위”', '“Two fingers = scissors”')] },
            { h: k('예시로', 'With examples'), tag: k('머신러닝', 'Machine learning'), lines: [k('손 사진을 많이 보여 줘요.', 'Show many hand photos.'), k('닮은 점은 AI가 찾아요.', 'AI finds what is alike.')] }),
          steps(k('AI를 가르치는 차례', 'Steps to teach AI'), [
            { h: k('종류 만들기', 'Make kinds'), s: k('가위 · 바위 · 보', 'Rock · paper · scissors') },
            { h: k('예시 모으기', 'Collect'), s: k('손을 보여 줘요', 'Show your hand') },
            { h: k('배우기', 'Learn'), s: k('AI가 닮은 점을 찾아요', 'AI finds what is alike') },
            { h: k('시험하기', 'Test'), s: k('새 손도 맞힐까?', 'Can it guess a new hand?') }],
            k('내 AI 만들기 화면도 이 차례예요.', 'The Make my AI screen follows these steps.'))],
          k('AI는 예시로 배워요.', 'AI learns from examples.')),
        ph(k('내 AI 만들기', 'Make my AI'), 15, [card(3, k('종류마다 예시를 비슷한 수로 모아요.', 'Collect about the same number for each kind.')), card(4), card(5)],
          k('예시를 고르게 모으면 잘 맞혀요.', 'Even examples, better guesses.')),
        ph(k('정리', 'Wrap-up'), 5, [
          ask(k('바위 예시만 많으면 어떻게 될까요?', 'What if there are only rock examples?'), k('내 AI로 해 본 것을 말해 봐요.', 'Tell what happened with your AI.')),
          key(k('AI는 예시로 배워요. 예시를 고르게 모아요.', 'AI learns from examples. Collect them evenly.'), k('저장한 AI는 만들기 수업(115)에서 또 써요.', 'We use the saved AI again in lesson 115.'))],
          k('예시가 고르면 AI도 고르게 맞혀요.', 'Even examples make a fair AI.')),
      ],
      cards: [C.look(1), C.sound(2), C.myai(3, 'hand', k('가위 · 바위 · 보', 'rock, paper, scissors')),
        C.test(4, 'hand', k('가위 · 바위 · 보를 내 봐요.', 'Show rock, paper or scissors.')), C.bg(5, true)] },

    { id: 'sound', no: 102, group: 'meet', icon: 'sound', min: 40, grade: LOW,
      ko: '소리를 알아듣는 AI', en: 'AI that hears', sub: k('소리도 예시로 가르쳐요.', 'Teach sounds with examples.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('눈을 감고 무슨 소리인지 맞혀 볼까요?', 'Close your eyes. What sound is it?'), k('선생님이 박수 · 휘파람을 내요.', 'The teacher claps or whistles.'))],
          k('귀로도 알아맞힐 수 있어요.', 'We can tell by ear, too.')),
        ph(k('AI가 듣는 법', 'How AI hears'), 10, [join(),
          card(1, k('마이크를 허용해 달라고 물어요. 허용을 눌러요.', 'The browser asks for the mic. Press Allow.')),
          ask(k('AI는 소리를 어떻게 들을까요?', 'How does AI hear?'), k('소리를 숫자로 바꿔서 들어요.', 'It turns sound into numbers.'))],
          k('AI는 소리를 숫자로 들어요.', 'AI hears sound as numbers.')),
        ph(k('소리 가르치기', 'Teach sounds'), 20, [
          steps(k('소리를 가르치는 차례', 'Steps to teach sounds'), [
            { h: k('종류 만들기', 'Make kinds'), s: k('박수 · 휘파람 · 조용', 'Clap · whistle · quiet') },
            { h: k('소리 모으기', 'Collect'), s: k('꾹 누른 채 소리 내요', 'Hold and make the sound') },
            { h: k('배우기', 'Learn'), s: k('AI가 닮은 점을 찾아요', 'AI finds what is alike') },
            { h: k('시험하기', 'Test'), s: k('새 소리도 맞힐까?', 'Can it guess a new sound?') }]),
          card(2, k('조용 종류도 꼭 만들어요.', 'Always make a “quiet” kind too.')), card(3), card(4)],
          k('조용할 때도 가르쳐야 해요.', 'Teach silence, too.')),
        ph(k('정리', 'Wrap-up'), 5, [
          ask(k('교실이 시끄러우면 어떻게 될까요?', 'What if the room is noisy?'), k('AI가 헷갈릴까요?', 'Will the AI get confused?')),
          key(k('AI는 들려준 소리만 알아요.', 'AI only knows the sounds it heard.'))],
          k('들려준 소리만 알아요.', 'It knows only what it heard.')),
      ],
      cards: [C.sound(1), C.myai(2, 'sound', k('박수 · 휘파람 · 조용', 'clap, whistle, quiet')),
        C.test(3, 'sound', k('박수 · 휘파람을 내 봐요.', 'Clap or whistle.')), C.voice(4, true)] },

    { id: 'face', no: 103, group: 'meet', icon: 'face', min: 40, grade: LOW,
      ko: '표정을 읽는 AI', en: 'AI that reads faces', sub: k('웃음 · 놀람을 가르쳐요.', 'Teach smiles and surprise.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('친구 기분은 어떻게 알 수 있을까요?', 'How can you tell how a friend feels?'), k('눈 · 입 모양을 봐요.', 'Look at the eyes and mouth.'))],
          k('얼굴에 기분이 보여요.', 'Feelings show on faces.')),
        ph(k('AI가 보는 얼굴', 'How AI sees faces'), 10, [join(), card(1),
          ask(k('AI는 얼굴을 어떻게 볼까요?', 'How does AI see a face?'), k('얼굴 위 점들의 자리를 봐요.', 'It looks at where the dots are.'))],
          k('AI는 얼굴을 점으로 봐요.', 'AI sees a face as dots.')),
        ph(k('표정 가르치기', 'Teach faces'), 20, [card(2, k('표정마다 예시를 비슷한 수로 모아요.', 'Collect about the same number per face.')), card(3)],
          k('여러 얼굴을 보여 줘야 잘 맞혀요.', 'Show many faces for better guesses.')),
        ph(k('정리', 'Wrap-up'), 5, [
          ask(k('AI가 내 기분을 다 알까요?', 'Does AI know how I really feel?'), k('웃는 척하면 어떻게 될까요?', 'What if I fake a smile?')),
          key(k('AI는 얼굴 모양만 봐요. 마음은 몰라요.', 'AI sees face shapes, not feelings.'))],
          k('AI는 마음을 몰라요.', 'AI does not know your heart.')),
      ],
      cards: [
        { ...C.look(1), what: k('AI가 내 얼굴을 따라와요.', 'AI follows your face.'),
          steps: S(['카메라 켜기를 눌러요.', '왼쪽에서 얼굴을 켜요.', '웃어 보고, 입을 벌려 봐요.', '점이 어떻게 움직이는지 봐요.'],
                   ['Press Turn camera on.', 'Turn on Face on the left.', 'Smile, then open your mouth.', 'Watch how the dots move.']) },
        C.myai(2, 'face', k('웃음 · 놀람 · 그냥', 'smile, surprised, plain')),
        C.test(3, 'face', k('웃음 · 놀람 표정을 지어 봐요.', 'Make a smile or a surprised face.'))] },

    { id: 'cutout', no: 104, group: 'meet', icon: 'bg', min: 40, grade: LOW,
      ko: '나만 남기는 AI', en: 'AI that cuts me out', sub: k('배경 바꾸기 · 투명 망토', 'New background · invisible cloak'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('사진에서 나만 남기려면 어떻게 할까요?', 'How do you keep only yourself in a photo?'), k('어디까지가 나일까요?', 'Where do you end?'))],
          k('AI가 나와 배경을 나눠요.', 'AI splits you from the background.')),
        ph(k('배경 바꾸기', 'New background'), 12, [join(), card(1),
          ask(k('AI는 어디까지가 나인지 어떻게 알까요?', 'How does AI know where you end?'), k('사람 사진을 아주 많이 보고 배웠어요.', 'It learned from very many photos of people.'))],
          k('AI는 픽셀마다 나인지 골라요.', 'AI decides pixel by pixel.')),
        ph(k('투명 망토', 'Invisible cloak'), 18, [
          card(2, k('카메라가 없어도 예시 사진으로 돼요.', 'A sample photo works without a camera.')),
          ask(k('왜 화분도 사라졌을까요?', 'Why did the plant vanish too?'), k('망토와 색이 비슷해요.', 'Its color is close to the cloak.')),
          card(3)],
          k('헷갈리면 더 가르치면 돼요.', 'If it is confused, teach it more.')),
        ph(k('정리', 'Wrap-up'), 5, [key(k('AI는 색과 모양으로 나눠요. 비슷하면 헷갈려요.', 'AI splits by color and shape. Look-alikes confuse it.'))],
          k('비슷하면 헷갈려요.', 'Look-alikes confuse AI.')),
      ],
      cards: [C.bg(1),
        { n: 2, act: 'cloak', href: 'act/color.html?a=cloak', ko: '투명 망토', en: 'Invisible cloak',
          what: k('고른 색이 투명해져요.', 'Your chosen color disappears.'), needs: NONE,
          steps: S(['투명 망토가 바로 보여요.', '망토가 사라졌는지 봐요.', '화분은 어떻게 됐는지 봐요.'],
                   ['The cloak view opens right away.', 'Check that the cloak is gone.', 'Look at what happened to the plant.']) },
        { n: 3, act: 'color', href: 'act/color.html?a=cloak', ko: '더 가르치기', en: 'Teach it more',
          what: k('화분은 망토가 아니라고 알려 줘요.', 'Tell AI the plant is not the cloak.'), needs: NONE,
          steps: S(['칠하기를 눌러요.', '망토 아님을 골라요.', '화분 위를 칠해요.', '투명 망토를 눌러 다시 봐요.'],
                   ['Press Paint.', 'Pick Not cloak.', 'Paint over the plant.', 'Press Invisibility cloak to check.']) }] },

    { id: 'voice', no: 105, group: 'meet', icon: 'voice', min: 40, grade: LOW,
      ko: '말하는 AI', en: 'AI that speaks', sub: k('글자를 소리로 바꿔요.', 'Turning letters into sound.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('컴퓨터는 어떻게 말할까요?', 'How does a computer talk?'), k('글자를 소리로 바꿔요.', 'It turns letters into sound.'))],
          k('글을 소리로 바꾸는 AI가 있어요.', 'Some AI turns text into speech.')),
        ph(k('AI 목소리', 'AI voice'), 15, [join(),
          card(1, k('목소리가 없으면 기기 설정에서 더해요.', 'No voice? Add one in device settings.')),
          steps(k('AI가 말하는 차례', 'How AI speaks'), [
            { h: k('나누기', 'Split'), s: k('글을 낱말로 나눠요', 'Into words') },
            { h: k('읽는 법', 'Read'), s: k('낱말마다 정해요', 'Decide each word') },
            { h: k('목소리', 'Voice'), s: k('소리를 만들어요', 'Make the sound') }])],
          k('AI는 글을 나눠서 읽어요.', 'AI splits text, then reads.')),
        ph(k('헷갈리는 글', 'Tricky text'), 15, [
          ask(k('“3:30”은 어떻게 읽을까요?', 'How do you read “3:30”?'), k('세 시 삼십 분? 삼 대 삼십?', 'Half past three? Three to thirty?')),
          card(2)],
          k('AI도 헷갈리는 글이 있어요.', 'Some text confuses AI.')),
        ph(k('정리', 'Wrap-up'), 5, [
          ask(k('AI 목소리는 어디에서 들을 수 있을까요?', 'Where do you hear AI voices?'), k('안내 방송 · 길 찾기 …', 'Announcements, maps …')),
          key(k('이 AI 목소리는 기기 안에서 만들어요.', 'This AI voice is made on the device.'))],
          k('기기 안에서 말해요.', 'It speaks on the device.')),
      ],
      cards: [C.voice(1),
        { n: 2, act: 'voice', href: 'act/voice.html', ko: '숫자 읽기', en: 'Reading numbers',
          what: k('AI가 숫자를 어떻게 읽을까요?', 'How does AI read numbers?'), needs: SPK,
          steps: S(['“1학년”을 써서 들어 봐요.', '“3:30”을 써서 들어 봐요.', '이상하게 읽는 글을 찾아봐요.'],
                   ['Write “1st grade” and listen.', 'Write “3:30” and listen.', 'Find text it reads oddly.']) }] },

    { id: 'find', no: 118, group: 'meet', icon: 'detect', min: 40, grade: LOW,
      ko: '물건을 찾는 AI', en: 'AI that finds things', sub: k('무엇이 어디 있는지 찾아요.', 'What is where — the AI finds it.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('사진 속 컵은 어디에 있을까요?', 'Where is the cup in the picture?'), k('손가락으로 짚어 봐요.', 'Point at it with your finger.'))],
          k('찾기는 무엇이 어디 있는지 알려 줘요.', 'Finding tells what and where.')),
        ph(k('물건 찾기', 'Find things'), 15, [join(),
          card(1, k('카메라를 허용해 달라고 물어요. 허용을 눌러요.', 'The browser asks for the camera. Press Allow.')),
          ask(k('AI는 왜 상자를 그릴까요?', 'Why does the AI draw boxes?'), k('무엇이 · 어디에 있는지 같이 알려 줘요.', 'It shows what and where together.'))],
          k('AI는 상자로 어디인지 알려 줘요.', 'The box shows where it is.')),
        ph(k('찾기 대결', 'Finding game'), 15, [card(2),
          two(k('알아보기와 찾기', 'Recognising vs finding'),
            { h: k('알아보기', 'Recognising'), lines: [k('사진 한 장에 답 하나', 'One answer per picture'), k('예: 가위바위보 AI', 'e.g. the rock-paper-scissors AI')] },
            { h: k('찾기', 'Finding'), tag: k('물체 탐지', 'Object detection'), lines: [k('물건마다 상자 하나', 'One box per thing'), k('여러 개를 한 번에 찾아요.', 'Many at once.')] }),
          card(3)],
          k('찾기는 여러 물건을 한 번에 봐요.', 'Finding sees many things at once.')),
        ph(k('정리', 'Wrap-up'), 5, [card(4),
          ask(k('AI가 모르는 물건을 보여 주면?', 'What if we show something it never learned?'), k('아는 것 중 닮은 것으로 말해요.', 'It names the closest thing it knows.')),
          key(k('AI는 배운 80가지만 찾아요.', 'The AI finds only the 80 it learned.'))],
          k('배운 것만 찾아요.', 'It finds only what it learned.')),
      ],
      cards: [
        { n: 1, act: 'detect', href: 'act/detect.html', ko: '물건 찾기', en: 'Find things', what: k('AI가 물건에 상자를 그려요.', 'The AI boxes the things it sees.'), needs: CAMS,
          steps: S(['카메라 켜기를 눌러요.', '물건을 보여 주고 찰칵! 찾기를 눌러요.', '카메라가 없으면 예시 사진을 눌러요.', '상자와 이름을 봐요.'],
                   ['Press Turn camera on.', 'Show a thing and press Snap & find.', 'No camera? Tap a sample photo.', 'Look at the boxes and names.']) },
        { n: 2, act: 'detect', href: 'act/detect.html', ko: '찾기 대결', en: 'Finding game', what: k('여러 물건을 한 번에 찾아요.', 'Find many things at once.'), needs: CAMS,
          steps: S(['AI가 아는 물건 80가지를 열어요.', '교실에서 그런 물건을 모아 한 번에 보여 줘요.', '예시 사진 과일 · 식탁도 눌러 봐요.', '찾은 것에서 몇 개인지 세요.'],
                   ['Open The 80 things the AI knows.', 'Gather some and show them at once.', 'Also tap the Fruit and Table samples.', 'Count them under Found.']) },
        { n: 3, act: 'detect', href: 'act/detect.html', extra: true, ko: '천천히 따라 보기', en: 'Follow slowly', what: k('움직여도 따라올까요?', 'Will it follow when things move?'), needs: CAM,
          steps: S(['천천히 따라 보기를 눌러요.', '물건을 천천히 움직여요.', '상자가 따라오는지 봐요.'],
                   ['Press Follow slowly.', 'Move a thing slowly.', 'See if the box follows.']) },
        { n: 4, act: 'detect', href: 'act/detect.html', ko: '모르는 물건', en: 'Unknown things', what: k('배우지 않은 물건은 뭐라고 할까요?', 'What does it say about things it never learned?'), needs: k('예시 사진', 'Sample photo'),
          steps: S(['예시 사진에서 공구를 눌러요.', '망치와 드라이버를 뭐라고 하는지 봐요.', '왜 그렇게 봤을지 이야기해요.'],
                   ['Tap the Tools sample photo.', 'See what it calls the hammer and screwdriver.', 'Talk about why it thought so.']) }] },

    { id: 'sure', no: 119, group: 'meet', icon: 'sure', min: 40, grade: MID,
      ko: '얼마나 확실해?', en: 'How sure is it?', sub: k('AI의 답에는 확신도가 있어요.', 'AI answers come with confidence.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('“아마 컵일걸”과 “분명 컵이야”는 무엇이 다를까요?', '“Maybe a cup” vs “surely a cup” — what is different?'), k('얼마나 확실한지가 달라요.', 'How sure you are.'))],
          k('AI도 얼마나 확실한지 말해요.', 'AI also says how sure it is.')),
        ph(k('확신도 보기', 'Read confidence'), 12, [join(),
          card(1, k('카메라를 허용해 달라고 물어요. 허용을 눌러요.', 'The browser asks for the camera. Press Allow.')),
          ask(k('왜 어떤 상자는 확신도가 낮을까요?', 'Why are some boxes less sure?'), k('반만 보이거나 어두우면요.', 'Half hidden, or too dark.'))],
          k('잘 안 보이면 덜 확실해요.', 'Hard to see, less sure.')),
        ph(k('기준 바꾸기', 'Move the line'), 18, [card(2),
          two(k('기준을 바꾸면?', 'Moving the line'),
            { h: k('기준을 낮추면', 'Lower line'), lines: [k('더 많이 찾아요.', 'Finds more.'), k('틀린 것도 늘어요.', 'More mistakes too.')] },
            { h: k('기준을 높이면', 'Higher line'), lines: [k('확실한 것만 남아요.', 'Only sure ones stay.'), k('놓치는 것도 생겨요.', 'Some get missed.')] }),
          ask(k('자율주행차는 기준을 어떻게 정해야 할까요?', 'Where should a self-driving car set its line?'), k('사람을 놓치면 안 돼요.', 'It must never miss a person.'))],
          k('기준은 사람이 정해요.', 'People set the line.')),
        ph(k('정리', 'Wrap-up'), 5, [key(k('AI의 답에는 확신도가 있어요. 기준은 쓰임에 맞게 정해요.', 'AI answers have confidence. Set the line for the job.'))],
          k('쓰임에 맞게 기준을 정해요.', 'Set the line for the job.')),
      ],
      cards: [
        { n: 1, act: 'detect', href: 'act/detect.html', ko: '확신도 읽기', en: 'Read confidence', what: k('상자마다 몇 %인지 봐요.', 'See the % on each box.'), needs: CAMS,
          steps: S(['예시 사진에서 차에서 본 길을 눌러요.', '가까운 차와 먼 신호등의 확신도를 비교해요.', '카메라로 물건을 반쯤 가리고 찍어요.', '확신도가 어떻게 바뀌는지 봐요.'],
                   ['Tap the From a car sample photo.', 'Compare a near car with far traffic lights.', 'Half-hide a thing on camera and snap.', 'See how the confidence changes.']) },
        { n: 2, act: 'detect', href: 'act/detect.html', ko: '기준 바꾸기', en: 'Move the line', what: k('기준을 내리고 올려 봐요.', 'Lower and raise the line.'), needs: k('예시 사진', 'Sample photo'),
          steps: S(['예시 사진에서 아침을 눌러요.', '손만 살짝 보이는 사람의 확신도를 봐요.', '확신도 칸을 70%로 올려 봐요.', '여행 사진은 20%로 내려 봐요.'],
                   ['Tap the Breakfast sample photo.', 'Check the person seen only by a hand.', 'Raise the line to 70%.', 'Lower it to 20% on the Travel photo.']) }] },

    // ══════════ 가르치기 ══════════
    { id: 'drive1', no: 106, group: 'teach', icon: 'drive', min: 40, grade: LOW,
      ko: '운전 따라 배우기 ①', en: 'Learn to drive ①', sub: k('보여 주면 따라 배워요.', 'Show it, and it copies.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('운전을 어떻게 가르칠까요?', 'How would you teach driving?'), k('말로? 보여 줘서?', 'By telling? By showing?'))],
          k('보여 주면 따라 배워요.', 'Show it, and it copies.')),
        ph(k('운전 보여 주기', 'Show driving'), 15, [join(), card(1),
          ask(k('AI는 무엇을 볼까요?', 'What does AI look at?'), k('트랙 그림이 아니라 센서 숫자 7개예요.', 'Not the track, just 7 sensor numbers.'))],
          k('AI는 센서 숫자만 봐요.', 'AI sees only sensor numbers.')),
        ph(k('AI가 운전해요', 'AI drives'), 15, [card(2),
          two(k('어떻게 가르쳤나요?', 'How did you teach?'),
            { h: k('곧게만', 'Only straight'), lines: [k('커브를 안 보여 줬어요.', 'No curves shown.'), k('커브에서 부딪혀요.', 'It crashes on curves.')] },
            { h: k('골고루', 'Evenly'), lines: [k('왼쪽 · 오른쪽 다 보여 줘요.', 'Show left and right.'), k('커브도 잘 돌아요.', 'It turns well.')] })],
          k('골고루 보여 줘야 잘 달려요.', 'Show everything to drive well.')),
        ph(k('정리', 'Wrap-up'), 5, [
          ask(k('한쪽 커브만 보여 주면 어떻게 될까요?', 'What if you show only one kind of curve?'), k('빨간 펜 동그라미가 떠요.', 'A red-pen circle appears.')),
          key(k('AI는 보여 준 것만 배워요.', 'AI learns only what it was shown.'), k('다음 시간에 새 트랙에서 시험해요.', 'Next time we test on new tracks.'))],
          k('보여 준 것만 배워요.', 'It learns only what it saw.')),
      ],
      cards: [
        { n: 1, act: 'drive', href: 'act/drive.html', ko: '운전 보여 주기', en: 'Show driving', what: k('내 운전을 AI가 보고 배워요.', 'AI watches you drive.'), needs: KEYS,
          steps: S(['속도에서 느리게를 골라요.', '출발을 눌러요.', '← → 로 운전해요.', '장면이 30개 넘으면 멈춤을 눌러요.'],
                   ['Pick Slow for speed.', 'Press Go.', 'Drive with ← →.', 'After 30 scenes, press Stop.']) },
        { n: 2, act: 'drive', href: 'act/drive.html', ko: 'AI 운전', en: 'AI drives', what: k('배운 AI가 혼자 달려요.', 'The AI drives by itself.'), needs: KEYS,
          steps: S(['배우기 시작을 눌러요.', '누가 운전할까요?에서 AI를 골라요.', '출발을 눌러요.', '부딪히면 내가 더 보여 줘요.', 'AI 저장 · 불러오기에서 보관함에 저장해요.'],
                   ['Press Start teaching.', 'Pick AI under Who drives?', 'Press Go.', 'If it crashes, show more.', 'Save it under Save · load AI.']) }] },

    { id: 'drive2', no: 107, group: 'teach', icon: 'drive', min: 40, grade: MID,
      ko: '운전 따라 배우기 ②', en: 'Learn to drive ②', sub: k('처음 보는 길도 달릴까요?', 'Can it drive a new road?'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('처음 보는 길도 달릴 수 있을까요?', 'Can it drive a road it never saw?'), k('지난 시간 AI로 해 봐요.', 'Try last lesson’s AI.'))],
          k('새 길이 진짜 시험이에요.', 'A new road is the real test.')),
        ph(k('새 트랙', 'New track'), 15, [join(), card(1),
          ask(k('왜 새 트랙에서 부딪혔을까요?', 'Why did it crash on the new track?'), k('그런 커브를 본 적이 없어요.', 'It never saw curves like that.'))],
          k('배운 적 없는 것은 어려워요.', 'What it never learned is hard.')),
        ph(k('대회', 'Contest'), 15, [card(2), card(3)],
          k('여러 길을 가르치면 새 길도 달려요.', 'Teach many roads, and it drives new ones.')),
        ph(k('정리', 'Wrap-up'), 5, [
          ask(k('진짜 자율주행차는 무엇을 더 배워야 할까요?', 'What else must a real self-driving car learn?'), k('사람 · 신호등 · 비 …', 'People, lights, rain …')),
          key(k('AI는 많이, 골고루 배워야 해요.', 'AI must learn a lot, and evenly.'))],
          k('많이, 골고루 배워요.', 'Learn a lot, and evenly.')),
      ],
      cards: [
        { n: 1, act: 'drive', href: 'act/drive.html', ko: '새 트랙', en: 'New track', what: k('처음 보는 트랙에서 달려요.', 'Drive a track it never saw.'), needs: KEYS,
          steps: S(['AI 저장 · 불러오기를 열어 지난 AI를 골라요.', '트랙에서 바꾸기를 눌러요.', '처음 보는 트랙을 골라요.', 'AI로 출발해요. 부딪히면 더 가르쳐요.'],
                   ['Open Save · load AI and pick last time’s AI.', 'Press Change under Track.', 'Pick Unseen track.', 'Go with AI. If it crashes, teach more.']) },
        { n: 2, act: 'drive', href: 'act/drive.html', ko: '대회', en: 'Contest', what: k('트랙 3개를 완주할까요?', 'Can it finish all 3 tracks?'), needs: KEYS,
          steps: S(['대회 — 트랙 3개를 열어요.', '대회 트랙 3개 달리기를 눌러요.', '어디서 부딪혔는지 봐요.', '그 트랙에서 더 가르치고 다시 해요.'],
                   ['Open Race — 3 tracks.', 'Press Run the 3 race tracks.', 'See where it crashed.', 'Teach on that track and try again.']) },
        { n: 3, act: 'drive', href: 'act/drive.html', extra: true, ko: '고급 운전', en: 'Advanced', what: k('빠르기까지 가르쳐요.', 'Teach speed too.'), needs: KEYS,
          steps: S(['운전 교실에서 고급을 골라요.', '빨라지고 느려지며 운전해요.', '배우기 시작을 누르고 AI로 달려요.'],
                   ['Pick Advanced in Driving class.', 'Drive faster and slower.', 'Press Start teaching, then let AI drive.']) }] },

    { id: 'eye1', no: 108, group: 'teach', icon: 'eye', min: 40, grade: MID,
      ko: 'AI 눈 들여다보기 ①', en: 'Inside AI eyes ①', sub: k('그림 보는 AI를 만들어요.', 'Build an AI that sees pictures.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('AI는 그림을 어떻게 볼까요?', 'How does AI see a picture?'), k('아주 작은 흑백 그림으로 봐요.', 'As a tiny black-and-white picture.'))],
          k('AI는 32×32 작은 그림을 봐요.', 'AI sees a tiny 32×32 picture.')),
        ph(k('예시 모으기', 'Collect'), 15, [join(),
          card(1, k('카메라가 없으면 그리기로 해요.', 'No camera? Use Draw.')),
          ask(k('몇 장이면 될까요?', 'How many do we need?'), k('종류마다 20장이면 충분해요.', 'About 20 per kind is enough.'))],
          k('종류마다 고르게 모아요.', 'Collect evenly for each kind.')),
        ph(k('배우기', 'Learn'), 15, [
          steps(k('AI가 그림을 보는 차례', 'How AI sees a picture'), [
            { h: k('그림', 'Picture'), s: k('내가 보여 준 것', 'What I show') },
            { h: k('작은 그림', 'Tiny'), s: k('32×32 흑백', '32×32 gray') },
            { h: k('필터', 'Filters'), s: k('무늬를 찾아요', 'Find patterns') },
            { h: k('AI의 답', 'Answer'), s: k('○ △ ☆ 중 하나', 'One of ○ △ ☆') }]),
          card(2)],
          k('AI는 무늬를 찾아서 알아봐요.', 'AI finds patterns to recognise.')),
        ph(k('정리', 'Wrap-up'), 5, [
          ask(k('삐뚤게 그려도 맞힐까요?', 'Will it guess a tilted drawing?'), k('다음 시간에 속여 봐요.', 'Next time we try to fool it.')),
          key(k('AI는 모은 그림으로 배워요.', 'AI learns from the pictures we collect.'))],
          k('모은 그림으로 배워요.', 'It learns from what we collect.')),
      ],
      cards: [
        { n: 1, act: 'eye', href: 'act/eye.html', ko: '예시 모으기', en: 'Collect', what: k('○ △ ☆ 그림을 모아요.', 'Collect ○ △ ☆ pictures.'), needs: k('카메라 또는 마우스', 'Camera or mouse'),
          steps: S(['어떻게 보여 줄까요?에서 그리기를 골라요.', '종류를 눌러요.', '그림을 그리고 보여 주기를 눌러요.', '종류마다 20장쯤 모아요.', '바쁘면 예시 그림 넣기 (○ △ ☆)를 눌러요.'],
                   ['Pick Draw under How to show.', 'Pick a kind.', 'Draw, then press Show.', 'Collect about 20 per kind.', 'In a hurry? Press Add sample pictures (○ △ ☆).']) },
        { n: 2, act: 'eye', href: 'act/eye.html', ko: '배우기', en: 'Learn', what: k('AI가 그림을 배워요.', 'AI learns the pictures.'), needs: k('마우스', 'Mouse'),
          steps: S(['배우기 시작을 눌러요.', '맞힌 비율을 봐요.', '새 그림을 그려 AI의 답을 봐요.'],
                   ['Press Start teaching.', 'Look at the accuracy.', 'Draw a new one and see the answer.']) }] },

    { id: 'eye2', no: 109, group: 'teach', icon: 'eye', min: 40, grade: MID,
      ko: 'AI 눈 들여다보기 ②', en: 'Inside AI eyes ②', sub: k('AI 안을 보고, 속여 봐요.', 'Look inside, then fool it.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('AI는 그림의 어디를 볼까요?', 'Where in the picture does AI look?'), k('AI 안을 들여다봐요.', 'Let’s look inside.'))],
          k('AI 안에도 볼 것이 있어요.', 'There is something to see inside.')),
        ph(k('들여다보기', 'Look inside'), 15, [join(), card(1),
          ask(k('파란 칸 · 빨간 칸은 무엇일까요?', 'What do blue and red cells mean?'), k('밝으면 · 어두우면 반응해요.', 'They react to bright or dark.'))],
          k('AI는 스스로 무늬를 만들어요.', 'AI makes its own patterns.')),
        ph(k('속이기', 'Fool it'), 15, [card(2),
          two(k('어떻게 배웠나요?', 'How did it learn?'),
            { h: k('그대로 배우기', 'As is'), lines: [k('모은 그림만 봐요.', 'Only the pictures.'), k('기울이면 자주 틀려요.', 'Tilted ones often fail.')] },
            { h: k('흔들어 배우기', 'With shaking'), tag: k('데이터 늘리기', 'Augmentation'), lines: [k('돌리고 옮겨서 봐요.', 'Rotated and moved too.'), k('기울여도 더 잘 맞혀요.', 'Tilted ones work better.')] })],
          k('흔들어서 배우면 덜 속아요.', 'Shaken learning is harder to fool.')),
        ph(k('정리', 'Wrap-up'), 5, [
          ask(k('AI를 속이면 왜 위험할까요?', 'Why is fooling AI dangerous?'), k('표지판을 잘못 보면?', 'What if it misreads a road sign?')),
          key(k('AI도 속을 수 있어요.', 'AI can be fooled.'))],
          k('AI도 속아요.', 'AI can be fooled.')),
      ],
      cards: [
        { n: 1, act: 'eye', href: 'act/eye.html', ko: '들여다보기', en: 'Look inside', what: k('AI가 만든 무늬를 봐요.', 'See the patterns AI made.'), needs: NONE,
          steps: S(['예시 그림 넣기 (○ △ ☆)를 눌러요.', '배우기 시작을 눌러요.', 'AI가 배운 것 들여다보기에서 필터 8개를 봐요.', '특징 지도도 봐요.'],
                   ['Press Add sample pictures (○ △ ☆).', 'Press Start teaching.', 'See the 8 filters under Look inside.', 'Look at the feature maps too.']) },
        { n: 2, act: 'eye', href: 'act/eye.html', ko: '속이기', en: 'Fool it', what: k('그림을 바꿔서 물어봐요.', 'Change the picture and ask.'), needs: NONE,
          steps: S(['AI 속이기에서 그림을 바꿔 봐요.', '속이기 시험을 봐요.', '데이터 늘리기에서 돌리기를 켜요.', '다시 배우고 속이기 시험을 비교해요.'],
                   ['Change the picture under Trick the AI.', 'Look at the fooling test.', 'Turn on Rotate under Augmentation.', 'Learn again and compare the test.']) }] },

    { id: 'color', no: 110, group: 'teach', icon: 'color', min: 40, grade: LOW,
      ko: '색을 배우는 로봇', en: 'Color robot', sub: k('칠해서 가르쳐요.', 'Teach by painting.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('로봇은 색을 어떻게 알까요?', 'How does a robot know colors?'), k('색도 숫자로 봐요.', 'It sees colors as numbers.'))],
          k('색도 숫자예요.', 'Colors are numbers, too.')),
        ph(k('칠해서 가르치기', 'Paint to teach'), 15, [join(), card(1),
          ask(k('AI는 칠한 점으로 무엇을 배울까요?', 'What does AI learn from the paint?'), k('칠한 픽셀의 색이 예시예요.', 'Painted pixel colors are the examples.'))],
          k('칠한 점이 AI의 예시예요.', 'Painted dots are the examples.')),
        ph(k('색 지도', 'Color map'), 15, [card(2),
          ask(k('어두워지면 왜 틀릴까요?', 'Why does it fail in the dark?'), k('어두운 색은 배운 적이 없어요.', 'It never learned dark colors.'))],
          k('그 조명에서도 가르치면 나아져요.', 'Teach in that light, and it improves.')),
        ph(k('정리', 'Wrap-up'), 5, [key(k('AI는 가르친 색만 알아요.', 'AI knows only the colors it was taught.'))],
          k('가르친 색만 알아요.', 'It knows only taught colors.')),
      ],
      cards: [
        { n: 1, act: 'color', href: 'act/color.html', ko: '칠해서 가르치기', en: 'Paint to teach', what: k('색을 칠하면 AI가 배워요.', 'Paint, and AI learns.'), needs: NONE,
          steps: S(['무엇을 해 볼까요?에서 색 고르기 로봇을 골라요.', '무엇을 칠할까요?에서 종류를 골라요.', '사진 위를 칠해요.', 'AI가 본 것을 봐요.'],
                   ['Pick Color sorting robot under What to try.', 'Pick a kind under What to paint.', 'Paint on the photo.', 'Look at What the AI sees.']) },
        { n: 2, act: 'color', href: 'act/color.html', ko: '색 지도', en: 'Color map', what: k('AI가 색을 나눈 경계를 봐요.', 'See where AI splits colors.'), needs: NONE,
          steps: S(['색 지도에서 경계를 봐요.', '밝기를 낮춰 봐요.', '틀린 곳을 더 칠해요.', '로봇 미션도 해 봐요.'],
                   ['Look at the borders on the color map.', 'Turn the brightness down.', 'Paint more where it is wrong.', 'Try the robot mission.']) }] },

    { id: 'word', no: 111, group: 'teach', icon: 'word', min: 40, grade: MID,
      ko: '글을 잇는 AI', en: 'AI that writes on', sub: k('다음 글자를 맞혀요.', 'Guessing the next letter.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('“토끼는 깡충 …” 다음 글자는?', '“The bunny hops …” what comes next?'), k('읽은 글로 맞혀요.', 'Guess from what you read.'))],
          k('다음 글자를 맞혀요.', 'Guess the next letter.')),
        ph(k('글 가르치기', 'Teach text'), 15, [join(), card(1),
          ask(k('AI는 글을 어떻게 배울까요?', 'How does AI learn text?'), k('앞 글자를 보고 다음 글자를 맞혀요.', 'It guesses the next letter from the ones before.'))],
          k('맞히기를 되풀이하며 배워요.', 'It learns by guessing again and again.')),
        ph(k('이어 쓰기', 'Write on'), 15, [card(2),
          ask(k('구구단을 배운 AI는 7 × 8을 맞힐까요?', 'Can an AI that read times tables answer 7 × 8?'), k('그럴듯하게 틀리기도 해요.', 'It can be wrong in a believable way.')),
          card(3)],
          k('AI도 그럴듯하게 틀려요.', 'AI can be believably wrong.')),
        ph(k('정리', 'Wrap-up'), 5, [key(k('말하는 AI도 다음 낱말을 맞혀요.', 'Chat AIs also guess the next word.'))],
          k('다음 낱말 맞히기예요.', 'It is next-word guessing.')),
      ],
      cards: [
        { n: 1, act: 'word', href: 'act/word.html', ko: '글 가르치기', en: 'Teach text', what: k('AI에게 글을 읽혀요.', 'Let AI read some text.'), needs: NONE,
          steps: S(['예시 글에서 동물을 골라요.', '배우기 시작을 눌러요.', '틀린 정도가 내려가는지 봐요.'],
                   ['Pick Animals in the sample texts.', 'Press Start teaching.', 'Watch the error go down.']) },
        { n: 2, act: 'word', href: 'act/word.html', ko: '이어 쓰기', en: 'Write on', what: k('AI가 글을 이어 써요.', 'AI continues the text.'), needs: NONE,
          steps: S(['시작 글자를 써요.', '이어 쓰기를 눌러요.', '온도를 바꿔서 다시 해요.', '구구단 글로도 해 봐요.'],
                   ['Type a letter in Start with.', 'Press Write on.', 'Change the temperature and try again.', 'Try the times-table text too.']) },
        { n: 3, act: 'word', href: 'act/word.html', extra: true, ko: '맞히기 대결', en: 'Guessing match', what: k('나와 AI가 다음 글자를 맞혀요.', 'You and AI guess the next letter.'), needs: NONE,
          steps: S(['맞히기 대결에서 새 문제를 눌러요.', '다음 글자를 내요.', '누가 더 많이 맞혔는지 봐요.'],
                   ['Press New question in the match.', 'Enter your next letter.', 'See who got more right.']) }] },

    { id: 'fair', no: 112, group: 'teach', icon: 'fair', min: 40, grade: MID,
      ko: '공정한 AI?', en: 'Fair AI?', sub: k('기록이 틀리면 AI도 틀려요.', 'Wrong records, wrong AI.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('작년 기록이 틀렸다면 어떻게 될까요?', 'What if last year’s records were unfair?'), k('AI는 기록을 정답으로 믿어요.', 'AI trusts records as answers.'))],
          k('AI는 기록을 믿어요.', 'AI trusts the records.')),
        ph(k('AI 만들기', 'Make the AI'), 12, [join(), card(1),
          ask(k('실력이 같은데 왜 다를까요?', 'Same skills — why different results?'), k('AI가 묻는 질문을 봐요.', 'Look at the questions AI asks.'))],
          k('틀린 기록은 틀린 AI를 만들어요.', 'Unfair records make an unfair AI.')),
        ph(k('고치기', 'Fix it'), 18, [card(2),
          ask(k('“2반인가”를 가렸는데 왜 그대로일까요?', 'We hid “Class 2” — why no change?'), k('통학 버스로 알아챌 수 있어요.', 'The school bus gives it away.'))],
          k('기록을 고쳐야 공정해져요.', 'Fix the records to make it fair.')),
        ph(k('정리', 'Wrap-up'), 5, [
          ask(k('우리 주변 AI는 공정할까요?', 'Are the AIs around us fair?'), k('누가 확인해야 할까요?', 'Who should check?')),
          key(k('공정은 AI를 만드는 사람이 지켜요.', 'People who build AI must keep it fair.'))],
          k('사람이 공정을 지켜요.', 'People keep AI fair.')),
      ],
      cards: [
        { n: 1, act: 'fair', href: 'act/fair.html', ko: 'AI 만들기', en: 'Make the AI', what: k('작년 기록으로 선발 AI를 만들어요.', 'Build a picking AI from last year.'), needs: NONE,
          steps: S(['작년 기록을 읽어요.', '1번 “작년 기록 그대로 AI 만들기”를 눌러요.', '세 친구가 어떻게 되는지 봐요.', 'AI가 묻는 질문을 위에서부터 따라가요.'],
                   ['Read last year’s records.', 'Press 1, Make the AI from last year’s records.', 'See what happens to the three friends.', 'Follow the AI’s questions from the top.']) },
        { n: 2, act: 'fair', href: 'act/fair.html', ko: '고치기', en: 'Fix it', what: k('정보를 가리고 기록을 고쳐요.', 'Hide info and fix the records.'), needs: NONE,
          steps: S(['2번 “‘2반인가’ 정보 가리기”를 눌러요.', '3번 “‘통학 버스’도 가리기”를 눌러요.', '4번 “기록을 실력대로 고치기”를 눌러요.', '비교표에서 합격률을 비교해요.'],
                   ['Press 2, Hide ‘In Class 2?’.', 'Press 3, Also hide ‘School bus’.', 'Press 4, Fix the records by skill.', 'Compare pass rates in Comparison.']) }] },

    // ══════════ 스스로 배우기 ══════════
    { id: 'clean', no: 113, group: 'self', icon: 'cleaner', min: 40, grade: LOW,
      ko: '청소 로봇', en: 'Cleaning robot', sub: k('정답 대신 점수를 줘요.', 'Points instead of answers.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('청소기는 어떻게 방을 다 치울까요?', 'How does a robot clean the whole room?'), k('규칙대로? 스스로?', 'By rules? By itself?'))],
          k('방법은 여러 가지예요.', 'There are many ways.')),
        ph(k('규칙 청소기', 'Rule robots'), 10, [join(), card(1)],
          k('규칙은 사람이 정해요.', 'People write the rules.')),
        ph(k('배우는 청소기', 'Learning robot'), 20, [
          two(k('가르치기와 무엇이 다를까요?', 'How is it different from teaching?'),
            { h: k('가르치기', 'Teaching'), lines: [k('정답을 보여 줘요.', 'Show the answers.')] },
            { h: k('스스로 배우기', 'Self-learning'), tag: k('강화학습', 'Reinforcement'), lines: [k('잘하면 점수만 줘요.', 'Only give points.'), k('수백 번 해 보며 찾아요.', 'It tries hundreds of times.')] }),
          card(2),
          ask(k('벽 벌점이 없으면 어떻게 될까요?', 'What if crashing costs nothing?'), k('바꿔서 해 봐요.', 'Change it and see.')),
          card(3)],
          k('점수를 어떻게 주느냐가 중요해요.', 'How you give points matters.')),
        ph(k('정리', 'Wrap-up'), 5, [key(k('AI는 점수를 많이 받는 쪽을 찾아요.', 'AI finds the way to get more points.'))],
          k('점수 받는 쪽을 찾아요.', 'It chases the points.')),
      ],
      cards: [
        { n: 1, act: 'cleaner', href: 'act/cleaner.html', ko: '규칙 청소기', en: 'Rule robots', what: k('규칙대로 도는 청소기예요.', 'Robots that follow rules.'), needs: NONE,
          steps: S(['청소기에서 규칙 하나를 골라요.', '시합 (150걸음)을 눌러요.', '치운 비율을 봐요.', '다른 규칙도 해 봐요.'],
                   ['Pick a rule robot.', 'Press Race (150 steps).', 'Look at the share cleaned.', 'Try another rule.']) },
        { n: 2, act: 'cleaner', href: 'act/cleaner.html', ko: '배우는 청소기', en: 'Learning robot', what: k('스스로 연습하는 청소기예요.', 'A robot that practises by itself.'), needs: NONE,
          steps: S(['배우는 청소기를 골라요.', '연습하기 (600판)를 눌러요.', '시합 (150걸음)을 눌러요.', '규칙 청소기와 비교해요.'],
                   ['Pick Learning cleaner.', 'Press Practice (600 rounds).', 'Press Race (150 steps).', 'Compare with the rule robots.']) },
        { n: 3, act: 'cleaner', href: 'act/cleaner.html', ko: '상과 벌점 바꾸기', en: 'Change the points', what: k('점수를 바꾸면 어떻게 될까요?', 'What if we change the points?'), needs: NONE,
          steps: S(['상과 벌점에서 벽에 부딪히면을 바꿔요.', '다시 연습하기를 눌러요.', '시합하고 시합 기록을 비교해요.'],
                   ['Change Bumping a wall under the points.', 'Press Practice again.', 'Run a match and compare the records.']) }] },

    { id: 'evolve', no: 114, group: 'self', icon: 'evolve', min: 40, grade: MID,
      ko: '진화하는 생물', en: 'Evolving creature', sub: k('세대를 거듭하며 걷는 법을 찾아요.', 'Finding how to walk, generation by generation.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('걷는 법을 모르는 생물이 걸을 수 있을까요?', 'Can a creature that cannot walk learn to?'), k('잘한 생물만 남겨요.', 'Keep only the best ones.'))],
          k('잘한 것을 남겨요.', 'Keep the best.')),
        ph(k('진화시키기', 'Evolve'), 15, [join(), card(1),
          steps(k('한 세대가 지나는 차례', 'One generation'), [
            { h: k('24마리', '24 creatures'), s: k('모두 걸어 봐요', 'All try walking') },
            { h: k('6마리 남기기', 'Keep 6'), s: k('잘한 순서로', 'The best ones') },
            { h: k('조금 바꾸기', 'Change a bit'), s: k('돌연변이', 'Mutation') },
            { h: k('다음 세대', 'Next generation'), s: k('다시 걸어요', 'Walk again') }])],
          k('잘한 것을 남기고 조금씩 바꿔요.', 'Keep the best, change a little.')),
        ph(k('상 바꾸기', 'Change the reward'), 15, [card(2),
          ask(k('멀리 가기만 점수로 주면 어떻게 걸을까요?', 'If only distance scores, how will it move?'), k('굴러가기도 해요.', 'It may just roll.'))],
          k('AI는 점수 주는 대로 배워요.', 'AI learns what the points reward.')),
        ph(k('정리', 'Wrap-up'), 5, [key(k('무엇에 점수를 줄지는 사람이 정해요.', 'People decide what earns points.'))],
          k('점수는 사람이 정해요.', 'People set the points.')),
      ],
      cards: [
        { n: 1, act: 'evolve', href: 'act/evolve.html', ko: '진화시키기', en: 'Evolve', what: k('생물이 걷는 법을 찾아요.', 'The creature finds how to walk.'), needs: NONE,
          steps: S(['몸에서 하나를 골라요.', '멀리 가기를 골라요.', '진화 (30세대)를 눌러요.', '세대마다 점수를 봐요.'],
                   ['Pick a body.', 'Pick Go far.', 'Press Evolve (30 generations).', 'Watch the score per generation.']) },
        { n: 2, act: 'evolve', href: 'act/evolve.html', ko: '상 바꾸기', en: 'Change the reward', what: k('점수를 바꾸면 걸음도 바뀌어요.', 'New points, new walking.'), needs: NONE,
          steps: S(['뒤집히지 않고 멀리 가기를 골라요.', '처음부터를 누르고 다시 진화시켜요.', '걷는 모습을 비교해요.', '다른 땅에서도 걸려 봐요.'],
                   ['Pick Go far without flipping.', 'Press Start over and evolve again.', 'Compare how they walk.', 'Try them on other ground.']) }] },

    // ══════════ 만들기 ══════════
    { id: 'flow', no: 115, group: 'make', icon: 'flow', min: 40, grade: LOW,
      ko: '규칙으로 놀아요', en: 'Play with rules', sub: k('내 AI로 “이러면 저래!”', 'If this, then that — with my AI'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('가위를 내면 AI가 “가위!”라고 말하게 하려면?', 'How do we make AI say “Scissors!” when we show scissors?'), k('만약 ~하면 ~해요.', 'If …, then ….'))],
          k('규칙은 “만약 ~하면”이에요.', 'A rule is “if …, then …”.')),
        ph(k('규칙 만들기', 'Make rules'), 20, [join(),
          card(1, k('가르친 AI가 없으면 그냥 보기로 해요.', 'No saved AI? Use Just look.')),
          card(2),
          ask(k('규칙 차례를 바꾸면 어떻게 될까요?', 'What if we change the rule order?'), k('위에서부터 차례로 물어요.', 'It asks from the top down.'))],
          k('위에서부터 차례로 물어봐요.', 'It asks from the top down.')),
        ph(k('순서 놀이', 'Order game'), 10, [card(3)],
          k('차례대로 해내면 성공이에요.', 'Do them in order to win.')),
        ph(k('정리', 'Wrap-up'), 5, [key(k('규칙과 차례로 AI 작품을 만들어요.', 'Rules and order make AI projects.'), k('다음은 블록으로 만들어요.', 'Next, we build with blocks.'))],
          k('규칙과 차례예요.', 'Rules and order.')),
      ],
      cards: [
        { n: 1, act: 'flow', href: 'ai/play.html?a=flow', ko: '규칙 놀이', en: 'Rule game', what: k('“만약 가위면 → 가위!”를 만들어요.', 'Make “if scissors → Scissors!”.'), needs: CAM,
          steps: S(['왼쪽 손 칸을 켜고 내 AI 이름을 골라요.', '카메라 켜기를 눌러요.', '규칙 놀이에서 규칙 만들기를 눌러요.', '칩을 골라 규칙 3개를 만들어요.'],
                   ['Turn on Hand on the left and pick your AI.', 'Press Turn camera on.', 'Press Make a rule in the rule game.', 'Pick chips to make 3 rules.']) },
        { n: 2, act: 'flow', href: 'ai/play.html?a=flow', ko: '순서도로 보기', en: 'See the flowchart', what: k('규칙이 그림으로 바뀌어요.', 'Rules become a picture.'), needs: CAM,
          steps: S(['순서도를 눌러요.', '위에서부터 차례로 묻는지 봐요.', '지금 맞는 갈래에 불이 켜져요.', '마름모를 눌러 조건을 바꿔 봐요.'],
                   ['Press Flowchart.', 'See it asks from the top down.', 'The matching branch lights up.', 'Tap a diamond to change the condition.']) },
        { n: 3, act: 'flow', href: 'ai/play.html?a=flow', ko: '순서 놀이', en: 'Order game', what: k('①, ② 차례대로 해내요.', 'Do ① then ② in order.'), needs: CAM,
          steps: S(['순서 놀이를 눌러요.', '할 차례를 정해요.', '차례대로 해내면 성공!'],
                   ['Press Order game.', 'Set the order.', 'Do them in order to win!']) }] },

    { id: 'gesture', no: 120, group: 'make', icon: 'gesture', min: 40, grade: LOW,
      ko: '손짓으로 명령해요', en: 'Commands by gesture', sub: k('엄지 척 하면 AI가 움직여요.', 'Thumbs up, and the AI acts.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('말없이 “좋아!”를 어떻게 전할까요?', 'How do you say “Great!” without words?'), k('엄지를 척 들어요.', 'Give a thumbs up.'))],
          k('손짓도 말이 돼요.', 'Gestures are words, too.')),
        ph(k('손짓 보기', 'See gestures'), 10, [join(),
          card(1, k('카메라를 허용해 달라고 물어요. 허용을 눌러요.', 'The browser asks for the camera. Press Allow.')),
          ask(k('AI는 엄지 척을 어떻게 알까요?', 'How does the AI know a thumbs up?'), k('손 마디 점의 모양을 봐요.', 'It looks at the shape of the hand dots.'))],
          k('AI는 손짓 다섯 가지를 이미 알아요.', 'The AI already knows five gestures.')),
        ph(k('손짓 명령', 'Gesture commands'), 20, [
          steps(k('손짓 명령 만드는 차례', 'Making gesture commands'), [
            { h: k('손 켜기', 'Hand on'), s: k('그냥 보기', 'Just look') },
            { h: k('만약', 'If'), s: k('엄지 척이면', 'If thumbs up') },
            { h: k('말하기', 'Say'), s: k('“좋아요!”', '“Great!”') },
            { h: k('또 만들기', 'More'), s: k('브이 · 검지 위로', 'Victory · pointing up') }]),
          card(2, k('지금 맞는 칩에 불이 켜져요.', 'The chip that matches now lights up.')),
          card(3)],
          k('손짓으로 AI 작품을 움직여요.', 'Gestures can drive an AI project.')),
        ph(k('정리', 'Wrap-up'), 5, [
          ask(k('손짓 명령은 어디에 쓰일까요?', 'Where could gesture commands help?'), k('말하기 힘들 때 · 멀리서 …', 'When speaking is hard, from far away …')),
          key(k('손짓도 AI에게 주는 명령이에요.', 'A gesture is a command for the AI.'))],
          k('손짓도 명령이에요.', 'Gestures are commands.')),
      ],
      cards: [
        { n: 1, act: 'look', href: 'ai/play.html?a=look', ko: '손짓 보기', en: 'See gestures', what: k('AI가 내 손짓을 알아맞혀요.', 'The AI names your gesture.'), needs: CAM,
          steps: S(['카메라 켜기를 눌러요.', '엄지 척 · 브이 · 검지 위로를 해 봐요.', 'AI가 지금 보는 것을 봐요.', '엄지 아래 · 사랑해도 해 봐요.'],
                   ['Press Turn camera on.', 'Try thumbs up, victory and pointing up.', 'Look at What the AI sees now.', 'Try thumbs down and I love you too.']) },
        { n: 2, act: 'flow', href: 'ai/play.html?a=flow', ko: '손짓 규칙', en: 'Gesture rules', what: k('“엄지 척 → 좋아요!”를 만들어요.', 'Make “thumbs up → Great!”.'), needs: CAM,
          steps: S(['왼쪽 손 칸을 켜고 그냥 보기를 골라요.', '카메라 켜기를 눌러요.', '규칙 만들기에서 엄지 척을 골라요.', 'AI가 할 말에 “좋아요!”를 써요.', '브이 · 검지 위로 규칙도 만들어요.'],
                   ['Turn on Hand on the left and pick Just look.', 'Press Turn camera on.', 'In Make a rule, pick Thumbs up.', 'Write “Great!” in AI says.', 'Add Victory and Pointing up rules too.']) },
        { n: 3, act: 'flow', href: 'ai/play.html?a=flow', extra: true, ko: '손짓 순서 놀이', en: 'Gesture order game', what: k('손짓을 차례대로 해내요.', 'Do gestures in order.'), needs: CAM,
          steps: S(['순서 놀이를 눌러요.', '엄지 척 → 브이 → 주먹 차례를 정해요.', '차례대로 해내면 성공!'],
                   ['Press Order game.', 'Set thumbs up → victory → fist.', 'Do them in order to win!']) }] },

    { id: 'block', no: 116, group: 'make', icon: 'block', min: 40, grade: MID,
      ko: '블록으로 말하는 AI', en: 'Talking AI blocks', sub: k('블록을 끼워 작품을 만들어요.', 'Snap blocks to build.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('순서도를 블록으로 만들 수 있을까요?', 'Can we build the flowchart with blocks?'), k('만약 · 말하기 블록이 있어요.', 'There are If and Say blocks.'))],
          k('블록으로도 규칙을 만들어요.', 'Blocks can make rules too.')),
        ph(k('블록 맛보기', 'Try blocks'), 10, [join(), card(1)],
          k('센서 블록이 보고 들어요.', 'Sensor blocks see and hear.')),
        ph(k('내 AI 블록', 'My AI blocks'), 20, [
          steps(k('말하는 AI 만드는 차례', 'Building a talking AI'), [
            { h: k('보기', 'Look'), s: k('내 AI가 본 것', 'What my AI sees') },
            { h: k('만약', 'If'), s: k('가위라면', 'If scissors') },
            { h: k('말하기', 'Say'), s: k('AI 목소리로', 'With AI voice') },
            { h: k('반복', 'Repeat'), s: k('계속 봐요', 'Keep looking') }]),
          card(2, k('가르친 AI가 없으면 손가락 수 블록으로 해요.', 'No saved AI? Use the finger-count block.')),
          card(3)],
          k('블록도 위에서부터 차례로 해요.', 'Blocks also run top to bottom.')),
        ph(k('정리', 'Wrap-up'), 5, [key(k('블록은 글로 된 코드가 돼요.', 'Blocks become written code.'), k('작품은 보관함에 저장해요.', 'Save your work in My box.'))],
          k('블록은 코드가 돼요.', 'Blocks become code.')),
      ],
      cards: [
        { n: 1, act: 'block', href: 'code/index.html?mode=block', ko: '블록 맛보기', en: 'Try blocks', what: k('센서 블록을 써 봐요.', 'Try a sensor block.'), needs: CAM,
          steps: S(['센서 묶음을 열어요.', '손가락 수 블록을 끼워요.', '실행을 눌러요.', '손가락을 바꿔 보여 줘요.'],
                   ['Open the Sensor group.', 'Snap in the finger-count block.', 'Press Run.', 'Show different fingers.']) },
        { n: 2, act: 'block', href: 'code/index.html?mode=block', ko: '말하는 AI', en: 'Talking AI', what: k('내 AI가 본 것을 말해요.', 'Say what my AI sees.'), needs: k('카메라 · 스피커', 'Camera · speaker'),
          steps: S(['센서에서 내 AI 블록을 꺼내요.', '내 AI 이름을 골라요.', '만약 블록에 끼워요.', 'AI 목소리로 말하기를 붙여요.', '실행하고 보관함에 저장해요.'],
                   ['Take the My AI block from Sensor.', 'Pick your AI’s name.', 'Put it inside an If block.', 'Add Say with AI voice.', 'Run it, then Save to My box.']) },
        { n: 3, act: 'python', href: 'code/index.html?mode=block', extra: true, ko: '파이썬 엿보기', en: 'Peek at Python', what: k('블록이 글로 바뀌어요.', 'Blocks turn into text.'), needs: NONE,
          steps: S(['오른쪽 코드 탭을 눌러요.', '블록이 어떤 글이 됐는지 봐요.', '블록을 바꾸면 글도 바뀌어요.'],
                   ['Press the Code tab on the right.', 'See the text your blocks became.', 'Change a block; the text changes.']) }] },

    { id: 'python', no: 117, group: 'make', icon: 'python', min: 40, grade: HIGH,
      ko: '파이썬 첫걸음', en: 'First steps in Python', sub: k('블록 대신 글로 코딩해요.', 'Code with text instead of blocks.'),
      phases: [
        ph(k('생각 열기', 'Warm-up'), 5, [title(),
          ask(k('블록을 글로 쓸 수 있을까요?', 'Can we write blocks as text?'), k('블록 코드 탭에서 봤어요.', 'We saw it in the Code tab.'))],
          k('코드는 글로 쓴 블록이에요.', 'Code is blocks in writing.')),
        ph(k('파이썬 맛보기', 'Try Python'), 10, [join(), card(1)],
          k('print는 글을 보여 줘요.', 'print shows text.')),
        ph(k('센서 · 내 AI', 'Sensors · my AI'), 20, [card(2),
          ask(k('오류가 나면 어떻게 할까요?', 'What do we do with an error?'), k('결과 칸 첫 줄을 읽어요.', 'Read the first line in the output.')),
          card(3)],
          k('틀려도 괜찮아요. 오류가 알려 줘요.', 'Mistakes are fine. Errors tell you why.')),
        ph(k('정리', 'Wrap-up'), 5, [key(k('블록과 파이썬은 같은 일을 해요.', 'Blocks and Python do the same thing.'))],
          k('블록과 파이썬은 같아요.', 'Blocks and Python match.')),
      ],
      cards: [
        { n: 1, act: 'python', href: 'code/index.html?mode=python', ko: '파이썬 맛보기', en: 'Try Python', what: k('글을 바꾸고 실행해요.', 'Change the text and run.'), needs: NONE,
          steps: S(['실행을 눌러요.', '따옴표 안 글을 바꿔요.', '다시 실행해요.'],
                   ['Press Run.', 'Change the text in quotes.', 'Run it again.']) },
        { n: 2, act: 'python', href: 'code/index.html?mode=python', ko: '내 AI로 말하기', en: 'Speak with my AI', what: k('예제를 고쳐서 써요.', 'Edit an example.'), needs: k('카메라 · 스피커', 'Camera · speaker'),
          steps: S(['예제에서 “내 AI 로 말하기”를 골라요.', '실행을 눌러요.', 'AI 이름을 내 AI로 바꿔요.', '할 말을 바꿔요.'],
                   ['Pick Talk with my AI in Examples.', 'Press Run.', 'Change the AI name to yours.', 'Change what it says.']) },
        { n: 3, act: 'python', href: 'code/index.html?mode=python', extra: true, ko: '오류 고치기', en: 'Fix an error', what: k('일부러 틀려 봐요.', 'Make a mistake on purpose.'), needs: NONE,
          steps: S(['따옴표 하나를 지워요.', '실행하고 결과 칸을 읽어요.', '색칠된 줄을 고쳐요.'],
                   ['Delete one quote mark.', 'Run and read the output.', 'Fix the colored line.']) }] },
  ];
})();
