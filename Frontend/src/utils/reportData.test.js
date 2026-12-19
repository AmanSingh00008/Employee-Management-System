import test from "node:test";
import assert from "node:assert/strict";
import { buildMonthlyAttendance } from "./reportData.js";

test("sorts distinct UTC months and ignores unusable dates and statuses", () => {
  const records = [
    { date: "2025-01-01", status: "late" }, { date: "2024-01-03", status: "present" },
    { date: "2024-12-31T20:00:00-05:00", status: "absent" },
    { date: null, status: "late" }, { date: "bad", status: "present" },
    { date: "2024-06-05", status: "holiday" },
  ];
  assert.deepEqual(buildMonthlyAttendance(records), [
    { month: "Jan 2024", present: 1, absent: 0, late: 0 },
    { month: "Jan 2025", present: 0, absent: 1, late: 1 },
  ]);
});

test("retains the newest six months with relevant records", () => {
  const records = Array.from({ length: 7 }, (_, i) => ({
    date: "2025-0" + (7 - i) + "-01", status: "present",
  }));
  assert.equal(buildMonthlyAttendance(records).length, 6);
  assert.equal(buildMonthlyAttendance(records)[0].month, "Feb 2025");
});
