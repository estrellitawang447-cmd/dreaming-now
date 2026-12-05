import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import test from "node:test";

const module={exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(new URL("./scenePresentation.ts",import.meta.url),"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports});
const {resolveActorAsset,resolveVisibleStageActors,normalizeSensitiveBranchView,stageAllowsInput,steakhouseFocusSequence,STORY_BACKGROUNDS}=module.exports;

const base={scene:"dormitory",beat:"box-handoff",speaker:"余秋",emotion:"relieved",poseKey:"with_box",backgroundKey:"dormitory",inputAvailable:false,recommendations:[],branchFlags:{},actors:{韩悠米:{visible:true,emotion:"calm",poseKey:"default"},伊语:{visible:true,emotion:"awkward",poseKey:"restrained"},余秋:{visible:true,emotion:"relieved",poseKey:"with_box"}},nextAction:"advance"};

test("every resolved runtime image is a transparent story cutout that exists",()=>{
  for(const actor of ["韩悠米","伊语","余秋"]){
    const asset=resolveActorAsset(actor,"default");
    assert.match(asset.src,/\/assets\/art\/characters\//);
    assert.doesNotMatch(asset.src,/ui-|id-|home-card/);
    assert.ok(fs.existsSync(new URL(`../../public${asset.src}`,import.meta.url)));
  }
  for(const src of Object.values(STORY_BACKGROUNDS))assert.ok(fs.existsSync(new URL(`../../public${src}`,import.meta.url)));
});

test("Yuqiu disappears after departure and cannot linger into the convenience store",()=>{
  const view={...base,scene:"convenience_store",branchFlags:{yuqiuDeparted:true}};
  assert.deepEqual(Array.from(resolveVisibleStageActors(view),asset=>asset.actor),["韩悠米","伊语"]);
});

test("report disclosure keeps guarded Yuqiu and apologetic Yiyu until departure",()=>{
  const guarded=normalizeSensitiveBranchView({...base,branchFlags:{reportDisclosed:true}});
  assert.equal(guarded.actors.余秋.emotion,"guarded");
  assert.equal(guarded.actors.余秋.poseKey,"restrained");
  assert.equal(guarded.actors.伊语.emotion,"apologetic");
  assert.equal(guarded.actors.伊语.poseKey,"apology");
});

test("missing dormitory costume poses fall back to an existing cutout without inventing a URL",()=>{
  const asset=resolveActorAsset("余秋","rest_clothes");
  assert.equal(asset.src,"/assets/art/characters/yuqiu-look-01-cutout.png");
  assert.equal(asset.fallback,true);
});

test("delivered scene and emotional cutouts resolve to existing assets",()=>{
  assert.equal(STORY_BACKGROUNDS.convenience_store,"/assets/art/backgrounds/scene-convenience-store-midnight.png");
  for(const pose of ["restrained","awkward","serious","relaxed"]){
    const asset=resolveActorAsset("伊语",pose);
    assert.equal(asset.fallback,false);
    assert.ok(fs.existsSync(new URL(`../../public${asset.src}`,import.meta.url)));
  }
  const box=resolveActorAsset("余秋","with_box");
  assert.equal(box.fallback,false);
  assert.ok(fs.existsSync(new URL(`../../public${box.src}`,import.meta.url)));
  assert.equal(resolveActorAsset("伊语","apology").fallback,true);
});

test("exact 00-3/00-4 pose keys use delivered art and keep missing poses on safe fallback",()=>{
  for(const pose of ["yiyu.worried_restrained","yiyu.awkward_avoidance","yiyu.serious_reflection","yiyu.warm_relaxed","yuqiu.relieved_box"]){
    const actor=pose.startsWith("yuqiu")?"余秋":"伊语";
    const asset=resolveActorAsset(actor,pose);
    assert.equal(asset.fallback,false);
    assert.ok(fs.existsSync(new URL(`../../public${asset.src}`,import.meta.url)));
  }
  assert.equal(resolveActorAsset("余秋","yuqiu.hurt_guarded").fallback,true);
  assert.equal(resolveActorAsset("伊语","yiyu.guilty_apology").fallback,true);
});

test("fixed shots and location transitions lock reply controls",()=>{
  const waiting={...base,inputAvailable:true,nextAction:"await_input"};
  assert.equal(stageAllowsInput(waiting),true);
  assert.equal(stageAllowsInput(waiting,true),false);
  assert.equal(stageAllowsInput({...waiting,camera:{focus:"morning_light",inputLocked:true,transitionKey:"morning:fade"}}),false);
  assert.equal(stageAllowsInput({...waiting,nextAction:"advance"}),false);
});

test("steakhouse focus returns from the anonymous window shot to the protagonists",()=>{
  const sequence=steakhouseFocusSequence("00-7-coser");
  assert.deepEqual(Array.from(sequence,cue=>cue.focus),["foreground_table","window_cosers","actors"]);
  assert.deepEqual(Array.from(sequence,cue=>cue.inputLocked),[true,true,false]);
  assert.equal(JSON.stringify(sequence).includes("余秋"),false);
});
