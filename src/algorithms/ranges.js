import { choose } from "./tracer.js";
import { painter, row } from "./diagram.js";

export const fenwickCode = [
  "add(i, x)",
  "  while i <= n",
  "    tree[i] = tree[i] + x",
  "    i = i + lowest bit of i",
  "sum(i)",
  "  while i > 0",
  "    total = total + tree[i]",
  "    i = i - lowest bit of i",
];

export function runFenwick(t, { values, ops }) {
  const paint = painter(t);
  const n = values.length;
  const a = [0, ...values];
  const tree = Array(n + 1).fill(0);
  const low = (i) => i & -i;
  for (let i = 1; i <= n; i++) for (let j = i; j <= n; j += low(j)) tree[j] += a[i];
  const levels = Math.floor(Math.log2(n)) + 1;
  const CELL = 58;
  const show = (line, note, { marks = {}, vars = {}, ask = null } = {}) => paint(line, note, {
    w: Math.max(5, n) * CELL + 20, h: levels * 50 + 10, marks, vars, ask,
    nodes: Array.from({ length: n }, (_, k) => k + 1).map((i) => {
      const size = low(i);
      return { id: i, shape: "box", text: String(tree[i]), width: size * CELL - 8, x: (i - size / 2) * CELL + 10, y: (levels - 1 - Math.log2(size)) * 50 + 28 };
    }),
    tables: [{ label: "Numbered from 1", head: a.slice(1).map((_, k) => k + 1), rows: [row("array", a.slice(1)), row("tree", tree.slice(1), Object.fromEntries(Object.entries(marks).map(([i, m]) => [i - 1, m])))] }],
  });
  show(null, "Each block holds the sum of the slots under it. Few blocks are enough for any sum, and few change when a value changes.");
  for (const { name, index: i0, value: x } of ops) {
    if (i0 < 1 || i0 > n) {
      show(null, `There is no slot ${i0}. Use a slot from 1 to ${n}.`);
      continue;
    }
    let i = i0;
    if (name === "add") {
      a[i0] += x;
      show(0, `Add ${x} to slot ${i0}. Every block that covers it must change.`);
      while (i <= n) {
        tree[i] += x;
        t.writes++;
        show(2, `Block ${i} covers slots ${i - low(i) + 1} to ${i}. Add ${x}, which makes ${tree[i]}.`, { marks: { [i]: "move" }, vars: { i } });
        const next = i + low(i);
        show(3, next <= n ? `The lowest bit of ${i} is ${low(i)}, so go to block ${next}.` : `${i} + ${low(i)} is ${next}, which is past the end. Done.`, { marks: { [i]: "look" }, vars: { i } });
        i = next;
      }
      continue;
    }
    let total = 0;
    const used = {};
    show(4, `Sum of slots 1 to ${i0}.`, { vars: { total } });
    while (i > 0) {
      total += tree[i];
      used[i] = "done";
      const next = i - low(i);
      show(6, `Block ${i} covers slots ${next + 1} to ${i}. The total is now ${total}.`, { marks: { ...used, [i]: "look" }, vars: { i, total }, ask: next > 0 ? choose("Which block is next?", [next, i - 1, i + low(i)], next, `${i} minus its lowest bit, ${low(i)}, is ${next}.`) : null });
      i = next;
    }
    show(5, `i is 0, so we are done. The sum of slots 1 to ${i0} is ${total}.`, { marks: used, vars: { i, total } });
  }
  return tree.slice(1);
}

export const segmentCode = [
  "each node = sum of its two children",
  "query(node, l, r)",
  "  if node is outside l..r: return 0",
  "  if node is fully inside l..r: return its sum",
  "  return query(left) + query(right)",
  "set(i, x)",
  "  change the leaf for slot i",
  "  recompute every node above it",
];

export function runSegment(t, { values, ops }) {
  const paint = painter(t);
  const n = values.length;
  const a = [...values];
  const nodes = [];
  const build = (l, r, depth) => {
    const node = { id: `${l}-${r}`, l, r, depth, x: ((l + r + 1) / 2) * 62 + 6, y: depth * 70 + 28 };
    nodes.push(node);
    if (l < r) {
      const m = Math.floor((l + r) / 2);
      node.kids = [build(l, m, depth + 1), build(m + 1, r, depth + 1)];
    }
    node.sum = node.kids ? node.kids[0].sum + node.kids[1].sum : a[l];
    return node;
  };
  const root = build(0, n - 1, 0);
  const levels = Math.max(...nodes.map((x) => x.depth)) + 1;
  const show = (line, note, { marks = {}, ask = null, vars = {} } = {}) => paint(line, note, {
    w: Math.max(5, n) * 62 + 12, h: levels * 70 + 12, marks, ask, vars,
    nodes: nodes.map((x) => ({ id: x.id, x: x.x, y: x.y, text: String(x.sum), sub: x.l === x.r ? `[${x.l}]` : `${x.l} to ${x.r}` })),
    edges: nodes.flatMap((x) => (x.kids ?? []).map((k) => ({ a: x.id, b: k.id }))),
    tables: [{ label: "Array", head: a.map((_, i) => i), rows: [row("a", a)] }],
  });
  show(0, "Each leaf is one slot of the array. Each node above holds the sum of the slots written under it.");
  for (const op of ops) {
    if (op.name === "sum") {
      const [l, r] = [Math.min(op.from, op.to), Math.max(op.from, op.to)];
      if (l < 0 || r >= n) {
        show(1, `Slots ${l} to ${r} do not fit. Use slots from 0 to ${n - 1}.`);
        continue;
      }
      const marks = {};
      let total = 0;
      const vars = () => ({ l, r, total });
      show(1, `Find the sum of slots ${l} to ${r}. Start at the root.`, { vars: vars() });
      const query = (x) => {
        const kind = x.r < l || x.l > r ? "outside" : l <= x.l && x.r <= r ? "inside" : "partly inside";
        t.compares++;
        show(1, `Look at the node for ${x.l === x.r ? `slot ${x.l}` : `slots ${x.l} to ${x.r}`}.`, { marks: { ...marks, [x.id]: "look" }, vars: vars(), ask: choose(`Compared with ${l} to ${r}, this node is`, ["outside", "partly inside", "inside"], kind, `It covers ${x.l} to ${x.r}.`) });
        if (kind === "outside") show(2, "It is completely outside, so it adds nothing. Skip everything below it.", { marks: { ...marks, [x.id]: "look" }, vars: vars() });
        else if (kind === "inside") {
          total += x.sum;
          marks[x.id] = "done";
          show(3, `It is completely inside, so use its sum, ${x.sum}, without going lower.`, { marks, vars: vars() });
        } else {
          marks[x.id] = "path";
          show(4, "It is only partly inside, so ask both children.", { marks, vars: vars() });
          x.kids.forEach(query);
        }
      };
      query(root);
      show(4, `The sum of slots ${l} to ${r} is ${total}.`, { marks, vars: vars() });
    } else {
      const { index: i, value: x } = op;
      if (i < 0 || i >= n) {
        show(5, `There is no slot ${i}. Use a slot from 0 to ${n - 1}.`);
        continue;
      }
      const path = nodes.filter((k) => k.l <= i && i <= k.r).sort((p, q) => q.depth - p.depth);
      a[i] = x;
      path.forEach((k) => {
        k.sum = k.kids ? k.kids[0].sum + k.kids[1].sum : x;
        t.writes++;
        show(k.kids ? 7 : 6, k.kids ? `Recompute this node: ${k.kids[0].sum} + ${k.kids[1].sum} is ${k.sum}.` : `Change the leaf for slot ${i} to ${x}.`, { marks: { [k.id]: "move" } });
      });
      show(7, `Only ${path.length} of ${nodes.length} nodes had to change.`, { marks: Object.fromEntries(path.map((k) => [k.id, "move"])) });
    }
  }
  return root.sum;
}
