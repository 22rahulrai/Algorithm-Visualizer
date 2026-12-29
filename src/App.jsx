import { useCallback, useEffect, useState } from "react";
import "./App.css";
import { findTopic, groups, topics } from "./algorithms/index.js";
import Compare from "./components/Compare.jsx";
import Lesson from "./components/Lesson.jsx";
import { initialInput } from "./lib/input.js";
import { buildHash, findPage, readHash } from "./lib/link.js";

let visit = 0;
const withKey = (route) => ({ ...route, key: ++visit });

export default function App() {
  const [filter, setFilter] = useState("");
  const [route, setRoute] = useState(() => withKey(readHash(window.location.hash)));

  useEffect(() => {
    const sync = () => setRoute(withKey(readHash(window.location.hash)));
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => {
    const name = route.id === "compare" ? "Compare sorts" : findTopic(route.id).name;
    document.title = `${name} | Algorithm Visualizer`;
  }, [route.id]);

  const openPage = (id) => {
    const raw = initialInput(findPage(id));
    window.history.pushState(null, "", buildHash(id, raw));
    setRoute(withKey({ id, raw, step: 0, problem: null }));
    window.scrollTo(0, 0);
  };

  // New input on the same page: the address always matches what is on screen.
  const applyInput = useCallback((raw, { step = 0, autoplay = false } = {}) => {
    window.history.replaceState(null, "", buildHash(route.id, raw));
    setRoute(withKey({ id: route.id, raw, step, autoplay, problem: null }));
  }, [route.id]);

  const link = (id, label) => (
    <a
      href={buildHash(id, initialInput(findPage(id)))}
      aria-current={route.id === id ? "page" : undefined}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        openPage(id);
      }}
    >
      {label}
    </a>
  );

  const wanted = filter.trim().toLowerCase();
  const shown = topics.filter((t) => `${t.name} ${t.group}`.toLowerCase().includes(wanted));

  return (
    <div className="app">
      <nav className="rail" aria-label="Topics">
        <p className="site-name">Algorithm Visualizer</p>
        <label className="rail-select">
          Topic
          <select value={route.id} onChange={(e) => openPage(e.target.value)}>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {topics.filter((t) => t.group === g).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </optgroup>
            ))}
            <optgroup label="Side by side"><option value="compare">Compare two sorts</option></optgroup>
          </select>
        </label>
        <div className="rail-list">
          <input type="text" className="rail-filter" aria-label="Find a topic" placeholder="Find a topic" value={filter} onChange={(e) => setFilter(e.target.value)} />
          {!shown.length && <p className="rail-empty">No topic has that name.</p>}
          {groups.filter((g) => shown.some((t) => t.group === g)).map((g) => (
            <section key={g}>
              <h2>{g}</h2>
              <ul>{shown.filter((t) => t.group === g).map((t) => <li key={t.id}>{link(t.id, t.name)}</li>)}</ul>
            </section>
          ))}
          <section>
            <h2>Side by side</h2>
            <ul><li>{link("compare", "Compare two sorts")}</li></ul>
          </section>
        </div>
      </nav>
      <main>
        {route.problem && <p className="notice" role="status">{route.problem}</p>}
        {route.id === "compare"
          ? <Compare key={route.key} route={route} onApply={applyInput} />
          : <Lesson key={route.key} route={route} onApply={applyInput} />}
      </main>
    </div>
  );
}
