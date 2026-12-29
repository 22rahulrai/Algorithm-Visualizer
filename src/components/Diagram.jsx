const cls = (base, mark) => (mark ? `${base} is-${mark}` : base);
const BOX = { height: 38, width: 60 };
const RADIUS = 20;

// Where a line that leaves the node towards (x, y) should start.
function rim(node, x, y, gap) {
  const dx = x - node.x;
  const dy = y - node.y;
  const length = Math.hypot(dx, dy) || 1;
  if (node.hidden) return { x: node.x, y: node.y };
  if (node.shape !== "box") return { x: node.x + (dx / length) * (RADIUS + gap), y: node.y + (dy / length) * (RADIUS + gap) };
  const half = { x: (node.width ?? BOX.width) / 2, y: BOX.height / 2 };
  const scale = Math.min(half.x / (Math.abs(dx) || 1e-9), half.y / (Math.abs(dy) || 1e-9));
  return { x: node.x + dx * scale + (dx / length) * gap, y: node.y + dy * scale + (dy / length) * gap };
}

function Edge({ edge, nodes }) {
  const a = nodes.get(edge.a);
  const b = nodes.get(edge.b);
  if (a === b) {
    return <path className={cls("edge", edge.mark)} d={`M${a.x - 9} ${a.y - RADIUS}C${a.x - 34} ${a.y - 62} ${a.x + 34} ${a.y - 62} ${a.x + 9} ${a.y - RADIUS - 8}`} markerEnd="url(#arrow)" />;
  }
  const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const bend = edge.bend ?? 0;
  const mid = { x: (a.x + b.x) / 2 + ((b.y - a.y) / length) * bend * 2, y: (a.y + b.y) / 2 - ((b.x - a.x) / length) * bend * 2 };
  const from = rim(a, mid.x, mid.y, 0);
  const to = rim(b, mid.x, mid.y, edge.directed ? 9 : 0);
  // Off centre, so the labels of two crossing edges do not land on each other.
  const s = edge.labelAt ?? (edge.directed ? 0.42 : 0.36);
  const at = (k) => (1 - s) ** 2 * from[k] + 2 * s * (1 - s) * mid[k] + s ** 2 * to[k];
  return (
    <>
      <path className={`${cls("edge", edge.mark)}${edge.dashed ? " dashed" : ""}`} d={`M${from.x} ${from.y}Q${mid.x} ${mid.y} ${to.x} ${to.y}`} markerEnd={edge.directed ? "url(#arrow)" : undefined} />
      {edge.text && <text className={cls("edge-text", edge.mark)} x={at("x")} y={at("y") + 5}>{edge.text}</text>}
    </>
  );
}

function Table({ table }) {
  return (
    <div className="table-scroll">
      <table className={`cells${table.wide ? " wide" : ""}`}>
        {table.label && <caption>{table.label}</caption>}
        {table.head && <thead><tr><td />{table.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>}
        <tbody>
          {table.rows.map((r, i) => (
            <tr key={i}>
              <th scope="row">{r.name}</th>
              {r.cells.map((c, k) => <td key={k} className={cls("cell", r.marks[k])}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Diagram({ frame }) {
  const { w, h, nodes, edges, marks, tables } = frame;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  // A stable order lets each node keep its place in the page and slide when it moves.
  const drawn = nodes.filter((n) => !n.hidden).sort((a, b) => (String(a.id) < String(b.id) ? -1 : 1));
  return (
    <div className="diagram">
      {w > 0 && (
        <div className="drawing">
          <svg viewBox={`0 0 ${w} ${h}`} style={{ maxWidth: w * 1.2, minWidth: Math.min(w, Math.max(300, w * 0.62)), maxHeight: Math.max(300, h) }} aria-hidden="true">
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10Z" fill="context-stroke" /></marker>
            </defs>
            {edges.map((e, i) => <Edge key={i} edge={e} nodes={byId} />)}
            {drawn.map((n) => (
              <g key={n.id} className={cls("node", marks[n.id])} style={{ transform: `translate(${n.x}px, ${n.y}px)` }}>
                {n.shape === "box"
                  ? <rect x={-(n.width ?? BOX.width) / 2} y={-BOX.height / 2} width={n.width ?? BOX.width} height={BOX.height} rx="3" />
                  : <circle r={RADIUS} />}
                <text className="node-text" y="6">{n.text}</text>
                {n.sub && <text className="node-sub" y={n.subAbove ? -27 : n.shape === "box" ? 38 : 34}>{n.sub}</text>}
              </g>
            ))}
          </svg>
        </div>
      )}
      {tables.length > 0 && <div className={frame.sideBySide ? "tables side-by-side" : "tables"}>{tables.map((t, i) => <Table key={i} table={t} />)}</div>}
    </div>
  );
}
