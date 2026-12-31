import test from "node:test";
import assert from "node:assert/strict";
import { sortDepartments } from "./department-sort.mjs";

const records = [
  { id: "3", name: "Team 10", code: "OPS10", employeeCount: 4 },
  { id: "1", name: "Team 2", code: "OPS2", employeeCount: 4 },
  { id: "4", name: "Accounts", code: "FIN", employeeCount: 0 },
  { id: "2", name: "Development", code: "DEV", employeeCount: 12 },
  { id: "5", name: "Other", code: "OTHER", employeeCount: null },
];
const ids = (mode, rows = records) => sortDepartments(rows, mode).map(({ id }) => id);

test("orders names naturally and keeps the loaded array unchanged", () => {
  assert.deepEqual(ids("name-asc"), ["4", "2", "5", "1", "3"]);
  assert.deepEqual(ids("name-desc"), ["3", "1", "5", "2", "4"]);
  assert.deepEqual(records.map(({ id }) => id), ["3", "1", "4", "2", "5"]);
});
test("orders codes naturally", () => assert.deepEqual(ids("code-asc"), ["2", "4", "1", "3", "5"]));
test("places highest loaded headcounts first, ties by name, invalid counts last", () => {
  assert.deepEqual(ids("employees-desc"), ["2", "1", "3", "4", "5"]);
});
test("preserves input order with no recognized sort and accepts empty lists", () => {
  assert.deepEqual(ids(""), ["3", "1", "4", "2", "5"]);
  assert.notEqual(sortDepartments(records, ""), records);
  assert.deepEqual(sortDepartments([], "name-asc"), []);
});
test("breaks identical name and code ties by id before pagination", () => {
  assert.deepEqual(ids("name-asc", [
    { id: "20", name: "Sales", code: "S" },
    { id: "10", name: "sales", code: "s" },
  ]), ["10", "20"]);
});
