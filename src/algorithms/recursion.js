import { choose } from "./tracer.js";
import { layoutForest, painter, row } from "./diagram.js";

export const code = ({ mode }) => mode === "memo"
  ? ["fib(n)", "  if n < 2: return n", "  if memo[n] is known: return memo[n]", "  memo[n] = fib(n - 1) + fib(n - 2)", "  return memo[n]"]
  : ["fib(n)", "  if n < 2: return n", "  return fib(n - 1) + fib(n - 2)"];

export function run(t, { n, mode }) {
  const paint = painter(t);
  const useMemo = mode === "memo";
  const known = {};
  let next = 0;
  // First build the whole tree of calls, so nodes do not jump around later.
  const plan = (k) => {
    const node = { id: next++, k, text: `f(${k})`, children: [] };
    if (k < 2) node.value = k;
    else if (useMemo && known[k] !== undefined) {
      node.value = known[k];
      node.hit = true;
    } else {
      node.children = [plan(k - 1), plan(k - 2)];
      node.value = node.children[0].value + node.children[1].value;
      known[k] = node.value;
    }
    return node;
  };
  const root = plan(n);
  const layout = layoutForest([root], { gapX: 54, gapY: 72 });
  const called = new Set();
  const done = new Map();
  const memo = Array(n + 1).fill("");
  const stack = [];
  const show = (line, note, marks = {}, ask = null) => paint(line, note, {
    w: layout.w, h: layout.h, ask,
    nodes: layout.nodes.filter((x) => called.has(x.id)).map((x) => ({ ...x, sub: done.has(x.id) ? `= ${done.get(x.id)}` : "" })),
    edges: layout.edges.filter((e) => called.has(e.b)),
    marks: { ...Object.fromEntries([...done.keys()].map((id) => [id, "done"])), ...marks },
    vars: { "calls so far": called.size },
    aux: [{ label: "Call stack, newest last", items: stack.map(String) }],
    tables: useMemo ? [{ label: "memo", head: memo.map((_, i) => i), rows: [row("memo", memo)] }] : [],
  });
  const visit = (x) => {
    called.add(x.id);
    stack.push(x.text);
    t.compares++;
    show(0, `Call f(${x.k}).`, { [x.id]: "look" });
    if (x.k < 2) {
      done.set(x.id, x.value);
      show(1, `f(${x.k}) is a base case. The answer is ${x.k}, with no more calls.`, { [x.id]: "move" });
    } else if (x.hit) {
      done.set(x.id, x.value);
      show(2, `We already worked out f(${x.k}) = ${x.value}. Read it from the memo and skip all the work below.`, { [x.id]: "key" });
    } else {
      const [p, q] = x.children;
      visit(p);
      visit(q);
      show(useMemo ? 3 : 2, `Both parts of f(${x.k}) are back: ${p.value} and ${q.value}.`, { [x.id]: "look" }, choose(`What does f(${x.k}) return?`, [x.value, x.value + 1, p.value], x.value, `${p.value} + ${q.value} is ${x.value}.`));
      done.set(x.id, x.value);
      if (useMemo) memo[x.k] = x.value;
      show(useMemo ? 4 : 2, `f(${x.k}) = ${p.value} + ${q.value} = ${x.value}.${useMemo ? " Save it in the memo." : ""}`, { [x.id]: "move" });
    }
    stack.pop();
  };
  show(null, useMemo ? "Memoization means: write down each answer the first time, then look it up." : "Each call makes two more calls. Watch how often the same question is asked again.");
  visit(root);
  show(null, `f(${n}) = ${root.value}, using ${called.size} calls. ${useMemo ? "Without the memo, the number of calls would grow much faster." : "Switch to memoization to see how many of them were repeats."}`);
  return { value: root.value, calls: called.size };
}
