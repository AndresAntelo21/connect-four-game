export function start(first = 1, scores = [0, 0]) {
  return {
    first,
    scores,
    turn: first,
    board: Array<number>(42).fill(0),
    line: [] as number[],
    winner: 0,
    seconds: 30,
    fall: -1,
  };
}
type State = ReturnType<typeof start>;
export function landing(board: number[], col: number) {
  for (let i = 35 + col; i >= 0; i -= 7) if (!board[i]) return i;
  return -1;
}
export function connected(board: number[], i: number) {
  if (!board[i]) return [];
  for (const step of [1, 7, 6, 8]) {
    const line = [i];
    for (const d of [step, -step]) {
      for (
        let j = i + d;
        board[j] === board[i] && Math.abs((j % 7) - ((j - d) % 7)) <= 1;
        j += d
      )
        line.push(j);
    }
    if (line.length >= 4) return line;
  }
  return [];
}
export function choose(board: number[]) {
  const columns = [3, 2, 4, 1, 5, 0, 6].filter((c) => !board[c]);
  function wins(c: number, p: number, b = board) {
    const i = landing(b, c);
    return i >= 0 && connected(b.with(i, p), i).length > 0;
  }
  for (const p of [2, 1]) {
    const best = columns.find((c) => wins(c, p));
    if (best !== undefined) return best;
  }
  return (
    columns.find((c) => !wins(c, 1, board.with(landing(board, c), 2))) ??
    columns[0]
  );
}
function finish(s: State, winner: number) {
  return {
    ...s,
    winner,
    scores: s.scores.map((n, i) => n + Number(i + 1 === winner)),
  };
}
export function play(
  s: State,
  action: number | "land" | "tick" | "again" | "restart",
): State {
  if (action === "restart") return start();
  if (action === "again") return start(3 - s.first, s.scores);
  if (s.winner) return s;
  if (s.fall >= 0) {
    if (action !== "land") return s;
    const line = connected(s.board, s.fall);
    const next = { ...s, fall: -1, line };
    if (line.length) return finish(next, s.turn);
    if (s.board.every(Boolean)) return finish(next, 3);
    return { ...next, turn: 3 - s.turn, seconds: 30 };
  }
  if (action === "tick")
    return s.seconds === 1
      ? finish({ ...s, seconds: 0 }, 3 - s.turn)
      : { ...s, seconds: s.seconds - 1 };
  if (typeof action !== "number") return s;
  const fall = landing(s.board, action);
  return fall < 0 ? s : { ...s, fall, board: s.board.with(fall, s.turn) };
}
