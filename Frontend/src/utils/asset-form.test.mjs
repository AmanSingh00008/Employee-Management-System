import test from "node:test";
import assert from "node:assert/strict";
import { assetCategories, assetFormPayload } from "./asset-form.mjs";
const sample = { name:" Laptop ", category:"Desktop", assetTag:" A1 ", serialNumber:"", purchaseDate:"", notes:"  ", status:"Lost", assignedTo:"Assigned" };
test("create sends valid backend category and code without workflow state", () => {
  assert.deepEqual(assetFormPayload(sample,false),{name:"Laptop",category:"desktop",assetCode:"A1",serialNumber:null,purchaseDate:null,notes:""});
});
test("edit excludes forbidden immutable code and status and clears optional fields", () => {
  const payload = assetFormPayload({...sample,category:"Phone"}, true);
  assert.deepEqual(payload,{name:"Laptop",category:"phone",serialNumber:null,purchaseDate:null,notes:""});
});
test("rejects unknown categories and blank input without fallback", () => {
  assert.throws(()=>assetFormPayload({...sample,category:"Headphones"},false));
  assert.throws(()=>assetFormPayload({...sample,category:"__proto__"},false));
  assert.throws(()=>assetFormPayload({...sample,assetTag:" "},false));
  assert.throws(()=>assetFormPayload({...sample,name:" "},true));
  assert.deepEqual(assetCategories,["Laptop","Desktop","Monitor","Keyboard","Mouse","Phone","Tablet","Other"]);
});
