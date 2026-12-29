import { ArrayTrace, choose, plural } from "./tracer.js";
import { painter, row } from "./diagram.js";

const MAX = 15;
const parent = (i) => Math.floor((i - 1) / 2);

function heapPicture(items, marksByIndex) {
  const levels = Math.max(3, Math.floor(Math.log2(items.length || 1)) + 1);
  const w = 2 ** (levels - 1) * 58;
  const at = (i) => {
    const d = Math.floor(Math.log2(i + 1));
    return { x: ((i + 1 - 2 ** d + 0.5) * w) / 2 ** d, y: d * 66 + 28 };
  };
  return {
    w, h: levels * 66 + 6,
    nodes: items.map((it, i) => ({ id: it.id, text: String(it.v), sub: `[${i}]`, ...at(i) })),
    edges: items.slice(1).map((it, k) => ({ a: items[parent(k + 1)].id, b: it.id })),
    marks: Object.fromEntries(Object.entries(marksByIndex).filter(([i]) => items[i]).map(([i, m]) => [items[i].id, m])),
    tables: [{ label: "The same heap as an array", head: items.map((_, i) => i), rows: [row("a", items.map((x) => x.v), marksByIndex)] }],
  };
}

function siftDown(t, items, start, n, step, lines) {
  let i = start;
  for (;;) {
    const kids = [2 * i + 1, 2 * i + 2].filter((c) => c < n);
    if (!kids.length) {
      step(lines.stop, `${items[i].v} has no children, so it stops here.`, { [i]: "key" });
      return;
    }
    const big = kids.reduce((a, b) => (items[b].v > items[a].v ? b : a));
    t.compares += kids.length;
    const v = items[i].v;
    const child = items[big].v;
    const swap = child > v;
    step(lines.look, `Compare ${v} with its ${kids.length === 2 ? "bigger " : "only "}child, ${child}.`, { [i]: "key", [big]: "look" },
      choose(`Does ${v} sink down?`, ["Yes", "No"], swap ? "Yes" : "No", `${child} is ${swap ? "" : "not "}bigger than ${v}.`));
    if (!swap) {
      step(lines.stop, `${v} is not smaller than its children, so it stays.`, { [i]: "key" });
      return;
    }
    [items[i], items[big]] = [items[big], items[i]];
    t.writes += 2;
    step(lines.swap, `${child} is bigger, so it moves up and ${v} moves down.`, { [i]: "move", [big]: "move" });
    i = big;
  }
}

export const heapCode = [
  "insert(x)",
  "  put x in the next free slot",
  "  while x is bigger than its parent",
  "    swap x with its parent",
  "extractMax()",
  "  take the root, move the last value there",
  "  compare it with its bigger child",
  "  while the child is bigger: swap",
  "  stop when no child is bigger",
];

export function runHeap(t, { ops }) {
  const paint = painter(t);
  const items = [];
  const out = [];
  let nextId = 0;
  const show = (line, note, marks = {}, ask = null) => paint(line, note, { ...heapPicture(items, marks), ask, vars: { size: items.length }, aux: [{ label: "Taken out so far", items: out.map(String) }] });
  show(null, "In a max heap every parent is at least as big as its children, so the biggest value is always at the top.");
  for (const { name, value: x } of ops) {
    if (name === "insert") {
      if (items.length === MAX) {
        show(0, `The board has room for ${MAX} values, so ${x} was skipped.`);
        continue;
      }
      items.push({ id: nextId++, v: x });
      t.writes++;
      let i = items.length - 1;
      show(1, `Put ${x} in the next free slot, slot ${i}. The tree stays full from left to right.`, { [i]: "move" });
      while (i > 0) {
        const p = parent(i);
        t.compares++;
        const up = items[i].v > items[p].v;
        show(2, `Compare ${x} with its parent, ${items[p].v}.`, { [i]: "key", [p]: "look" }, choose(`Does ${x} move up?`, ["Yes", "No"], up ? "Yes" : "No", `${x} is ${up ? "" : "not "}bigger than ${items[p].v}.`));
        if (!up) break;
        [items[i], items[p]] = [items[p], items[i]];
        t.writes += 2;
        show(3, `${x} is bigger than ${items[i].v}, so they swap.`, { [i]: "move", [p]: "move" });
        i = p;
      }
      show(2, i === 0 ? `${x} is at the top. It is the biggest value.` : `${x} is not bigger than its parent, so the heap is in order.`, { [i]: "key" });
      continue;
    }
    if (!items.length) {
      show(4, "The heap is empty, so there is nothing to take out.");
      continue;
    }
    const top = items[0];
    show(4, `The biggest value, ${top.v}, is at the root. Take it out.`, { 0: "move" });
    const last = items.pop();
    out.push(top.v);
    if (items.length) {
      items[0] = last;
      t.writes++;
      show(5, `Move the last value, ${last.v}, to the root. It is probably too small to stay there.`, { 0: "key" });
      siftDown(t, items, 0, items.length, show, { look: 6, swap: 7, stop: 8 });
    } else show(5, "That was the only value. The heap is empty.");
  }
  return items.map((x) => x.v);
}

export const heapifyCode = [
  "for i from n / 2 - 1 down to 0",
  "  siftDown(i)",
  "siftDown(i)",
  "  compare a[i] with its bigger child",
  "  while the child is bigger: swap",
  "  stop when no child is bigger",
];

export function runHeapify(t, { values }) {
  const paint = painter(t);
  const items = values.map((v, id) => ({ id, v }));
  const n = items.length;
  const show = (line, note, marks = {}, ask = null) => paint(line, note, { ...heapPicture(items, marks), ask });
  show(0, "Any array can be drawn as a tree. To make it a heap, fix the small trees at the bottom first and work up.");
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    show(1, `Fix the tree under slot ${i}. Everything below it is already a heap.`, { [i]: "key" });
    siftDown(t, items, i, n, show, { look: 3, swap: 4, stop: 5 });
  }
  show(null, `It is a max heap now, after ${plural(t.compares, "comparison")}. Most nodes are near the bottom and barely move, so the total is only O(n).`, Object.fromEntries(items.map((_, i) => [i, "done"])));
  return items.map((x) => x.v);
}

export const heapSortCode = [
  "turn a into a max heap",
  "for end from n - 1 down to 1",
  "  swap a[0] and a[end]",
  "  siftDown(0), using slots 0 to end - 1",
  "    compare with the bigger child",
  "    while the child is bigger: swap",
];

export function runHeapSort(t, { values }) {
  const s = new ArrayTrace(t, values);
  const n = values.length;
  const down = (i, size, line) => {
    for (;;) {
      const kids = [2 * i + 1, 2 * i + 2].filter((c) => c < size);
      if (!kids.length) return;
      const big = kids.reduce((a, b) => (s.value(b) > s.value(a) ? b : a));
      t.compares += kids.length;
      const v = s.value(i);
      const child = s.value(big);
      const pointers = { parent: i, child: big };
      s.show(line ?? 4, `Compare ${v} in slot ${i} with its ${kids.length === 2 ? "bigger " : ""}child, ${child} in slot ${big}.`, { key: [i], look: [big], pointers, range: [0, size - 1], ask: choose("Do they swap?", ["Yes", "No"], child > v ? "Yes" : "No", `${child} is ${child > v ? "" : "not "}bigger than ${v}.`) });
      if (child <= v) return;
      s.swap(i, big);
      s.show(line ?? 5, `${child} is bigger, so it moves up.`, { move: [i, big], pointers, range: [0, size - 1] });
      i = big;
    }
  };
  s.show(0, "Heap sort first turns the array into a max heap, so the biggest value is in slot 0. The children of slot i are slots 2i + 1 and 2i + 2.");
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) down(i, n, 0);
  s.show(0, `The heap is ready. The biggest value, ${s.value(0)}, is in slot 0.`, { key: [0] });
  for (let end = n - 1; end > 0; end--) {
    const v = s.value(0);
    s.swap(0, end);
    s.finish(end);
    s.show(2, `Swap ${v} with the last slot of the heap. ${v} is now in its final place.`, { move: [0], range: [0, end], vars: { end } });
    down(0, end);
  }
  s.finish(...s.a.keys());
  s.show(null, `Sorted, using ${plural(t.compares, "comparison")} and no extra array.`);
  return s.a.map((x) => x.v);
}
