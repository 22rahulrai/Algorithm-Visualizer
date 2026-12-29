import { choose } from "./tracer.js";
import { painter } from "./diagram.js";
import { MAX_NODES } from "./linkedList.js";

export const code = [
  "addFirst(x)",
  "  node.next = head, head.prev = node",
  "  head = node",
  "addLast(x)",
  "  node.prev = tail, tail.next = node",
  "  tail = node",
  "delete(x)",
  "  walk from head to x",
  "  x.prev.next = x.next",
  "  x.next.prev = x.prev",
];

export function run(t, { ops }) {
  const paint = painter(t, { h: 170 });
  let list = [];
  let nextId = 0;
  // Links are listed separately so a frame can show only half of them changed.
  const links = (items) => items.slice(1).flatMap((n, i) => [[items[i].id, n.id, "next"], [n.id, items[i].id, "prev"]]);
  const show = (line, note, { marks = {}, items = list, edges = links(list), ask = null, changed = [] } = {}) => {
    const w = Math.max(4, items.length) * 108 + 20;
    paint(line, note, {
      w, marks, ask,
      nodes: items.map((n, i) => ({
        id: n.id, text: String(n.v), shape: "box", x: i * 108 + 60, y: 80,
        sub: [n === list[0] && "head", n === list[list.length - 1] && "tail"].filter(Boolean).join(", "),
      })),
      edges: edges.map(([a, b, kind]) => ({ a, b, directed: true, bend: items.findIndex((n) => n.id === b) - items.findIndex((n) => n.id === a) > 1 || items.findIndex((n) => n.id === a) - items.findIndex((n) => n.id === b) > 1 ? 60 : 14, mark: changed.includes(`${a}${kind}`) ? "move" : null })),
      vars: { head: list[0]?.v ?? "null", tail: list[list.length - 1]?.v ?? "null" },
    });
  };
  show(null, "Each node knows the node after it and the node before it, so you can walk both ways.");
  for (const { name, value: x } of ops) {
    if (name !== "delete") {
      const first = name === "addfirst";
      if (list.length === MAX_NODES) {
        show(null, `The board has room for ${MAX_NODES} nodes, so ${x} was skipped.`);
        continue;
      }
      const node = { id: nextId++, v: x };
      const items = first ? [node, ...list] : [...list, node];
      show(first ? 0 : 3, `Make a node for ${x}. It is not linked yet.`, { items, marks: { [node.id]: "move" } });
      if (list.length) show(first ? 1 : 4, `Link both ways: ${x} to ${first ? list[0].v : list[list.length - 1].v}, and back again.`, { items, edges: links(items), marks: { [node.id]: "move" }, changed: first ? [`${node.id}next`, `${list[0].id}prev`] : [`${node.id}prev`, `${list[list.length - 1].id}next`] });
      list = items;
      t.writes += 2;
      show(first ? 2 : 5, `${first ? "head" : "tail"} is now ${x}.${first ? "" : " We never had to walk through the list, because tail told us where the end is."}`, { marks: { [node.id]: "move" } });
      continue;
    }
    let i = 0;
    while (i < list.length && list[i].v !== x) {
      t.compares++;
      show(7, `${list[i].v} is not ${x}. Move on.`, { marks: { [list[i].id]: "look" } });
      i++;
    }
    if (i === list.length) {
      show(7, `${x} is not in the list.`);
      continue;
    }
    const node = list[i];
    const before = list[i - 1];
    const after = list[i + 1];
    show(7, `Found ${x}.`, { marks: { [node.id]: "look" }, ask: choose("How many neighbours need a new link?", [Number(Boolean(before)) + Number(Boolean(after)), 3, list.length + 2], Number(Boolean(before)) + Number(Boolean(after)), "Only the nodes right next to it change.") });
    let edges = links(list).filter(([a, , k]) => !(before && a === before.id && k === "next"));
    if (before && after) edges.push([before.id, after.id, "next"]);
    show(8, before ? `Point ${before.v} forward to ${after ? after.v : "null"}, past ${x}.` : `${x} was the head, so head moves to ${after ? after.v : "null"}.`, { edges, marks: { [node.id]: "move" }, changed: before ? [`${before.id}next`] : [] });
    edges = edges.filter(([a, , k]) => !(after && a === after.id && k === "prev"));
    if (before && after) edges.push([after.id, before.id, "prev"]);
    show(9, after ? `Point ${after.v} back to ${before ? before.v : "null"}.` : `${x} was the tail, so tail moves to ${before ? before.v : "null"}.`, { edges, marks: { [node.id]: "move" }, changed: after ? [`${after.id}prev`] : [] });
    list = list.filter((n) => n !== node);
    t.writes += 2;
    show(9, `Nothing points at ${x} any more, so it is gone.`);
  }
  return list.map((n) => n.v);
}

export const dequeCode = [
  "pushFront(x)",
  "  put x before the front",
  "pushBack(x)",
  "  put x after the rear",
  "popFront()",
  "  remove and return the front",
  "popBack()",
  "  remove and return the rear",
];

export function runDeque(t, { ops }) {
  let items = [];
  let nextId = 0;
  const out = [];
  const show = (line, note, marks = {}, ask = null) => t.push({ kind: "queue", items: [...items], marks, line, note, ask, vars: { size: items.length }, aux: [{ label: "Removed so far", items: [...out] }] });
  show(null, "A deque is a line that is open at both ends. You can add or remove at the front and at the rear.");
  for (const { name, value: x } of ops) {
    const front = name.endsWith("front");
    const end = front ? "front" : "rear";
    if (name.startsWith("push")) {
      if (items.length === 8) {
        show(front ? 0 : 2, `The deque already holds 8 values, so ${x} was skipped.`);
        continue;
      }
      const item = { id: nextId++, v: x };
      items = front ? [item, ...items] : [...items, item];
      t.writes++;
      show(front ? 1 : 3, `${x} joins at the ${end}.`, { [item.id]: "move" });
      continue;
    }
    if (!items.length) {
      show(front ? 4 : 6, "The deque is empty, so there is nothing to remove.");
      continue;
    }
    const item = front ? items[0] : items[items.length - 1];
    show(front ? 4 : 6, `Remove one value from the ${end}.`, {}, choose("Which value comes out?", [items[0].v, items[items.length - 1].v], item.v, `${item.v} is at the ${end}.`));
    show(front ? 5 : 7, `${item.v} leaves from the ${end}.`, { [item.id]: "move" });
    items = items.filter((i) => i !== item);
    out.push(String(item.v));
    show(front ? 5 : 7, items.length ? `The deque now runs from ${items[0].v} to ${items[items.length - 1].v}.` : "The deque is empty.");
  }
  return items.map((i) => i.v);
}
