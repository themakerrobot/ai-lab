// 물건 찾기 (act/acts/detect/detector.js) — 모델 출력 정리 · 이름표
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { decode, countBy, toTensorData, NAMES_EN, NAMES_KO, SIZE } from '../act/acts/detect/detector.js';

const K = 80;
function fake(rows) {           // rows: [cx, cy, w, h, cls, score]
  const boxes = new Float32Array(rows.length * 4), scores = new Float32Array(rows.length * K);
  rows.forEach(([cx, cy, w, h, cls, sc], q) => { boxes.set([cx, cy, w, h], q * 4); scores[q * K + cls] = sc; });
  return { boxes, scores };
}

test('이름표 80개 · labels.txt 와 같은 차례', () => {
  assert.equal(NAMES_EN.length, 80);
  assert.equal(NAMES_KO.length, 80);
  const file = fs.readFileSync(new URL('../shared/models/easydetect/labels.txt', import.meta.url), 'utf8').trim().split('\n');
  assert.deepEqual(NAMES_EN, file.map(s => s.trim()));
});

test('기준 아래는 버리고 확신도 차례로', () => {
  const { boxes, scores } = fake([[0.5, 0.5, 0.2, 0.2, 41, 0.6], [0.2, 0.2, 0.1, 0.1, 0, 0.9], [0.8, 0.8, 0.1, 0.1, 73, 0.3]]);
  const d = decode(boxes, scores, K, 0.5);
  assert.deepEqual(d.map(x => x.cls), [0, 41]);
  assert.ok(Math.abs(d[1].x1 - 0.4) < 1e-6 && Math.abs(d[1].y2 - 0.6) < 1e-6);
});

test('많이 겹친 뒤쪽 상자는 버린다 (IoU 0.7)', () => {
  const { boxes, scores } = fake([[0.5, 0.5, 0.4, 0.4, 41, 0.9], [0.51, 0.5, 0.4, 0.4, 45, 0.7], [0.2, 0.2, 0.1, 0.1, 41, 0.8]]);
  const d = decode(boxes, scores, K, 0.5);
  assert.equal(d.length, 2);
  assert.deepEqual(d.map(x => x.score.toFixed(1)), ['0.9', '0.8']);
});

test('로짓이면 시그모이드를 한 번만', () => {
  const { boxes, scores } = fake([[0.5, 0.5, 0.2, 0.2, 3, 2.0]]);
  const d = decode(boxes, scores, K, 0.5);
  assert.ok(Math.abs(d[0].score - 1 / (1 + Math.exp(-2))) < 1e-6);
});

test('상자는 사진 밖으로 나가지 않는다', () => {
  const { boxes, scores } = fake([[0.05, 0.95, 0.3, 0.3, 0, 0.9]]);
  const [d] = decode(boxes, scores, K, 0.5);
  assert.equal(d.x1, 0); assert.equal(d.y2, 1);
});

test('이름별로 센다 (기준 이상만)', () => {
  const d = [{ cls: 0, score: 0.9 }, { cls: 0, score: 0.6 }, { cls: 41, score: 0.8 }, { cls: 41, score: 0.3 }];
  assert.deepEqual(countBy(d, 0.5), [{ cls: 0, n: 2 }, { cls: 41, n: 1 }]);
});

test('픽셀 → NCHW 0~1', () => {
  const n = 2, px = new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 255, 0, 0, 255, 255, 51, 102, 153, 255]);
  const t = toTensorData(px, n);
  assert.deepEqual([...t].map(v => +v.toFixed(2)), [1, 0, 0, 0.2, 0, 1, 0, 0.4, 0, 0, 1, 0.6]);
  assert.equal(SIZE, 640);
});
