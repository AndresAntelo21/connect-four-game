import test from "node:test";
import assert from "node:assert/strict";
import { start, play, choose, connected } from "./src/game.ts";
function moves(cols) {
  return cols.reduce((s, c) => play(play(s, c), "land"), start());
}
test("wins and alternating starter", () => {
  for (const cols of [
    [0, 1, 0, 1, 0, 1, 0],
    [0, 0, 1, 1, 2, 2, 3],
    [0, 1, 1, 2, 3, 2, 2, 3, 4, 3, 3],
    [6, 5, 5, 4, 3, 4, 4, 3, 2, 3, 3],
  ]) {
    const s = moves(cols);
    assert.equal(s.winner, 1);
    assert.equal(s.line.length, 4);
    assert.deepEqual(play(s, "again"), start(2, [1, 0]));
    assert.deepEqual(play(s, "restart"), start());
  }
});
test("no horizontal wrap, full columns and input during a drop", () => {
  assert.deepEqual(
    connected(
      Array.from({ length: 42 }, (_, i) => Number(i >= 5 && i < 9)),
      6,
    ),
    [],
  );
  const s = moves([0, 0, 0, 0, 0, 0]);
  assert.equal(play(s, 0), s);
  const falling = play(s, 2);
  assert.equal(play(falling, 3), falling);
});
test("timeout awards one point only", () => {
  let s = start();
  for (let i = 0; i < 31; i++) s = play(s, "tick");
  assert.equal(s.winner, 2);
  assert.deepEqual(s.scores, [0, 1]);
});
test("CPU blocks and prioritizes winning", () => {
  assert.equal(choose(moves([0, 1, 0, 2, 0]).board), 0);
  assert.equal(choose(moves([0, 1, 0, 1, 0, 1, 5]).board), 1);
});
test("draw", () => {
  const s = moves([
    0, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 6, 6, 6, 6, 6, 6, 0, 0, 0, 0, 0, 1,
    1, 1, 1, 1, 1, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5,
  ]);
  assert.equal(s.winner, 3);
  assert.deepEqual(s.scores, [0, 0]);
});
