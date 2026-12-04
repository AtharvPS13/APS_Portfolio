import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const compiled = ts.transpileModule(
  readFileSync("src/game/engine.ts", "utf8"),
  {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  },
);
const { Walker, startClock, STEP_TICKS } = await import(
  "data:text/javascript;base64," +
    Buffer.from(compiled.outputText).toString("base64")
);

test("a blocked step changes facing and a moving step reserves its destination", () => {
  const w = new Walker(3, 4);
  w.move("up", () => false);
  assert.equal(w.facing, "up");
  assert.deepEqual([w.x, w.y], [3, 4]);
  w.move("right", () => true);
  for (let tick = 1; tick < STEP_TICKS; tick++) w.move("up", () => true);
  assert.deepEqual([w.x, w.y], [4, 4]);
  assert.equal(w.steps, 1);
});

test("the fixed clock advances equally on 60 Hz and 120 Hz displays", () => {
  const original = {
    raf: globalThis.requestAnimationFrame,
    document: globalThis.document,
  };
  function ticks(hz) {
    let render,
      count = 0;
    globalThis.requestAnimationFrame = (next) => {
      render = next;
      return 1;
    };
    globalThis.document = { addEventListener() {} };
    startClock(
      () => count++,
      () => {},
      () => {},
    );
    for (let i = 0; i <= hz * 2; i++) render(100 + (i * 1000) / hz);
    return count;
  }
  try {
    const a = ticks(60),
      b = ticks(120);
    assert(Math.abs(a - b) <= 1);
    assert(Math.abs(a - 120) <= 1);
  } finally {
    globalThis.requestAnimationFrame = original.raf;
    globalThis.document = original.document;
  }
});
