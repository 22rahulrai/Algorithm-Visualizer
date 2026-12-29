import { useState } from "react";
import { parseInput, randomInput } from "../lib/input.js";

const placeholders = { numbers: "5, 3, 8, 1", number: "8", edges: "A-B, B-C", node: "A", nodes: "A, D", points: "0 0, 4 1, 2 5", text: "BANANA" };
const opLabels = { addfirst: "Add first", addlast: "Add last", extractmax: "Extract max", pushfront: "Push front", pushback: "Push back", popfront: "Pop front", popback: "Pop back" };
const opLabel = (name) => opLabels[name] ?? name[0].toUpperCase() + name.slice(1);

const savedOperands = {}; // by topic, kept when new input restarts the lesson

// onPlay starts the animation, onApply only shows the new input.
export default function InputForm({ page, raw, onApply, onPlay, onAppend, children }) {
  const [draft, setDraft] = useState(raw);
  const [errors, setErrors] = useState({});
  const [operands, setOperands] = useState(savedOperands[page.id] ?? {});

  const submit = (next, send = onApply) => {
    setDraft(next);
    const parsed = parseInput(page, next);
    setErrors(parsed.errors);
    if (parsed.ok) send(next);
  };

  const field = (f) => {
    const id = `field-${f.key}`;
    const props = {
      id,
      value: draft[f.key],
      "aria-invalid": Boolean(errors[f.key]),
      "aria-describedby": errors[f.key] ? `${id}-error` : undefined,
    };
    const change = (e) => setDraft({ ...draft, [f.key]: e.target.value });
    return (
      <div key={f.key} className={`field field-${f.kind}`}>
        <label htmlFor={id}>{f.label}</label>
        {f.kind === "select" ? (
          <select {...props} onChange={(e) => submit({ ...draft, [f.key]: e.target.value })}>
            {Object.entries(f.options).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        ) : (
          <input {...props} type="text" autoComplete="off" spellCheck="false" placeholder={placeholders[f.kind]} onChange={change} />
        )}
        {errors[f.key] && <p className="error" id={`${id}-error`} role="alert">{errors[f.key]}</p>}
      </div>
    );
  };

  const ops = page.fields.find((f) => f.kind === "ops");
  // The boxes next to the buttons: one for each kind of number an operation needs.
  const keys = ops ? [...new Set(Object.values(ops.ops).flat())] : [];
  const operand = (key) => (operands[key] ?? (key === "value" ? "7" : String(keys.indexOf(key) + 1))).trim();
  const changeOperand = (key, text) => {
    savedOperands[page.id] = { ...operands, [key]: text };
    setOperands(savedOperands[page.id]);
  };
  const written = (name) => [name, ...ops.ops[name].map(operand)].join(" ");
  const append = (name) => {
    const text = written(name);
    const before = draft.ops.trim().replace(/,$/, "");
    // Continue from the current picture only if the text was not edited meanwhile.
    submit({ ...draft, ops: before ? `${before}, ${text}` : text }, draft.ops === raw.ops ? onAppend : onApply);
  };

  return (
    <div className="setup">
      <form className="input-form" onSubmit={(e) => { e.preventDefault(); submit(draft, onPlay); }}>
        {page.fields.map(field)}
        <div className="form-buttons">
          <button type="submit" className="primary">Visualize</button>
          {page.fields[0].kind === "numbers" && page.id !== "array" && <button type="button" onClick={() => submit(randomInput(page, draft))}>Random</button>}
          {children}
        </div>
      </form>
      {ops && (
        <div className="op-buttons" role="group" aria-label="Add an operation">
          {keys.map((key) => (
            <label key={key}>{key[0].toUpperCase() + key.slice(1)} <input type="text" inputMode="numeric" value={operands[key] ?? operand(key)} onChange={(e) => changeOperand(key, e.target.value)} /></label>
          ))}
          {Object.keys(ops.ops).map((name) => (
            <button key={name} type="button" onClick={() => append(name)}>{[opLabel(name), ...ops.ops[name].map(operand)].join(" ")}</button>
          ))}
        </div>
      )}
      {page.examples && (
        <div className="examples" role="group" aria-label="Examples">
          <span>Try</span>
          {page.examples.map((ex) => (
            <button key={ex.name} type="button" className="text-button" onClick={() => submit({ ...draft, ...ex.input })}>{ex.name}</button>
          ))}
        </div>
      )}
    </div>
  );
}
