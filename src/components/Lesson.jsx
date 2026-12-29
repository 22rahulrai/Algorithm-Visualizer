import { useEffect, useMemo, useRef, useState } from "react";
import { codeFor, findTopic, sampleFor, trace } from "../algorithms/index.js";
import { parseInput } from "../lib/input.js";
import { usePlayer } from "../lib/usePlayer.js";
import Board from "./Board.jsx";
import CodePanel from "./CodePanel.jsx";
import Controls from "./Controls.jsx";
import InputForm from "./InputForm.jsx";
import ShareButton from "./ShareButton.jsx";

let quizPreference = false; // kept while moving between topics

function Question({ ask, chosen, onAnswer }) {
  const answered = chosen !== undefined;
  return (
    <div className="question" role="group" aria-label="Question">
      <p>{ask.question}</p>
      <div className="answers">
        {ask.options.map((option, i) => (
          <button key={option} type="button" disabled={answered} onClick={() => onAnswer(i)}
            className={answered && i === ask.answer ? "is-right" : answered && i === chosen ? "is-wrong" : undefined}>
            {option}
          </button>
        ))}
        {!answered && <button type="button" className="text-button" onClick={() => onAnswer(null)}>Skip</button>}
      </div>
      <p className="feedback" role="status">
        {answered && `${chosen === null ? `The answer is "${ask.options[ask.answer]}".` : chosen === ask.answer ? "Right." : "Not quite."} ${ask.why}`}
      </p>
    </div>
  );
}

export default function Lesson({ route, onApply }) {
  const topic = findTopic(route.id);
  const { value } = useMemo(() => parseInput(topic, route.raw), [topic, route.raw]);
  const { frames } = useMemo(() => trace(topic, value), [topic, value]);
  const board = useRef(null);
  const last = frames.length - 1;

  const [quiz, setQuiz] = useState(quizPreference);
  const [answers, setAnswers] = useState({});
  const [position, setPosition] = useState(Math.min(route.step, last));
  const waiting = quiz && frames[position].ask && !(position in answers);
  const player = usePlayer({
    last, start: route.step, autoplay: route.autoplay, blocked: Boolean(waiting),
    readingTime: position === 0 ? 1200 : 900 + 24 * frames[position].note.length + (quiz && position in answers ? 1500 : 0),
  });
  if (player.index !== position) setPosition(player.index);

  // On a small screen the board can be below the fold when Visualize is pressed.
  useEffect(() => {
    if (route.autoplay) board.current.scrollIntoView({ block: "nearest" });
  }, [route.autoplay]);

  const frame = frames[player.index];
  const ask = quiz && frame.ask;
  const given = Object.entries(answers).filter(([, a]) => a !== null);
  const correct = given.filter(([i, a]) => frames[i].ask.answer === a).length;
  const vars = Object.entries(frame.vars);
  const showNow = frames.some((f) => Object.keys(f.vars).length) || topic.group === "Sorting";
  const counts = topic.group === "Sorting";

  return (
    <>
      <header className="lesson-head">
        <h1>{topic.name}</h1>
        <p>{topic.idea}</p>
      </header>
      <InputForm page={topic} raw={route.raw} onApply={onApply} onPlay={(raw) => onApply(raw, { autoplay: true })} onAppend={(raw) => onApply(raw, { step: frames.length, autoplay: true })}>
        <ShareButton id={topic.id} raw={route.raw} step={player.index} />
      </InputForm>

      <div className="lesson">
        <section className="stage" aria-label="Visualization">
          <div ref={board}><Board frame={frame} legend={topic.legend} /></div>
          <p className="note" aria-live={player.playing ? "off" : "polite"}>{frame.note}</p>
          <Controls player={player} />
          <div className="quiz">
            <label className="check">
              <input type="checkbox" checked={quiz} onChange={(e) => { quizPreference = e.target.checked; setQuiz(e.target.checked); }} />
              Quiz me: pause and ask what happens next
            </label>
            {quiz && given.length > 0 && <span className="score">{correct} of {given.length} right</span>}
            {ask && <Question ask={ask} chosen={answers[player.index]} onAnswer={(a) => setAnswers({ ...answers, [player.index]: a })} />}
          </div>
        </section>

        <aside className="details">
          <CodePanel pseudocode={codeFor(topic, value)} sample={sampleFor(topic, value)} line={frame.line} />
          {showNow && (
            <section>
              <h2>Right now</h2>
              <dl className="vars">
                {vars.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{String(v)}</dd></div>)}
                {counts && <div><dt>comparisons</dt><dd>{frame.compares}</dd></div>}
                {counts && <div><dt>array writes</dt><dd>{frame.writes}</dd></div>}
              </dl>
              {!vars.length && !counts && <p className="quiet">Nothing to track at this step.</p>}
            </section>
          )}
          <section>
            <h2>Cost</h2>
            <dl className="vars">{Object.entries(topic.cost).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </section>
          <section>
            <h2>Remember</h2>
            <p>{topic.remember}</p>
          </section>
        </aside>
      </div>
    </>
  );
}
