import test from "node:test";
import assert from "node:assert/strict";
import { loadedFilterOptions } from "./loaded-filter-options.mjs";
test("catalog filters include backend-only values and retain a selected disappearing option", () => {
  assert.deepEqual(loadedFilterOptions(["Laptop","Monitor"],[{category:"Desktop"},{category:"Laptop"},{category:"Phone"},{category:null}],"category","Tablet"),["Desktop","Laptop","Monitor","Phone","Tablet"]);
  assert.deepEqual(loadedFilterOptions(["Available","Assigned"],[{status:"Lost"},{}],"status","All"),["Assigned","Available","Lost"]);
});
