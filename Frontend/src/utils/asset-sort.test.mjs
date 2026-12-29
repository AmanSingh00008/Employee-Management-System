import test from "node:test";
import assert from "node:assert/strict";
import { sortAssets } from "./asset-sort.mjs";
const rows = [
  { name: "Laptop 10", assetTag: "AST-20", purchaseDate: "2026-02-08" },
  { name: "Laptop 2", assetTag: "AST-2", purchaseDate: "" },
  { name: "Monitor", assetTag: "AST-10", purchaseDate: "2024-02-29" },
  { name: "Cable", purchaseDate: "2025-02-29" },
];
test("sorts natural names and tags without mutating catalog rows", () => {
  assert.deepEqual(sortAssets(rows, "name").map(x => x.name), ["Cable", "Laptop 2", "Laptop 10", "Monitor"]);
  assert.deepEqual(sortAssets(rows, "tag").map(x => x.name), ["Laptop 2", "Monitor", "Laptop 10", "Cable"]);
  assert.equal(rows[0].name, "Laptop 10");
});
test("places missing and impossible dates behind real dates in either direction", () => {
  assert.deepEqual(sortAssets(rows, "purchase-oldest").map(x => x.name), ["Monitor", "Laptop 10", "Laptop 2", "Cable"]);
  assert.deepEqual(sortAssets(rows, "purchase-newest").map(x => x.name), ["Laptop 10", "Monitor", "Laptop 2", "Cable"]);
});
test("retains catalog order when no sort is selected and handles empty results", () => {
  assert.equal(sortAssets(rows, ""), rows);
  assert.deepEqual(sortAssets([], "name"), []);
});
