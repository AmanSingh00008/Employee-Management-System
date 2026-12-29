import test from "node:test";
import assert from "node:assert/strict";
import { createLeaveMutationGate } from "./leave-mutation-gate.mjs";

test("a leave mutation blocks simultaneous clicks until the operation settles", async () => {
  const gate = createLeaveMutationGate();
  let finish;
  const operation = async () => {
    const release = gate.begin();
    if (!release) return false;
    try { await new Promise(resolve => { finish = resolve; }); return true; }
    finally { release(); }
  };
  const first = operation();
  assert.equal(gate.busy, true);
  assert.equal(await operation(), false);
  finish();
  assert.equal(await first, true);
  assert.equal(gate.busy, false);
});

test("a rejected mutation releases the gate, and old releases cannot unlock a new operation", async () => {
  const gate = createLeaveMutationGate();
  const oldRelease = gate.begin();
  try {
    await assert.rejects(async () => {
      try { throw Error("offline"); } finally { oldRelease(); }
    }, /offline/);
  } finally { oldRelease(); }
  const release = gate.begin();
  assert.equal(typeof release, "function");
  oldRelease();
  assert.equal(gate.busy, true);
  assert.equal(gate.begin(), null);
  release();
  assert.equal(gate.busy, false);
});
