import { choose, plural } from "./tracer.js";

export const insertCode = [
  "insert(x)",
  "  if tree is empty: x becomes the root",
  "  cur = root",
  "  repeat",
  "    if x < cur: go left",
  "    if x > cur: go right",
  "    if there is no node there: put x there",
];

export const searchCode = [
  "cur = root",
  "while cur is a node",
  "  if target == cur: return found",
  "  if target < cur: cur = cur.left",
  "  else: cur = cur.right",
  "return not found",
];

export const traversalCode = {
  inorder: ["inorder(node)", "  if node is null: return", "  inorder(node.left)", "  output node", "  inorder(node.right)"],
  preorder: ["preorder(node)", "  if node is null: return", "  output node", "  preorder(node.left)", "  preorder(node.right)"],
  postorder: ["postorder(node)", "  if node is null: return", "  postorder(node.left)", "  postorder(node.right)", "  output node"],
  levelorder: ["add root to queue", "while queue is not empty", "  node = remove front of queue", "  output node", "  add node.left, then node.right"],
};

export function buildTree(values) {
  const nodes = new Map();
  let root = null;
  for (const v of values) {
    if (nodes.has(v)) continue;
    const node = { id: v, v, left: null, right: null, depth: 0 };
    if (!root) root = node;
    else {
      let cur = root;
      for (;;) {
        const side = v < cur.v ? "left" : "right";
        node.depth = cur.depth + 1;
        if (cur[side] === null) {
          cur[side] = v;
          break;
        }
        cur = nodes.get(cur[side]);
      }
    }
    nodes.set(v, node);
  }
  // Sorted order gives every node its own column, so branches never cross.
  [...nodes.values()].sort((a, b) => a.v - b.v).forEach((n, x) => (n.x = x));
  return { nodes, root };
}

const treeFrame = (tree, visible) => ({
  kind: "tree",
  columns: tree.nodes.size,
  levels: Math.max(...[...tree.nodes.values()].map((n) => n.depth)) + 1,
  nodes: [...tree.nodes.values()].filter((n) => visible.has(n.id)),
});

export function runInsert(t, { values }) {
  const tree = buildTree(values);
  const { nodes, root } = tree;
  const visible = new Set();
  const show = (line, note, x, marks = {}, ask = null) =>
    t.push({ ...treeFrame(tree, visible), marks, line, note, ask, vars: x === null ? {} : { x }, aux: [] });
  show(0, "In a binary search tree, smaller values go left and bigger values go right, at every node.", null);

  for (const x of values) {
    if (!visible.size) {
      visible.add(x);
      show(1, `The tree is empty, so ${x} becomes the root.`, x, { [x]: "move" });
      continue;
    }
    let cur = root;
    show(2, `Insert ${x}. Start at the root.`, x, { [cur.id]: "look" });
    for (;;) {
      t.compares++;
      if (x === cur.v) {
        show(3, `${x} is already in the tree, so we skip it.`, x, { [cur.id]: "key" });
        break;
      }
      const side = x < cur.v ? "left" : "right";
      const size = side === "left" ? "smaller" : "bigger";
      show(3, `Compare ${x} with ${cur.v}.`, x, { [cur.id]: "look" }, choose(`Which way does ${x} go from ${cur.v}?`, ["Left", "Right"], side === "left" ? "Left" : "Right", `${x} is ${size} than ${cur.v}.`));
      const child = cur[side];
      if (!visible.has(child)) {
        visible.add(x);
        t.writes++;
        show(6, `${x} is ${size} than ${cur.v}, and the ${side} spot is free. Put ${x} there.`, x, { [x]: "move" });
        break;
      }
      show(side === "left" ? 4 : 5, `${x} is ${size} than ${cur.v}, so go ${side} to ${child}.`, x, { [child]: "look" });
      cur = nodes.get(child);
    }
  }
  const levels = treeFrame(tree, visible).levels;
  show(null, `The tree is ready. It holds ${plural(visible.size, "value")} in ${plural(levels, "level")}. Fewer levels means faster searching.`, null);
  return [...visible];
}

export function runSearch(t, { values, target }) {
  const tree = buildTree(values);
  const visible = new Set(tree.nodes.keys());
  const path = [];
  const show = (line, note, extra = {}, ask = null) =>
    t.push({ ...treeFrame(tree, visible), marks: { ...Object.fromEntries(path.map((v) => [v, "path"])), ...extra }, line, note, ask, vars: { target }, aux: [{ label: "Path taken", items: path.map(String) }] });
  show(0, `Look for ${target}. Start at the root and use each value as a signpost.`);
  let cur = tree.root;
  while (cur) {
    path.push(cur.v);
    t.compares++;
    const correct = target === cur.v ? "Stop, found it" : target < cur.v ? "Left" : "Right";
    show(2, `We are at ${cur.v}. Compare it with ${target}.`, { [cur.id]: "look" }, choose("What happens next?", ["Left", "Right", "Stop, found it"], correct,
      target === cur.v ? `${cur.v} is the target.` : `${target} is ${target < cur.v ? "smaller" : "bigger"} than ${cur.v}.`));
    if (target === cur.v) {
      show(2, `Found ${target} after ${plural(t.compares, "comparison")}. The tree has ${plural(visible.size, "value")}, and we skipped the rest.`, { [cur.id]: "done" });
      return true;
    }
    const side = target < cur.v ? "left" : "right";
    const next = cur[side];
    show(side === "left" ? 3 : 4, `${target} is ${side === "left" ? "smaller" : "bigger"} than ${cur.v}, so go ${side}. ${next === null ? "There is no node there." : "Everything on the other side is ruled out."}`, next === null ? {} : { [next]: "look" });
    cur = next === null ? null : tree.nodes.get(next);
  }
  show(5, `We ran out of nodes, so ${target} is not in the tree.`);
  return false;
}

export function traversalOrder(tree, order) {
  const result = [];
  if (order === "levelorder") {
    const queue = [tree.root.id];
    while (queue.length) {
      const n = tree.nodes.get(queue.shift());
      result.push(n.v);
      [n.left, n.right].forEach((c) => c !== null && queue.push(c));
    }
    return result;
  }
  const visit = (id) => {
    if (id === null) return;
    const n = tree.nodes.get(id);
    if (order === "preorder") result.push(n.v);
    visit(n.left);
    if (order === "inorder") result.push(n.v);
    visit(n.right);
    if (order === "postorder") result.push(n.v);
  };
  visit(tree.root.id);
  return result;
}

export function runTraversal(t, { values, order }) {
  const tree = buildTree(values);
  const visible = new Set(tree.nodes.keys());
  const expected = traversalOrder(tree, order);
  const output = [];
  const pending = []; // call stack, or the queue for level order
  const isLevel = order === "levelorder";
  const show = (line, note, current = null, ask = null) =>
    t.push({
      ...treeFrame(tree, visible), line, note, ask, vars: {},
      marks: { ...Object.fromEntries(output.map((v) => [v, "done"])), ...(current !== null && { [current]: "look" }) },
      aux: [{ label: isLevel ? "Queue, front first" : "Call stack, newest last", items: pending.map(String) }, { label: "Output", items: output.map(String) }],
    });
  const emit = (line, v, why) => {
    output.push(v);
    const next = expected[output.length];
    const others = expected.slice(output.length + 1);
    const options = [next, others[0], others[others.length - 1]].filter((x) => x !== undefined).sort((a, b) => a - b);
    show(line, `Output ${v}. ${why}`, v, options.length > 1 ? choose("Which value is output next?", options, next, `The order is ${expected.join(", ")}.`) : null);
  };

  if (isLevel) {
    pending.push(tree.root.v);
    show(0, "Level order reads the tree row by row. A queue remembers who is next.");
    while (pending.length) {
      const n = tree.nodes.get(pending.shift());
      show(2, `Take ${n.v} from the front of the queue.`, n.v);
      emit(3, n.v, "It has been waiting longest.");
      const kids = [n.left, n.right].filter((c) => c !== null);
      pending.push(...kids);
      show(4, kids.length ? `Add its children to the queue: ${kids.join(" and ")}.` : `${n.v} has no children, so nothing is added.`, n.v);
    }
  } else {
    const intro = {
      inorder: "In-order means left side, then the node, then right side. On a search tree this gives sorted order.",
      preorder: "Pre-order means the node first, then left side, then right side.",
      postorder: "Post-order means left side, then right side, and the node last.",
    };
    const lines = { inorder: { l: 2, out: 3, r: 4 }, preorder: { out: 2, l: 3, r: 4 }, postorder: { l: 2, r: 3, out: 4 } }[order];
    show(0, intro[order]);
    const visit = (id) => {
      const n = tree.nodes.get(id);
      pending.push(n.v);
      show(0, `Arrive at ${n.v}.`, n.v);
      const go = (side) => {
        const child = n[side];
        if (child === null) {
          show(lines[side[0]], `${n.v} has no ${side} child, so there is nothing to do on that side.`, n.v);
          return;
        }
        show(lines[side[0]], `Go to the ${side} child of ${n.v}. ${n.v} waits on the call stack.`, n.v);
        visit(child);
        show(lines[side[0]], `The ${side} side of ${n.v} is finished. Back at ${n.v}.`, n.v);
      };
      if (order === "preorder") emit(lines.out, n.v, "The node comes before both sides.");
      go("left");
      if (order === "inorder") emit(lines.out, n.v, "Its left side is finished.");
      go("right");
      if (order === "postorder") emit(lines.out, n.v, "Both its sides are finished.");
      pending.pop();
    };
    visit(tree.root.id);
  }
  show(null, `Finished. The output is ${output.join(", ")}.`);
  return output;
}
