import { buildGraph } from "./graphs.js";
import { painter } from "./diagram.js";

export const byName = (a, b) => a.localeCompare(b, "en", { numeric: true });
export const namesOf = (edges) => [...new Set(edges.flatMap(([a, b]) => [a, b]))].sort(byName);

/*
 * Lays a graph out once and gives back a show() that only needs to know what
 * changed. An edge is [from, to, weight]; edge marks are keyed by its position.
 */
export function graphScene(t, edges, start, { directed = false, circle = false } = {}) {
  const { nodes: laid, columns } = buildGraph(edges, start);
  const names = namesOf(edges);
  const rows = Math.max(...laid.map((n) => n.rows));
  let w = Math.max(4, columns) * 120;
  let h = Math.max(250, rows * 72);
  const pad = (w - columns * 120) / 2;
  const at = Object.fromEntries(laid.map((n) => [n.id, { x: pad + n.column * 120 + 60, y: ((n.row + 0.5) * h) / n.rows, row: n.row }]));
  if (circle) {
    w = 460;
    h = 290;
    names.forEach((n, i) => {
      const angle = (i / names.length) * 2 * Math.PI - Math.PI / 2;
      at[n] = { x: w / 2 + Math.cos(angle) * 170, y: h / 2 + Math.sin(angle) * 108 };
    });
  }
  const paint = painter(t, { w, h });
  const twoWay = (a, b) => directed && edges.some(([p, q]) => p === b && q === a);
  const show = (line, note, { edgeMarks = {}, edgeText = null, sub = {}, reversed = false, extraEdges = null, ...rest } = {}) => paint(line, note, {
    nodes: names.map((id) => ({ id, text: id, sub: String(sub[id] ?? ""), ...at[id] })),
    edges: extraEdges ?? edges.map(([a, b, weight], i) => ({
      a: reversed ? b : a, b: reversed ? a : b, directed,
      text: edgeText ? edgeText(i) : weight === undefined ? "" : String(weight),
      mark: edgeMarks[i] ?? null,
      bend: at[a].x === at[b].x ? (Math.abs(at[a].row - at[b].row) > 1 ? 40 : twoWay(a, b) ? 14 : 0) : twoWay(a, b) ? 14 : 0,
    })),
    ...rest,
  });
  const out = Object.fromEntries(names.map((n) => [n, []])); // name -> [[neighbour, edge index]]
  edges.forEach(([a, b], i) => {
    out[a].push([b, i]);
    if (!directed) out[b].push([a, i]);
  });
  Object.values(out).forEach((list) => list.sort((p, q) => byName(p[0], q[0])));
  return { names, out, show, at };
}
