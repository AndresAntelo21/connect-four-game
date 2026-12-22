import {
  useEffect,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { choose, play, start } from "./game";
const icon = (name: string) => <img alt="" src={"/images/" + name + ".svg"} />;
const colors = ["", "red", "yellow"];
const columns = [0, 1, 2, 3, 4, 5, 6];
export default function App() {
  const [screen, set] = useState("home");
  const [cpu, mode] = useState(false);
  const [s, dispatch] = useReducer(play, start());
  const dialog = useRef<HTMLDialogElement>(null);
  const firstMenuButton = useRef<HTMLButtonElement>(null);
  const returningFromGame = useRef(false);

  useEffect(() => {
    if (screen === "home" && returningFromGame.current) {
      firstMenuButton.current?.focus();
      returningFromGame.current = false;
    }
  }, [screen]);

  function quitGame() {
    dialog.current?.close();
    returningFromGame.current = true;
    set("home");
  }

  const names = cpu ? ["", "You", "CPU"] : ["", "Player 1", "Player 2"];
  const bot = cpu && s.turn === 2;
  const active = screen === "game" && !s.winner && s.fall < 0;
  useEffect(() => {
    if (!active) return;
    const started = performance.now();
    const id = setTimeout(
      () => {
        if (bot) return dispatch(choose(s.board));
        const elapsed = Math.max(
          1,
          Math.floor((performance.now() - started) / 1000),
        );
        for (let i = 0; i < Math.min(s.seconds, elapsed); i++) dispatch("tick");
      },
      bot ? 650 : 1000,
    );
    return () => clearTimeout(id);
  }, [active, bot, s]);
  function begin(single: boolean) {
    mode(single);
    dispatch("restart");
    set("game");
  }
  if (screen === "home")
    return (
      <main className="grid min-h-svh place-items-center bg-deep px-5 py-10 mobile:bg-grape">
        <section
          className="panel menu mobile:max-w-[400px] [&>img]:mx-auto [&>img]:mb-[79px]"
          aria-label="Connect Four"
        >
          {icon("logo")}
          <button
            ref={firstMenuButton}
            className="red"
            onClick={() => begin(true)}
          >
            Play vs CPU{icon("player-vs-cpu")}
          </button>
          <button className="yellow" onClick={() => begin(false)}>
            Play vs player{icon("player-vs-player")}
          </button>
          <button onClick={() => set("rules")}>Game rules</button>
        </section>
      </main>
    );
  if (screen === "rules")
    return (
      <main className="rules grid min-h-svh place-items-center bg-grape px-5 pt-10 pb-[60px]">
        <section className="panel">
          <h1>Rules</h1>
          <h2>Objective</h2>
          <p>
            Be the first player to connect 4 of the same colored discs in a row
            (either vertically, horizontally, or diagonally).
          </p>
          <h2>How to play</h2>
          <ol>
            <li>Red goes first in the first game.</li>
            <li>
              Players must alternate turns, and only one disc can be dropped in
              each turn.
            </li>
            <li>The game ends when there is a 4-in-a-row or a stalemate.</li>
            <li>
              The starter of the previous game goes second on the next game.
            </li>
          </ol>
          <button aria-label="Back to menu" onClick={() => set("home")}>
            {icon("icon-check")}
          </button>
        </section>
      </main>
    );
  return (
    <main
      className={
        "game relative isolate min-h-svh overflow-clip uppercase " +
        (colors[s.winner] || "")
      }
    >
      <h1 className="sr-only">Connect Four</h1>
      <header className="relative mx-auto flex h-[61px] w-(--width) items-center justify-between [&>img]:absolute [&>img]:left-1/2 [&>img]:-translate-x-1/2 mobile:[&>img]:w-10">
        <button
          onClick={() => {
            set("pause");
            dialog.current?.showModal();
          }}
        >
          Menu
        </button>
        {icon("logo")}
        <button onClick={() => dispatch("restart")}>Restart</button>
      </header>
      <div className="scores flex items-center justify-between">
        {[1, 2].map((p) => (
          <section key={p} className="relative rounded-[20px]">
            {icon(
              cpu
                ? names[p].toLowerCase()
                : p === 1
                  ? "player-one"
                  : "player-two",
            )}
            {names[p]}
            <strong>{s.scores[p - 1]}</strong>
          </section>
        ))}
      </div>
      <div className="board relative mx-auto w-(--width) aspect-[632/594] mobile:aspect-[335/320]">
        {s.board.map((p, i) =>
          p ? (
            <div
              key={i}
              style={
                { "--col": i % 7, "--row": Math.floor(i / 7) } as CSSProperties
              }
              className={
                "disc absolute " +
                colors[p] +
                (s.line.includes(i) ? " won" : "")
              }
              onAnimationEnd={(e) => {
                if (e.animationName === "drop" && s.fall === i)
                  dispatch("land");
              }}
            />
          ) : null,
        )}
        <div className={"columns absolute z-[1] flex " + colors[s.turn]}>
          {columns.map((c) => (
            <button
              key={c}
              className="relative flex-1 rounded-xl bg-transparent! p-0 [transform:none]! disabled:cursor-default"
              disabled={!active || bot || !!s.board[c]}
              aria-label={
                "Column " +
                (c + 1) +
                ": " +
                s.board
                  .filter((_, i) => i % 7 === c)
                  .map((p) => names[p] || "empty")
                  .join(", ")
              }
              onClick={() => dispatch(c)}
            />
          ))}
        </div>
        <div
          role="status"
          className="absolute top-[91.5%] left-1/2 z-[2] -translate-x-1/2 text-center mobile:top-[90%]"
        >
          {s.winner ? (
            <section className="result w-[285px] rounded-[20px] p-[14px] animate-[appear_0.3s]">
              {names[s.winner]}
              <strong>{s.winner === 3 ? "Draw" : "Wins"}</strong>
              <button onClick={() => dispatch("again")}>Play again</button>
            </section>
          ) : (
            <section
              className={
                "timer h-[165px] w-[197px] pt-[41px] " + colors[s.turn]
              }
            >
              {cpu && s.turn === 1 ? "Your" : names[s.turn] + "'s"} turn
              <strong className="normal-case">{s.seconds}s</strong>
            </section>
          )}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="panel max-w-[calc(100%-40px)] backdrop:bg-[#0008] [&>button]:justify-center!"
        aria-label="Pause"
        onCancel={() => set("game")}
      >
        <h2 className="mt-0 mb-[44px] text-center text-[56px] leading-[71px] text-white">
          Pause
        </h2>
        <button
          onClick={() => {
            dialog.current?.close();
            set("game");
          }}
        >
          Continue game
        </button>
        <button
          onClick={() => {
            dialog.current?.close();
            begin(cpu);
          }}
        >
          Restart
        </button>
        <button className="red" onClick={quitGame}>
          Quit game
        </button>
      </dialog>
    </main>
  );
}
