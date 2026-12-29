import { choose } from "./tracer.js";

export const CAPACITY = 8;

export const stackCode = [
  "push(x)",
  "  if stack is full: overflow",
  "  put x on top",
  "pop()",
  "  if stack is empty: underflow",
  "  remove the top value and return it",
  "peek()",
  "  return the top value, keep it there",
];

export const queueCode = [
  "enqueue(x)",
  "  if queue is full: overflow",
  "  put x at the rear",
  "dequeue()",
  "  if queue is empty: underflow",
  "  remove the front value and return it",
  "front()",
  "  return the front value, keep it there",
];

const runner = (kind) => (t, { ops }) => {
  const isStack = kind === "stack";
  const place = isStack ? "top" : "rear";
  const exit = isStack ? "top" : "front";
  const out = [];
  let items = [];
  let nextId = 0;
  const show = (line, note, marks = {}, ask = null) =>
    t.push({ kind, items: [...items], marks, line, note, ask, vars: { size: items.length }, aux: [{ label: "Removed so far", items: [...out] }] });
  const exitItem = () => (isStack ? items[items.length - 1] : items[0]);

  show(null, isStack
    ? "A stack is a pile of plates. You add to the top and take from the top: last in, first out."
    : "A queue is a line at a counter. You join at the rear and leave from the front: first in, first out.");

  ops.forEach(({ name, value }) => {
    if (name === "push" || name === "enqueue") {
      if (items.length === CAPACITY) {
        show(1, `The ${kind} already holds ${CAPACITY} values, so ${value} cannot be added. This is called overflow.`);
        return;
      }
      const item = { id: nextId++, v: value };
      items = [...items, item];
      t.writes++;
      show(2, `${name === "push" ? "Push" : "Enqueue"} ${value}. It goes to the ${place}.`, { [item.id]: "move" });
      return;
    }
    const removing = name === "pop" || name === "dequeue";
    if (!items.length) {
      show(removing ? 4 : 7, `The ${kind} is empty, so there is nothing to ${removing ? "remove" : "look at"}.${removing ? " This is called underflow." : ""}`);
      return;
    }
    const item = exitItem();
    if (!removing) {
      show(7, `${name === "peek" ? "Peek" : "Front"}: the ${exit} value is ${item.v}. It stays where it is.`, { [item.id]: "look" });
      return;
    }
    const ends = [items[0].v, items[items.length - 1].v];
    show(3, `${name === "pop" ? "Pop" : "Dequeue"} takes one value from the ${exit}.`, {},
      ends[0] === ends[1] ? null : choose("Which value comes out?", ends, item.v, isStack ? `${item.v} went in last, so it comes out first.` : `${item.v} has waited longest, so it leaves first.`));
    show(5, `${item.v} is at the ${exit}, so it is the one that leaves.`, { [item.id]: "move" });
    items = items.filter((x) => x !== item);
    out.push(String(item.v));
    show(5, items.length ? `${item.v} is gone. The ${exit} is now ${exitItem().v}.` : `${item.v} is gone, and the ${kind} is empty.`);
  });
  return items.map((x) => x.v);
};

export const runStack = runner("stack");
export const runQueue = runner("queue");
