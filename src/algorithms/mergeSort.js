import { ArrayTrace, choose, plural } from "./tracer.js";

export const code = [
  "mergeSort(lo, hi)",
  "  if lo == hi: return",
  "  mid = (lo + hi) / 2, rounded down",
  "  mergeSort(lo, mid)",
  "  mergeSort(mid + 1, hi)",
  "  while both halves have values",
  "    move the smaller front value to temp",
  "  move whatever is left to temp",
  "  copy temp back into the array",
];

export function run(t, { values }) {
  const s = new ArrayTrace(t, values);
  const belowLabel = "Temporary array";
  s.show(0, "Merge sort splits the array until each piece has one value. Then it merges the pieces back in order.", { belowLabel });

  const sort = (lo, hi) => {
    const range = [lo, hi];
    if (lo === hi) {
      s.show(1, `Slot ${lo} holds one value, ${s.value(lo)}. One value on its own is already sorted.`, { key: [lo], range, vars: { lo, hi }, belowLabel });
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    s.show(2, `Split slots ${lo} to ${hi} into two halves: ${lo} to ${mid}, and ${mid + 1} to ${hi}.`, { range, pointers: { lo, mid, hi }, vars: { lo, mid, hi }, belowLabel });
    sort(lo, mid);
    sort(mid + 1, hi);
    merge(lo, mid, hi);
  };

  const merge = (lo, mid, hi) => {
    const range = [lo, hi];
    let i = lo;
    let j = mid + 1;
    let k = lo;
    const take = (from) => {
      s.below = [...s.below, { item: s.a[from], slot: k++ }];
      s.a[from] = null;
      t.writes++;
    };
    s.show(5, "Merge two sorted halves. The smallest value left must be at the front of one of them.", { range, pointers: { i, j }, vars: { lo, mid, hi, i, j }, belowLabel });

    while (i <= mid && j <= hi) {
      const left = s.value(i);
      const right = s.value(j);
      t.compares++;
      s.show(5, `Compare the two front values: ${left} and ${right}.`, {
        look: [i, j], range, pointers: { i, j }, vars: { lo, mid, hi, i, j }, belowLabel,
        ask: left === right ? null : choose("Which value goes into the temporary array next?", [left, right], Math.min(left, right), `${Math.min(left, right)} is the smaller of the two front values.`),
      });
      const fromLeft = left <= right;
      take(fromLeft ? i++ : j++);
      const why = left === right ? "They are equal, so take the left one. That keeps equal values in their original order." : `${Math.min(left, right)} is smaller, so it goes next.`;
      s.show(6, why, { range, pointers: { ...(i <= mid && { i }), ...(j <= hi && { j }) }, vars: { lo, mid, hi, i, j }, belowLabel });
    }

    if (i <= mid || j <= hi) {
      const side = i <= mid ? "left" : "right";
      while (i <= mid) take(i++);
      while (j <= hi) take(j++);
      s.show(7, `One half is empty. What is left of the ${side} half is already sorted, so move it straight down.`, { range, vars: { lo, mid, hi }, belowLabel });
    }

    s.below.forEach(({ item, slot }) => {
      s.a[slot] = item;
      t.writes++;
    });
    s.below = [];
    if (lo === 0 && hi === s.a.length - 1) s.finish(...s.a.keys());
    s.show(8, `Copy the merged values back. Slots ${lo} to ${hi} are now sorted.`, { move: lo === 0 && hi === s.a.length - 1 ? [] : range01(lo, hi), range, vars: { lo, mid, hi }, belowLabel });
  };

  sort(0, values.length - 1);
  s.finish(...s.a.keys());
  s.show(null, `Sorted, using ${plural(t.compares, "comparison")}. The price is the extra temporary array.`, { belowLabel });
  return s.a.map((x) => x.v);
}

const range01 = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, k) => lo + k);
