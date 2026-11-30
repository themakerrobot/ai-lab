// ═══════════════════════════════════════════════════════════
// 수업 화면 — 수업 목록 · 수업 한 장 · 발표 · 학생 수업 참여
// ═══════════════════════════════════════════════════════════
// lessons.js · icons.js (· menu.js · nav.js) 다음에 불러온다.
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

  // 학생이 들어오는 주소 (슬라이드에 보여 줄 짧은 글)
  const classUrl = L => href('class/index.html?n=' + L.no);
  const shortUrl = u => u.replace(/^https?:\/\//, '').replace(/index\.html/, '');

  // ── 슬라이드 한 장 (1280×720) ──
  function slideHTML(L, it, i, total) {
    const s = it.s;
    let body = '';
    if (s.t === 'title') {
      body = '<div class="sl-body sl-title"><div><h1>' + esc(T(L)) + '</h1><p>' + esc(T(L.sub)) + '</p>'
        + '<div class="sl-meta">' + meta(L) + ' · ' + K('수업 번호', 'Lesson') + ' <b>' + L.no + '</b></div></div>'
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
        + '<li><span class="sl-n">1</span>' + K('AI Lab 열기', 'Open AI Lab') + '</li>'
        + '<li><span class="sl-n">2</span>' + K('수업 참여 누르기', 'Press Join') + '</li>'
        + '<li><span class="sl-n">3</span>' + K('번호 ' + L.no + ' 넣기', 'Type ' + L.no) + '</li></ol>'
        + '<div class="sl-url">' + esc(shortUrl(classUrl(L))) + '</div></div>'
        + '<div class="sl-jr"><small>' + K('수업 번호', 'Lesson number') + '</small><b>' + L.no + '</b></div></div>';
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

  // ═══ 선생님 수업 목록 ═══
  if (page === 'list') {
    setTitle(K('수업', 'Lessons'));
    let h = '<div class="sheet-top"><h2>' + K('수업', 'Lessons') + '</h2><p>' + K('슬라이드는 선생님 화면에, 실습은 학생 기기에.', 'Slides on your screen, practice on student devices.') + '</p></div>';
    h += '<div class="ls-how">'
      + [[K('설명', 'Explain'), K('슬라이드를 띄우고 말로 설명해요.', 'Show the slides and talk.')],
         [K('참여', 'Join'), K('학생은 수업 참여에서 번호를 넣어요.', 'Students type the lesson number in Join.')],
         [K('실습', 'Practice'), K('슬라이드 ②번 = 학생 화면 ②번 카드', 'Slide ② = student card ②')]]
        .map((x, k) => '<div><span class="no">' + (k + 1) + '</span><b>' + x[0] + '</b><small>' + x[1] + '</small></div>').join('')
      + '</div><div class="ls-list">';
    const GROUPS = window.AILAB_LESSON_GROUPS || [{ id: undefined }];
    const row = L => {
      const inner = '<span class="ls-no">' + L.no + '</span>' + ICON(L.icon)
        + '<div class="ls-t"><b>' + esc(T(L)) + '</b><small>' + esc(T(L.sub)) + '</small></div>'
        + '<div class="ls-m">' + (L.soon ? '<span class="redpen">' + K('준비 중', 'Coming soon') + '</span>' : meta(L, flat(L).length)) + '</div>';
      h += L.soon ? '<div class="ls-row soon c-red">' + inner + '</div>'
        : '<a class="ls-row c-red" href="' + href('lesson/view.html?n=' + L.no) + '">' + inner + '</a>';
    };
    GROUPS.forEach(g => {
      const list = LESSONS.filter(L => L.group === g.id);
      if (!list.length) return;
      if (g.id) h += '<h3 class="ls-group">' + esc(T(g)) + '<small>' + esc(T(g.sub)) + '</small></h3>';
      list.forEach(row);
    });
    h += '</div>';
    root.innerHTML = '<div class="sheet-wrap"><div class="sheet">' + h + '</div></div>';
    return;
  }

  // ═══ 학생 수업 참여 ═══
  if (page === 'class') {
    const L = q.get('n') ? find(q.get('n')) : null;
    if (!L || L.soon) {
      setTitle(K('수업 참여', 'Join'));
      const bad = q.get('n') ? (L && L.soon ? K('아직 준비 중인 수업이에요.', 'This lesson is not ready yet.') : K('그런 번호는 없어요. 다시 봐요.', 'No such number. Check again.')) : '';
      root.innerHTML = '<div class="sheet-wrap"><div class="sheet cj">'
        + '<form class="cj-box" autocomplete="off"><label for="cjNo">' + K('수업 번호를 넣어요', 'Type the lesson number') + '</label>'
        + '<div class="cj-row"><input id="cjNo" class="inp" inputmode="numeric" pattern="[0-9]*" maxlength="4" value="' + esc(q.get('n') || '') + '" placeholder="101">'
        + '<button class="db go" type="submit">' + K('들어가기', 'Go') + '</button></div>'
        + '<p class="cj-msg">' + (bad ? '<span class="redpen">' + esc(bad) + '</span>' : K('선생님이 알려 준 번호예요.', 'Your teacher will tell you.')) + '</p></form></div></div>';
      const f = root.querySelector('form'), inp = root.querySelector('#cjNo');
      f.addEventListener('submit', e => {
        e.preventDefault();
        const v = inp.value.replace(/\D/g, '');
        if (v) location.href = href('class/index.html?n=' + v);
      });
      if (!bad) inp.focus();
      return;
    }
    setTitle(K('수업', 'Lesson') + ' ' + L.no + ' · ' + T(L));
    let h = '<div class="sheet-top"><h2><span class="cl-no">' + L.no + '</span>' + esc(T(L)) + '</h2>'
      + '<p>' + K('선생님이 말하는 번호를 열어요. 새 탭으로 열려요.', 'Open the number your teacher says. It opens in a new tab.') + '</p>'
      + '<a class="cl-other" href="' + href('class/index.html') + '">' + K('다른 번호', 'Other number') + '</a></div><div class="cl-cards">';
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

  // ── 아래는 수업 한 장 · 발표 — 수업 번호가 있어야 한다 ──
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
    h += '<div class="lv-top">' + ICON(L.icon) + '<div><h2>' + esc(T(L)) + '</h2><p>' + esc(T(L.sub)) + '</p>'
      + '<div class="lv-meta">' + meta(L, all.length) + ' · ' + K('수업 번호', 'Lesson') + ' <b>' + L.no + '</b></div></div></div>';
    h += '<div class="lv-act">'
      + '<a class="db go" href="' + href('lesson/show.html?n=' + L.no) + '"><i class="fa-solid fa-play"></i> ' + K('발표 시작', 'Present') + '</a>'
      + '<a class="db" target="_blank" rel="noopener" href="' + classUrl(L) + '">' + K('학생 화면', 'Student page') + ' <i class="fa-solid fa-arrow-up-right-from-square"></i></a>'
      + '<button class="db" type="button" id="lvPlan"><i class="fa-solid fa-print"></i> ' + K('지도안 인쇄', 'Print plan') + '</button>'
      + '<a class="db" target="_blank" rel="noopener" href="' + href('lesson/show.html?n=' + L.no + '&print=1') + '"><i class="fa-solid fa-print"></i> ' + K('슬라이드 인쇄', 'Print slides') + '</a></div>';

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
    h += '<section class="plan"><h3 class="lv-h">' + K('지도안', 'Lesson plan') + ' <small>' + esc(T(L)) + ' · ' + K('수업 번호', 'Lesson') + ' ' + L.no + ' · ' + meta(L) + '</small></h3>'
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
