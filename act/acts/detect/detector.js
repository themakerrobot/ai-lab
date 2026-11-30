// ═══════════════════════════════════════════════════════════
// 물건 찾기 — easydetect ed-n (COCO 80종) 을 브라우저에서 돌린다
// ═══════════════════════════════════════════════════════════
// 모델: shared/models/easydetect/ed-n.onnx (huggingface leeyunjai/easydetect, Apache-2.0)
// 실행: onnxruntime-web (shared/vendor/ort, MIT) 의 wasm — 페이지가 ort.min.js 를 먼저 불러 둔다
//
// 넣는 것  images  1×3×640×640  RGB 0~1, 사진을 비율 상관없이 640×640 으로 늘려 맞춘다
// 나오는 것 boxes  1×300×4  (cx, cy, w, h) 0~1 · scores 1×300×80 (이미 시그모이드 — 다시 하지 않는다)
// 정리: 상자마다 가장 높은 종류 하나 → 기준 이상만 → 확신도 순 → 겹침(IoU) 0.7 넘는 뒤쪽 상자는 버린다
//   (ed 는 한 물체에 상자 하나를 내도록 배운 모델이라 NMS 를 고를 일이 없다 — easydetect predictor 와 같은 정리)
// 사진 · 영상은 어디에도 보내지 않는다.

export const SIZE = 640;
export const IOU = 0.7;

// COCO 80종 — 차례는 labels.txt 와 같다. 한국어는 edge-lab 의 이름표를 다듬어 썼다.
export const NAMES_EN = ['person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus', 'train', 'truck', 'boat', 'traffic light',
  'fire hydrant', 'stop sign', 'parking meter', 'bench', 'bird', 'cat', 'dog', 'horse', 'sheep', 'cow',
  'elephant', 'bear', 'zebra', 'giraffe', 'backpack', 'umbrella', 'handbag', 'tie', 'suitcase', 'frisbee',
  'skis', 'snowboard', 'sports ball', 'kite', 'baseball bat', 'baseball glove', 'skateboard', 'surfboard', 'tennis racket', 'bottle',
  'wine glass', 'cup', 'fork', 'knife', 'spoon', 'bowl', 'banana', 'apple', 'sandwich', 'orange',
  'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake', 'chair', 'couch', 'potted plant', 'bed',
  'dining table', 'toilet', 'tv', 'laptop', 'mouse', 'remote', 'keyboard', 'cell phone', 'microwave', 'oven',
  'toaster', 'sink', 'refrigerator', 'book', 'clock', 'vase', 'scissors', 'teddy bear', 'hair drier', 'toothbrush'];
export const NAMES_KO = ['사람', '자전거', '자동차', '오토바이', '비행기', '버스', '기차', '트럭', '보트', '신호등',
  '소화전', '정지 표지판', '주차 요금기', '벤치', '새', '고양이', '개', '말', '양', '소',
  '코끼리', '곰', '얼룩말', '기린', '배낭', '우산', '핸드백', '넥타이', '여행 가방', '원반',
  '스키', '스노보드', '공', '연', '야구 방망이', '야구 글러브', '스케이트보드', '서핑보드', '테니스 라켓', '병',
  '와인 잔', '컵', '포크', '칼', '숟가락', '그릇', '바나나', '사과', '샌드위치', '오렌지',
  '브로콜리', '당근', '핫도그', '피자', '도넛', '케이크', '의자', '소파', '화분', '침대',
  '식탁', '변기', 'TV', '노트북', '마우스', '리모컨', '키보드', '휴대폰', '전자레인지', '오븐',
  '토스터', '싱크대', '냉장고', '책', '시계', '꽃병', '가위', '곰 인형', '헤어드라이어', '칫솔'];

/** RGBA 픽셀(640×640) → NCHW float32 RGB 0~1 */
export function toTensorData(rgba, n = SIZE) {
  const area = n * n, out = new Float32Array(3 * area);
  for (let i = 0; i < area; i++) {
    out[i] = rgba[i * 4] / 255;
    out[area + i] = rgba[i * 4 + 1] / 255;
    out[2 * area + i] = rgba[i * 4 + 2] / 255;
  }
  return out;
}

function iou(a, b) {
  const w = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1), h = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1);
  if (w <= 0 || h <= 0) return 0;
  const inter = w * h, u = (a.x2 - a.x1) * (a.y2 - a.y1) + (b.x2 - b.x1) * (b.y2 - b.y1) - inter;
  return u > 0 ? inter / u : 0;
}

/**
 * 모델 출력 → 찾은 것 목록 (확신도 높은 차례)
 * boxes: Float32Array(Q*4) cx,cy,w,h 0~1 · scores: Float32Array(Q*K)
 * floor: 이보다 낮으면 버린다 (화면은 기준선 아래 상자도 흐리게 보여 줄 수 있어 낮게 받는다)
 * 좌표는 0~1 그대로 돌려준다 — 그릴 때 사진 크기를 곱한다.
 */
export function decode(boxes, scores, K, floor = 0.5, iouMax = IOU) {
  const Q = scores.length / K, list = [];
  let logits = false;
  for (let i = 0; i < scores.length; i++) if (scores[i] < 0 || scores[i] > 1) { logits = true; break; }
  for (let q = 0; q < Q; q++) {
    let best = -Infinity, cls = 0;
    for (let k = 0; k < K; k++) { const v = scores[q * K + k]; if (v > best) { best = v; cls = k; } }
    if (logits) best = 1 / (1 + Math.exp(-best));
    if (best < floor) continue;
    const cx = boxes[q * 4], cy = boxes[q * 4 + 1], w = boxes[q * 4 + 2], h = boxes[q * 4 + 3];
    const clip = v => Math.min(1, Math.max(0, v));
    list.push({ cls, score: best, x1: clip(cx - w / 2), y1: clip(cy - h / 2), x2: clip(cx + w / 2), y2: clip(cy + h / 2) });
  }
  list.sort((a, b) => b.score - a.score);
  const kept = [];
  for (const d of list) if (!kept.some(k => iou(k, d) > iouMax)) kept.push(d);
  return kept;
}

/** 이름별로 세기 — [{ cls, n }] 많은 차례 */
export function countBy(dets, conf) {
  const m = new Map();
  for (const d of dets) if (d.score >= conf) m.set(d.cls, (m.get(d.cls) || 0) + 1);
  return [...m].map(([cls, n]) => ({ cls, n })).sort((a, b) => b.n - a.n || a.cls - b.cls);
}

/**
 * 모델 올리기 — 받는 동안 onProgress(0~1). ort 는 window.ort (ort.min.js)
 * 돌려주는 함수: run(canvas640) → { dets, ms }
 */
export async function createDetector(modelUrl, wasmBase, onProgress) {
  const ort = window.ort;
  ort.env.wasm.numThreads = 1;            // GitHub Pages 는 COOP/COEP 헤더가 없어 스레드를 못 켠다
  ort.env.wasm.wasmPaths = wasmBase;
  const res = await fetch(modelUrl);
  if (!res.ok) throw new Error('model ' + res.status);
  const total = +res.headers.get('content-length') || 0;
  let buf;
  if (res.body && total) {
    const reader = res.body.getReader(), parts = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); got += value.length;
      onProgress && onProgress(Math.min(1, got / total));
    }
    buf = new Uint8Array(got);
    let o = 0;
    for (const p of parts) { buf.set(p, o); o += p.length; }
  } else {
    buf = new Uint8Array(await res.arrayBuffer());
  }
  onProgress && onProgress(1);
  const session = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'] });
  const inName = session.inputNames[0];
  return async function run(canvas, floor) {
    const g = canvas.getContext('2d', { willReadFrequently: true });
    const data = toTensorData(g.getImageData(0, 0, SIZE, SIZE).data);
    const t0 = performance.now();
    const out = await session.run({ [inName]: new ort.Tensor('float32', data, [1, 3, SIZE, SIZE]) });
    const ms = performance.now() - t0;
    const A = out[session.outputNames[0]], B = out[session.outputNames[1]];
    const [bx, sc] = A.dims[A.dims.length - 1] === 4 ? [A, B] : [B, A];
    return { dets: decode(bx.data, sc.data, sc.dims[sc.dims.length - 1], floor), ms };
  };
}
