import { choose } from "./tracer.js";
import { layoutForest, painter, row } from "./diagram.js";

export const code = [
  "find(x)",
  "  while parent[x] != x: go up to the parent",
  "  point every node we passed at the root",
  "union(a, b)",
  "  ra = find(a), rb = find(b)",
  "  if ra == rb: already together",
  "  hang the shorter tree under the taller one",
  "  if equal height: rank of the new root + 1",
];

export function run(t, { count: n, ops }) {
  const paint = painter(t);
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = Array(n).fill(0);
  const ids = parent.slice();
  const tree = (i) => ({ id: i, text: String(i), sub: parent[i] === i ? `rank ${rank[i]}` : "", children: ids.filter((c) => c !== i && parent[c] === i).map(tree) });
  const show = (line, note, marks = {}, ask = null) => paint(line, note, {
    ...layoutForest(ids.filter((i) => parent[i] === i).map(tree), { up: true }), marks, ask,
    vars: { sets: ids.filter((i) => parent[i] === i).length },
    tables: [{ label: "Stored as one array", head: ids, rows: [row("parent", parent, marks)] }],
  });
  const find = (x, line) => {
    const path = [];
    let r = x;
    while (parent[r] !== r) {
      path.push(r);
      t.compares++;
      show(line ?? 1, `${r} is not a root. Follow its arrow up to ${parent[r]}.`, { ...Object.fromEntries(path.map((p) => [p, "path"])), [r]: "look" });
      r = parent[r];
    }
    show(line ?? 1, `${r} points to itself, so it is the root of ${x}.`, { [r]: "key" });
    const squash = path.filter((p) => parent[p] !== r);
    if (squash.length) {
      squash.forEach((p) => (parent[p] = r));
      t.writes += squash.length;
      show(2, `Shortcut: point ${squash.join(" and ")} straight at ${r}. The next search will be faster.`, { ...Object.fromEntries(squash.map((p) => [p, "move"])), [r]: "key" });
    }
    return r;
  };
  show(null, "Every set is a tree, and its root is the name of the set. Two values are together if they have the same root.");
  for (const { name, a, b } of ops) {
    if ([a, b].some((x) => x !== undefined && (x < 0 || x >= n))) {
      show(null, `Use numbers from 0 to ${n - 1}.`);
      continue;
    }
    if (name === "find") {
      find(a);
      continue;
    }
    show(3, `Join the sets of ${a} and ${b}. First find both roots.`, { [a]: "look", [b]: "look" });
    const ra = find(a, 4);
    const rb = find(b, 4);
    if (ra === rb) {
      show(5, `Both have the root ${ra}, so ${a} and ${b} are already in the same set.`, { [ra]: "key" });
      continue;
    }
    const [top, low] = rank[ra] >= rank[rb] ? [ra, rb] : [rb, ra];
    if (rank[ra] !== rank[rb]) show(6, `Compare the two trees: rank ${rank[ra]} and rank ${rank[rb]}.`, { [ra]: "key", [rb]: "key" }, choose("Which root stays on top?", [ra, rb], top, "Hanging the shorter tree under the taller one keeps the result short."));
    parent[low] = top;
    t.writes++;
    const equal = rank[ra] === rank[rb];
    if (equal) rank[top]++;
    show(equal ? 7 : 6, `${low} now points at ${top}, so the two sets are one.${equal ? ` The trees were equally tall, so the rank of ${top} goes up to ${rank[top]}.` : ""}`, { [low]: "move", [top]: "key" });
  }
  return ids.map((i) => { let r = i; while (parent[r] !== r) r = parent[r]; return r; });
}
