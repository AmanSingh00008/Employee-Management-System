import test from "node:test";
import assert from "node:assert/strict";
import { validateDepartmentFields } from "./department-fields.mjs";
const valid = { name: " Plant maintenance ", code: " ENG_012-3 ", description: " Service desk " };
test("matches server name, code and description constraints", () => {
  assert.equal(validateDepartmentFields(valid), "");
  assert.equal(validateDepartmentFields({...valid, code:"x".repeat(20)}), "");
  assert.match(validateDepartmentFields({...valid, name:" x "}), /2–100/);
  assert.match(validateDepartmentFields({...valid, name:"x".repeat(101)}), /2–100/);
});
test("rejects internal spaces, punctuation and codes over API length", () => {
  for (const code of ["ENG 1", "A/B", "a".repeat(21), "  "])
    assert.match(validateDepartmentFields({...valid, code}), /1–20/);
});
test("permits max length description and trims before validation", () => {
  assert.equal(validateDepartmentFields({...valid, description:" " + "d".repeat(500) + " "}), "");
  assert.match(validateDepartmentFields({...valid, description:"d".repeat(501)}), /500/);
});
