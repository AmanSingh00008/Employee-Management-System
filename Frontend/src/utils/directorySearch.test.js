import test from "node:test";
import assert from "node:assert/strict";
import { matchesDirectorySearch } from "./directorySearch.js";

test("matches multiple terms across fields, even in a different order", () => {
  assert.equal(matchesDirectorySearch("  DESIGN   Anu ", ["Anurag", "Product Design"]), true);
  assert.equal(matchesDirectorySearch("design support", ["Anurag", "Product Design"]), false);
});

test("ignores absent fields and matches everything for a blank search", () => {
  assert.equal(matchesDirectorySearch("engineer", [undefined, "Engineer", null]), true);
  assert.equal(matchesDirectorySearch("missing", [undefined, null]), false);
  assert.equal(matchesDirectorySearch(" ", []), true);
});

test("matches canonically equivalent Unicode spellings and full-width characters", () => {
  assert.equal(matchesDirectorySearch("Cafe\u0301 研", ["Café", "研究"]), true);
  assert.equal(matchesDirectorySearch("ＤＥＳＩＧＮ", ["Design"]), true);
  assert.equal(matchesDirectorySearch("cafe", ["Café"]), false);
});
