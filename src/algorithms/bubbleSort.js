import { ArrayTrace, plural, yesNo } from "./tracer.js";

export const code = [
  "for i from 0 to n - 2",
  "  swapped = false",
  "  for j from 0 to n - i - 2",
  "    if a[j] > a[j + 1]",
  "      swap a[j] and a[j + 1]",
  "      swapped = true",
  "  if not swapped: stop",
];

export function run(t, { values }) {
  const s = new ArrayTrace(t, values);
  const n = values.length;
  s.show(0, "Bubble sort compares neighbours. The bigger one moves right, so large values drift to the end.");

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    const range = [0, n - i - 1];
    s.show(1, `Pass ${i + 1} begins. By the end of it, the largest unsorted value will be in slot ${n - i - 1}.`, { range, vars: { i, swapped } });

    for (let j = 0; j < n - i - 1; j++) {
      const left = s.value(j);
      const right = s.value(j + 1);
      const pointers = { j, "j+1": j + 1 };
      t.compares++;
      s.show(3, `Compare the neighbours ${left} and ${right}.`, {
        look: [j, j + 1], pointers, range, vars: { i, j, swapped },
        ask: yesNo(`Will ${left} and ${right} swap?`, left > right,
          left > right ? `${left} is bigger than ${right}, so it has to move right.` : `${left} is not bigger than ${right}, so they are already in order.`),
      });
      if (left > right) {
        s.swap(j, j + 1);
        swapped = true;
        s.show(4, `${left} is bigger than ${right}, so they swap.`, { move: [j, j + 1], pointers, range, vars: { i, j, swapped } });
      } else {
        s.show(3, `${left} is not bigger than ${right}, so they stay where they are.`, { look: [j, j + 1], pointers, range, vars: { i, j, swapped } });
      }
    }

    s.finish(n - i - 1);
    if (!swapped) {
      s.finish(...s.a.keys());
      s.show(6, "A whole pass went by with no swaps. That means everything is already in order, so we can stop early.", { vars: { i, swapped } });
      break;
    }
    s.show(2, `${s.value(n - i - 1)} has reached its final place. We never need to look at it again.`, { vars: { i, swapped } });
  }

  s.finish(...s.a.keys());
  s.show(null, `Sorted, using ${plural(t.compares, "comparison")} and ${plural(t.writes / 2, "swap")}.`);
  return s.a.map((x) => x.v);
}
