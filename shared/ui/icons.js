// ═══════════════════════════════════════════════════════════
// 활동 그림 — 펜 선으로 그린 작은 그림 (첫 화면 · 메뉴 화면 카드)
// ═══════════════════════════════════════════════════════════
// 아이콘 글꼴 대신 활동마다 직접 그린다. 색은 CSS 가 정한다:
//   .ln = 연필 선(--ink2) · .ac = 메뉴 색 선 · .dot = 메뉴 색 점 · .fl = 메뉴 색 옅은 면
// viewBox 는 전부 0 0 76 54.

window.AILAB_ICONS = {
  gesture: '<path class="ln" d="M24 50 V30 Q24 26 28 26 H32 L36 10 Q38 5 42 7 Q45 9 44 14 L42 24 H52 Q57 24 56 29 L53 45 Q52 50 47 50 Z M24 30 H16 V50 H24"/><g class="ac thin"><path d="M60 10 L66 6 M62 18 H70 M60 26 L66 30"/></g>',
  face: '<ellipse class="ln" cx="38" cy="27" rx="18" ry="22"/><g class="dot"><circle cx="31" cy="22" r="2.2"/><circle cx="45" cy="22" r="2.2"/><circle cx="38" cy="29" r="1.8"/></g><path class="ac" d="M30 35 Q38 42 46 35"/><g class="dot soft2"><circle cx="21" cy="27" r="1.5"/><circle cx="55" cy="27" r="1.5"/><circle cx="38" cy="6" r="1.5"/><circle cx="25" cy="41" r="1.5"/><circle cx="51" cy="41" r="1.5"/></g>',
  sure: '<path class="ln" d="M10 46 A28 28 0 0 1 66 46"/><path class="ln thin" d="M15 32 L19 34 M26 21 L28 25 M38 17 V21 M50 21 L48 25 M61 32 L57 34"/><path class="ac" d="M38 46 L55 26"/><circle class="dot" cx="38" cy="46" r="3.2"/><path class="pen-red-line" d="M10 46 A28 28 0 0 1 24 22"/>',
  detect: '<rect class="ac" x="8" y="12" width="34" height="34" rx="1"/><rect class="dot" x="8" y="6" width="18" height="6"/><path class="ln" d="M17 22 H31 V36 Q31 41 26 41 H22 Q17 41 17 36 Z M31 26 Q36 26 36 30.5 Q36 34 31 34"/><circle class="ln" cx="57" cy="27" r="9"/><path class="ln" d="M63.5 33.5 L72 42"/>',
  lesson: '<rect class="ln" x="6" y="5" width="50" height="32" rx="2"/><path class="ln" d="M22 37 L16 50 M40 37 L46 50"/><path class="ac thin" d="M14 15 H38 M14 23 H30"/><path class="ac" d="M46 29 L68 9"/><circle class="dot" cx="68" cy="9" r="2.6"/>',
  class: '<rect class="ln" x="20" y="3" width="36" height="48" rx="4"/><path class="ln thin" d="M34 45 H42"/><g class="ac thin"><rect x="27" y="10" width="8" height="8"/><rect x="41" y="10" width="8" height="8"/><rect x="27" y="24" width="8" height="8"/></g><g class="dot"><rect x="41" y="24" width="3" height="3"/><rect x="46" y="29" width="3" height="3"/><rect x="41" y="31" width="3" height="3"/></g>',
  look: '<path class="ln" d="M30 50 V30 M30 30 V10 M38 30 V7 M46 30 V10 M54 32 V16 M30 30 Q22 26 20 34 Q24 44 34 50 H50 Q56 44 54 32"/><g class="dot"><circle cx="30" cy="10" r="2.6"/><circle cx="38" cy="7" r="2.6"/><circle cx="46" cy="10" r="2.6"/><circle cx="54" cy="16" r="2.6"/><circle cx="20" cy="34" r="2.6"/><circle cx="38" cy="30" r="2.6"/></g><path class="ac thin" d="M30 10 L38 30 L46 10 M38 7 L38 30 L54 16"/>',
  sound: '<path class="ln" d="M10 27 H16 M20 18 V36 M26 10 V44 M32 20 V34 M38 14 V40 M44 22 V32"/><path class="ac" d="M54 14 V36 M54 14 L66 10 V32"/><circle class="ac" cx="51" cy="36" r="3.5"/><circle class="ac" cx="63" cy="32" r="3.5"/>',
  bg: '<rect class="ln" x="6" y="6" width="64" height="44" rx="3"/><path class="ac" d="M6 40 L22 26 L32 34 L46 20 L70 40"/><circle class="dot" cx="58" cy="15" r="3"/><path class="ln" d="M38 50 V44 Q38 36 30 36 H28 M38 44 Q38 36 46 36 H48"/><circle class="ln paper" cx="38" cy="29" r="5"/>',
  cloak: '<path class="fl" d="M30 8 Q38 4 46 8 L52 46 Q38 52 24 46 Z"/><path class="ln" d="M30 8 Q38 4 46 8 L52 46 Q38 52 24 46 Z"/><path class="ac dash" d="M28 22 Q38 28 48 22"/>',
  voice: '<path class="ln" d="M10 10 H50 Q54 10 54 14 V32 Q54 36 50 36 H26 L16 44 V36 H14 Q10 36 10 32 Z"/><path class="ac" d="M60 16 Q64 23 60 30 M66 12 Q72 23 66 34"/><path class="ln thin" d="M18 20 H44 M18 27 H36"/>',
  myai: '<rect class="ln" x="18" y="14" width="40" height="28" rx="4"/><circle class="ln" cx="38" cy="28" r="8"/><path class="ln" d="M30 14 L33 9 H43 L46 14"/><g class="ac thin"><rect x="2" y="40" width="12" height="10" rx="1.5"/><rect x="62" y="40" width="12" height="10" rx="1.5"/><rect x="62" y="4" width="12" height="10" rx="1.5"/></g>',
  drive: '<ellipse class="ln" cx="38" cy="27" rx="32" ry="20"/><ellipse class="ln" cx="38" cy="27" rx="20" ry="10"/><ellipse class="ac dash thin" cx="38" cy="27" rx="26" ry="15"/><rect class="dot" x="58" y="31" width="11" height="7" rx="2" transform="rotate(-50 63 34)"/>',
  eye: '<g class="ln thin"><rect x="4" y="12" width="30" height="30"/><path d="M14 12 V42 M24 12 V42 M4 22 H34 M4 32 H34"/></g><rect class="dot soft" x="14" y="22" width="10" height="10"/><path class="ln" d="M40 27 H46 M44 24 L47 27 L44 30"/><path class="ac" d="M52 27 Q62 16 72 27 Q62 38 52 27 Z"/><circle class="dot" cx="62" cy="27" r="3.5"/>',
  color: '<path class="ln" d="M38 6 C18 6 8 20 10 32 C12 42 22 46 30 42 C36 39 34 32 40 32 C50 32 52 44 60 40 C70 34 68 6 38 6 Z"/><circle class="dot" cx="24" cy="20" r="4"/><circle class="pen-blue" cx="38" cy="15" r="4"/><circle class="pen-red" cx="52" cy="20" r="4"/><circle class="ln" cx="24" cy="32" r="3.5"/>',
  word: '<text class="t-ink" x="6" y="34">가나</text><path class="ln" d="M52 27 H58 M56 24 L59 27 L56 30"/><text class="t-acc" x="61" y="34">다</text><path class="ac dot-line" d="M6 42 H74"/>',
  fair: '<path class="ln" d="M38 6 V46 M26 48 H50 M14 14 H62"/><path class="ln" d="M14 14 L6 30 H22 Z M62 14 L54 26 H70 Z"/><circle class="dot" cx="14" cy="27" r="3"/><circle class="pen-red" cx="62" cy="23" r="3"/>',
  cleaner: '<g class="ln thin"><rect x="8" y="4" width="60" height="46"/><path d="M23 4 V50 M38 4 V50 M53 4 V50 M8 19.3 H68 M8 34.6 H68"/></g><rect class="dot soft2" x="38" y="4" width="15" height="15.3"/><rect class="dot soft2" x="8" y="34.6" width="15" height="15.4"/><path class="ok-line" d="M15 12 H45 V27 H30 V42 H60"/><circle class="ln paper" cx="60" cy="42" r="5"/>',
  evolve: '<path class="ln thin" d="M4 46 H72"/><g opacity=".35"><path class="ln" d="M10 46 L16 36 L22 46 M16 36 L16 28"/><circle class="ln" cx="16" cy="25" r="3"/></g><g opacity=".6"><path class="ln" d="M30 46 L36 34 L42 46 M36 34 L38 26"/><circle class="ln" cx="38" cy="23" r="3.2"/></g><path class="ac" d="M52 46 L58 32 L66 46 M58 32 L62 22 M58 36 L68 32"/><circle class="ac" cx="63" cy="19" r="3.5"/>',
  flow: '<rect class="ln" x="24" y="2" width="28" height="11" rx="5.5"/><path class="ac" d="M38 18 L50 27 L38 36 L26 27 Z"/><rect class="ln" x="2" y="40" width="22" height="11" rx="2"/><rect class="ln" x="52" y="40" width="22" height="11" rx="2"/><path class="ln thin" d="M38 13 V18 M26 27 H13 V40 M50 27 H63 V40"/>',
  block: '<path class="ln soft-fill" d="M14 8 H28 V5 H36 V8 H60 V22 H36 V25 H28 V22 H14 Z"/><path class="ln" d="M22 26 H36 V23 H44 V26 H66 V40 H44 V43 H36 V40 H22 Z"/><path class="ac thin" d="M28 33 H54 M20 15 H46"/>',
  python: '<rect class="ln" x="6" y="4" width="64" height="46" rx="4"/><path class="ln thin" d="M6 13 H70"/><text class="t-code t-acc" x="12" y="28">if hand:</text><text class="t-code t-ink small" x="14" y="41">say("안녕")</text>',
};

window.AILAB_ICON = function (id) {
  const body = window.AILAB_ICONS[id] || '';
  return '<svg class="ill" viewBox="0 0 76 54" aria-hidden="true">' + body + '</svg>';
};
