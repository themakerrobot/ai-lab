// ═══════════════════════════════════════════════════════════
// 수업 화면 — 수업 목록 · 수업 한 장 · 발표 · 학생 수업 참여
// ═══════════════════════════════════════════════════════════
// lessons.js · icons.js (· menu.js · nav.js) 다음에 불러온다.
//   <main id="lesson" data-page="home"></main>   index.html          첫 화면 (입구 둘 + 수업 묶음)
//   <main id="lesson" data-page="list"></main>   lesson/index.html   선생님 수업 목록
//   <main id="lesson" data-page="view"></main>   lesson/view.html    수업 한 장 (?n=수업번호)
//   <main id="lesson" data-page="show"></main>   lesson/show.html    발표 (?n= · ?s=슬라이드 · ?print=1)
//   <main id="lesson" data-page="class"></main>  class/index.html    학생 수업 참여 (?n= 가 없으면 번호 넣기)
// 슬라이드는 1280×720 으로 그리고 화면 크기에 맞춰 줄인다 (발표 · 작은 그림 · 인쇄 모두 같은 그림).
// 발표 화면은 상단바가 없어 nav.js 가 없을 수 있다 — 말 · 사이트 맨 위는 여기서 따로 구한다.

(function () {
  const me = document.currentScript;
  const ROOT = new URL('../../', me.src).href;
  const LESSONS = window.AILAB_LESSONS || [];
  const ICON = window.AILAB_ICON || (() => '');

  let lang = 'ko';
  try {
    const s = localStorage.getItem('language');
    if (s === 'ko' || s === 'en') lang = s;
    else lang = /^ko/i.test(navigator.language || 'ko') ? 'ko' : 'en';
  } catch (e) {}
  const en = lang === 'en';
  const T = o => (o == null ? '' : typeof o === 'string' ? o : (o[lang] || o.ko || ''));
  const K = (ko, enText) => (en ? enText : ko);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CIRC = n => '①②③④⑤⑥⑦⑧⑨⑩'[n - 1] || String(n);
  const href = p => ROOT + p;

  const find = no => LESSONS.find(l => String(l.no) === String(no).trim());
  const ready = () => LESSONS.filter(l => !l.soon);
  const flat = L => {
    const out = [];
    let t = 0;
    L.phases.forEach((p, pi) => { p.start = t; t += p.min; p.slides.forEach(s => out.push({ s, p, pi })); });
    return out;
  };
  const card = (L, n) => L.cards.find(c => c.n === n);
  const minTxt = m => en ? m + ' min' : m + '분';
  const meta = (L, n) => [T(L.grade), minTxt(L.min), n != null ? K('슬라이드 ' + n + '장', n + ' slides') : '']
    .filter(Boolean).map(esc).join(' · ');

  // 묶음 색 (활동 색과 같다) · 묶음 안 차례
  const GROUPS_ALL = window.AILAB_LESSON_GROUPS || [];
  const GCOLOR = { meet: 'red', teach: 'green', self: 'brown', make: 'blue' };
  const groupOf = L => GROUPS_ALL.find(g => g.id === L.group) || null;
  const colorOf = L => GCOLOR[L.group] || 'red';
  const orderIn = L => LESSONS.filter(x => x.group === L.group).indexOf(L) + 1;

  // 수업 카드 — 위는 괘선 그림판(묶음 색), 아래는 제목 · 한 줄 · (선생님 쪽) 학년 · 시간 · 슬라이드
  const lessonCard = (L, link, student) => {
    const g = groupOf(L);
    return '<a class="lc c-' + colorOf(L) + '" href="' + link + '">'
      + '<div class="lc-art">' + ICON(L.icon) + '<span class="lc-ord">' + orderIn(L) + '</span></div>'
      + '<div class="lc-body">' + (g ? '<span class="lc-grp">' + esc(T(g)) + '</span>' : '')
      + '<b>' + esc(T(L)) + '</b><small>' + esc(T(L.sub)) + '</small>'
      + (student ? '' : '<div class="lc-meta"><span><i class="fa-solid fa-user-graduate"></i>' + esc(T(L.grade)) + '</span>'
        + '<span><i class="fa-solid fa-clock"></i>' + minTxt(L.min) + '</span>'
        + '<span><i class="fa-solid fa-images"></i>' + K(flat(L).length + '장', flat(L).length + ' slides') + '</span></div>')
      + '</div></a>';
  };

  // 학생이 들어오는 주소 (슬라이드에 보여 줄 짧은 글)
  const classUrl = L => href('class/index.html?n=' + L.no);
  // QR — shared/vendor/qrcode (기기 안에서 그린다). 찍히도록 늘 흰 바탕 · 검은 칸 (어둡게에서도 뒤집지 않는다)
  const qrSVG = url => {
    if (typeof window.qrcode !== 'function') return '';
    const qr = window.qrcode(0, 'M');
    qr.addData(url); qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += 'M' + c + ' ' + r + 'h1v1h-1z';
    return '<svg class="qr" viewBox="-3 -3 ' + (n + 6) + ' ' + (n + 6) + '" shape-rendering="crispEdges" role="img" aria-label="QR">'
      + '<rect x="-3" y="-3" width="' + (n + 6) + '" height="' + (n + 6) + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  };

  // ── 슬라이드 한 장 (1280×720) ──
  function slideHTML(L, it, i, total) {
    const s = it.s;
    let body = '';
    if (s.t === 'title') {
      body = '<div class="sl-body sl-title"><div><h1>' + esc(T(L)) + '</h1><p>' + esc(T(L.sub)) + '</p>'
        + '<div class="sl-meta">' + meta(L) + '</div></div>'
        + '<div class="sl-art">' + ICON(L.icon) + '</div></div>';
    } else if (s.t === 'ask') {
      body = '<div class="sl-body sl-ask"><span class="sl-lab">' + K('질문', 'Question') + '</span>'
        + '<h2>' + esc(T(s.q)) + '</h2>' + (s.hint ? '<p>' + esc(T(s.hint)) + '</p>' : '') + '</div>';
    } else if (s.t === 'two') {
      const box = (x, ans) => '<div class="sl-box' + (ans ? ' ans' : '') + '"><h3>' + esc(T(x.h))
        + (x.tag ? ' <small>' + esc(T(x.tag)) + '</small>' : '') + '</h3>'
        + x.lines.map(l => '<p>' + esc(T(l)) + '</p>').join('') + '</div>';
      body = '<div class="sl-body sl-two"><h2>' + esc(T(s.title)) + '</h2><div class="sl-cols">' + box(s.a, false) + box(s.b, true) + '</div></div>';
    } else if (s.t === 'steps') {
      body = '<div class="sl-body sl-steps"><h2>' + esc(T(s.title)) + '</h2><ol>'
        + s.items.map((x, k) => '<li><span class="sl-n">' + (k + 1) + '</span><b>' + esc(T(x.h)) + '</b><small>' + esc(T(x.s)) + '</small></li>').join('')
        + '</ol></div>';
    } else if (s.t === 'join') {
      body = '<div class="sl-body sl-join"><div class="sl-jl"><h2>' + K('이제 각자 기기로', 'Now on your own device') + '</h2><ol>'
        + '<li><span class="sl-n">1</span>' + K('카메라 앱을 켜요', 'Open the camera app') + '</li>'
        + '<li><span class="sl-n">2</span>' + K('QR을 찍어요', 'Point it at the QR') + '</li>'
        + '<li><span class="sl-n">3</span>' + K('뜨는 주소를 눌러요', 'Tap the link that appears') + '</li></ol>'
        + '<div class="sl-url">' + K('카메라가 없으면: AI Lab › 수업 참여 › ', 'No camera? AI Lab › Join › ') + esc(T(L)) + '</div></div>'
        + '<div class="sl-jr">' + qrSVG(classUrl(L)) + '</div></div>';
    } else if (s.t === 'card') {
      const c = card(L, s.n);
      body = '<div class="sl-body sl-card"><div class="sl-big">' + CIRC(c.n) + '</div><div class="sl-ct">'
        + '<span class="sl-lab">' + K('학생 화면 ' + CIRC(c.n) + '번 카드', 'Student card ' + CIRC(c.n)) + (c.extra ? ' · ' + K('먼저 끝낸 사람', 'If you finish early') : '') + '</span>'
        + '<h2>' + esc(T(c)) + '</h2><p>' + esc(T(c.what)) + '</p>'
        + '<div class="sl-needs">' + K('준비물', 'Needs') + ' · ' + esc(T(c.needs)) + '</div></div>'
        + '<div class="sl-art">' + ICON(c.act) + '</div></div>';
    } else if (s.t === 'key') {
      body = '<div class="sl-body sl-key"><span class="sl-lab">' + K('핵심', 'Key point') + '</span><h2>' + esc(T(s.text)) + '</h2></div>';
    }
    return '<div class="sl is-' + s.t + '">'
      + '<div class="sl-ph">' + esc(T(it.p)) + '<span>' + esc(T(L)) + '</span></div>'
      + body
      + (s.note ? '<div class="sl-note"><b>' + K('참고', 'Note') + '</b>' + esc(T(s.note)) + '</div>' : '')
      + '<div class="sl-no">' + (i + 1) + ' / ' + total + '</div></div>';
  }

  const root = document.getElementById('lesson');
  if (!root) return;
  const page = root.dataset.page;
  const q = new URLSearchParams(location.search);
  const setTitle = t => { document.title = t + ' — AI Lab'; };

  // ═══ 첫 화면 ═══
  if (page === 'home') {
    const DOORS = window.AILAB_DOORS || [];
    const GROUPS = window.AILAB_LESSON_GROUPS || [];
    let h = '<div class="sheet-top"><h2>' + K('인공지능 수업', 'AI lessons') + '</h2><p>' + K('보고, 가르치고, 만들어 봐요.', 'Look, teach, then make.') + '</p>'
      + '<a class="guide-link" href="' + href('guide/index.html') + '"><i class="fa-solid fa-book-open"></i> ' + K('사용 가이드', 'How to use') + '</a></div>';
    h += '<div class="hm-doors">' + DOORS.map(d => '<a class="hm-door c-' + d.color + '" href="' + href(d.href) + '">' + ICON(d.id)
      + '<div><small>' + esc(T(d.note)) + '</small><b>' + esc(T(d)) + '</b><span>' + esc(T(d.sub)) + '</span></div></a>').join('') + '</div>';
    h += '<div class="hm-groups">' + GROUPS.map(g => '<section><h3>' + esc(T(g)) + '</h3><p>' + esc(T(g.sub)) + '</p><ul>'
      + LESSONS.filter(L => L.group === g.id).map(L => '<li><a href="' + href('lesson/view.html?n=' + L.no) + '">' + esc(T(L)) + '</a></li>').join('')
      + '</ul></section>').join('') + '</div>';
    root.innerHTML = '<div class="sheet-wrap"><div class="sheet">' + h + '</div></div>';
    return;
  }

  // ═══ 선생님 수업 목록 ═══
  if (page === 'list') {
    setTitle(K('수업', 'Lessons'));
    let h = '<div class="sheet-top"><h2>' + K('수업', 'Lessons') + '</h2><p>' + K('슬라이드는 선생님 화면에, 실습은 학생 기기에.', 'Slides on your screen, practice on student devices.') + '</p></div>';
    h += '<div class="ls-how">'
      + [[K('설명', 'Explain'), K('슬라이드를 띄우고 말로 설명해요.', 'Show the slides and talk.')],
         [K('참여', 'Join'), K('학생은 QR을 찍거나 수업 참여에서 골라요.', 'Students scan the QR or pick it in Join.')],
         [K('실습', 'Practice'), K('슬라이드 ②번 = 학생 화면 ②번 카드', 'Slide ② = student card ②')]]
        .map((x, k) => '<div><span class="no">' + (k + 1) + '</span><b>' + x[0] + '</b><small>' + x[1] + '</small></div>').join('')
      + '</div>';
    (GROUPS_ALL.length ? GROUPS_ALL : [{ id: undefined }]).forEach(g => {
      const list = ready().filter(L => L.group === g.id);
      if (!list.length) return;
      if (g.id) h += '<h3 class="ls-group c-' + (GCOLOR[g.id] || 'red') + '">' + esc(T(g)) + '<small>' + esc(T(g.sub)) + '</small></h3>';
      h += '<div class="lc-grid">' + list.map(L => lessonCard(L, href('lesson/view.html?n=' + L.no))).join('') + '</div>';
    });
    root.innerHTML = '<div class="sheet-wrap"><div class="sheet">' + h + '</div></div>';
    return;
  }

  // ═══ 학생 수업 참여 ═══
  if (page === 'class') {
    const L = q.get('n') ? find(q.get('n')) : null;
    if (!L || L.soon) {                                 // 수업 고르기 (QR 로 오면 바로 아래 카드 화면)
      setTitle(K('수업 참여', 'Join'));
      let h = '<div class="sheet-top"><h2>' + K('수업을 골라요', 'Pick your lesson') + '</h2><p>' + K('선생님이 말한 수업을 눌러요.', 'Tap the lesson your teacher says.') + '</p></div>';
      (GROUPS_ALL.length ? GROUPS_ALL : [{ id: undefined }]).forEach(g => {
        const list = ready().filter(x => x.group === g.id);
        if (!list.length) return;
        if (g.id) h += '<h3 class="ls-group c-' + (GCOLOR[g.id] || 'red') + '">' + esc(T(g)) + '</h3>';
        h += '<div class="lc-grid student">' + list.map(x => lessonCard(x, href('class/index.html?n=' + x.no), true)).join('') + '</div>';
      });
      root.innerHTML = '<div class="sheet-wrap"><div class="sheet">' + h + '</div></div>';
      return;
    }
    setTitle(T(L));
    try { localStorage.setItem('ailab-class', String(L.no)); } catch (e) {}   // 활동 화면의 '수업으로' 가 여기로 돌아온다
    const g = groupOf(L);
    let h = '<div class="lv-hero c-' + colorOf(L) + ' small"><div class="lc-art">' + ICON(L.icon) + '</div><div class="lv-ht">'
      + (g ? '<span class="lc-grp">' + esc(T(g)) + '</span>' : '') + '<h2>' + esc(T(L)) + '</h2>'
      + '<p>' + K('선생님이 말하는 번호 카드를 열어요. 새 탭으로 열려요.', 'Open the card number your teacher says. It opens in a new tab.') + '</p></div>'
      + '<a class="cl-other" href="' + href('class/index.html') + '">' + K('다른 수업', 'Other lesson') + '</a></div><div class="cl-cards">';
    L.cards.forEach(c => {
      h += '<section class="cl-card' + (c.extra ? ' extra' : '') + '">'
        + '<div class="cl-top"><span class="cl-n">' + CIRC(c.n) + '</span>' + ICON(c.act)
        + '<div><b>' + esc(T(c)) + '</b><small>' + esc(T(c.what)) + '</small></div></div>'
        + '<div class="cl-need">' + K('준비물', 'Needs') + ' · ' + esc(T(c.needs)) + (c.extra ? ' <span class="redpen">' + K('먼저 끝낸 사람', 'If you finish early') + '</span>' : '') + '</div>'
        + '<ol>' + (c.steps[lang] || c.steps.ko).map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>'
        + '<a class="db go cl-open" target="_blank" rel="noopener" href="' + href(c.href) + '">' + CIRC(c.n) + ' ' + K('열기', 'Open') + ' <i class="fa-solid fa-arrow-up-right-from-square"></i></a>'
        + '</section>';
    });
    h += '</div>';
    root.innerHTML = '<div class="sheet-wrap"><div class="sheet">' + h + '</div></div>';
    return;
  }

  // ── 아래는 수업 한 장 · 발표 — 주소에 수업 번호(?n=)가 있어야 한다 ──
  const L = find(q.get('n') || '');
  if (!L || L.soon) {
    root.innerHTML = '<div class="sheet-wrap"><div class="sheet"><div class="sheet-top"><h2>' + K('수업을 찾지 못했어요', 'Lesson not found') + '</h2></div>'
      + '<p class="lv-miss"><a href="' + href('lesson/index.html') + '">' + K('수업 목록으로', 'Back to lessons') + '</a></p></div></div>';
    return;
  }
  const all = flat(L);

  // ═══ 수업 한 장 ═══
  if (page === 'view') {
    setTitle(T(L));
    let h = '<a class="lv-back" href="' + href('lesson/index.html') + '"><i class="fa-solid fa-arrow-left"></i> ' + K('수업 목록', 'Lessons') + '</a>';
    const g = groupOf(L);
    h += '<div class="lv-hero c-' + colorOf(L) + '"><div class="lc-art">' + ICON(L.icon) + '<span class="lc-ord">' + orderIn(L) + '</span></div><div class="lv-ht">'
      + (g ? '<span class="lc-grp">' + esc(T(g)) + '</span>' : '') + '<h2>' + esc(T(L)) + '</h2><p>' + esc(T(L.sub)) + '</p>'
      + '<div class="lv-meta"><span><i class="fa-solid fa-user-graduate"></i>' + esc(T(L.grade)) + '</span><span><i class="fa-solid fa-clock"></i>' + minTxt(L.min) + '</span>'
      + '<span><i class="fa-solid fa-images"></i>' + K('슬라이드 ' + all.length + '장', all.length + ' slides') + '</span><span><i class="fa-solid fa-id-card"></i>' + K('학생 카드 ' + L.cards.length + '장', L.cards.length + ' student cards') + '</span></div>';
    h += '<div class="lv-act">'
      + '<a class="db go" href="' + href('lesson/show.html?n=' + L.no) + '"><i class="fa-solid fa-play"></i> ' + K('발표 시작', 'Present') + '</a>'
      + '<a class="db" target="_blank" rel="noopener" href="' + classUrl(L) + '">' + K('학생 화면', 'Student page') + ' <i class="fa-solid fa-arrow-up-right-from-square"></i></a>'
      + '<button class="db" type="button" id="lvPlan"><i class="fa-solid fa-print"></i> ' + K('지도안 인쇄', 'Print plan') + '</button>'
      + '<a class="db" target="_blank" rel="noopener" href="' + href('lesson/show.html?n=' + L.no + '&print=1') + '"><i class="fa-solid fa-print"></i> ' + K('슬라이드 인쇄', 'Print slides') + '</a></div></div></div>';

    h += '<h3 class="lv-h">' + K('수업 흐름', 'Lesson flow') + '</h3><div class="lv-flow">'
      + L.phases.map((p, pi) => '<a href="#ph' + pi + '" style="flex:' + p.min + '"><b>' + esc(T(p)) + '</b><small>' + minTxt(p.min) + '</small></a>').join('') + '</div>';

    let k = 0;
    L.phases.forEach((p, pi) => {
      h += '<section class="lv-ph" id="ph' + pi + '"><h4>' + esc(T(p)) + ' <small>' + p.start + '–' + (p.start + p.min) + (en ? ' min' : '분') + '</small></h4><div class="lv-thumbs">';
      p.slides.forEach(() => {
        h += '<a class="thumb" href="' + href('lesson/show.html?n=' + L.no + '&s=' + (k + 1)) + '" title="' + (k + 1) + '">' + slideHTML(L, all[k], k, all.length) + '</a>';
        k++;
      });
      h += '</div><p class="lv-key"><span>' + K('핵심', 'Key') + '</span>' + esc(T(p.key)) + '</p></section>';
    });

    // 지도안 — 화면에서도 보이고, '지도안 인쇄' 는 이것만 뽑는다
    h += '<section class="plan"><h3 class="lv-h">' + K('지도안', 'Lesson plan') + ' <small>' + esc(T(L)) + ' · ' + meta(L) + '</small></h3>'
      + '<table class="mk-table"><thead><tr><th>' + K('시간', 'Time') + '</th><th>' + K('단계', 'Step') + '</th><th>' + K('슬라이드', 'Slides') + '</th><th>' + K('학생 카드', 'Student cards') + '</th><th>' + K('핵심', 'Key point') + '</th></tr></thead><tbody>';
    k = 0;
    L.phases.forEach(p => {
      const from = k + 1; k += p.slides.length;
      const cards = p.slides.filter(s => s.t === 'card').map(s => { const c = card(L, s.n); return CIRC(c.n) + ' ' + esc(T(c)); });
      h += '<tr><td>' + p.start + '–' + (p.start + p.min) + (en ? ' min' : '분') + '</td><td><b>' + esc(T(p)) + '</b></td><td>' + (from === k ? from : from + '–' + k) + '</td><td>' + (cards.join('<br>') || '—') + '</td><td>' + esc(T(p.key)) + '</td></tr>';
    });
    h += '</tbody></table><div class="plan-cards">';
    L.cards.forEach(c => {
      h += '<div><b>' + CIRC(c.n) + ' ' + esc(T(c)) + (c.extra ? ' <small>(' + K('먼저 끝낸 사람', 'early finishers') + ')</small>' : '') + '</b><ol>'
        + (c.steps[lang] || c.steps.ko).map(x => '<li>' + esc(x) + '</li>').join('') + '</ol></div>';
    });
    h += '</div></section>';

    root.innerHTML = '<div class="sheet-wrap"><div class="sheet lv">' + h + '</div></div>';
    document.getElementById('lvPlan').addEventListener('click', () => {
      document.body.classList.add('print-plan');
      window.print();
    });
    addEventListener('afterprint', () => document.body.classList.remove('print-plan'));
    return;
  }

  // ═══ 발표 ═══
  if (page === 'show') {
    setTitle(T(L));
    if (q.get('print')) {                              // 슬라이드 인쇄: 한 장에 한 쪽
      root.innerHTML = all.map((it, i) => '<div class="pr-page">' + slideHTML(L, it, i, all.length) + '</div>').join('');
      document.body.classList.add('print-deck');
      addEventListener('load', () => setTimeout(() => window.print(), 300));
      return;
    }
    let i = Math.min(all.length, Math.max(1, parseInt(q.get('s'), 10) || 1)) - 1;
    root.innerHTML = '<div class="sh-stage"><div class="sh-fit"></div></div>'
      + '<div class="sh-bar">'
      + '<a class="db" href="' + href('lesson/view.html?n=' + L.no) + '" title="' + K('수업으로 (Esc)', 'Back (Esc)') + '"><i class="fa-solid fa-xmark"></i></a>'
      + '<span class="sh-ph"></span><span class="sh-prog"><i></i></span>'
      + '<button class="db" type="button" data-go="-1" title="' + K('앞 장 (←)', 'Previous (←)') + '"><i class="fa-solid fa-arrow-left"></i></button>'
      + '<span class="sh-no"></span>'
      + '<button class="db" type="button" data-go="1" title="' + K('다음 장 (→)', 'Next (→)') + '"><i class="fa-solid fa-arrow-right"></i></button>'
      + '<button class="db" type="button" id="shFs" title="' + K('전체화면 (F)', 'Full screen (F)') + '"><i class="fa-solid fa-expand"></i></button></div>';
    const stage = root.querySelector('.sh-stage'), fit = root.querySelector('.sh-fit');
    const phEl = root.querySelector('.sh-ph'), noEl = root.querySelector('.sh-no'), prog = root.querySelector('.sh-prog i');
    const scale = () => {
      const r = stage.getBoundingClientRect();
      const k = Math.min(r.width / 1280, r.height / 720);
      fit.style.transform = 'translate(-50%,-50%) scale(' + k + ')';
    };
    const show = () => {
      const it = all[i];
      fit.innerHTML = slideHTML(L, it, i, all.length);
      phEl.textContent = T(it.p);
      noEl.textContent = (i + 1) + ' / ' + all.length;
      prog.style.width = ((i + 1) / all.length * 100) + '%';
      root.querySelector('[data-go="-1"]').disabled = i === 0;
      root.querySelector('[data-go="1"]').disabled = i === all.length - 1;
      history.replaceState(null, '', '?n=' + L.no + '&s=' + (i + 1));
    };
    const go = d => { const n = Math.min(all.length - 1, Math.max(0, i + d)); if (n !== i) { i = n; show(); } };
    root.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => go(+b.dataset.go)));
    stage.addEventListener('click', e => { const r = stage.getBoundingClientRect(); go(e.clientX - r.left < r.width * 0.3 ? -1 : 1); });
    let sx = null;
    stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) { e.preventDefault(); go(dx < 0 ? 1 : -1); } });
    const fsBtn = root.querySelector('#shFs');
    const toggleFs = () => { if (!document.documentElement.requestFullscreen) return; document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); };
    fsBtn.addEventListener('click', toggleFs);
    if (!document.documentElement.requestFullscreen) fsBtn.hidden = true;
    document.addEventListener('fullscreenchange', () => { fsBtn.innerHTML = document.fullscreenElement ? '<i class="fa-solid fa-compress"></i>' : '<i class="fa-solid fa-expand"></i>'; });
    addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(1); }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); go(-1); }
      else if (e.key === 'Home') { i = 0; show(); }
      else if (e.key === 'End') { i = all.length - 1; show(); }
      else if (e.key === 'f' || e.key === 'F') toggleFs();
      else if (e.key === 'Escape' && !document.fullscreenElement) location.href = href('lesson/view.html?n=' + L.no);
    });
    addEventListener('resize', scale);
    show(); scale();
  }
})();
