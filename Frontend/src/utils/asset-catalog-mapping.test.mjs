import test from "node:test";
import assert from "node:assert/strict";
import { mapAsset } from "./workforceMappers.js";

test("catalog rows do not invent physical condition or department", () => {
  for (const status of ["available", "assigned", "maintenance", "retired", "lost"]) {
    const mapped = mapAsset({ _id: "test-id", name: "Demo equipment", category: "laptop", status });
    assert.equal(mapped.condition, "Not recorded");
    assert.equal(mapped.department, "Not provided");
    assert.equal(mapped.assignedTo, status === "assigned" ? "Assigned (employee not provided)" : "—");
  }
});

test("catalog mapping still preserves confirmed status and metadata", () => {
  const mapped = mapAsset({ _id: "x", name: "Demo monitor", category: "monitor", assetCode: "MO-1",
    serialNumber: "TEST-1", purchaseDate: "2026-01-02T00:00:00.000Z", status: "lost", notes: "Awaiting check" });
  assert.equal(mapped.id, "x");
  assert.equal(mapped.assetTag, "MO-1");
  assert.equal(mapped.serialNumber, "TEST-1");
  assert.equal(mapped.purchaseDate, "2026-01-02");
  assert.equal(mapped.status, "Lost");
  assert.equal(mapped.notes, "Awaiting check");
});
