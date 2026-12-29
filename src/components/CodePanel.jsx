import { useEffect, useRef, useState } from "react";
import { LANGUAGES, parseSource } from "../lib/source.js";

const KEY = "algorithm-visualizer-language";
const remembered = () => {
  try {
    const saved = localStorage.getItem(KEY);
    return Object.hasOwn(LANGUAGES, saved) ? saved : "pseudo";
  } catch {
    return "pseudo"; // storage can be blocked; the page works without it
  }
};

export default function CodePanel({ pseudocode, sample, line }) {
  const [language, setLanguage] = useState(remembered);
  const [samples, setSamples] = useState({});
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0); // goes up on every click, so a failed load can be retried
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    if (language === "pseudo" || samples[language]) return undefined;
    let current = true;
    setFailed(false);
    LANGUAGES[language].load().then(
      (module) => current && setSamples((all) => ({ ...all, [language]: module.default })),
      () => current && setFailed(true),
    );
    return () => { current = false; };
  }, [language, samples, attempt]);

  // Long samples scroll inside their own box, so keep the current line in sight.
  const list = useRef(null);
  useEffect(() => {
    const box = list.current;
    const current = box?.querySelector(".is-current");
    if (!current) return;
    const top = current.offsetTop;
    if (top < box.scrollTop || top + current.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top - box.clientHeight / 3;
  }, [line, language, samples, sample]);

  const choose = (id) => {
    setLanguage(id);
    setAttempt((n) => n + 1);
    setCopied(null);
    try {
      localStorage.setItem(KEY, id);
    } catch {
      // not remembered next time, nothing else changes
    }
  };

  const lines = language === "pseudo"
    ? pseudocode.map((text, i) => ({ text, steps: [i] }))
    : samples[language] && parseSource(samples[language][sample]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(lines.map((l) => l.text).join("\n"));
      setCopied("Copied");
    } catch {
      setCopied("Copying is blocked. Select the code instead.");
    }
  };

  return (
    <section className="code-panel">
      <div className="languages" role="group" aria-label="Show the code in">
        {Object.entries(LANGUAGES).map(([id, { name }]) => (
          <button key={id} type="button" aria-pressed={id === language} onClick={() => choose(id)}>{name}</button>
        ))}
      </div>
      {lines ? (
        <ol className="code" ref={list} tabIndex={0} aria-label="Code">
          {lines.map(({ text, steps }, i) => {
            const indent = text.length - text.trimStart().length;
            const current = line !== null && steps.includes(line);
            return (
              <li key={i} className={current ? "is-current" : undefined} aria-current={current ? "step" : undefined}>
                <code style={{ paddingLeft: `${indent + 2}ch`, textIndent: "-2ch" }}>{text.trimStart() || "\u00a0"}</code>
              </li>
            );
          })}
        </ol>
      ) : <p className="quiet">{failed ? "The code could not be loaded. Choose the language again to retry." : "Loading the code"}</p>}
      {language !== "pseudo" && lines && (
        <div className="code-foot">
          <button type="button" className="text-button" onClick={copy}>Copy code</button>
          {copied && <span role="status">{copied}</span>}
          {LANGUAGES[language].note && <p>{LANGUAGES[language].note}</p>}
        </div>
      )}
    </section>
  );
}
