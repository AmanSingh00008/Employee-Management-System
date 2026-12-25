import test from "node:test";
import assert from "node:assert/strict";
import { overlapsLeaveWindow, validLeaveWindow } from "./leave-window.mjs";
const leave = {from:"2024-02-28",to:"2024-03-02"};
test("inclusive overlap includes a leave spanning the selected interval", () => {
  assert.equal(overlapsLeaveWindow(leave,"2024-02-29","2024-03-01"),true);
  assert.equal(overlapsLeaveWindow(leave,"2024-03-02","2024-03-08"),true);
  assert.equal(overlapsLeaveWindow(leave,"2024-03-03",""),false);
  assert.equal(overlapsLeaveWindow(leave,"","2024-02-27"),false);
});
test("invalid/reversed dates are excluded only when filtering", () => {
  assert.equal(validLeaveWindow("2024-03-02","2024-02-29"),false);
  assert.equal(validLeaveWindow("2025-02-29",""),false);
  assert.equal(overlapsLeaveWindow({},"",""),true);
  assert.equal(overlapsLeaveWindow({},"2024-02-28",""),false);
  assert.equal(overlapsLeaveWindow({from:"2024-03-02",to:"2024-02-28"},"2024-02-28",""),false);
});
