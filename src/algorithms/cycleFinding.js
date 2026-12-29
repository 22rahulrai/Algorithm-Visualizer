import { choose } from "./tracer.js";
import { painter } from "./diagram.js";

export const code = [
  "slow = f(start), fast = f(f(start))",
  "while slow != fast",
  "  slow moves 1 step, fast moves 2 steps",
  "slow = start",
  "while slow != fast: both move 1 step",
  "they meet where the cycle begins",
  "walk round once to count its length",
];

export function run(t, { a, b, c, m, start }) {
  const f = (x) => (a * x * x + b * x + c) % m;
  const seq = [];
  for (let x = start; !seq.includes(x); x = f(x)) seq.push(x);
  const mu = seq.indexOf(f(seq[seq.length - 1]));
  const len = seq.length - mu;
  // Tail on a line, cycle on a circle: the shape of the Greek letter rho.
  const r = Math.max(46, len * 11);
  const cx = 40 + mu * 56 + r;
  const h = Math.max(210, r * 2 + 80);
  const nodes = seq.map((v, i) => {
    if (i < mu) return { id: v, text: String(v), x: 36 + i * 56, y: h / 2 };
    const angle = Math.PI + ((i - mu) / len) * 2 * Math.PI;
    return { id: v, text: String(v), x: cx + Math.cos(angle) * r, y: h / 2 + Math.sin(angle) * r };
  });
  const paint = painter(t, { w: Math.max(420, cx + r + 40), h });
  const show = (line, note, slow, fast, ask = null) => paint(line, note, {
    ask, vars: { slow: slow ?? "", fast: fast ?? "" },
    nodes: nodes.map((n) => ({ ...n, sub: [n.id === slow && "slow", n.id === fast && "fast"].filter(Boolean).join(", ") })),
    edges: seq.map((v) => ({ a: v, b: f(v), directed: true })),
    marks: { ...(fast !== undefined && { [fast]: "look" }), ...(slow !== undefined && { [slow]: slow === fast ? "done" : "key" }) },
  });
  show(null, `Start at ${start} and keep applying f(x) = (${a}x² + ${b}x + ${c}) mod ${m}. Only ${m} values are possible, so it must repeat. We find the loop with two pointers and no extra memory.`);
  let slow = f(start);
  let fast = f(f(start));
  show(0, "slow takes one step and fast takes two.", slow, fast);
  while (slow !== fast) {
    t.compares++;
    slow = f(slow);
    fast = f(f(fast));
    show(2, slow === fast ? `They meet at ${slow}. That can only happen inside a loop.` : `slow moves to ${slow}, fast moves to ${fast}.`, slow, fast);
  }
  slow = start;
  show(3, `Put slow back at the start, ${start}. Now both move one step at a time.`, slow, fast, mu === 0 ? null : choose("Where will they meet?", ["Where the loop begins", "At the start", "Never"], "Where the loop begins", "Both are now the same distance from the entrance of the loop."));
  while (slow !== fast) {
    slow = f(slow);
    fast = f(fast);
    show(4, `slow is at ${slow} and fast is at ${fast}.`, slow, fast);
  }
  show(5, `They meet at ${slow}, after ${mu} ${mu === 1 ? "step" : "steps"} from the start. This is where the loop begins.`, slow, fast);
  let count = 1;
  fast = f(slow);
  while (fast !== slow) {
    show(6, `Walk round the loop with fast. ${count} so far.`, slow, fast);
    fast = f(fast);
    count++;
  }
  show(6, `Back at ${slow}. The loop has length ${count}.`, slow, fast);
  return { start: mu, length: count };
}
