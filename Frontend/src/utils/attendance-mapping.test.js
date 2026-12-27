import test from "node:test";
import assert from "node:assert/strict";
import { ATTENDANCE_STATUS, attendanceStatusValue, mapAttendanceRecord } from "./workforceMappers.js";
const employee = { _id: "e1", firstName: "Sample", lastName: "User", departmentId: { name: "Assembly" } };
const record = { _id: "r1", date: "2026-12-27", status: "late" };
test("joins attendance to the directory without losing the immutable employee ID", () => {
  const mapped = mapAttendanceRecord({ ...record, employeeId: { _id: "e1", firstName: "Sample" } }, [employee]);
  assert.equal(mapped.employeeId, "e1"); assert.equal(mapped.employee, "Sample User"); assert.equal(mapped.department, "Assembly");
});
test("create/update response with raw employee ID retains directory identity", () => {
  const mapped = mapAttendanceRecord({ ...record, employeeId: "e1" }, [employee]);
  assert.equal(mapped.employeeId, "e1"); assert.equal(mapped.employee, "Sample User"); assert.equal(mapped.department, "Assembly");
});
test("preserves populated names and unresolved IDs without fabricating department", () => {
  const mapped = mapAttendanceRecord({ ...record, employeeId: { _id: "e2", firstName: "Another" } });
  assert.equal(mapped.employeeId, "e2"); assert.equal(mapped.employee, "Another"); assert.equal(mapped.department, "—");
  assert.equal(mapAttendanceRecord({ ...record, employeeId: "e3" }).employeeId, "e3");
});

test("attendance timestamps render as UTC even when browser locale is not UTC", () => {
  const mapped = mapAttendanceRecord({ ...record, employeeId: "e1", checkIn: "2026-12-27T03:30:00.000Z", checkOut: "2026-12-27T12:00:00.000Z" }, [employee]);
  assert.equal(mapped.checkIn, "03:30 AM"); assert.equal(mapped.checkOut, "12:00 PM");
});

test("all backend attendance statuses round-trip without silently becoming present", () => {
  assert.equal(Object.keys(ATTENDANCE_STATUS).length, 7);
  for (const [status, label] of Object.entries(ATTENDANCE_STATUS)) {
    assert.equal(mapAttendanceRecord({ ...record, status }).status, label);
    assert.equal(attendanceStatusValue(label), status);
  }
  assert.equal(attendanceStatusValue("Unknown"), undefined);
});
