import test from "node:test";
import assert from "node:assert/strict";
import { activateDialog } from "./dialog-focus.mjs";
function fixture(count = 2) {
  const doc = { activeElement: null, handler: null,
    addEventListener(type, fn) { assert.equal(type, "keydown"); this.handler = fn; },
    removeEventListener(type, fn) { assert.equal(fn, this.handler); this.handler = null; } };
  const button = (props={}) => ({ tabIndex:0,isConnected:true,getClientRects:()=>[{}],focus(){doc.activeElement=this},...props });
  const origin = button(); origin.focus();
  const children = Array.from({length:count},()=>button());
  const panel = button({ownerDocument:doc,querySelectorAll:()=>[button({disabled:true}),button({getClientRects:()=>[]}),...children]});
  const key = (key,shiftKey=false) => { let prevented=false;doc.handler({key,shiftKey,preventDefault(){prevented=true}});return prevented; };
  return {doc,origin,children,panel,key};
}
test("focus moves into visible controls, wraps forward and backward, restores on close", ()=>{
  const {doc,origin,children,panel,key}=fixture();let closed=0;
  const cleanup=activateDialog(panel,()=>closed++);
  assert.equal(doc.activeElement,children[0]);assert.equal(key("Tab",true),true);assert.equal(doc.activeElement,children[1]);
  assert.equal(key("Tab"),true);assert.equal(doc.activeElement,children[0]);assert.equal(key("Tab"),false);
  origin.focus();assert.equal(key("Tab"),true);assert.equal(doc.activeElement,children[0]);
  assert.equal(key("Escape"),true);assert.equal(closed,1);cleanup();assert.equal(doc.activeElement,origin);assert.equal(doc.handler,null);
});
test("handles empty dialogs and removed trigger without throwing",()=>{
  const {doc,origin,panel,key}=fixture(0);const cleanup=activateDialog(panel,()=>{});
  assert.equal(doc.activeElement,panel);assert.equal(key("Tab"),true);origin.isConnected=false;cleanup();assert.equal(doc.activeElement,panel);
});
