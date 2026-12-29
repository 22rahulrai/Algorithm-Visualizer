import { choose, plural } from "./tracer.js";

export const code = [
  "addFirst(x)",
  "  node.next = head",
  "  head = node",
  "addLast(x)",
  "  walk to the last node",
  "  last.next = node",
  "find(x)",
  "  start at head, follow next until x",
  "delete(x)",
  "  walk to x, remembering prev",
  "  prev.next = cur.next",
];

export const MAX_NODES = 8;

export function run(t, { ops }) {
  let order = []; // drawing order, including a node that is not linked yet
  let head = null;
  let nextId = 0;
  const show = (line, note, { marks = {}, pointers = {}, floating = null, ask = null } = {}) =>
    t.push({
      kind: "list", head, floating, marks, pointers, line, note, ask,
      nodes: order.map((n) => ({ ...n })),
      vars: { head: head === null ? "null" : byId(head).v, ...Object.fromEntries(Object.entries(pointers).map(([k, id]) => [k, byId(id).v])) },
    });
  const byId = (id) => order.find((n) => n.id === id);
  const create = (v) => ({ id: nextId++, v, next: null });

  show(null, "A linked list is a chain of nodes. Each node holds a value and an arrow to the next node. There are no index numbers.");

  for (const { name, value } of ops) {
    if (name === "addfirst" || name === "addlast") {
      if (order.length === MAX_NODES) {
        show(null, `The board has room for ${MAX_NODES} nodes, so ${value} was skipped. A real linked list could keep growing.`);
        continue;
      }
    }
    if (name === "addfirst") {
      const node = create(value);
      order = [node, ...order];
      show(0, `Make a new node for ${value}. It is not connected to anything yet.`, { marks: { [node.id]: "move" }, floating: node.id });
      node.next = head;
      show(1, head === null ? "The list is empty, so the new node points to null." : `Point the new node at the old first node, ${byId(head).v}. Do this first, or the rest of the list would be lost.`, { marks: { [node.id]: "move" }, floating: node.id });
      head = node.id;
      t.writes += 2;
      show(2, `Move head to ${value}. No other node had to move.`, { marks: { [node.id]: "move" } });
    } else if (name === "addlast") {
      const node = create(value);
      order = [...order, node];
      show(3, `Make a new node for ${value}. It has to go after the last node.`, { marks: { [node.id]: "move" }, floating: node.id });
      if (head === null) {
        head = node.id;
        show(5, `The list was empty, so ${value} becomes the head.`, { marks: { [node.id]: "move" } });
        continue;
      }
      let cur = byId(head);
      while (cur.next !== null) {
        show(4, `${cur.v} has a next node, so it is not the last one. Follow the arrow.`, { marks: { [cur.id]: "look", [node.id]: "move" }, pointers: { cur: cur.id }, floating: node.id });
        cur = byId(cur.next);
      }
      show(4, `${cur.v} points to null, so it is the last node.`, { marks: { [cur.id]: "look", [node.id]: "move" }, pointers: { cur: cur.id }, floating: node.id });
      cur.next = node.id;
      t.writes++;
      show(5, `Point ${cur.v} at ${value}. It is part of the list now.`, { marks: { [node.id]: "move" }, pointers: { cur: cur.id } });
    } else {
      const deleting = name === "delete";
      const line = deleting ? 9 : 7;
      let prev = null;
      let cur = head === null ? null : byId(head);
      let steps = 0;
      show(line - 1, `${deleting ? "Delete" : "Find"} ${value}. We can only start at the head and follow arrows.`);
      const ptr = () => ({ ...(deleting && prev && { prev: prev.id }), cur: cur.id });
      while (cur && cur.v !== value) {
        steps++;
        t.compares++;
        show(line, `${cur.v} is not ${value}. ${cur.next === null ? "Its arrow points to null." : "Follow the arrow."}`, { marks: { [cur.id]: "look" }, pointers: ptr() });
        prev = cur;
        cur = cur.next === null ? null : byId(cur.next);
      }
      if (!cur) {
        show(line, `We reached the end. ${value} is not in the list.`);
        continue;
      }
      t.compares++;
      steps++;
      if (!deleting) {
        show(7, `Found ${value} after checking ${plural(steps, "node")}.`, { marks: { [cur.id]: "done" }, pointers: ptr() });
        continue;
      }
      const target = cur;
      const correct = prev ? `The arrow of ${prev.v}` : "The head";
      show(9, `Found ${value}.`, {
        marks: { [cur.id]: "look" }, pointers: ptr(),
        ask: choose(`What has to change to remove ${value}?`, [prev ? `The arrow of ${prev.v}` : "The head", `The arrow of ${value}`, "Every node after it"], correct, "Whatever points at the node must skip over it. Nothing else moves."),
      });
      if (prev) prev.next = target.next;
      else head = target.next;
      t.writes++;
      const after = target.next === null ? "null" : byId(target.next).v;
      show(10, prev ? `Point ${prev.v} at ${after}, skipping over ${value}.` : `${value} was the first node, so head moves on to ${after}.`, { marks: { [target.id]: "move" } });
      order = order.filter((n) => n !== target);
      show(10, `Nothing points at ${value} any more, so it is gone.`);
    }
  }

  const result = [];
  for (let id = head; id !== null; id = byId(id).next) result.push(byId(id).v);
  return result;
}
