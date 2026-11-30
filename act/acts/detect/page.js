// ═══════════════════════════════════════════════════════════
// 물건 찾기 화면 — 보여 주기(카메라 · 사진 파일) → 찾기 → 확신도
// ═══════════════════════════════════════════════════════════
// 계산은 detector.js. 여기는 화면만: 사진 그리기 · 상자 그리기 · 목록 · 확신도 칸.
// 상자는 기준 10% 까지 받아 두고, 확신도 칸을 움직이면 다시 돌리지 않고 다시 그리기만 한다.

import { SIZE, NAMES_KO, NAMES_EN, createDetector, countBy } from './detector.js';

const $ = id => document.getElementById(id);
const T = s => (typeof GL_T === 'function' ? GL_T(s) : s);
const EN = (typeof GL_LANG !== 'undefined' && GL_LANG === 'en');
const NAME = c => (EN ? NAMES_EN : NAMES_KO)[c] || String(c);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const css = n => getComputedStyle(document.body).getPropertyValue(n).trim();
const FLOOR = 0.1;                          // 이 아래는 받지도 않는다 (확신도 칸의 가장 낮은 값)

let toastTimer = 0;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2400);
}
function setStep(n) {
  for (let i = 1; i <= 3; i++) {
    $('s' + i).classList.toggle('on', i === n);
    $('s' + i).classList.toggle('done', i < n);
  }
}

// ── 상태 ──
const stage = $('stage'), sg = stage.getContext('2d');
const vid = $('camVid');
const inCv = document.createElement('canvas'); inCv.width = SIZE; inCv.height = SIZE;   // AI 에 넣는 640×640
let run = null;                 // 모델 (받은 뒤)
let stream = null, facing = 'environment';
let frozen = false;             // 찰칵 뒤 멈춘 사진
let following = false;          // 천천히 따라 보기
let busy = false;
let dets = [];                  // 마지막으로 찾은 것 (0~1 좌표)
let lastMs = 0;
let ghost = false;
let conf = 0.5;
let shown = false;              // 사진이 한 번이라도 나왔나

// ── 모델 받기 ──
const engine = $('engine');
const ROOT = new URL('../../../', import.meta.url).href;
engine.textContent = T('물건 찾기 AI 받는 중…');
createDetector(ROOT + 'shared/models/easydetect/ed-n.onnx', ROOT + 'shared/vendor/ort/',
  p => { engine.textContent = T('물건 찾기 AI 받는 중…') + ' ' + Math.round(p * 100) + '%'; })
  .then(fn => {
    run = fn;
    engine.textContent = T('인터넷 없이 이 컴퓨터에서 찾아요');
    $('snapBtn').disabled = !stream;
    $('followBtn').disabled = !stream;
    if (shown && frozen) detectNow();          // 모델보다 사진이 먼저 들어왔으면 지금 찾는다
  })
  .catch(e => { engine.textContent = T('AI를 받지 못했어요'); toast(T('AI를 받지 못했어요. 새로고침해 주세요')); console.error(e); });

// ── 그리기 ──
function fitStage(w, h) {
  const max = 960, k = Math.min(1, max / Math.max(w, h));
  const W = Math.round(w * k), H = Math.round(h * k);
  if (stage.width !== W || stage.height !== H) { stage.width = W; stage.height = H; }
}
function drawSource(src, w, h) {
  fitStage(w, h);
  sg.drawImage(src, 0, 0, stage.width, stage.height);
  inCv.getContext('2d', { willReadFrequently: true }).drawImage(src, 0, 0, SIZE, SIZE);
}
let still = null;               // 멈춘 사진 (다시 그리기용)
function drawBoxes() {
  if (still) sg.drawImage(still, 0, 0, stage.width, stage.height);
  const W = stage.width, H = stage.height;
  const acc = css('--acc') || '#B4451C', ink = css('--ink3') || '#6B6255', paper = css('--paper') || '#FBF7EF';
  const fs = Math.max(13, Math.round(W / 40));
  sg.font = '700 ' + fs + 'px Pretendard, sans-serif';
  sg.textBaseline = 'top';
  // 기준 아래(흐리게) 먼저, 위에 기준 이상
  const list = dets.filter(d => d.score >= conf || ghost).sort((a, b) => a.score - b.score);
  for (const d of list) {
    const on = d.score >= conf;
    const x = d.x1 * W, y = d.y1 * H, w = (d.x2 - d.x1) * W, h = (d.y2 - d.y1) * H;
    sg.save();
    sg.globalAlpha = on ? 1 : 0.55;
    sg.lineWidth = on ? Math.max(2.5, W / 260) : 1.5;
    sg.setLineDash(on ? [] : [6, 5]);
    sg.strokeStyle = on ? acc : ink;
    sg.strokeRect(x, y, w, h);
    const label = NAME(d.cls) + ' ' + Math.round(d.score * 100) + '%';
    const tw = sg.measureText(label).width + 10, th = fs + 8;
    const ly = y - th >= 0 ? y - th : y;
    sg.fillStyle = on ? acc : ink;
    sg.fillRect(x, ly, tw, th);
    sg.fillStyle = paper;                      // 펜 색 띠 위 종이색 글씨 — 밝게는 흰 종이, 어둡게(칠판)는 짙은 바탕
    sg.fillText(label, x + 5, ly + 4);
    sg.restore();
  }
}
function renderLists() {
  const counts = countBy(dets, conf);
  $('countList').innerHTML = counts.length
    ? counts.map(c => '<div class="dt-count"><b>' + esc(NAME(c.cls)) + '</b><span>' + c.n + '</span></div>').join('')
    : '<div class="hint" style="margin-top:0">' + T(dets.length ? '기준을 넘는 것이 없어요' : '찾으면 여기 이름이 나와요') + '</div>';
  const top = dets.filter(d => d.score >= conf || ghost).slice(0, 12);
  $('detList').innerHTML = top.map(d => {
    const p = Math.round(d.score * 100);
    return '<div class="dt-det' + (d.score >= conf ? '' : ' low') + '"><span>' + esc(NAME(d.cls)) + '</span>'
      + '<i><b style="width:' + p + '%"></b><em style="left:' + Math.round(conf * 100) + '%"></em></i><span class="num">' + p + '%</span></div>';
  }).join('');
  const n = counts.reduce((a, c) => a + c.n, 0);
  $('result').textContent = !shown ? T('아직 안 찾았어요')
    : busy ? T('찾는 중…')
    : (n ? T('{n}개 찾았어요').replace('{n}', n) : T('기준을 넘는 것이 없어요')) + (lastMs ? ' · ' + (lastMs / 1000).toFixed(1) + T('초') : '');
}

// ── 찾기 ──
async function detectNow() {
  if (!run || busy) return;
  busy = true; $('busy').style.display = ''; renderLists();
  try {
    const r = await run(inCv, FLOOR);
    dets = r.dets; lastMs = r.ms;
    setStep(dets.some(d => d.score >= conf) ? 3 : 2);
  } catch (e) { console.error(e); toast(T('찾지 못했어요. 다시 해 봐요')); }
  busy = false; $('busy').style.display = 'none';
  if (frozen) drawBoxes();
  renderLists();
}
function freezeFrom(src, w, h) {
  drawSource(src, w, h);
  still = document.createElement('canvas'); still.width = stage.width; still.height = stage.height;
  still.getContext('2d').drawImage(stage, 0, 0);
  frozen = true; shown = true; dets = [];
  $('empty').style.display = 'none';
  $('againBtn').style.display = stream ? '' : 'none';
  setStep(2);
  if (run) detectNow(); else { $('result').textContent = T('AI를 받는 중이에요. 잠깐만요'); }
}

// ── 카메라 ──
async function camOn() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
  } catch (e) {
    toast(T('카메라를 쓸 수 없어요. 사진 파일로 해 보세요')); stream = null; return;
  }
  vid.srcObject = stream; await vid.play().catch(() => {});
  $('camBtn').innerHTML = '<i class="fa-solid fa-video-slash"></i> ' + T('카메라 끄기');
  $('camSec').style.display = '';
  $('snapBtn').disabled = !run; $('followBtn').disabled = !run;
  $('empty').style.display = 'none';
  frozen = false; still = null; dets = []; shown = true;
  $('againBtn').style.display = 'none';
  setStep(1); renderLists();
  requestAnimationFrame(liveLoop);
}
function camOff() {
  if (stream) stream.getTracks().forEach(t => t.stop());
  stream = null; following = false;
  $('followBtn').classList.remove('on');
  $('camBtn').innerHTML = '<i class="fa-solid fa-video"></i> ' + T('카메라 켜기');
  $('camSec').style.display = 'none';
  if (!frozen) { $('empty').style.display = ''; shown = false; dets = []; renderLists(); }
  $('againBtn').style.display = 'none';
}
function liveLoop() {
  if (!stream) return;
  if (!frozen && vid.videoWidth) {
    drawSource(vid, vid.videoWidth, vid.videoHeight);
    still = null;
    if (following) {
      // 마지막으로 찾은 상자를 지금 영상 위에 겹쳐 그린다 (찾는 데 0.4초쯤 걸려 상자가 조금 늦게 따라온다)
      drawBoxes();
      if (!busy && run) detectNow();
    }
  }
  requestAnimationFrame(liveLoop);
}

$('camBtn').addEventListener('click', () => (stream ? camOff() : camOn()));
$('flipBtn').addEventListener('click', async () => {
  facing = facing === 'environment' ? 'user' : 'environment';
  if (stream) { camOff(); await camOn(); }
});
$('snapBtn').addEventListener('click', () => {
  if (!stream || !vid.videoWidth) return;
  following = false; $('followBtn').classList.remove('on');
  freezeFrom(vid, vid.videoWidth, vid.videoHeight);
});
$('againBtn').addEventListener('click', () => {
  frozen = false; still = null; dets = [];
  $('againBtn').style.display = 'none';
  setStep(1); renderLists();
});
$('followBtn').addEventListener('click', () => {
  following = !following;
  $('followBtn').classList.toggle('on', following);
  if (following) { frozen = false; still = null; $('againBtn').style.display = 'none'; setStep(2); }
});

// ── 사진 파일 ──
$('fileBtn').addEventListener('click', () => $('fileIn').click());
$('fileIn').addEventListener('change', async e => {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const bmp = await createImageBitmap(f);
    if (stream) camOff();
    following = false;
    $('samples').querySelectorAll('button').forEach(x => x.classList.remove('on'));
    freezeFrom(bmp, bmp.width, bmp.height);
  } catch (err) { toast(T('사진을 읽지 못했어요')); }
});

// ── 확신도 ──
$('conf').addEventListener('input', e => {
  conf = +e.target.value / 100;
  $('confVal').textContent = e.target.value + '%';
  if (shown && dets.length) setStep(3);
  if (frozen) drawBoxes();
  renderLists();
});
$('ghostBtn').addEventListener('click', () => {
  ghost = !ghost;
  $('ghostBtn').classList.toggle('on', ghost);
  if (frozen) drawBoxes();
  renderLists();
});
document.addEventListener('ailab-theme', () => { if (frozen) drawBoxes(); });

// ── 예시 사진 (shared/assets/detect — 출처는 SOURCES.txt: AI 로 만든 사진 + Wikimedia Commons CC0) ──
// 공구는 AI 가 모르는 물건(망치 · 드라이버) — 아는 것 중 닮은 것(칼)으로 착각하는 장면
// 아침은 위쪽에 손만 살짝 보이는 사람 — '사람' 상자가 낮은 확신도로 뜨는 장면 · 크루아상은 '샌드위치'로 본다 · 차에서 본 길은 블랙박스 사진 (자율주행 이야기)
const SAMPLES = [
  ['desk', '책상', 'Desk'], ['study', '공부 책상', 'Study desk'], ['food', '식탁', 'Table'], ['breakfast', '아침', 'Breakfast'],
  ['fruit', '과일', 'Fruit'], ['living', '거실', 'Living room'], ['dog', '강아지', 'Dog'], ['cat', '고양이', 'Cat'],
  ['bike', '자전거', 'Bicycle'], ['road', '차에서 본 길', 'From a car'], ['travel', '여행', 'Travel'], ['tools', '공구', 'Tools'],
];
$('samples').innerHTML = SAMPLES.map(([f, ko, en]) => '<button type="button" data-f="' + f + '"><img src="' + ROOT + 'shared/assets/detect/' + f + '.jpg" alt=""><span>' + esc(EN ? en : ko) + '</span></button>').join('');
$('samples').addEventListener('click', async e => {
  const b = e.target.closest('button[data-f]');
  if (!b) return;
  const img = new Image();
  img.src = ROOT + 'shared/assets/detect/' + b.dataset.f + '.jpg';
  try { await img.decode(); } catch (err) { toast(T('사진을 읽지 못했어요')); return; }
  if (stream) camOff();
  following = false;
  $('samples').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  freezeFrom(img, img.naturalWidth, img.naturalHeight);
});

// ── AI 가 아는 물건 ──
$('knowList').textContent = (EN ? NAMES_EN : NAMES_KO).join(' · ');

// 처음 빈 화면
sg.fillStyle = css('--panel2') || '#F4EFE6'; sg.fillRect(0, 0, stage.width, stage.height);
renderLists();
