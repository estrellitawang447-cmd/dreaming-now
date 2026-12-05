import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import test from "node:test";
const module={exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(new URL("./storyRoute.ts",import.meta.url),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports});
const {storyRouteNodes:nodes,storyRouteEdges:edges,storyRouteProgress:progress}=module.exports;
const opening={phase:"departure",branch:"undecided",affinity:0,departureTurns:0};
test("all graph links resolve and the four normal endings converge",()=>{
  const ids=new Set(nodes.map(n=>n.id));assert.equal(ids.size,nodes.length);
  for(const e of edges){assert.ok(ids.has(e.from));assert.ok(ids.has(e.to));}
  assert.equal(edges.filter(e=>e.to==="leave").length,4);
  assert.equal(edges.some(e=>e.from==="early"&&e.to==="leave"),false);
});
test("new game and old workstation save do not fabricate discoveries or fine-grained choices",()=>{
  assert.equal(progress(opening,"00-1",[]).milestones,0);
  const p=progress({...opening,phase:"puzzle",branch:"with_yiyu"},"00-2",["00-1"]);
  assert.equal(p.current,"desk");assert.equal(p.milestones,2);
  for(const id of ["box","report","refuse","early","honest","partial","dishonest","alone"]){assert.equal(p.visited.has(id),false);}
});
test("all four departure results reflect actual saved branch and report flags",()=>{
  for(const branch of ["alone","with_yiyu"])for(const report of [false,true]){
    const state={...opening,phase:"puzzle",branch,workstation:{phase:"dormitory",branch,viewedMedicalReport:report,foundArchiveBox:true,inspectedItems:[]}};
    const p=progress(state,"00-2",["00-1"]);
    assert.equal(p.milestones,5);assert.equal(p.current,"leave");
    const chosen=`${branch==="alone"?"solo":"with"}-${report?"report":"clear"}`;
    for(const id of ["solo-report","solo-clear","with-report","with-clear"])assert.equal(p.visited.has(id),id===chosen);
    assert.equal(p.visited.has("report"),report);
  }
});
test("view projection never mutates the player's saved state",()=>{
  const s={...opening,phase:"puzzle",branch:"alone",workstation:{phase:"report",branch:"alone",viewedMedicalReport:true,foundArchiveBox:false,inspectedItems:["crumpled-paper"]}};
  const before=JSON.stringify(s);assert.equal(progress(s,"00-2",[]).current,"report");assert.equal(JSON.stringify(s),before);
});
