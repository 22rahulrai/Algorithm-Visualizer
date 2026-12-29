/*
 * Every algorithm runs once, up front, and records a list of "frames".
 * A frame is one moment a student can pause on: the picture, the line of
 * pseudocode, a plain-English note, and sometimes a question.
 * Playing, pausing and stepping back are then just moving through that list.
 */
export class Tracer {
  // record = false only counts work, so Compare can test large arrays quickly.
  constructor(record = true) {
    this.record = record;
    this.frames = [];
    this.compares = 0;
    this.writes = 0;
  }

  push(frame) {
    if (!this.record) return;
    this.frames.push({ ...frame, compares: this.compares, writes: this.writes });
  }
}

export class ArrayTrace {
  constructor(tracer, values) {
    this.t = tracer;
    this.a = values.map((v, id) => ({ id, v })); // ids let the UI animate a value as it moves
    this.below = []; // values held outside the array: [{ item, slot }]
    this.done = new Set();
  }

  value(i) {
    return this.a[i].v;
  }

  swap(i, j) {
    [this.a[i], this.a[j]] = [this.a[j], this.a[i]];
    this.t.writes += 2;
  }

  finish(...indexes) {
    if (!this.t.record) return;
    indexes.forEach((i) => this.done.add(this.a[i].id));
  }

  show(line, note, options = {}) {
    if (!this.t.record) return;
    const { look = [], move = [], key = [], pointers = {}, range = null, vars = {}, ask = null, belowLabel = null } = options;
    const marks = {};
    this.done.forEach((id) => (marks[id] = "done"));
    const mark = (list, name) => list.forEach((i) => this.a[i] && (marks[this.a[i].id] = name));
    mark(look, "look");
    mark(key, "key");
    mark(move, "move");
    this.below.forEach(({ item }) => (marks[item.id] = marks[item.id] ?? "key"));
    this.t.push({
      kind: "array",
      size: this.a.length,
      cells: [
        ...this.a.flatMap((item, slot) => (item ? [{ ...item, slot, row: 0 }] : [])),
        ...this.below.map(({ item, slot }) => ({ ...item, slot, row: 1 })),
      ].sort((x, y) => x.id - y.id),
      marks,
      pointers,
      range,
      belowLabel,
      line,
      note,
      vars,
      ask,
    });
  }
}

export const yesNo = (question, truth, why) => ({
  question,
  options: ["Yes", "No"],
  answer: truth ? 0 : 1,
  why,
});

// `options` may contain repeats; they are removed and the answer is found again.
export const choose = (question, options, correct, why) => {
  const unique = [...new Set(options.map(String))];
  if (unique.length < 2) return null; // nothing to choose between
  return { question, options: unique, answer: unique.indexOf(String(correct)), why };
};

export const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
