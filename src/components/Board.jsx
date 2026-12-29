import "./Board.css";
import { edgeKey } from "../algorithms/graphs.js";
import Diagram from "./Diagram.jsx";

const cls = (base, mark) => (mark ? `${base} is-${mark}` : base);

function ArrayBoard({ frame, compact }) {
  const { size, cells, marks, pointers, range, belowLabel } = frame;
  const twoRows = belowLabel !== null;
  const barArea = twoRows ? (compact ? 90 : 118) : compact ? 150 : 210;
  const values = cells.map((c) => c.v);
  const low = Math.min(0, ...values);
  const high = Math.max(1, ...values);
  const height = (v) => 6 + ((v - low) / (high - low)) * (barArea - 34);
  const labels = Array.from({ length: size }, () => []);
  Object.entries(pointers).forEach(([name, i]) => labels[i]?.push(name));
  const outside = (slot) => range && (slot < range[0] || slot > range[1]);
  const lowerRow = barArea + 64;

  return (
    <div className="array" style={{ "--n": size, height: twoRows ? lowerRow + barArea + 30 : barArea + 72 }}>
      {cells.map((c) => (
        <div key={c.id} className={cls("bar", marks[c.id] ?? (outside(c.slot) ? "out" : null))}
          style={{ height: barArea, transform: `translate(${c.slot * 100}%, ${c.row * lowerRow}px)` }}>
          <span className="bar-value">{c.v}</span>
          <span className="bar-fill" style={{ height: height(c.v) }} />
        </div>
      ))}
      <div className="slots" style={{ top: barArea }}>
        {labels.map((names, i) => (
          <div key={i} className="slot">
            <span className="slot-index">{i}</span>
            {names.map((n) => <span key={n} className="pointer">{n}</span>)}
          </div>
        ))}
      </div>
      {twoRows && <p className="lower-label" style={{ top: lowerRow + barArea }}>{belowLabel}</p>}
    </div>
  );
}

function StackBoard({ frame }) {
  return (
    <div className="stack" aria-hidden="true">
      {frame.items.map((item, i) => (
        <div key={item.id} className="stack-row">
          <span className={cls("box", frame.marks[item.id])}>{item.v}</span>
          {i === frame.items.length - 1 && <span className="pointer">top</span>}
        </div>
      ))}
      {!frame.items.length && <p className="empty">Empty stack</p>}
    </div>
  );
}

function QueueBoard({ frame }) {
  const last = frame.items.length - 1;
  return (
    <div className="queue" aria-hidden="true">
      {frame.items.map((item, i) => (
        <div key={item.id} className="queue-cell">
          <span className={cls("box", frame.marks[item.id])}>{item.v}</span>
          {i === 0 && <span className="pointer">front</span>}
          {i === last && <span className="pointer">rear</span>}
        </div>
      ))}
      {!frame.items.length && <p className="empty">Empty queue</p>}
    </div>
  );
}

function ListBoard({ frame }) {
  const { nodes, head, floating, marks, pointers } = frame;
  const GAP = 104;
  const W = 60;
  const H = 40;
  const width = Math.max(4, nodes.length) * GAP + 60;
  const at = (id) => {
    const i = nodes.findIndex((n) => n.id === id);
    return { i, x: 14 + i * GAP, y: id === floating ? 24 : 118 };
  };
  const below = {};
  if (head !== null) (below[head] ??= []).push("head");
  Object.entries(pointers).forEach(([name, id]) => (below[id] ??= []).push(name));

  const arrow = (n) => {
    const a = at(n.id);
    const from = { x: a.x + W, y: a.y + H / 2 };
    if (n.next === null) {
      return (
        <g key={`a${n.id}`}>
          <path className="arrow" d={`M${from.x} ${from.y}H${from.x + 20}`} markerEnd="url(#tip)" />
          <text className="null" x={from.x + 36} y={from.y + 5} textAnchor="start">null</text>
        </g>
      );
    }
    const b = at(n.next);
    const skips = b.i !== a.i + 1 && a.y === b.y;
    const d = skips
      ? `M${a.x + W / 2} ${a.y}C${a.x + W / 2} ${a.y - 70} ${b.x + W / 2} ${b.y - 70} ${b.x + W / 2} ${b.y - 11}`
      : a.y === b.y
        ? `M${from.x} ${from.y}H${b.x - 11}`
        : `M${from.x} ${from.y}L${b.x + 8} ${b.y - 11}`;
    return <path key={`a${n.id}`} className="arrow" d={d} markerEnd="url(#tip)" />;
  };

  return (
    <div className="drawing">
      <svg viewBox={`0 0 ${width} 230`} style={{ maxWidth: width * 1.15, minWidth: width * 0.62 }} aria-hidden="true">
        <defs><marker id="tip" viewBox="0 0 8 8" refX="1" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path className="tip" d="M0 0L8 4L0 8Z" /></marker></defs>
        {nodes.length ? nodes.map(arrow) : <text x={width / 2} y="120">Empty list. Head points to null.</text>}
        {nodes.map((n) => {
          const p = at(n.id);
          return (
            <g key={n.id} className={cls("node", marks[n.id])} style={{ transform: `translate(${p.x}px, ${p.y}px)` }}>
              <rect width={W} height={H} rx="3" />
              <text x={W / 2} y={H / 2 + 6}>{n.v}</text>
              {(below[n.id] ?? []).map((name, i) => <text key={name} className="svg-pointer" x={W / 2} y={H + 20 + i * 18}>{name}</text>)}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function TreeBoard({ frame }) {
  const { nodes, marks, columns, levels } = frame;
  const width = Math.max(4, columns) * 62;
  const height = Math.max(3, levels) * 64;
  const pad = (width - columns * 62) / 2;
  const at = (n) => ({ x: pad + n.x * 62 + 31, y: n.depth * 64 + 32 });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return (
    <div className="drawing">
      <svg viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: width * 1.15, minWidth: width * 0.6, maxHeight: Math.max(270, levels * 40) }} aria-hidden="true">
        {nodes.flatMap((n) => [n.left, n.right].map((c) => byId.get(c)).filter(Boolean).map((child) => {
          const a = at(n);
          const b = at(child);
          return <line key={`${n.id}-${child.id}`} className="edge" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        }))}
        {nodes.map((n) => {
          const p = at(n);
          return (
            <g key={n.id} className={cls("node", marks[n.id])} transform={`translate(${p.x} ${p.y})`}>
              <circle r="21" />
              <text y="6">{n.v}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function GraphBoard({ frame }) {
  const { nodes, columns, edges, treeEdges, activeEdge, marks } = frame;
  const rows = Math.max(...nodes.map((n) => n.rows));
  const width = Math.max(4, columns) * 120;
  const height = Math.max(250, rows * 62);
  const pad = (width - columns * 120) / 2;
  const at = Object.fromEntries(nodes.map((n) => [n.id, { x: pad + n.column * 120 + 60, y: ((n.row + 0.5) * height) / n.rows }]));
  return (
    <div className="drawing">
      <svg viewBox={`0 0 ${width} ${height}`} style={{ maxWidth: width * 1.15, minWidth: width * 0.6, maxHeight: Math.max(270, rows * 44) }} aria-hidden="true">
        {edges.map(([m, n]) => {
          const a = at[m];
          const b = at[n];
          const key = edgeKey(m, n);
          const bend = a.x === b.x ? 26 + Math.abs(a.y - b.y) * 0.25 : 0;
          const state = key === activeEdge ? " is-active" : treeEdges.includes(key) ? " is-used" : "";
          return <path key={key} className={`edge${state}`} d={`M${a.x} ${a.y}Q${(a.x + b.x) / 2 + bend} ${(a.y + b.y) / 2} ${b.x} ${b.y}`} />;
        })}
        {nodes.map((n) => (
          <g key={n.id} className={cls("node", marks[n.id])} transform={`translate(${at[n.id].x} ${at[n.id].y})`}>
            <circle r="21" />
            <text y="6">{n.id}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

const views = { array: ArrayBoard, stack: StackBoard, queue: QueueBoard, list: ListBoard, tree: TreeBoard, graph: GraphBoard, diagram: Diagram };

export default function Board({ frame, legend, compact = false }) {
  const View = views[frame.kind];
  return (
    <div className="board-wrap">
      <div className={`board board-${frame.kind}${compact ? " is-compact" : ""}`}>
        <div className="board-view"><View frame={frame} compact={compact} /></div>
        {frame.aux?.map(({ label, items }) => (
          <p key={label} className="aux">
            <span className="aux-label">{label}</span>
            {items.length ? items.map((x, i) => <span key={i} className="aux-item">{x}</span>) : <span className="aux-none">empty</span>}
          </p>
        ))}
      </div>
      <ul className="tray" aria-label="What the colours mean">
        {Object.entries(legend).map(([mark, label]) => <li key={mark}><span className={`chalk is-${mark}`} />{label}</li>)}
      </ul>
    </div>
  );
}
