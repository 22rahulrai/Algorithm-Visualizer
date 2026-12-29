/*
 * Shared drawing helpers. A "diagram" frame is a set of nodes and edges with
 * positions, plus optional tables. One view draws them all, so a new topic
 * only has to say what is where.
 */
export const painter = (t, base = {}) => (line, note, extra = {}) =>
  t.push({ kind: "diagram", w: 0, h: 0, nodes: [], edges: [], tables: [], marks: {}, vars: {}, aux: [], ask: null, ...base, ...extra, line, note });

export const markAll = (ids, mark) => Object.fromEntries([...ids].map((id) => [id, mark]));

export const row = (name, cells, marks = {}) => ({ name, cells: cells.map(String), marks });

// Binary tree of { v, left, right }: sorted order gives each node its own column.
export function layoutBinary(root, id = (n) => n.v) {
  const nodes = [];
  const edges = [];
  let levels = 0;
  const walk = (n, depth) => {
    if (!n) return;
    levels = Math.max(levels, depth + 1);
    walk(n.left, depth + 1);
    nodes.push({ id: id(n), text: String(n.v), sub: n.sub, x: nodes.length * 58 + 34, y: depth * 66 + 30 });
    walk(n.right, depth + 1);
    [n.left, n.right].forEach((c) => c && edges.push({ a: id(n), b: id(c) }));
  };
  walk(root, 0);
  return { nodes, edges, w: Math.max(5, nodes.length) * 58 + 10, h: Math.max(3, levels) * 66 + 6 };
}

// Any forest: roots is a list of { id, text, sub, children: [], label }.
export function layoutForest(roots, { up = false, gapX = 58, gapY = 70 } = {}) {
  const nodes = [];
  const edges = [];
  let leaf = 0;
  let levels = 0;
  const walk = (n, depth) => {
    levels = Math.max(levels, depth + 1);
    const xs = n.children.map((c) => walk(c, depth + 1));
    const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : leaf++ * gapX + gapX / 2 + 6;
    nodes.push({ id: n.id, text: n.text, sub: n.sub, subAbove: up, x, y: depth * gapY + (up ? 46 : 30) });
    n.children.forEach((c) => edges.push(up ? { a: c.id, b: n.id, directed: true } : { a: n.id, b: c.id, text: c.label, labelAt: 0.62 }));
    return x;
  };
  roots.forEach((r) => walk(r, 0));
  return { nodes, edges, w: Math.max(4, leaf) * gapX + 12, h: Math.max(2, levels) * gapY + (up ? 20 : 10) };
}
