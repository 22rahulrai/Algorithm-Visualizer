import { useMemo } from "react";
import { countWork, findTopic, trace } from "../algorithms/index.js";
import { parseInput } from "../lib/input.js";
import { comparePage } from "../lib/link.js";
import { usePlayer } from "../lib/usePlayer.js";
import Board from "./Board.jsx";
import Controls from "./Controls.jsx";
import InputForm from "./InputForm.jsx";
import ShareButton from "./ShareButton.jsx";

// The same shuffle every time, so the table does not change between visits.
function shuffled(n) {
  const list = Array.from({ length: n }, (_, i) => i + 1);
  let seed = 7;
  for (let i = n - 1; i > 0; i--) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
const SIZES = [10, 100, 1000].map((n) => ({ n, values: shuffled(n) }));

export default function Compare({ route, onApply }) {
  const { value } = useMemo(() => parseInput(comparePage, route.raw), [route.raw]);
  const runs = useMemo(() => [value.a, value.b].map((id) => {
    const topic = findTopic(id);
    return { topic, frames: trace(topic, { values: value.values }).frames };
  }), [value]);
  const growth = useMemo(() => SIZES.map(({ n, values }) => ({ n, work: [value.a, value.b].map((id) => countWork(findTopic(id), { values }).compares) })), [value.a, value.b]);
  const player = usePlayer({ last: Math.max(...runs.map((r) => r.frames.length)) - 1, start: route.step, autoplay: route.autoplay, readingTime: 1100 });

  return (
    <>
      <header className="lesson-head">
        <h1>Compare two sorts</h1>
        <p>Same numbers, same pace. See which one finishes first, and why.</p>
      </header>
      <InputForm page={comparePage} raw={route.raw} onApply={onApply} onPlay={(raw) => onApply(raw, { autoplay: true })}>
        <ShareButton id="compare" raw={route.raw} step={player.index} />
      </InputForm>
      <div className="versus">
        {runs.map(({ topic, frames }, i) => {
          const step = Math.min(player.index, frames.length - 1);
          const frame = frames[step];
          return (
            <section key={i} aria-label={topic.name}>
              <h2>{topic.name}</h2>
              <Board frame={frame} legend={topic.legend} compact />
              <p className="tally">
                <strong>{frame.compares}</strong> comparisons, <strong>{frame.writes}</strong> array writes{step === frames.length - 1 && ". Finished"}
              </p>
              <p className="note">{frame.note}</p>
            </section>
          );
        })}
      </div>
      <Controls player={player} />
      <section className="growth">
        <h2>What if the array were bigger?</h2>
        <p>Comparisons counted by running both algorithms on shuffled arrays.</p>
        <table>
          <thead><tr><th scope="col">Array size</th>{runs.map(({ topic }, i) => <th key={i} scope="col">{topic.name}</th>)}</tr></thead>
          <tbody>
            {growth.map(({ n, work }) => (
              <tr key={n}><th scope="row">{n.toLocaleString("en")}</th>{work.map((w, i) => <td key={i}>{w.toLocaleString("en")}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
