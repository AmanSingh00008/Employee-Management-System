import test from "node:test";
import assert from "node:assert/strict";
import { sortEmployeeDirectory } from "./employee-sort.mjs";
const rows = [{name:"Zoe",joined:"2024-02-29"}, {name:"Aman 10",joined:"2025-01-01"}, {name:"Aman 2",joined:"2023-01-01"}, {name:"Amy",joined:"2025-02-30"}, {name:"",joined:""}];
test("name ordering is natural and missing names last, without mutation", () => {
  assert.deepEqual(sortEmployeeDirectory(rows,"name").map(x=>x.name),["Aman 2","Aman 10","Amy","Zoe",""]);
  assert.equal(rows[0].name,"Zoe");
});
test("date ordering handles invalid and missing dates consistently", () => {
  assert.deepEqual(sortEmployeeDirectory(rows,"newest").map(x=>x.name),["Aman 10","Zoe","Aman 2","Amy",""]);
  assert.deepEqual(sortEmployeeDirectory(rows,"oldest").map(x=>x.name),["Aman 2","Zoe","Aman 10","Amy",""]);
  assert.equal(sortEmployeeDirectory(rows,""),rows);
});
