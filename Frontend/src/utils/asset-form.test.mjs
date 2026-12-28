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

test("validates backend string limits and non-normalizing purchase dates", () => {
  for (const [key,length] of [["name",150],["assetTag",50],["serialNumber",150],["notes",1000]]) {
    assert.doesNotThrow(()=>assetFormPayload({...sample,[key]:"x".repeat(length)}, false));
    assert.throws(()=>assetFormPayload({...sample,[key]:"x".repeat(length+1)}, false), /at most/);
  }
  for (const date of ["2026-02-29", "2026-04-31", "2024-02-29T00:00:00Z", "bad"])
    assert.throws(()=>assetFormPayload({...sample,purchaseDate:date},true), /calendar date/);
  assert.equal(assetFormPayload({...sample,purchaseDate:"2024-02-29"}, true).purchaseDate,"2024-02-29");
  assert.equal(assetFormPayload({...sample,purchaseDate:""},true).purchaseDate,null);
});
