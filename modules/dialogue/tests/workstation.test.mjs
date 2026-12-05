import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import test from "node:test";

const source = fs.readFileSync(new URL("../chapters/chapter-00/scene-02.ts", import.meta.url), "utf8");
const module = {exports: {}};
vm.runInNewContext(ts.transpileModule(source, {compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022
}}).outputText, {module, exports: module.exports});
const {createWorkstationState, workstationView, inspectWorkstationItem, leaveWorkstation, advanceWorkstationBeat,
  scene02Recommendations, planScene02Reply} = module.exports;
const roundtrip = state => JSON.parse(JSON.stringify(state));
function finishPhase(state) {
  const phase = state.phase;
  for (let step = 0; step < 20 && state.phase === phase; step++) state = advanceWorkstationBeat(roundtrip(state));
  assert.notEqual(state.phase, phase);
  return state;
}

test("box gates leaving; optional interactions never clear the persistent Continue", () => {
  let state = createWorkstationState();
  assert.equal(leaveWorkstation(state), state);
  assert.equal(workstationView(state).showContinue, false);
  const original = JSON.stringify(state);
  let found = inspectWorkstationItem("archive-box", state);
  assert.equal(JSON.stringify(state), original);
  for (const id of ["glasses", "computer-screen", "storyboard", "archive-box"]) {
    found = inspectWorkstationItem(id, roundtrip(found));
    assert.equal(workstationView(found).canContinue, true);
    assert.equal(workstationView(found).scene, "workstation");
  }
  assert.equal(found.inspectedItems.filter(id => id === "archive-box").length, 1);
});

test("Continue ends the in-studio investigation; each departure line survives save/load before dormitory arrival", () => {
  let state = leaveWorkstation(inspectWorkstationItem("archive-box", createWorkstationState()));
  assert.equal(workstationView(state).scene, "studio");
  const speakers = [];
  const lines = [];
  while (state.phase === "studio_departure") {
    speakers.push(workstationView(state).line.speaker);
    lines.push(workstationView(state).line.text);
    assert.equal(leaveWorkstation(state), state);
    assert.equal(inspectWorkstationItem("crumpled-paper", state), state);
    state = advanceWorkstationBeat(roundtrip(state));
  }
  assert.ok(speakers.includes("韩悠米") && speakers.includes("伊语"));
  assert.doesNotMatch(lines.join("\n"), /返回工作室|回到工作室/);
  assert.equal(workstationView(state).scene, "dormitory");
  assert.equal(state.foundArchiveBox, true);
  assert.equal(workstationView(state).canAdvance, false);
  assert.equal(advanceWorkstationBeat(state), state);
});

for (const order of [["archive-box", "crumpled-paper"], ["crumpled-paper", "archive-box"]]) {
  test(`report order ${order.join(" → ")} preserves discoveries and shock`, () => {
    let state = createWorkstationState();
    for (const id of order) {
      state = inspectWorkstationItem(id, roundtrip(state));
      if (state.phase === "report") {
        assert.equal(workstationView(state).canContinue, false);
        assert.equal(workstationView(state).showContinue, state.foundArchiveBox);
        assert.equal(leaveWorkstation(state), state);
        state = finishPhase(state);
        assert.equal(state.shockActive, true);
        assert.equal(workstationView(state).canContinue, state.foundArchiveBox);
      }
    }
    assert.equal(state.firstMajorDiscovery, order[0] === "archive-box" ? "archive-box" : "medical-report");
    state = inspectWorkstationItem("crumpled-paper", roundtrip(state));
    assert.equal(state.phase, "investigation");
    state = leaveWorkstation(state);
    assert.equal(state.shockActive, true);
    while (state.phase === "studio_departure") {
      assert.equal(workstationView(state).line.emotion, "worried");
      state = advanceWorkstationBeat(roundtrip(state));
    }
    assert.equal(state.shockActive, false);
    assert.equal(state.viewedMedicalReport, true);
  });
}

test("earlier alone branch never brings Yiyu back into report or departure dialogue", () => {
  let state = inspectWorkstationItem("crumpled-paper", createWorkstationState("alone"));
  while (state.phase === "report") {
    assert.notEqual(workstationView(state).line.speaker, "伊语");
    assert.equal(workstationView(state).showYiyu, false);
    state = advanceWorkstationBeat(state);
  }
  state = leaveWorkstation(inspectWorkstationItem("archive-box", state));
  const departureLines = [];
  while (state.phase === "studio_departure") {
    assert.notEqual(workstationView(state).line.speaker, "伊语");
    departureLines.push(workstationView(state).line.text);
    state = advanceWorkstationBeat(state);
  }
  assert.doesNotMatch(departureLines.join("\n"), /返回工作室|回到工作室/);
  assert.equal(workstationView(state).showYiyu, false);
  assert.doesNotMatch(workstationView(state).line.text, /你和伊语/);
});

test("dormitory free reply keeps the box closed and never invents Yuqiu's arrival", () => {
  let state = createWorkstationState("with_yiyu");
  state = inspectWorkstationItem("archive-box", state);
  state = leaveWorkstation(state);
  state = finishPhase(state);
  const plan = planScene02Reply("要不要打开盒子看看？", state);
  assert.ok(plan);
  assert.match(plan.directorBrief.desiredMovement, /不打开/);
  assert.ok(plan.directorBrief.forbiddenReveals.includes("盒子里的内容"));
  assert.equal(scene02Recommendations(state).length, 3);
  assert.equal(planScene02Reply("", state), null);
});

test("alone branch exposes no Yiyu free-chat plan or recommendations", () => {
  let state = createWorkstationState("alone");
  state = inspectWorkstationItem("archive-box", state);
  state = leaveWorkstation(state);
  state = finishPhase(state);
  assert.equal(planScene02Reply("你在吗？", state), null);
  assert.equal(scene02Recommendations(state).length, 0);
});

test("workstation investigation allows conversation without inventing discoveries", () => {
  const state = createWorkstationState("with_yiyu");
  const plan = planScene02Reply("盒子里面会是什么？", state);
  assert.ok(plan);
  assert.match(plan.directorBrief.desiredMovement, /不得声称盒子已经找到/);
  assert.ok(plan.directorBrief.forbiddenReveals.includes("盒子里的内容"));
  assert.equal(scene02Recommendations(state).length, 3);
});
