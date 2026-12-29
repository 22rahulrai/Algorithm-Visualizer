import { choose, plural } from "./tracer.js";
import { markAll, row } from "./diagram.js";
import { graphScene, namesOf } from "./graphScene.js";

export const storeCode = [
  "for each edge (u, v)",
  "  matrix[u][v] = 1, matrix[v][u] = 1",
  "  add v to list[u], add u to list[v]",
];

export function runStore(t, { edges }) {
  const { names, show } = graphScene(t, edges, edges[0][0]);
  const matrix = names.map(() => names.map(() => 0));
  const list = names.map(() => []);
  const at = (n) => names.indexOf(n);
  const paint = (line, note, { u = -1, v = -1, listed = false, ...rest } = {}) => show(line, note, {
    ...rest,
    sideBySide: true,
    tables: [
      { label: "Adjacency matrix", head: names, rows: names.map((n, i) => row(n, matrix[i], i === u && !listed ? { [v]: "move" } : i === v && !listed ? { [u]: "move" } : {})) },
      { label: "Adjacency list", rows: names.map((n, i) => row(n, list[i].length ? list[i] : [""], listed && (i === u || i === v) ? { [list[i].length - 1]: "move" } : {})) },
    ],
  });
  paint(null, "The same graph can be stored in two ways. The matrix has a cell for every pair. The list only keeps the edges that exist.");
  edges.forEach(([a, b], k) => {
    const u = at(a);
    const v = at(b);
    matrix[u][v] = matrix[v][u] = 1;
    const edgeMarks = { [k]: "look" };
    paint(1, `Edge ${a}-${b}: put a 1 in row ${a}, column ${b}, and in row ${b}, column ${a}.`, { u, v, edgeMarks });
    list[u].push(b);
    list[v].push(a);
    t.writes += 4;
    paint(2, `In the list, ${a} gets ${b} and ${b} gets ${a}.`, { u, v, listed: true, edgeMarks });
  });
  const n = names.length;
  paint(null, `${plural(n, "node")} and ${plural(edges.length, "edge")}: the matrix needs ${n * n} cells and the list needs ${2 * edges.length} entries. The matrix answers "is there an edge?" at once. The list is smaller when there are few edges.`);
  return matrix;
}

export const topoCode = [
  "count the arrows coming into each node",
  "put every node with count 0 in the queue",
  "while queue is not empty",
  "  take a node and output it",
  "  for each arrow node -> v",
  "    count[v] = count[v] - 1",
  "    if count[v] == 0: add v to the queue",
  "if some node was never output: there is a cycle",
];

export function runTopo(t, { edges }) {
  const first = namesOf(edges).find((n) => !edges.some(([, b]) => b === n)) ?? edges[0][0];
  const { names, out, show } = graphScene(t, edges, first, { directed: true });
  const count = Object.fromEntries(names.map((n) => [n, edges.filter(([, b]) => b === n).length]));
  const queue = [];
  const order = [];
  const used = {};
  const paint = (line, note, { marks = {}, edge = null, ask = null } = {}) => show(line, note, {
    ask, sub: Object.fromEntries(names.map((n) => [n, order.includes(n) ? "" : `${count[n]} in`])),
    edgeMarks: { ...used, ...(edge !== null && { [edge]: "look" }) },
    marks: { ...markAll(queue, "path"), ...markAll(order, "done"), ...marks },
    aux: [{ label: "Queue", items: [...queue] }, { label: "Output", items: [...order] }],
  });
  paint(0, "An arrow A > B means A must come before B. Count how many arrows come into each node.");
  names.forEach((n) => count[n] === 0 && queue.push(n));
  paint(1, queue.length ? `${queue.join(" and ")} ${queue.length === 1 ? "has" : "have"} no arrows coming in, so nothing has to come first.` : "Every node has an arrow coming in, so there is nowhere to start.");
  while (queue.length) {
    const u = queue.shift();
    order.push(u);
    paint(3, `Output ${u}. Everything it was waiting for is done.`, { marks: { [u]: "key" } });
    for (const [v, e] of out[u]) {
      count[v]--;
      t.compares++;
      const free = count[v] === 0;
      paint(5, `${v} no longer has to wait for ${u}. It now waits for ${count[v]}.`, { marks: { [u]: "key", [v]: "look" }, edge: e, ask: choose(`Can ${v} join the queue now?`, ["Yes", "No"], free ? "Yes" : "No", `${count[v]} ${count[v] === 1 ? "arrow is" : "arrows are"} still coming in.`) });
      used[e] = "done";
      if (free) {
        queue.push(v);
        paint(6, `Nothing is left in front of ${v}, so it joins the queue.`, { marks: { [u]: "key" } });
      }
    }
  }
  const stuck = names.filter((n) => !order.includes(n));
  paint(stuck.length ? 7 : null, stuck.length ? `${stuck.join(", ")} could never be output. They wait for each other in a cycle, so no order exists.` : `A valid order is ${order.join(", ")}. Every arrow points forward in it.`);
  return stuck.length ? null : order;
}

export const bipartiteCode = [
  "give the start node colour 1, add it to the queue",
  "while queue is not empty",
  "  u = take from the queue",
  "  for each neighbour v of u",
  "    if v has no colour: give it the other colour",
  "    else if v has the same colour as u: not bipartite",
  "every edge joins two colours: bipartite",
];

export function runBipartite(t, { edges }) {
  const { names, out, show } = graphScene(t, edges, edges[0][0]);
  const colour = {};
  const paint = (line, note, { edge = null, bad = false, ...rest } = {}) => show(line, note, {
    ...rest, edgeMarks: edge === null ? {} : { [edge]: bad ? "move" : "look" },
    marks: Object.fromEntries(Object.entries(colour).map(([n, c]) => [n, c === 1 ? "key" : "done"])),
    sub: Object.fromEntries(Object.entries(colour).map(([n, c]) => [n, `colour ${c}`])),
  });
  paint(null, "Can we colour the nodes with two colours so that every edge joins two different colours?");
  for (const s of names) {
    if (colour[s]) continue;
    colour[s] = 1;
    const queue = [s];
    paint(0, `Give ${s} colour 1.`);
    while (queue.length) {
      const u = queue.shift();
      for (const [v, e] of out[u]) {
        t.compares++;
        if (!colour[v]) {
          paint(3, `${v} is next to ${u} and has no colour yet.`, { edge: e, ask: choose(`Which colour must ${v} get?`, ["Colour 1", "Colour 2"], `Colour ${3 - colour[u]}`, `${u} has colour ${colour[u]}.`) });
          colour[v] = 3 - colour[u];
          queue.push(v);
          paint(4, `${v} gets colour ${colour[v]}, the opposite of ${u}.`, { edge: e });
        } else if (colour[v] === colour[u]) {
          paint(5, `${u} and ${v} are joined but both have colour ${colour[u]}. The graph is not bipartite: it has a loop with an odd number of edges.`, { edge: e, bad: true });
          return false;
        } else paint(5, `${v} already has the other colour, so this edge is fine.`, { edge: e });
      }
    }
  }
  paint(6, "Every edge joins two different colours, so the graph is bipartite.");
  return true;
}

export const bridgesCode = [
  "dfs(u)",
  "  num[u] = low[u] = next number",
  "  for each neighbour v of u",
  "    if v has no number",
  "      dfs(v), then low[u] = min(low[u], low[v])",
  "      if low[v] > num[u]: the edge u-v is a bridge",
  "      if low[v] >= num[u]: u is a cut node",
  "    else if v is not the parent of u",
  "      low[u] = min(low[u], num[v])",
];

export function runBridges(t, { edges }) {
  const { names, out, show } = graphScene(t, edges, edges[0][0]);
  const num = {};
  const low = {};
  const bridges = [];
  const cuts = new Set();
  const treeEdges = new Set();
  let next = 1;
  const paint = (line, note, { u = null, v = null, edge = null, ask = null } = {}) => show(line, note, {
    ask, sub: Object.fromEntries(Object.keys(num).map((n) => [n, `${num[n]} / ${low[n]}`])),
    marks: { ...markAll(Object.keys(num), "path"), ...markAll(cuts, "move"), ...(u && { [u]: "key" }), ...(v && { [v]: "look" }) },
    edgeMarks: { ...markAll(treeEdges, "path"), ...(edge !== null && { [edge]: "look" }), ...markAll(bridges, "move") },
    aux: [{ label: "Bridges", items: bridges.map((e) => `${edges[e][0]}-${edges[e][1]}`) }, { label: "Cut nodes", items: [...cuts] }],
  });
  paint(null, "A bridge is an edge that splits the graph if you remove it. Under each node: its visit number / the lowest number it can get back to.");
  const dfs = (u, parentEdge, isRoot) => {
    num[u] = low[u] = next++;
    paint(1, `Visit ${u}. It gets number ${num[u]}.`, { u });
    let children = 0;
    for (const [v, e] of out[u]) {
      if (e === parentEdge) continue;
      t.compares++;
      if (num[v]) {
        if (num[v] < low[u]) {
          low[u] = num[v];
          paint(8, `${v} was already visited, so there is a second way back. The low of ${u} becomes ${low[u]}.`, { u, v, edge: e });
        }
        continue;
      }
      children++;
      treeEdges.add(e);
      dfs(v, e, false);
      low[u] = Math.min(low[u], low[v]);
      const bridge = low[v] > num[u];
      paint(4, `Back at ${u}. ${v} can reach as low as ${low[v]}, and ${u} has number ${num[u]}.`, { u, v, edge: e, ask: choose(`Is ${u}-${v} a bridge?`, ["Yes", "No"], bridge ? "Yes" : "No", `${low[v]} is ${bridge ? "" : "not "}bigger than ${num[u]}.`) });
      if (bridge) {
        bridges.push(e);
        paint(5, `${v} has no other way back to ${u}, so ${u}-${v} is a bridge.`, { u, v });
      }
      if (!isRoot && low[v] >= num[u] && !cuts.has(u)) {
        cuts.add(u);
        paint(6, `Without ${u}, the part behind ${v} would be cut off. So ${u} is a cut node.`, { u });
      }
    }
    if (isRoot && children > 1) {
      cuts.add(u);
      paint(6, `${u} is where we started, and it joins ${children} separate parts. So it is a cut node too.`, { u });
    }
  };
  names.forEach((n) => num[n] || dfs(n, -1, true));
  paint(null, `Finished: ${plural(bridges.length, "bridge")} and ${plural(cuts.size, "cut node")}.`);
  return { bridges: bridges.map((e) => edges[e].slice(0, 2).join("-")).sort(), cuts: [...cuts].sort() };
}

export const sccCode = [
  "dfs over the graph, list nodes as they finish",
  "turn every arrow around",
  "take nodes from last finished to first",
  "  if the node has no group yet",
  "    everything it can reach now is one group",
];

export function runScc(t, { edges }) {
  const { names, out, show } = graphScene(t, edges, edges[0][0], { directed: true });
  const seen = new Set();
  const finish = [];
  const paint = (line, note, extra) => show(line, note, { aux: [{ label: "Finished, first to last", items: [...finish] }], ...extra });
  paint(null, "A group is strongly connected if you can get from every node to every other node in it by following arrows.");
  const dfs = (u) => {
    seen.add(u);
    paint(0, `Visit ${u}.`, { marks: { ...markAll(seen, "path"), ...markAll(finish, "done"), [u]: "look" } });
    out[u].forEach(([v]) => seen.has(v) || dfs(v));
    finish.push(u);
    paint(0, `${u} has nowhere new to go, so it is finished.`, { marks: { ...markAll(seen, "path"), ...markAll(finish, "done") } });
  };
  names.forEach((n) => seen.has(n) || dfs(n));
  const back = Object.fromEntries(names.map((n) => [n, []]));
  edges.forEach(([a, b]) => back[b].push(a));
  const group = {};
  const groups = [];
  const sub = () => Object.fromEntries(Object.entries(group).map(([n, g]) => [n, `group ${g}`]));
  paint(1, "Turn every arrow around. The groups stay the same, but now a search cannot leak out into a group we have not reached.", { reversed: true });
  [...finish].reverse().forEach((s) => {
    if (group[s]) return;
    const members = [];
    const collect = (u) => {
      group[u] = groups.length + 1;
      members.push(u);
      t.compares += back[u].length;
      back[u].forEach((v) => group[v] || collect(v));
    };
    paint(3, `${s} finished latest of the nodes without a group. Start group ${groups.length + 1} there.`, { reversed: true, sub: sub(), marks: { ...markAll(Object.keys(group), "done"), [s]: "look" }, ask: null });
    collect(s);
    groups.push(members.sort());
    paint(4, members.length === 1 ? `${s} cannot reach any other free node, so it is a group on its own.` : `From ${s} we can reach ${members.filter((m) => m !== s).join(", ")}. Together they are group ${groups.length}.`, { reversed: true, sub: sub(), marks: { ...markAll(Object.keys(group), "done"), ...markAll(members, "move") } });
  });
  paint(null, `There ${groups.length === 1 ? "is 1 group" : `are ${groups.length} groups`}: ${groups.map((g) => g.join(" ")).join(", ")}.`, { sub: sub(), marks: markAll(names, "done") });
  return groups;
}
