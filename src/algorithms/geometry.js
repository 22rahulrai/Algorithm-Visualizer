import { choose, plural } from "./tracer.js";
import { markAll, painter } from "./diagram.js";
import { pointScale } from "./hardProblems.js";

const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const name = (i) => `P${i}`;

export const polygonCode = [
  "sum = 0",
  "for each side from P to the next corner Q",
  "  sum = sum + P.x * Q.y - Q.x * P.y",
  "area = |sum| / 2",
  "if every corner turns the same way: convex",
];

function plane(t, points, extra = []) {
  const { w, h, place } = pointScale([...points, ...extra]);
  const paint = painter(t, { w, h });
  const nodes = [...points.map((p, i) => ({ id: i, text: name(i), sub: `${p[0]}, ${p[1]}`, ...place(p) })), ...extra.map((p) => ({ id: "x", text: "X", sub: `${p[0]}, ${p[1]}`, ...place(p) }))];
  return { paint, nodes, place, w };
}

export function runPolygon(t, { points }) {
  const { paint, nodes } = plane(t, points);
  const n = points.length;
  let sum = 0;
  const show = (line, note, { marks = {}, sides = {}, ask = null } = {}) => paint(line, note, { nodes, marks, ask, vars: { sum }, edges: points.map((_, i) => ({ a: i, b: (i + 1) % n, mark: sides[i] ?? null })) });
  show(0, "The shoelace formula finds the area of any polygon from its corners, as long as the sides do not cross. Go round it once and add one number for each side.");
  points.forEach((p, i) => {
    const j = (i + 1) % n;
    const q = points[j];
    const add = p[0] * q[1] - q[0] * p[1];
    show(1, `Take the side from ${name(i)} to ${name(j)}.`, { marks: { [i]: "key", [j]: "look" }, sides: { [i]: "look" }, ask: choose("What does it add?", [add, add + 2, -add], add, `${p[0]} × ${q[1]} − ${q[0]} × ${p[1]} is ${add}.`) });
    sum += add;
    t.compares++;
    show(2, `${p[0]} × ${q[1]} − ${q[0]} × ${p[1]} = ${add}. The sum is now ${sum}.`, { marks: { [i]: "key", [j]: "look" }, sides: { [i]: "look" } });
  });
  const area = Math.abs(sum) / 2;
  show(3, `Half of ${Math.abs(sum)} is ${area}. That is the area. ${sum > 0 ? "The sum is positive because the corners go anticlockwise." : sum < 0 ? "The sum is negative because the corners go clockwise." : ""}`.trim());
  const turns = points.map((p, i) => Math.sign(cross(p, points[(i + 1) % n], points[(i + 2) % n])));
  const used = turns.filter(Boolean);
  const convex = used.every((x) => x === used[0]);
  const odd = turns.map((x, i) => (x && x !== Math.sign(sum) ? (i + 1) % n : -1)).filter((i) => i >= 0);
  show(4, convex ? "Every corner turns the same way, so the polygon is convex: it has no dents." : `The corner ${odd.map(name).join(", ")} turns the other way, so the polygon has a dent. It is not convex.`, { marks: convex ? markAll(points.keys(), "done") : markAll(odd, "move") });
  return { area, convex };
}

export const insideCode = [
  "inside = false",
  "draw a line from X to the right",
  "for each side of the polygon",
  "  if the line crosses it: inside = not inside",
  "return inside",
];

export function runInside(t, { points, x, y }) {
  const X = [x, y];
  const { paint, nodes, place, w } = plane(t, points, [X]);
  const n = points.length;
  const far = { id: "far", hidden: true, text: "", x: w - 6, y: place(X).y };
  let inside = false;
  const hits = {};
  const show = (line, note, { side = null, ask = null } = {}) => paint(line, note, {
    nodes: [...nodes, far], ask, vars: { crossings: Object.keys(hits).length, inside }, marks: { x: "key" },
    edges: [...points.map((_, i) => ({ a: i, b: (i + 1) % n, mark: i === side ? "look" : hits[i] ?? null })), { a: "x", b: "far", dashed: true }],
  });
  show(1, "Is X inside the polygon? Draw a line from X to the right and count how often it crosses a side.");
  points.forEach((p, i) => {
    const q = points[(i + 1) % n];
    t.compares++;
    const crosses = p[1] > y !== q[1] > y && x < ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + p[0];
    show(2, `Look at the side from ${name(i)} to ${name((i + 1) % n)}.`, { side: i, ask: choose("Does the line cross it?", ["Yes", "No"], crosses ? "Yes" : "No", crosses ? "The side passes the height of X, to its right." : p[1] > y === q[1] > y ? "Both ends are on the same side of the line." : "It crosses that height to the left of X.") });
    if (crosses) {
      inside = !inside;
      hits[i] = "move";
      show(3, `It crosses. That is crossing number ${Object.keys(hits).length}, so for now X is ${inside ? "inside" : "outside"}.`);
    }
  });
  show(4, `${plural(Object.keys(hits).length, "crossing")}: an ${inside ? "odd" : "even"} number, so X is ${inside ? "inside" : "outside"}.`);
  return inside;
}

export const hullCode = [
  "sort the points from left to right",
  "for each point p",
  "  while the last two hull points and p do not turn left",
  "    remove the last hull point",
  "  add p to the hull",
  "do the same from right to left for the upper half",
];

export function runHull(t, { points: raw }) {
  const points = [...new Map(raw.map((p) => [p.join(), p])).values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const { paint, nodes } = plane(t, points);
  const kept = [];
  const show = (line, note, { hull = [], marks = {}, trial = null, ask = null } = {}) => paint(line, note, {
    nodes, ask, marks: { ...markAll(kept, "done"), ...markAll(hull, "done"), ...marks },
    edges: [...kept.slice(1).map((b, i) => ({ a: kept[i], b, mark: "done" })), ...hull.slice(1).map((b, i) => ({ a: hull[i], b, mark: "done" })), ...(trial ? [{ a: trial[0], b: trial[1], mark: "look" }] : [])],
  });
  show(0, "Imagine a rubber band around all the points. The hull is the shape it snaps to. First number the points from left to right.");
  const half = (order, title) => {
    const hull = [];
    for (const p of order) {
      while (hull.length >= 2) {
        const [a, b] = hull.slice(-2);
        const left = cross(points[a], points[b], points[p]) > 0;
        t.compares++;
        show(2, `Go from ${name(a)} to ${name(b)} and then to ${name(p)}.`, { hull, trial: [b, p], marks: { [p]: "look", [b]: "key" }, ask: choose("Is that a left turn?", ["Yes", "No"], left ? "Yes" : "No", left ? "The band bends outwards here." : `${name(b)} is not on the outside.`) });
        if (left) break;
        hull.pop();
        show(3, `Not a left turn, so ${name(b)} lies inside the band. Remove it.`, { hull, marks: { [b]: "move", [p]: "look" } });
      }
      hull.push(p);
      show(title === "lower" ? 4 : 5, `Add ${name(p)} to the ${title} half.`, { hull, marks: { [p]: "look" } });
    }
    return hull;
  };
  const order = [...points.keys()];
  const lower = half(order, "lower");
  kept.push(...lower);
  const upper = half([...order].reverse(), "upper");
  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
  kept.splice(0, kept.length, ...lower, ...upper.slice(1));
  show(null, `The hull has ${plural(hull.length, "corner")}: ${hull.map(name).join(", ")}. The other points are inside.`);
  return hull.map((i) => points[i]);
}
