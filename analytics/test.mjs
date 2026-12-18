import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const props = new Map([["READ_TOKEN","test"]]);
const cache = new Map();
let now = Date.now();
const context = vm.createContext({
  Date:class extends Date {static now(){return now}},
  ContentService:{MimeType:{},createTextOutput:s=>({setMimeType:()=>JSON.parse(s)})},
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})},
  CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})}
});
vm.runInContext(readFileSync(new URL("Code.gs",import.meta.url),"utf8"),context);
function post(contents){return context.doPost({postData:{contents,length:contents.length}})}
const stats = ()=>post('{"token":"test"}');
assert.deepEqual(post('{"token":"wrong"}'),{});
let tick;
vm.runInNewContext(readFileSync(new URL("../docs/visits.js",import.meta.url),"utf8").replace('endpoint = ""','endpoint = "test"'),{
  navigator:{},crypto,location:{pathname:"/contact/index.html"},
  document:{visibilityState:"visible",addEventListener(){}},setInterval:f=>tick=f,
  fetch:async (_,options)=>post(options.body)
});
tick();
assert.deepEqual(stats(),{active:1,today:1,week:1,pages:[{path:"/contact/",hits:1}]});
now+=76000;
assert.equal(stats().active,0);
now+=7*86400000;
assert.equal(stats().week,0);
console.log("Passed");
