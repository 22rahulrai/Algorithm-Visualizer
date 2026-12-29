import { ArrayTrace, plural, yesNo } from "./tracer.js";

export const code = [
  "for i from 0 to n - 1",
  "  if a[i] == target",
  "    return i",
  "return not found",
];

export function run(t, { values, target }) {
  const s = new ArrayTrace(t, values);
  s.show(0, `Look for ${target} by checking every slot from left to right.`, { vars: { target } });
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    t.compares++;
    const range = [i, values.length - 1];
    s.show(1, `Check slot ${i}. It holds ${v}.`, {
      look: [i], pointers: { i }, range, vars: { target, i },
      ask: yesNo("Does the search stop here?", v === target, v === target ? `${v} is the target.` : `${v} is not ${target}, so keep going.`),
    });
    if (v === target) {
      s.finish(i);
      s.show(2, `Found ${target} in slot ${i} after ${plural(t.compares, "check")}.`, { pointers: { i }, range, vars: { target, i } });
      return i;
    }
  }
  s.show(3, `${target} is not in the array. We had to check all ${values.length} slots to be sure.`, { vars: { target } });
  return -1;
}
