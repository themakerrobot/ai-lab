// 손짓 신호 (ai/lib/signals.js) — 손짓 인식기 결과 → 칩 조건 · 화면 문구
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeSignals, sigMatch, describe, SIGNALS } from '../ai/lib/signals.js';

const hand = (name, score) => ({
  worldLandmarks: [Array.from({ length: 21 }, (_, i) => ({ x: i * 0.01, y: 0, z: 0 }))],
  gestures: name ? [[{ categoryName: name, score }]] : [],
});

test('손짓 칩 다섯 가지', () => {
  const g = SIGNALS.hand.filter(r => r[0][0] === 'g').map(r => r[0]);
  assert.deepEqual(g, ['gThumb_Up', 'gThumb_Down', 'gVictory', 'gPointing_Up', 'gILoveYou']);
});

test('엄지 척이면 엄지 척 칩만 맞는다', () => {
  const s = computeSignals('hand', hand('Thumb_Up', 0.8));
  assert.equal(s.gesture, 'Thumb_Up');
  assert.ok(sigMatch('hand', 'gThumb_Up', s));
  assert.ok(!sigMatch('hand', 'gVictory', s));
  assert.equal(describe('hand', s).text, '엄지 척');
});

test('확신 0.5 아래 · None 은 손짓으로 안 본다', () => {
  assert.equal(computeSignals('hand', hand('Victory', 0.4)).gesture, null);
  assert.equal(computeSignals('hand', hand('None', 0.9)).gesture, null);
});

test('손짓 인식기가 없으면(손 인식기 결과) 손가락 수만', () => {
  const s = computeSignals('hand', { worldLandmarks: hand().worldLandmarks });
  assert.equal(s.gesture, null);
  assert.equal(typeof s.fingers, 'number');
});
