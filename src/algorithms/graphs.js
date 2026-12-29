import { choose, yesNo } from "./tracer.js";

export const bfsCode = [
  "add start to queue, mark it seen",
  "while queue is not empty",
  "  node = remove front of queue",
  "  visit node",
  "  for each neighbour of node",
  "    if neighbour is not seen",
  "      mark it seen, add to queue",
];

export const dfsCode = [
  "dfs(node)",
  "  visit node",
  "  for each neighbour of node",
  "    if neighbour is not visited",
  "      dfs(neighbour)",
  "  return to the caller",
];

export const edgeKey = (a, b) => [a, b].sort(compare).join("|");
const compare = (a, b) => a.localeCompare(b, "en", { numeric: true });

export function buildGraph(edges, start) {
  const neighbours = {};
  edges.forEach(([a, b]) => {
    (neighbours[a] ??= []).push(b);
    (neighbours[b] ??= []).push(a);
  });
  Object.values(neighbours).forEach((list) => list.sort(compare));

  // Columns are distances from the start node. An edge can then only join
  // the same column or the next one, which keeps the drawing readable.
  const level = { [start]: 0 };
  const queue = [start];
  while (queue.length) {
    const n = queue.shift();
    neighbours[n].forEach((m) => {
      if (level[m] === undefined) {
        level[m] = level[n] + 1;
        queue.push(m);
      }
    });
  }
  const last = Math.max(...Object.values(level));
  const columns = [];
  Object.keys(neighbours).sort(compare).forEach((n) => (columns[level[n] ?? last + 1] ??= []).push(n));
  const nodes = columns.flatMap((names, column) => names.map((id, row) => ({ id, column, row, rows: names.length })));
  return { neighbours, nodes, columns: columns.length };
}

const setup = (t, { edges, start }, waitingLabel) => {
  const graph = buildGraph(edges, start);
  const state = { visited: [], waiting: [], tree: [] };
  const show = (line, note, { current = null, look = null, ask = null } = {}) =>
    t.push({
      kind: "graph", nodes: graph.nodes, columns: graph.columns, edges, treeEdges: [...state.tree],
      activeEdge: current && look ? edgeKey(current, look) : null,
      marks: {
        ...Object.fromEntries(state.waiting.map((n) => [n, "path"])),
        ...Object.fromEntries(state.visited.map((n) => [n, "done"])),
        ...(current && { [current]: "key" }),
        ...(look && { [look]: "look" }),
      },
      line, note, ask, vars: {},
      aux: [{ label: waitingLabel, items: [...state.waiting] }, { label: "Visited, in order", items: [...state.visited] }],
    });
  const finish = () => {
    const missed = graph.nodes.map((n) => n.id).filter((n) => !state.visited.includes(n));
    show(null, `Finished. The order was ${state.visited.join(", ")}.${missed.length ? ` No path leads from ${start} to ${missed.join(", ")}, so we never got there.` : ""}`);
    return state.visited;
  };
  return { graph, state, show, finish };
};

export function runBfs(t, input) {
  const { graph, state, show, finish } = setup(t, input, "Queue, front first");
  const { start } = input;
  const seen = new Set([start]);
  state.waiting.push(start);
  show(0, `BFS explores in rings: first ${start}, then everything one step away, then two steps away.`);
  while (state.waiting.length) {
    const options = [state.waiting[0], ...state.waiting.slice(-2)].sort(compare);
    const ask = state.waiting.length > 1 ? choose("Which node is visited next?", options, state.waiting[0], `${state.waiting[0]} is at the front of the queue.`) : null;
    if (ask) show(1, "The queue is not empty, so keep going.", { ask });
    const n = state.waiting.shift();
    state.visited.push(n);
    show(3, `Take ${n} from the front of the queue and visit it.`, { current: n });
    for (const m of graph.neighbours[n]) {
      t.compares++;
      if (seen.has(m)) {
        show(5, `${m} has already been seen, so skip it.`, { current: n, look: m });
        continue;
      }
      seen.add(m);
      state.waiting.push(m);
      state.tree.push(edgeKey(n, m));
      show(6, `${m} is new. Mark it seen and put it at the back of the queue.`, { current: n, look: m });
    }
  }
  return finish();
}

export function runDfs(t, input) {
  const { graph, state, show, finish } = setup(t, input, "Call stack, newest last");
  const seen = new Set();
  show(0, `DFS goes as deep as it can along one path. It only turns back when it is stuck. Start at ${input.start}.`);
  const dfs = (n) => {
    seen.add(n);
    state.waiting.push(n);
    state.visited.push(n);
    show(1, `Visit ${n}.`, { current: n });
    for (const m of graph.neighbours[n]) {
      t.compares++;
      const fresh = !seen.has(m);
      show(3, `Look at ${m}, a neighbour of ${n}.`, { current: n, look: m, ask: yesNo(`Will DFS go into ${m} now?`, fresh, fresh ? `${m} has not been visited, so DFS dives in at once.` : `${m} was already visited.`) });
      if (!fresh) {
        show(3, `${m} was already visited, so skip it.`, { current: n, look: m });
        continue;
      }
      state.tree.push(edgeKey(n, m));
      show(4, `${m} is new, so go there straight away. ${n} waits on the call stack.`, { current: n, look: m });
      dfs(m);
      show(2, `Back at ${n}. Check its next neighbour.`, { current: n });
    }
    show(5, `${n} has no more neighbours to try${state.waiting.length > 1 ? `, so go back to ${state.waiting[state.waiting.length - 2]}` : ""}.`, { current: n });
    state.waiting.pop();
  };
  dfs(input.start);
  return finish();
}
