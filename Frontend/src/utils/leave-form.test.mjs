import { test } from "node:test";
import assert from "node:assert/strict";
import { availableLeaveTypes, leaveRequestPayload } from "./leave-form.mjs";
const types = [{_id:"disabled",name:"Casual Leave",isActive:false},{_id:"annual",name:"Annual Leave",isActive:true},{_id:"sick",name:"Sick Leave",isActive:true}];
const now = new Date("2026-12-26T12:00:00Z");
const form = {typeId:"annual",from:"2026-12-27",to:"2026-12-31",reason:" Family visit "};
test("only active catalog entries are selectable and payload uses id",()=>{
  assert.deepEqual(availableLeaveTypes(types).map(x=>x._id),["annual","sick"]);
  assert.deepEqual(leaveRequestPayload(form,types,now),{leaveTypeId:"annual",startDate:"2026-12-27",endDate:"2026-12-31",reason:"Family visit"});
  assert.throws(()=>leaveRequestPayload({...form,typeId:"disabled"},types,now),/active leave type/);
});
test("calendar ranges obey backend UTC today and same-year requirement",()=>{
  assert.throws(()=>leaveRequestPayload({...form,from:"2026-12-25"},types,now),/Past/);
  assert.throws(()=>leaveRequestPayload({...form,to:"2027-01-01"},types,now),/different calendar years/);
  assert.throws(()=>leaveRequestPayload({...form,from:"2026-02-30"},types,now),/valid leave date range/);
  assert.throws(()=>leaveRequestPayload({...form,to:"2026-12-26"},types,now),/valid leave date range/);
});
test("reason validation matches server schema and trims before submit",()=>{
  assert.throws(()=>leaveRequestPayload({...form,reason:"    "},types,now),/3 to 1000/);
  assert.throws(()=>leaveRequestPayload({...form,reason:"a".repeat(1001)},types,now),/3 to 1000/);
  assert.equal(leaveRequestPayload({...form,reason:"abc"},types,now).reason,"abc");
});
