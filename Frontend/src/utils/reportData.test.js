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

test("asset distribution counts lost and unrecognized assets without hiding them", async () => {
  const { buildAssetDistribution } = await import("./reportData.js");
  const entries = buildAssetDistribution([{ status: "Assigned" }, { status: "lost" }, { status: "__proto__" }, {}, { status: "available" }]);
  assert.equal(entries.reduce((sum, item) => sum + item.value, 0), 5);
  assert.equal(entries.find(item => item.name === "Lost").value, 1);
  assert.equal(entries.find(item => item.name === "Other / unknown").value, 2);
  assert.equal(buildAssetDistribution([]).reduce((sum, item) => sum + item.value, 0), 0);
});

test("does not roll impossible calendar dates into valid month buckets", () => {
  assert.deepEqual(buildMonthlyAttendance([{date:"2025-02-30",status:"present"},{date:"2024-02-29",status:"late"},{date:"2025-13-01",status:"absent"}]), [{month:"Feb 2024",present:0,absent:0,late:1}]);
});


test("leave distribution accounts for every returned record, even unknown statuses", async () => {
  const { buildLeaveDistribution } = await import("./reportData.js");
  const entries = buildLeaveDistribution([{status:"pending"},{status:"Approved"},{status:" cancelled "},{status:"rejected"},{status:"new"},{}]);
  assert.deepEqual(entries.map(x=>x.count),[1,1,1,1,2]);
  assert.equal(buildLeaveDistribution([]).every(x=>x.count===0),true);
});


test("rejects impossible timestamp calendar dates and local-time-dependent or numeric inputs", () => {
  assert.deepEqual(buildMonthlyAttendance([
    {date:"2025-02-30T06:00:00Z",status:"present"},
    {date:"2025-02-30T23:59:00-05:00",status:"absent"},
    {date:"2025-01-01T00:00:00",status:"late"},
    {date:1735689600000,status:"present"},
    {date:"2024-12-31T23:00:00-02:00",status:"present"},
    {date:"2025-01-01T00:00:00.123Z",status:"late"},
  ]), [{month:"Jan 2025",present:1,absent:0,late:1}]);
});

test("aggregate export distinguishes unavailable sources from empty data and excludes personal fields", async () => {
  const { buildReportExport } = await import("./reportData.js");
  const rows = buildReportExport({employees:[{name:"Secret Name"}], leaves:[], attendance:[{date:"2026-12-01", status:"late", notes:"Private Notes"}], assets:[], unavailable:["assets"]});
  assert.deepEqual(rows.find(r=>r[0]==="assets"), ["assets","Unavailable",""]);
  assert.deepEqual(rows.find(r=>r[0]==="leave"), ["leave","Returned records",0]);
  assert.deepEqual(rows.find(r=>r[1]==="Dec 2026 late"), ["attendance","Dec 2026 late",1]);
  assert.equal(JSON.stringify(rows).includes("Secret Name"),false);
  assert.equal(JSON.stringify(rows).includes("Private Notes"),false);
});

test("attendance distribution reconciles all seven model statuses and unknown records", async () => {
  const { buildAttendanceDistribution } = await import("./reportData.js");
  const records = ["present","absent","late","half_day","on_leave","holiday","weekend"," Late ","bad",null].map(status=>({status}));
  records.push(null);
  const rows = buildAttendanceDistribution(records);
  assert.deepEqual(rows.map(row=>row.count), [1,1,2,1,1,1,1,3]);
  assert.equal(rows.reduce((sum,row)=>sum+row.count,0), records.length);
  assert.ok(buildAttendanceDistribution([]).every(row=>row.count===0));
});
test("aggregate export reconciles statuses without disclosing records", async () => {
  const { buildReportExport } = await import("./reportData.js");
  const rows = buildReportExport({employees:[],leaves:[],assets:[],attendance:[{status:"half_day",date:"2026-12-01",notes:"Secret note"},{status:"holiday"}]});
  assert.deepEqual(rows.find(row=>row[1]==="Half day"), ["attendance","Half day",1]);
  assert.deepEqual(rows.find(row=>row[1]==="Holiday"), ["attendance","Holiday",1]);
  assert.ok(!JSON.stringify(rows).includes("Secret note"));
  const unavailable = buildReportExport({attendance:[],unavailable:["attendance"]}).filter(row=>row[0]==="attendance");
  assert.deepEqual(unavailable,[["attendance","Unavailable",""]]);
});
