import { SPEEDS } from "../lib/usePlayer.js";

export default function Controls({ player }) {
  const { index, last, atEnd, playing, speed, blocked, setSpeed, seek, next, prev, toggle } = player;
  return (
    <div className="controls">
      <div className="control-buttons">
        <button type="button" onClick={prev} disabled={index === 0}>Back</button>
        <button type="button" className="primary" onClick={toggle}>{playing ? "Pause" : atEnd ? "Replay" : "Play"}</button>
        <button type="button" onClick={next} disabled={atEnd || blocked}>Next</button>
      </div>
      <label className="scrubber">
        <span>Step {index} of {last}</span>
        <input type="range" min="0" max={last} value={index} onChange={(e) => seek(Number(e.target.value))} />
      </label>
      <label className="speed">
        Speed
        <select value={speed} onChange={(e) => setSpeed(e.target.value)}>
          {Object.keys(SPEEDS).map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
    </div>
  );
}
