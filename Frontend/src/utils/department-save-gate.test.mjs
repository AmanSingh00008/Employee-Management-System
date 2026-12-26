import test from "node:test";
import assert from "node:assert/strict";
import { createDepartmentSaveGate } from "./department-save-gate.mjs";
test("locks synchronously and rejects duplicate submission while the first is pending", async () => {
  const gate = createDepartmentSaveGate();
  let calls = 0, finish;
  const first = gate.run(() => { calls++; return new Promise(resolve => { finish = resolve; }); });
  assert.equal(gate.pending,true);
  await gate.run(() => { calls++; });
  assert.equal(calls,1);
  finish("saved");
  assert.equal(await first,"saved");
  assert.equal(gate.pending,false);
});
test("preserves API failure and releases lock for retry", async () => {
  const gate = createDepartmentSaveGate();
  await assert.rejects(gate.run(() => { throw new Error("conflict"); }), /conflict/);
  assert.equal(gate.pending,false);
  assert.equal(await gate.run(async () => "saved"), "saved");
});
