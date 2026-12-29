import { choose, plural } from "./tracer.js";
import { markAll, painter, row } from "./diagram.js";
import { byName, graphScene, namesOf } from "./graphScene.js";

export const matchingCode = [
  "for each node on the left",
  "  try(u)",
  "try(u)",
  "  for each partner v that u could have",
  "    if v is free, or v's partner can move away",
  "      match u with v, return true",
  "  return false",
];

export function runMatching(t, { edges }) {
  const left = [...new Set(edges.map((e) => e[0]))].sort(byName);
  const right = [...new Set(edges.map((e) => e[1]))].sort(byName);
  const h = Math.max(left.length, right.length, 3) * 62;
  const paint = painter(t, { w: 420, h });
  const at = (list, x) => list.map((id, i) => ({ id, text: id, x, y: ((i + 0.5) * h) / list.length }));
  const match = {}; // right -> left
  const show = (line, note, { marks = {}, look = null, ask = null } = {}) => paint(line, note, {
    ask, nodes: [...at(left, 60), ...at(right, 360)], vars: { matched: Object.keys(match).length },
    marks: { ...markAll(Object.entries(match).flat(), "done"), ...marks },
    edges: edges.map(([a, b]) => ({ a, b, mark: look && look[0] === a && look[1] === b ? "look" : match[b] === a ? "done" : null })),
  });
  show(null, "Pair up as many nodes as possible. Each node can be in only one pair, and pairs must follow the edges.");
  for (const u of left) {
    show(1, `Find a partner for ${u}.`, { marks: { [u]: "key" } });
    const seen = new Set();
    const attempt = (x) => {
      for (const v of edges.filter((e) => e[0] === x).map((e) => e[1]).sort(byName)) {
        if (seen.has(v)) continue;
        seen.add(v);
        t.compares++;
        const holder = match[v];
        show(4, holder ? `${x} would like ${v}, but ${v} is paired with ${holder}. Can ${holder} find someone else?` : `${x} would like ${v}, and ${v} is free.`, { marks: { [x]: "key", [v]: "look" }, look: [x, v] });
        if (!holder || attempt(holder)) {
          match[v] = x;
          t.writes++;
          show(5, holder ? `${holder} moved, so ${x} can have ${v}.` : `Pair ${x} with ${v}.`, { marks: { [x]: "move", [v]: "move" } });
          return true;
        }
      }
      show(6, `${x} has no other choice.`, { marks: { [x]: "key" } });
      return false;
    };
    if (!attempt(u)) show(6, `${u} stays without a partner. Nobody can move to make room.`, { marks: { [u]: "key" } });
  }
  const size = Object.keys(match).length;
  show(null, `Finished with ${plural(size, "pair")}. No larger matching exists.`);
  return size;
}

export const subsets = (n) => Array.from({ length: 2 ** n }, (_, m) => m);
const popcount = (m) => m.toString(2).replace(/0/g, "").length;
const pick = (names, m) => names.filter((_, i) => m & (1 << i));
const bestCover = (names, edges) => pick(names, subsets(names.length).filter((m) => edges.every(([a, b]) => m & ((1 << names.indexOf(a)) | (1 << names.indexOf(b))))).reduce((a, b) => (popcount(b) < popcount(a) ? b : a)));

export const coverCode = [
  "cover = empty",
  "while some edge (u, v) is not covered",
  "  add both u and v to the cover",
  "the cover is at most twice the best size",
];

export function runCover(t, { edges }) {
  const { names, show } = graphScene(t, edges, edges[0][0]);
  const cover = [];
  const covered = () => edges.map((_, i) => i).filter((i) => cover.includes(edges[i][0]) || cover.includes(edges[i][1]));
  const paint = (line, note, { edge = null, ask = null } = {}) => show(line, note, { ask, marks: markAll(cover, "done"), edgeMarks: { ...markAll(covered(), "done"), ...(edge !== null && { [edge]: "look" }) }, aux: [{ label: "Cover", items: [...cover] }] });
  paint(0, "Choose nodes so that every edge touches a chosen node. Nobody knows a fast way to find the smallest choice, so we use a quick rule that is never too far off.");
  edges.forEach(([u, v], e) => {
    t.compares++;
    if (cover.includes(u) || cover.includes(v)) return;
    paint(1, `The edge ${u}-${v} is not covered yet.`, { edge: e, ask: choose("Which nodes does the rule add?", [`Only ${u}`, `Only ${v}`, "Both"], "Both", "Any cover needs at least one of the two. Taking both means at most twice the best size.") });
    cover.push(u, v);
    paint(2, `Add both ${u} and ${v}. That covers every edge that touches them.`);
  });
  const best = bestCover(names, edges);
  paint(3, `Every edge is covered with ${plural(cover.length, "node")}. Trying all ${2 ** names.length} choices shows the smallest cover has ${best.length}: ${best.join(", ")}.`);
  return { cover: cover.length, best: best.length };
}

export const steinerCode = [
  "find the shortest path between each pair of terminals",
  "tree = { first terminal }",
  "while a terminal is missing",
  "  take the closest missing terminal",
  "  add the whole path to it",
];

export function runSteiner(t, { edges, terminals }) {
  const { names, show } = graphScene(t, edges, edges[0][0]);
  const n = names.length;
  const d = names.map((_, i) => names.map((__, j) => (i === j ? 0 : Infinity)));
  const next = names.map(() => names.map(() => -1));
  const at = (x) => names.indexOf(x);
  edges.forEach(([a, b, w]) => {
    const [i, j] = [at(a), at(b)];
    if (w < d[i][j]) {
      d[i][j] = d[j][i] = w;
      next[i][j] = j;
      next[j][i] = i;
    }
  });
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (d[i][k] + d[k][j] < d[i][j]) {
    d[i][j] = d[i][k] + d[k][j];
    next[i][j] = next[i][k];
  }
  const tree = new Set();
  const inTree = [terminals[0]];
  const weight = () => [...tree].reduce((sum, e) => sum + edges[e][2], 0);
  const tables = [{ label: "Shortest distance between terminals", head: terminals, rows: terminals.map((a) => row(a, terminals.map((b) => (d[at(a)][at(b)] === Infinity ? "∞" : d[at(a)][at(b)])))) }];
  const paint = (line, note, { ask = null, path = [] } = {}) => {
    const used = [...tree].flatMap((e) => edges[e].slice(0, 2));
    show(line, note, { ask, tables, vars: { total: weight() }, marks: { ...markAll(used, "path"), ...markAll(terminals, "key"), ...markAll(inTree, "done") }, edgeMarks: { ...markAll(tree, "done"), ...markAll(path, "look") } });
  };
  paint(null, `Join the terminals ${terminals.join(", ")} as cheaply as possible. The tree may use other nodes as stepping stones.`);
  paint(0, "First find the shortest path between every two terminals.");
  paint(1, `Start the tree with ${terminals[0]}.`);
  while (inTree.length < terminals.length) {
    let best = null;
    terminals.filter((x) => !inTree.includes(x)).forEach((x) => inTree.forEach((y) => {
      t.compares++;
      const cost = d[at(y)][at(x)];
      if (!best || cost < best.cost) best = { x, y, cost };
    }));
    if (best.cost === Infinity) {
      paint(2, "The missing terminals cannot be reached, so no tree can join them all.");
      return null;
    }
    const path = [];
    const nodes = [best.y];
    for (let i = at(best.y); i !== at(best.x);) {
      const j = next[i][at(best.x)];
      path.push(edges.findIndex(([a, b, w]) => ((at(a) === i && at(b) === j) || (at(a) === j && at(b) === i)) && w === d[i][j]));
      nodes.push(names[j]);
      i = j;
    }
    paint(3, `The closest missing terminal is ${best.x}, at distance ${best.cost} from ${best.y}.`, { path });
    path.forEach((e) => tree.add(e));
    inTree.push(best.x);
    paint(4, nodes.length > 2 ? `Add the whole path ${nodes.join(", ")}.` : `Add the edge ${nodes.join("-")}.`);
  }
  paint(null, `All terminals are joined with total weight ${weight()}. This quick method never costs more than twice the best tree.`);
  return weight();
}

export const tspCode = [
  "tour = { first city }",
  "while a city is missing",
  "  go to the nearest city not visited yet",
  "return to the start",
  "while two roads can be swapped for shorter ones",
  "  reverse the part of the tour between them",
];

const dist = ([x1, y1], [x2, y2]) => Math.hypot(x1 - x2, y1 - y2);

export function pointScale(points) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  const scale = Math.min(430 / (Math.max(...xs) - x0 || 1), 200 / (Math.max(...ys) - y0 || 1));
  const w = 540;
  const h = 280;
  const shift = (w - (Math.max(...xs) - x0) * scale) / 2;
  return { w, h, place: ([x, y]) => ({ x: shift + (x - x0) * scale, y: h - 48 - (y - y0) * scale }) };
}

export function runTsp(t, { points }) {
  const { w, h, place } = pointScale(points);
  const paint = painter(t, { w, h });
  const name = (i) => String.fromCharCode(65 + i);
  const n = points.length;
  const length = (tour) => tour.reduce((sum, c, i) => sum + dist(points[c], points[tour[(i + 1) % tour.length]]), 0);
  const km = (x) => x.toFixed(1);
  let tour = [0];
  const show = (line, note, { closed = false, marks = {}, look = [], ask = null, total = closed ? length(tour) : length(tour) - (tour.length > 1 ? dist(points[tour[0]], points[tour[tour.length - 1]]) : 0) } = {}) => paint(line, note, {
    ask, vars: { length: km(total) }, nodes: points.map((p, i) => ({ id: i, text: name(i), ...place(p) })), marks: { ...markAll(tour, "done"), ...marks },
    edges: tour.flatMap((c, i) => (i + 1 < tour.length || closed ? [{ a: c, b: tour[(i + 1) % tour.length], mark: look.includes(i) ? "look" : "done" }] : [])),
  });
  show(0, `Visit every city once and come home by the shortest route. With ${n} cities there are ${Array.from({ length: n - 1 }, (_, i) => i + 1).reduce((a, b) => a * b, 1) / 2} different routes, and that number explodes as cities are added.`);
  while (tour.length < n) {
    const here = tour[tour.length - 1];
    const open = points.map((_, i) => i).filter((i) => !tour.includes(i));
    const near = open.reduce((a, b) => (dist(points[here], points[b]) < dist(points[here], points[a]) ? b : a));
    t.compares += open.length;
    if (open.length > 1) show(2, `We are in ${name(here)}. Which city is nearest?`, { marks: { [here]: "key", ...markAll(open, "look") }, ask: choose("Where do we go next?", [near, ...open].slice(0, 4).map(name).sort(), name(near), `${name(near)} is ${km(dist(points[here], points[near]))} away.`) });
    tour.push(near);
    show(2, `Go to ${name(near)}, ${km(dist(points[here], points[near]))} away.`, { marks: { [near]: "move" } });
  }
  show(3, `Return to ${name(0)}. The whole trip is ${km(length(tour))}. The last roads are often long, because the nearest cities were used up early.`, { closed: true });
  for (let improved = true; improved;) {
    improved = false;
    for (let i = 0; i < n - 1 && !improved; i++) for (let j = i + 2; j < n && !improved; j++) {
      if (i === 0 && j === n - 1) continue;
      t.compares++;
      const better = [...tour.slice(0, i + 1), ...tour.slice(i + 1, j + 1).reverse(), ...tour.slice(j + 1)];
      if (length(better) < length(tour) - 1e-9) {
        show(4, `Try to replace the roads ${name(tour[i])}-${name(tour[i + 1])} and ${name(tour[j])}-${name(tour[(j + 1) % n])}.`, { closed: true, look: [i, j] });
        tour = better;
        improved = true;
        t.writes++;
        show(5, `Swapping them makes the trip shorter: ${km(length(tour))}.`, { closed: true });
      }
    }
  }
  let best = Infinity;
  const search = (path, soFar) => {
    if (soFar >= best) return;
    if (path.length === n) best = Math.min(best, soFar + dist(points[path[n - 1]], points[0]));
    else for (let c = 1; c < n; c++) if (!path.includes(c)) search([...path, c], soFar + dist(points[path[path.length - 1]], points[c]));
  };
  search([0], 0);
  const gap = length(tour) - best;
  show(null, `No swap helps any more. The trip is ${km(length(tour))}. ${gap < 0.05 ? "Checking every route shows this is the best possible one." : `Checking every route shows the best is ${km(best)}, so the quick method came close but missed it.`}`, { closed: true });
  return { length: length(tour), best };
}

export const reductionCode = [
  "S is an independent set: no edge inside S",
  "the other nodes touch every edge: a vertex cover",
  "flip the graph: edges become gaps, gaps become edges",
  "in the flipped graph S is a clique",
];

export function runReduction(t, { edges }) {
  const { names, show } = graphScene(t, edges, edges[0][0], { circle: true });
  const cover = bestCover(names, edges);
  const S = names.filter((x) => !cover.includes(x));
  const linked = (a, b) => edges.some(([p, q]) => (p === a && q === b) || (p === b && q === a));
  const flipped = names.flatMap((a, i) => names.slice(i + 1).filter((b) => !linked(a, b)).map((b) => [a, b]));
  t.compares += edges.length;
  show(null, "Three problems that look different turn out to be the same one. Solve any of them fast and you have solved all three.");
  show(0, `Problem 1, independent set: pick as many nodes as possible with no edge between them. Here the best is ${S.join(", ")}.`, { marks: markAll(S, "key") });
  show(1, `Now look at the nodes we did not pick: ${cover.join(", ")}.`, { marks: { ...markAll(S, "key"), ...markAll(cover, "look") }, ask: choose("Can an edge avoid all of them?", ["Yes", "No"], "No", "Such an edge would have both ends in the independent set, and that has no edges inside.") });
  show(1, `Problem 2, vertex cover: ${cover.join(", ")} touch every edge. A big independent set always leaves a small vertex cover.`, { marks: markAll(cover, "done"), edgeMarks: markAll(edges.map((_, i) => i), "done") });
  show(2, "Flip the graph: remove every edge, and join every pair that was not joined.", { marks: markAll(S, "key"), extraEdges: flipped.map(([a, b]) => ({ a, b })) });
  show(3, `Problem 3, clique: in the flipped graph ${S.join(", ")} are all joined to each other.`, { marks: markAll(S, "done"), extraEdges: flipped.map(([a, b]) => ({ a, b, mark: S.includes(a) && S.includes(b) ? "done" : null })) });
  show(null, `The best independent set has ${S.length}, the best cover has ${cover.length}, and together they are all ${names.length} nodes. Turning one problem into another like this is called a reduction.`, { marks: { ...markAll(S, "key"), ...markAll(cover, "done") } });
  return { independent: S.length, cover: cover.length, nodes: namesOf(edges).length };
}
