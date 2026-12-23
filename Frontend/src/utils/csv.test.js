import test from "node:test";
import assert from "node:assert/strict";
import { spreadsheetCell, makeCsv } from "./csv.js";

test("neutralizes formula-like cells including leading whitespace", () => {
  for (const value of ["=1+1", "+1", "-1", "@SUM(A1)", "  =1", "\ttext", "\rtext"]) {
    assert.equal(spreadsheetCell(value), `"'${value}"`);
  }
  assert.equal(spreadsheetCell("normal"), '"normal"');
  assert.equal(spreadsheetCell(null), '""');
  assert.equal(makeCsv([["a,b", 'say "yes"'], ["line\nbreak", "42"]]), '"a,b","say ""yes"""\r\n"line\nbreak","42"');
});
