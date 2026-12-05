import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {fileURLToPath} from "node:url";
import ts from "typescript";
import test from "node:test";

const cache = new Map();
function loadTs(filename) {
  if (cache.has(filename)) return cache.get(filename).exports;
  const module = {exports: {}};
  cache.set(filename, module);
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}
  }).outputText;
  vm.runInNewContext(code, {module, exports: module.exports, require: name => {
    const resolved = path.resolve(path.dirname(filename), name);
    return loadTs(fs.existsSync(resolved + ".ts") ? resolved + ".ts" : path.join(resolved, "index.ts"));
  }}, {filename});
  return module.exports;
}

const charactersRoot = fileURLToPath(new URL("../characters/", import.meta.url));
const {
  buildDormConveniencePromptContract,
  classifyDormConvenienceIntents,
  dormConveniencePoseEmotion,
  planDormConvenienceCharacterReply
} = loadTs(path.join(charactersRoot, "scene-03-04.ts"));
const {buildYiyuSystemPrompt} = loadTs(path.join(charactersRoot, "yiyu/prompt.ts"));
const {openChatYiyuMentalState} = loadTs(path.join(charactersRoot, "yiyu/profile.ts"));
const {buildYuqiuScenePrompt} = loadTs(path.join(charactersRoot, "yuqiu/prompt.ts"));

test("recognizes multiple player intents without deciding story state", () => {
  const intents = classifyDormConvenienceIntents("我看到报告了，对不起。你不想说就不用解释，也别怪伊语。");
  assert.ok(intents.includes("mention_report"));
  assert.ok(intents.includes("honest_apology"));
  assert.ok(intents.includes("respect_boundary"));
  assert.equal(intents.includes("continue_pressing"), false);
  const plan = planDormConvenienceCharacterReply({speaker: "余秋", beat: "report_confronted", playerText: "报告到底写了什么？你必须说清楚。"});
  assert.ok(plan.intents.includes("continue_pressing"));
  assert.equal(plan.poseKey, "yuqiu.hurt_guarded");
  assert.match(plan.fallbackDialogue, /先上去/);
  assert.equal(Object.hasOwn(plan, "nextNode"), false);
  assert.equal(Object.hasOwn(plan, "relationshipDelta"), false);
});

test("covers concealment, concern, over-reassurance, blame and snack choices", () => {
  const cases = [
    ["没什么，只是太晚有点累。", "conceal_normally"],
    ["你今晚还好吗？我们有点担心。", "gentle_concern"],
    ["我们真的什么都没看，绝对没动，千万别误会。", "over_reassure"],
    ["不是我，是伊语先发现的，你问她。", "blame_yiyu"],
    ["太晚了，我不吃了，直接回家吧。", "decline_snack"],
    ["我不饿，不过可以陪你进去买点东西。", "accompany_inside"],
    ["我们别替她下结论，等她自己愿意说。", "reflect_without_concluding"]
  ];
  for (const [input, expected] of cases) assert.ok(classifyDormConvenienceIntents(input).includes(expected), `${input} -> ${expected}`);
});

test("pose keys map onto the existing YiyuEmotion-compatible vocabulary", () => {
  const allowed = new Set(["calm", "warm", "tired", "worried", "guarded", "irritated", "sad", "masked"]);
  for (const emotion of Object.values(dormConveniencePoseEmotion)) assert.ok(allowed.has(emotion));
  assert.equal(planDormConvenienceCharacterReply({speaker: "伊语", beat: "notice_tension", playerText: "真的什么都没看。"}).poseKey, "yiyu.awkward_avoidance");
  assert.equal(planDormConvenienceCharacterReply({speaker: "伊语", beat: "farewell", playerText: "走吧。"}).poseKey, "yiyu.relieved_tease");
  assert.equal(planDormConvenienceCharacterReply({speaker: "伊语", beat: "store_reflection", playerText: "等她自己愿意说。"}).poseKey, "yiyu.warm_relaxed");
});

test("prompt contracts keep Yuqiu private facts sealed and ordinary scenes non-sexualized", () => {
  const plan = planDormConvenienceCharacterReply({speaker: "余秋", beat: "report_confronted", playerText: "是报告。对不起，你不想说就不用说。"});
  const contract = buildDormConveniencePromptContract(plan);
  assert.match(contract, /身份、诊断、身体经历、就医原因/);
  assert.match(contract, /不得主动色情化/);
  assert.match(buildYuqiuScenePrompt("report_confronted", "报告是什么？"), /现在不想说/);
  assert.equal(contract.includes("relationshipDelta"), false);
});

test("Yiyu story prompt receives the compact 00-3/00-4 layer only in those scenes", () => {
  const base = {
    mode: "story_scene", sceneTitle: "宿舍楼下", sceneGoal: "归还盒子", location: "女生宿舍楼下", time: "接近午夜",
    knownFacts: ["盒子始终关闭"], mentalState: openChatYiyuMentalState,
    recentDialogue: [{speaker: "韩悠米", text: "是我不该说破。对不起。"}]
  };
  const scenePrompt = buildYiyuSystemPrompt({...base, sceneId: "00-3-dorm"});
  assert.match(scenePrompt, /00-3\/00-4 人物场景简报/);
  assert.match(scenePrompt, /yiyu\.guilty_apology/);
  const ordinaryPrompt = buildYiyuSystemPrompt({...base, sceneId: "00-2"});
  assert.equal(ordinaryPrompt.includes("00-3/00-4 人物场景简报"), false);
});

