import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../pages/Leaves.jsx", import.meta.url), "utf8");

test("both leave dialogs use focus lifecycle, a labelled modal panel and a keyboard fallback", () => {
  for (const name of ["leave-create", "leave-details"]) {
    assert.match(source, new RegExp('ref=\\{panelRef\\} role="dialog" aria-modal="true" aria-labelledby="'+name+'-heading" tabIndex=\\{-1\\}'));
    assert.match(source, new RegExp('<h2 id="'+name+'-heading"'));
  }
  assert.equal([...source.matchAll(/const panelRef = useDialogFocus\(onClose\)/g)].length, 2);
});
test("every create-request field has a connected label and validation is announced", () => {
  for (const name of ["type","start","end","reason"]) {
    assert.match(source, new RegExp('htmlFor="leave-create-'+name+'"'));
    assert.match(source, new RegExp('id="leave-create-'+name+'"'));
  }
  assert.match(source, /\{error && \(\s*<p role="alert"/);
});
