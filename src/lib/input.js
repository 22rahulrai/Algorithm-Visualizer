const LIMIT = 999;

const toInteger = (text) => (/^[+-]?\d+$/.test(text) ? Number(text) : null);

function numberProblem(text, { low = -LIMIT, high = LIMIT } = {}) {
  const n = toInteger(text);
  if (n === null) return `"${text}" is not a whole number.`;
  if (n < low || n > high) return `${text} is out of range here. Use numbers from ${low} to ${high}.`;
  return null;
}

const parsers = {
  numbers(text, field) {
    // Accept what students paste from code or notes: [5, 3, 8], {5,3,8}, 5 3 8
    const parts = text.replace(/[[\](){};]/g, " ").split(/[\s,]+/).filter(Boolean);
    for (const p of parts) {
      const problem = numberProblem(p, field);
      if (problem) return { error: problem };
    }
    if (parts.length < field.min) return { error: `Enter at least ${field.min} number${field.min === 1 ? "" : "s"}, for example 5, 3, 8.` };
    if (parts.length > field.max) return { error: `That is ${parts.length} numbers. Use ${field.max} or fewer so each step stays readable.` };
    return { value: parts.map(Number) };
  },
  number(text, field) {
    const trimmed = text.trim();
    if (!trimmed) return { error: "Enter a number." };
    const problem = numberProblem(trimmed, field);
    return problem ? { error: problem } : { value: Number(trimmed) };
  },
  ops(text, field) {
    const names = Object.keys(field.ops);
    const parts = text.split(/[,\n;]+/).map((p) => p.trim()).filter(Boolean);
    if (!parts.length) return { error: `Add an operation, for example ${names[0]} 5.` };
    if (parts.length > 20) return { error: `That is ${parts.length} operations. Use 20 or fewer.` };
    const value = [];
    for (const part of parts) {
      const [name, ...args] = part.toLowerCase().replace(/[()]/g, " ").trim().split(/\s+/);
      if (!names.includes(name)) return { error: `"${part}" is not an operation here. Use ${names.join(", ")}.` };
      const wanted = field.ops[name];
      if (args.length > wanted.length) return { error: `"${part}" has too many parts. Separate operations with commas.` };
      if (args.length < wanted.length) {
        const example = `for example ${name} ${wanted.map((_, i) => i + 2).join(" ")}`;
        return { error: wanted.length === 1 ? `${name} needs a number, ${example}.` : `${name} needs ${wanted.length} numbers (${wanted.join(", ")}), ${example}.` };
      }
      for (const arg of args) {
        const problem = numberProblem(arg);
        if (problem) return { error: problem };
      }
      value.push({ name, ...Object.fromEntries(wanted.map((key, i) => [key, Number(args[i])])) });
    }
    return { value };
  },
  edges(text, field) {
    const parts = text.split(/[,\n;]+/).map((p) => p.trim()).filter(Boolean);
    const sample = `A${field.directed ? ">" : "-"}B${field.weighted ? ":4" : ""}`;
    if (!parts.length) return { error: `Add at least one edge, for example ${sample}.` };
    const edges = [];
    const seen = new Set();
    const nodes = new Set();
    for (const part of parts) {
      const match = part.toUpperCase().match(/^([A-Z0-9]{1,3})\s*(?:->|-|>)\s*([A-Z0-9]{1,3})(?:\s*[:\s]\s*(-?\d+))?$/);
      if (!match) return { error: `"${part}" is not an edge. Write it like ${sample}.` };
      const [, a, b, w] = match;
      if (field.weighted && w === undefined) return { error: `"${part}" needs a number after it, like ${sample}.` };
      if (!field.weighted && w !== undefined) return { error: `Edges have no numbers here. Write ${part.split(/[:\s]/)[0]} on its own.` };
      const problem = field.weighted && numberProblem(w, field);
      if (problem) return { error: problem };
      if (a === b) return { error: `${a}-${b} joins a node to itself. Use two different nodes.` };
      nodes.add(a).add(b);
      const key = (field.directed ? [a, b] : [a, b].sort()).join("|");
      if (!seen.has(key)) edges.push(field.weighted ? [a, b, Number(w)] : [a, b]);
      seen.add(key);
    }
    if (nodes.size > 10) return { error: `That is ${nodes.size} nodes. Use 10 or fewer so the graph stays readable.` };
    if (field.sides) {
      const both = edges.map((e) => e[0]).find((a) => edges.some((e) => e[1] === a));
      if (both) return { error: `${both} is on both sides. Write the left node first in every edge, like A-1.` };
    }
    return { value: edges };
  },
  nodes(text, field, sofar) {
    const names = [...new Set(text.toUpperCase().split(/[\s,]+/).filter(Boolean))];
    if (names.length < 2) return { error: "Enter at least two nodes, for example A, D." };
    const lost = sofar.edges && names.find((n) => !sofar.edges.some((e) => e[0] === n || e[1] === n));
    return lost ? { error: `${lost} is not in the graph.` } : { value: names };
  },
  points(text, field) {
    const parts = text.replace(/[()[\]]/g, " ").split(/[\s,;]+/).filter(Boolean);
    for (const p of parts) {
      const problem = numberProblem(p, { low: -99, high: 99 });
      if (problem) return { error: problem };
    }
    if (parts.length % 2) return { error: "One point is missing a number. Each point needs two, like 3 5." };
    const points = Array.from({ length: parts.length / 2 }, (_, i) => [Number(parts[2 * i]), Number(parts[2 * i + 1])]);
    if (points.length < field.min || points.length > field.max) return { error: `That is ${points.length} points. Use ${field.min} to ${field.max}.` };
    if (new Set(points.map(String)).size < points.length) return { error: "Two points are the same. Use different points." };
    return { value: points };
  },
  text(text, field) {
    const word = text.trim().toUpperCase();
    if (!/^[A-Z]+$/.test(word)) return { error: "Use letters only, for example BANANA." };
    if (word.length > field.max) return { error: `That is ${word.length} letters. Use ${field.max} or fewer.` };
    return { value: word };
  },
  node(text, _field, sofar) {
    const name = text.trim().toUpperCase();
    if (!name) return { error: "Enter the node to start from." };
    if (sofar.edges && !sofar.edges.flat().includes(name)) return { error: `${name} is not in the graph.` };
    return { value: name };
  },
  select(text, field) {
    return Object.hasOwn(field.options, text) ? { value: text } : { error: "Choose one of the options." };
  },
};

export const initialInput = (topic) => Object.fromEntries(topic.fields.map((f) => [f.key, f.initial]));

// raw: { key: text }  ->  { ok, value, errors }
export function parseInput(topic, raw) {
  const value = {};
  const errors = {};
  topic.fields.forEach((field) => {
    const result = parsers[field.kind](String(raw[field.key] ?? ""), field, value);
    if (result.error) errors[field.key] = result.error;
    else value[field.key] = result.value;
  });
  return { ok: !Object.keys(errors).length, value, errors };
}

const randomInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

export function randomNumbers({ low, high, max } = {}) {
  const [from, to] = [Math.max(low ?? 1, -99), high ?? 99];
  const count = Math.min(8, max ?? 8);
  if (to - from < 30) return Array.from({ length: count }, () => randomInt(from, to)); // repeats are the point here
  const pool = new Set();
  while (pool.size < count) pool.add(randomInt(from, to));
  return [...pool];
}

// Only number topics have a random button; for the rest the examples teach more.
export function randomInput(topic, raw) {
  const values = randomNumbers(topic.fields[0]);
  const next = { ...raw, values: values.join(", ") };
  if (topic.fields.some((f) => f.key === "target")) next.target = String(values[randomInt(0, values.length - 1)]);
  return next;
}
