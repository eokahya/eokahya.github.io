import test from 'node:test';
import assert from 'node:assert/strict';
import { trials } from '../src/data/expertTrials';
import { swaps } from '../src/data/yearTrials';

test('Project IV retains paired environments, all nine choices and the frozen decision', () => {
  assert.equal(trials.length, 24);
  const wins = [0, 0, 0];
  const decisive = trials.filter((_, i) => i % 2 === 1);
  for (const [best, raw, adjusted, loss] of trials) {
    assert.equal(loss.length, 9);
    assert.ok(loss.every(v => v >= 0));
    assert.equal(loss[best], 0);
    assert.ok(loss[raw]! <= 0.02 && loss[adjusted]! >= 0);
    const group = best === 0 ? 0 : best === 8 ? 2 : 1;
    wins[group]!++;
  }
  assert.deepEqual(wins, [12, 12, 0]);
  const means = ([1, 2] as const).map(i => decisive.reduce((s, row) => s + row[3][row[i]]!, 0) / 12);
  assert.deepEqual(means.map(m => m.toFixed(7)), ['0.0003992', '0.0003804']);
  assert.ok(means[1]! - 0.01 < 0);
});

test('Project V includes both frames and reproduces the primary paired result', () => {
  assert.equal(swaps.length, 192);
  assert.equal(new Set(swaps.map(([frame, noun]) => frame + noun)).size, 18);
  for (const [, , r, d, ...scores] of swaps) {
    assert.notEqual(r, d);
    assert.ok(scores.every(v => v >= -0.25 && v <= 3.25));
  }
  const rms = (col: 5 | 6) => Math.sqrt(swaps.reduce((s, row) => s + (row[col] - row[4]) ** 2, 0) / swaps.length);
  assert.equal(rms(5).toFixed(4), '1.2746');
  assert.equal(rms(6).toFixed(4), '1.3014');
  assert.equal((rms(6) - rms(5)).toFixed(4), '0.0268');
});
