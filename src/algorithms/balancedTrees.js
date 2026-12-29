import { choose, plural } from "./tracer.js";
import { layoutBinary, painter } from "./diagram.js";

const make = (v) => ({ v, left: null, right: null, h: 1 });
function insertPlain(root, v) {
  if (!root) return make(v);
  if (v < root.v) root.left = insertPlain(root.left, v);
  else if (v > root.v) root.right = insertPlain(root.right, v);
  return root;
}
const inorder = (n) => (n ? [...inorder(n.left), n.v, ...inorder(n.right)] : []);

export const deleteCode = [
  "find the node with value x",
  "if it has no left child",
  "  its right child takes its place",
  "else if it has no right child",
  "  its left child takes its place",
  "else",
  "  s = smallest value on its right side",
  "  copy s into the node",
  "  delete s from the right side",
];

export function runDelete(t, { values, target }) {
  const paint = painter(t);
  let root = null;
  values.forEach((v) => (root = insertPlain(root, v)));
  // Stable ids let a value slide to its new place.
  const show = (line, note, marks = {}, ask = null) => paint(line, note, { ...layoutBinary(root), marks, ask, vars: { x: target } });
  show(0, `Remove ${target} and keep the rule: smaller on the left, bigger on the right.`);
  let up = null;
  let cur = root;
  while (cur && cur.v !== target) {
    t.compares++;
    show(0, `${target} is ${target < cur.v ? "smaller" : "bigger"} than ${cur.v}, so go ${target < cur.v ? "left" : "right"}.`, { [cur.v]: "look" });
    up = cur;
    cur = target < cur.v ? cur.left : cur.right;
  }
  if (!cur) {
    show(0, `There is no node there, so ${target} is not in the tree. Nothing changes.`);
    return inorder(root);
  }
  const kids = [cur.left, cur.right].filter(Boolean).length;
  show(0, `Found ${target}.`, { [cur.v]: "key" }, choose(`How many children does ${target} have?`, [0, 1, 2], kids, "This decides which case we are in."));
  const replace = (child) => {
    if (!up) root = child;
    else if (up.left === cur) up.left = child;
    else up.right = child;
  };
  if (kids < 2) {
    const child = cur.left ?? cur.right;
    replace(child);
    t.writes++;
    show(cur.left ? 4 : 2, child ? `${target} has one child, ${child.v}, so ${child.v} takes its place.` : `${target} has no children, so it can simply be removed.`, child ? { [child.v]: "move" } : {});
  } else {
    let su = cur;
    let s = cur.right;
    show(6, `${target} has two children. Its place must go to the next bigger value. Step right to ${s.v}, then keep going left.`, { [cur.v]: "key", [s.v]: "look" });
    while (s.left) {
      su = s;
      s = s.left;
      show(6, `Go left to ${s.v}.`, { [cur.v]: "key", [s.v]: "look" });
    }
    show(6, `${s.v} has no left child, so it is the smallest value bigger than ${target}.`, { [cur.v]: "key", [s.v]: "look" });
    if (su === cur) su.right = s.right;
    else su.left = s.right;
    cur.v = s.v;
    t.writes += 2;
    show(8, `${s.v} takes the place of ${target}, and its old node is removed.`, { [s.v]: "move" });
  }
  show(null, root ? "Done. Every left side is still smaller and every right side is still bigger." : "Done. The tree is empty.");
  return inorder(root);
}

export const avlCode = [
  "insert x as in any search tree",
  "on the way back up, at each node",
  "  balance = height(left) - height(right)",
  "  if balance > 1 and x < left: rotate right",
  "  if balance < -1 and x > right: rotate left",
  "  if balance > 1 and x > left: left, then right",
  "  if balance < -1 and x < right: right, then left",
];

export function runAvl(t, { values }) {
  const paint = painter(t);
  let root = null;
  const h = (n) => (n ? n.h : 0);
  const bal = (n) => h(n.left) - h(n.right);
  const fix = (n) => {
    if (n) n.h = 1 + Math.max(h(n.left), h(n.right));
    return n;
  };
  const label = (n) => {
    if (!n) return;
    label(n.left);
    label(n.right);
    n.sub = String(bal(n));
  };
  const show = (line, note, marks = {}, ask = null, x = null) => {
    label(root);
    paint(line, note, { ...layoutBinary(root), marks, ask, vars: x === null ? {} : { x } });
  };
  const rotate = (n, dir) => {
    const other = dir === "left" ? "right" : "left";
    const up = n[other];
    n[other] = up[dir];
    up[dir] = n;
    fix(n);
    t.writes++;
    return fix(up);
  };
  show(0, "An AVL tree is a search tree that fixes its own shape. The small number under a node is its balance: left height minus right height.");
  let rotations = 0;
  for (const x of values) {
    const path = [];
    let cur = root;
    while (cur && cur.v !== x) {
      t.compares++;
      path.push(cur);
      cur = x < cur.v ? cur.left : cur.right;
    }
    if (cur) {
      show(0, `${x} is already in the tree, so we skip it.`, { [x]: "key" }, null, x);
      continue;
    }
    const node = make(x);
    if (!path.length) root = node;
    else if (x < path[path.length - 1].v) path[path.length - 1].left = node;
    else path[path.length - 1].right = node;
    [...path].reverse().forEach(fix);
    show(0, path.length ? `Insert ${x}. Going down past ${path.map((n) => n.v).join(", ")} leads to a free spot.` : `${x} becomes the root.`, { ...Object.fromEntries(path.map((n) => [n.v, "path"])), [x]: "move" }, null, x);
    for (let i = path.length - 1; i >= 0; i--) {
      const n = path[i];
      const b = bal(n);
      if (Math.abs(b) < 2) continue;
      const heavy = b > 0 ? "left" : "right";
      const light = b > 0 ? "right" : "left";
      const child = n[heavy];
      const straight = heavy === "left" ? x < child.v : x > child.v;
      const options = ["Rotate right", "Rotate left", "Left, then right", "Right, then left"];
      const answer = straight ? (heavy === "left" ? options[0] : options[1]) : heavy === "left" ? options[2] : options[3];
      show(2, `${n.v} has balance ${b}, so its ${heavy} side is too tall.`, { [n.v]: "key", [child.v]: "look" }, choose("Which rotation fixes it?", options, answer, straight ? "The tall path goes the same way twice, so one rotation is enough." : "The tall path bends, so it has to be straightened first."), x);
      const attach = (sub) => {
        const p = path[i - 1];
        if (!p) root = sub;
        else if (p.left === n) p.left = sub;
        else p.right = sub;
      };
      if (!straight) {
        const mid = rotate(child, heavy);
        n[heavy] = mid;
        show(heavy === "left" ? 5 : 6, `The path bends, so first rotate ${child.v} ${heavy}. Now the path is straight.`, { [child.v]: "move", [mid.v]: "move" }, null, x);
      }
      const top = rotate(n, light);
      attach(top);
      path.slice(0, i).reverse().forEach(fix);
      rotations++;
      show(straight ? (heavy === "left" ? 3 : 4) : heavy === "left" ? 5 : 6, `Rotate ${n.v} ${light}. ${top.v} moves up and ${n.v} moves down. The order from left to right has not changed.`, { [n.v]: "move", [top.v]: "move" }, null, x);
      break;
    }
  }
  show(null, `Done after fixing the balance ${plural(rotations, "time")}. The tree has ${plural(root.h, "level")} for ${plural(inorder(root).length, "value")}.`);
  return { order: inorder(root), height: root.h };
}
