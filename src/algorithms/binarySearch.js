import { ArrayTrace, choose, plural } from "./tracer.js";

export const code = [
  "low = 0, high = n - 1",
  "while low <= high",
  "  mid = (low + high) / 2, rounded down",
  "  if a[mid] == target: return mid",
  "  if a[mid] < target",
  "    low = mid + 1",
  "  else",
  "    high = mid - 1",
  "return not found",
];

export function run(t, { values, target }) {
  const sorted = [...values].sort((a, b) => a - b);
  const wasSorted = sorted.every((v, i) => v === values[i]);
  const s = new ArrayTrace(t, sorted);
  let low = 0;
  let high = sorted.length - 1;
  s.show(0, `${wasSorted ? "" : "Binary search only works on sorted values, so your array was sorted first. "}We are looking for ${target}. It could be anywhere from slot 0 to slot ${high}.`,
    { pointers: { low, high }, range: [low, high], vars: { target, low, high } });

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const v = sorted[mid];
    const range = [low, high];
    const pointers = { low, mid, high };
    t.compares++;
    const right = v === target ? "Neither, we found it" : v < target ? "The left half" : "The right half";
    s.show(2, `Look at the middle slot, ${mid}. It holds ${v}.`, {
      key: [mid], pointers, range, vars: { target, low, mid, high },
      ask: choose(`The target is ${target}. Which part can we throw away?`, ["The left half", "The right half", "Neither, we found it"], right,
        v === target ? `${v} is the target.` : `The array is sorted, so everything on that side is ${v < target ? "too small" : "too big"}.`),
    });
    if (v === target) {
      s.finish(mid);
      s.show(3, `Found ${target} in slot ${mid} after ${plural(t.compares, "check")}. Checking one by one from the left would have taken ${sorted.indexOf(target) + 1}.`, { pointers: { mid }, range, vars: { target, low, mid, high } });
      return mid;
    }
    if (v < target) {
      low = mid + 1;
      s.show(5, `${v} is too small, and so is everything to its left. Move low to ${low}.`, { pointers: { low, high }, range: [low, high], vars: { target, low, mid, high } });
    } else {
      high = mid - 1;
      s.show(7, `${v} is too big, and so is everything to its right. Move high to ${high}.`, { pointers: { low, high }, range: [low, high], vars: { target, low, mid, high } });
    }
  }
  s.show(8, `low has passed high, so there is nowhere left to look. ${target} is not in the array, and it took only ${plural(t.compares, "check")} to know that.`, { range: [1, 0], vars: { target, low, high } });
  return -1;
}
