import { choose, plural } from "./tracer.js";
import { markAll, row } from "./diagram.js";
import { graphScene } from "./graphScene.js";

const INF = Infinity;
const word = (d) => (d === INF ? "∞" : String(d));

export const dijkstraCode = [
  "dist[start] = 0, all others = infinity",
  "repeat",
  "  u = the unfinished node with the smallest dist",
  "  mark u as finished",
  "  for each edge u - v with weight w",
  "    if dist[u] + w < dist[v]",
  "      dist[v] = dist[u] + w, from[v] = u",
];

export function runDijkstra(t, { edges, start }) {
  const { names, out, show } = graphScene(t, edges, start);
  const dist = Object.fromEntries(names.map((n) => [n, INF]));
  const from = {};
  const done = [];
  dist[start] = 0;
  const paint = (line, note, { u = null, v = null, edge = null, ask = null } = {}) => show(line, note, {
    ask, sub: Object.fromEntries(names.map((n) => [n, word(dist[n])])),
    marks: { ...markAll(done, "done"), ...(u && { [u]: "key" }), ...(v && { [v]: "look" }) },
    edgeMarks: { ...markAll(Object.values(from), "done"), ...(edge !== null && { [edge]: "look" }) },
    tables: [{ label: `Shortest known distance from ${start}`, head: names, rows: [row("dist", names.map((n) => word(dist[n])), markAll(names.map((n, i) => (done.includes(n) ? i : -1)).filter((i) => i >= 0), "done"))] }],
  });
  paint(0, `Start at ${start} with distance 0. We do not know a way to the others yet, so they are at infinity.`);
  for (;;) {
    const open = names.filter((n) => !done.includes(n) && dist[n] < INF);
    if (!open.length) break;
    const u = open.reduce((a, b) => (dist[b] < dist[a] ? b : a));
    const tie = open.filter((n) => dist[n] === dist[u]).length > 1;
    if (open.length > 1 && !tie) paint(2, "Pick the next node to finish.", { ask: choose("Which node is next?", open, u, `${u} has the smallest distance, ${dist[u]}.`) });
    done.push(u);
    paint(3, `${u} is the closest unfinished node, at distance ${dist[u]}. No later path can beat that, so it is final.`, { u });
    for (const [v, e] of out[u]) {
      if (done.includes(v)) continue;
      const w = edges[e][2];
      const d = dist[u] + w;
      t.compares++;
      if (d < dist[v]) {
        const old = dist[v];
        dist[v] = d;
        from[v] = e;
        t.writes++;
        paint(6, `Going through ${u}, ${v} costs ${dist[u]} + ${w} = ${d}. That beats ${word(old)}, so keep it.`, { u, v, edge: e });
      } else paint(5, `Going through ${u}, ${v} would cost ${dist[u]} + ${w} = ${d}. That is not better than ${dist[v]}.`, { u, v, edge: e });
    }
  }
  const lost = names.filter((n) => dist[n] === INF);
  paint(null, `Finished. The green edges are the shortest paths from ${start}.${lost.length ? ` ${lost.join(", ")} cannot be reached.` : ""}`);
  return dist;
}

export const bellmanCode = [
  "dist[start] = 0, all others = infinity",
  "repeat n - 1 times",
  "  for each arrow u -> v with weight w",
  "    if dist[u] + w < dist[v]",
  "      dist[v] = dist[u] + w",
  "  if nothing changed: stop early",
  "if an arrow can still improve: negative cycle",
];

export function runBellman(t, { edges, start }) {
  const { names, show } = graphScene(t, edges, start, { directed: true });
  const dist = Object.fromEntries(names.map((n) => [n, INF]));
  dist[start] = 0;
  const paint = (line, note, { edge = null, mark = "look", ask = null, vars = {} } = {}) => show(line, note, {
    ask, vars, sub: Object.fromEntries(names.map((n) => [n, word(dist[n])])),
    marks: edge === null ? {} : { [edges[edge][0]]: "key", [edges[edge][1]]: mark },
    edgeMarks: edge === null ? {} : { [edge]: mark },
    tables: [{ label: `Shortest known distance from ${start}`, head: names, rows: [row("dist", names.map((n) => word(dist[n])))] }],
  });
  paint(0, `Bellman-Ford checks every arrow again and again. Unlike Dijkstra, it also works with negative weights. ${start} starts at 0.`);
  for (let round = 1; round < names.length; round++) {
    let changed = false;
    edges.forEach(([u, v, w], e) => {
      t.compares++;
      if (dist[u] === INF) return;
      const d = dist[u] + w;
      const better = d < dist[v];
      const old = dist[v];
      if (round < 3) paint(3, `Round ${round}: check ${u} to ${v}. ${dist[u]} + ${w} is ${d}.`, { edge: e, vars: { round }, ask: choose(`Does the distance of ${v} change?`, ["Yes", "No"], better ? "Yes" : "No", `${d} is ${better ? "" : "not "}smaller than ${word(old)}.`) });
      if (better) {
        dist[v] = d;
        changed = true;
        t.writes++;
        paint(4, `${d} is better than ${word(old)}, so ${v} is now at ${d}.`, { edge: e, mark: "move", vars: { round } });
      }
    });
    if (!changed) {
      paint(5, `Round ${round} changed nothing, so we can stop.`, { vars: { round } });
      break;
    }
    paint(1, `Round ${round} is over. Paths with up to ${plural(round, "edge")} are now correct.`, { vars: { round } });
  }
  const bad = edges.findIndex(([u, v, w]) => dist[u] + w < dist[v]);
  if (bad >= 0) {
    paint(6, `${edges[bad][0]} to ${edges[bad][1]} can still improve. There is a loop with a negative total, so walking round it makes the cost smaller for ever. No shortest path exists.`, { edge: bad, mark: "move" });
    return null;
  }
  paint(null, `Finished. These are the shortest distances from ${start}.`);
  return dist;
}

export const kruskalCode = [
  "sort the edges by weight",
  "for each edge (u, v), lightest first",
  "  if u and v are in different groups",
  "    keep the edge, join the two groups",
  "  else: skip it, it would close a loop",
];

export function runKruskal(t, { edges }) {
  const { names, show } = graphScene(t, edges, edges[0][0]);
  const root = Object.fromEntries(names.map((n) => [n, n]));
  const find = (n) => (root[n] === n ? n : find(root[n]));
  const order = edges.map((_, i) => i).sort((a, b) => edges[a][2] - edges[b][2]);
  const label = (i) => `${edges[i][0]}-${edges[i][1]}: ${edges[i][2]}`;
  const kept = [];
  const skipped = [];
  let total = 0;
  const paint = (line, note, { edge = null, ask = null } = {}) => show(line, note, {
    ask, vars: { total }, marks: markAll(kept.flatMap((e) => edges[e].slice(0, 2)), "done"),
    edgeMarks: { ...markAll(kept, "done"), ...markAll(skipped, "out"), ...(edge !== null && { [edge]: "look" }) },
    aux: [{ label: "Edges still to try", items: order.filter((e) => !kept.includes(e) && !skipped.includes(e) && e !== edge).map(label) }],
  });
  paint(0, "A minimum spanning tree joins all nodes for the lowest total weight. Kruskal looks at the edges from light to heavy.");
  for (const e of order) {
    const [u, v, w] = edges[e];
    const ok = find(u) !== find(v);
    t.compares++;
    paint(2, `The lightest edge left is ${u}-${v}, with weight ${w}.`, { edge: e, ask: choose("Do we keep it?", ["Yes", "No"], ok ? "Yes" : "No", ok ? `${u} and ${v} are not connected yet.` : `${u} and ${v} are already connected, so it would close a loop.`) });
    if (ok) {
      root[find(u)] = find(v);
      kept.push(e);
      total += w;
      paint(3, `Keep ${u}-${v}. The total is now ${total}.`);
    } else {
      skipped.push(e);
      paint(4, `Skip ${u}-${v}. The two are already connected.`);
    }
    if (kept.length === names.length - 1) break;
  }
  paint(null, kept.length === names.length - 1 ? `All ${names.length} nodes are joined with ${plural(kept.length, "edge")}. The total weight is ${total}.` : `No edges are left. The graph is in separate parts, so this is one tree for each part. The total weight is ${total}.`);
  return total;
}

export const primCode = [
  "tree = { start }",
  "while an edge leaves the tree",
  "  e = the lightest edge from the tree to a new node",
  "  add e and its new node to the tree",
];

export function runPrim(t, { edges, start }) {
  const { names, show } = graphScene(t, edges, start);
  const tree = [start];
  const kept = [];
  let total = 0;
  const border = () => edges.map((_, i) => i).filter((i) => tree.includes(edges[i][0]) !== tree.includes(edges[i][1]));
  const paint = (line, note, { ask = null, looking = [] } = {}) => show(line, note, { ask, vars: { total }, marks: markAll(tree, "done"), edgeMarks: { ...markAll(looking, "look"), ...markAll(kept, "done") } });
  paint(0, `Prim grows one tree. It starts with only ${start}.`);
  for (let options = border(); options.length; options = border()) {
    const best = options.reduce((a, b) => (edges[b][2] < edges[a][2] ? b : a));
    t.compares += options.length;
    const label = (i) => `${edges[i][0]}-${edges[i][1]} (${edges[i][2]})`;
    const tie = options.filter((i) => edges[i][2] === edges[best][2]).length > 1;
    paint(2, `These edges lead from the tree to a new node: ${options.map(label).join(", ")}.`, { looking: options, ask: tie ? null : choose("Which one do we take?", options.slice(0, 4).includes(best) ? options.slice(0, 4).map(label) : [label(best), ...options.slice(0, 3).map(label)], label(best), "It is the lightest.") });
    const [u, v, w] = edges[best];
    const added = tree.includes(u) ? v : u;
    tree.push(added);
    kept.push(best);
    total += w;
    paint(3, `Take ${u}-${v}, the lightest one. ${added} joins the tree and the total is ${total}.`);
  }
  paint(null, tree.length === names.length ? `Every node is in the tree. The total weight is ${total}.` : `No edge leaves the tree any more, so the other nodes cannot be reached. The total weight is ${total}.`);
  return total;
}

export const flowCode = [
  "flow = 0 on every pipe",
  "while BFS finds a path from S to T with room left",
  "  extra = the smallest room on the path",
  "  push extra along the path",
  "  total = total + extra",
  "no path is left: total is the maximum",
];

export function runFlow(t, { edges, start: s, end }) {
  const { names, out, show } = graphScene(t, edges, s, { directed: true });
  const flow = edges.map(() => 0);
  const into = Object.fromEntries(names.map((n) => [n, edges.flatMap(([a, b], i) => (b === n ? [[a, i]] : []))]));
  let total = 0;
  const paint = (line, note, extra) => show(line, note, { vars: { total }, edgeText: (i) => `${flow[i]}/${edges[i][2]}`, ...extra, marks: { [s]: "key", [end]: "key", ...extra?.marks } });
  paint(0, `Each arrow is a pipe. 0/${edges[0][2]} means nothing flows yet and ${edges[0][2]} fits. How much can get from ${s} to ${end}?`);
  if (s === end) {
    paint(5, "The start and the end are the same node, so there is nothing to send. Choose two different nodes.");
    return 0;
  }
  for (;;) {
    const via = { [s]: null };
    const queue = [s];
    while (queue.length && !(end in via)) {
      const u = queue.shift();
      const steps = [...out[u].map(([v, i]) => [v, i, 1, edges[i][2] - flow[i]]), ...into[u].map(([v, i]) => [v, i, -1, flow[i]])];
      for (const [v, i, dir, room] of steps) {
        t.compares++;
        if (room > 0 && !(v in via)) {
          via[v] = { u, i, dir, room };
          queue.push(v);
        }
      }
    }
    if (!(end in via)) {
      const reach = Object.keys(via);
      const cut = edges.map((_, i) => i).filter((i) => reach.includes(edges[i][0]) && !reach.includes(edges[i][1]));
      paint(5, `No path has room any more, so ${total} is the maximum. The pink pipes are full and separate ${s} from ${end}. That is the minimum cut.`, { edgeMarks: markAll(cut, "move"), marks: markAll(reach.filter((n) => n !== s && n !== end), "path") });
      return total;
    }
    const path = [];
    for (let v = end; v !== s; v = via[v].u) path.unshift({ v, ...via[v] });
    const extra = Math.min(...path.map((p) => p.room));
    const nodes = [s, ...path.map((p) => p.v)];
    const marks = markAll(nodes.slice(1, -1), "look");
    const edgeMarks = markAll(path.map((p) => p.i), "look");
    paint(1, `Found a path with room: ${nodes.join(", ")}.`, { marks, edgeMarks, ask: choose("How much more can this path carry?", [extra, ...path.map((p) => p.room), extra + 1].slice(0, 4), extra, `The room on each pipe is ${path.map((p) => p.room).join(", ")}. The smallest one is the limit.`) });
    path.forEach((p) => (flow[p.i] += p.dir * extra));
    total += extra;
    t.writes += path.length;
    const undo = path.some((p) => p.dir < 0);
    paint(3, `Push ${extra} along the path. The total is now ${total}.${undo ? " One pipe is used backwards, which means we send back some of its earlier flow." : ""}`, { marks, edgeMarks: markAll(path.map((p) => p.i), "done") });
  }
}
