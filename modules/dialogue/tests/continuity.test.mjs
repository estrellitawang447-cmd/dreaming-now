import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {fileURLToPath} from "node:url";
import ts from "typescript";
import test from "node:test";

// Load the existing extensionless TS module graph without producing build files.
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
const root = fileURLToPath(new URL("../characters/yiyu/", import.meta.url));
const {createYiyuContinuity, rememberYiyuEvidence, recallYiyuEvidence, setYiyuAffect, buildYiyuContinuityPrompt} = loadTs(path.join(root, "continuity.ts"));
const {buildYiyuSystemPrompt, parseYiyuReply} = loadTs(path.join(root, "prompt.ts"));
const {openChatYiyuMentalState} = loadTs(path.join(root, "profile.ts"));
const {prepareYiyuJournalContext} = loadTs(path.join(root, "journal.ts"));
const gaoyangRoot = fileURLToPath(new URL("../characters/gaoyang/", import.meta.url));
const {buildGaoyangSystemPrompt} = loadTs(path.join(gaoyangRoot, "prompt.ts"));
const {openChatGaoyangMentalState} = loadTs(path.join(gaoyangRoot, "profile.ts"));
const scope = {sessionId: "save-a", playerId: "player-a", mode: "open_personality_test"};
const evidence = (extra = {}) => ({id: "line-1", topic: "player.preference.blue", text: "我喜欢低饱和的蓝色。",
  kind: "player_statement", sourceId: "message:1", turn: 1, requiresFacts: [], ...extra});
const remember = (state, record) => rememberYiyuEvidence(state, scope, record);

test("local journal preparation combines recent turns and sourced older dialogue", () => {
  const entries = [{id: "old-blue", scope, speaker: "韩悠米", text: "我喜欢低饱和蓝色。", turn: 1, requiresFacts: []}];
  for (let turn = 2; turn <= 32; turn++) entries.push({id: `chat-${turn}`, scope,
    speaker: turn % 2 ? "韩悠米" : "伊语", text: "今天晚饭吃什么？", turn, requiresFacts: []});
  entries.push({id: "other", scope: {...scope, playerId: "other"}, speaker: "韩悠米", text: "我讨厌蓝色", turn: 3, requiresFacts: []});
  const before = JSON.stringify(entries);
  const prepared = prepareYiyuJournalContext(entries, scope, "你记得我喜欢什么蓝色？", 33);
  assert.equal(prepared.recentDialogue.length, 12);
  assert.equal(prepared.continuity.state.memories[0].sourceId, "old-blue");
  assert.equal(prepared.continuity.state.memories.some(m => m.id === "other"), false);
  assert.equal(JSON.stringify(entries), before);
  assert.equal(prepareYiyuJournalContext([], scope, "重新开始", 1).continuity.state.memories.length, 0);
});

test("recalls an early preference after 30 turns and a JSON save round trip", () => {
  const original = createYiyuContinuity(scope);
  const state = remember(original, evidence());
  assert.equal(original.memories.length, 0);
  const restored = JSON.parse(JSON.stringify(state));
  const recalled = recallYiyuEvidence(restored, scope, "你记得我喜欢什么蓝色吗", 31);
  assert.equal(recalled[0].sourceId, "message:1");
  assert.equal(recallYiyuEvidence(restored, scope, "晚饭吃面条", 31).length, 0);
  assert.equal(recallYiyuEvidence(restored, scope, "蓝色", 0).length, 0);
});

test("a correction replaces only the matching evidence slot; stale writes cannot revert it", () => {
  let state = remember(createYiyuContinuity(scope), evidence());
  state = remember(state, evidence({id: "opinion-2", kind: "interpretation", text: "伊语猜测他偏好安静的画面。", turn: 2}));
  state = remember(state, evidence({id: "line-3", sourceId: "message:3", text: "我现在更喜欢亮一点的蓝色。", turn: 3}));
  state = remember(state, evidence());
  assert.equal(state.memories.length, 2);
  assert.equal(state.memories.find(m => m.kind === "player_statement").turn, 3);
  assert.equal(state.memories.some(m => m.text === "我喜欢低饱和的蓝色。"), false);
});

test("memory and affect cannot cross players, saves, modes or unrevealed facts", () => {
  let state = remember(createYiyuContinuity(scope), evidence({requiresFacts: ["report-seen"]}));
  state = setYiyuAffect(state, scope, {emotion: "worried", cause: "报告引起的担心", sourceId: "event:report", turn: 2, requiresFacts: ["report-seen"]});
  for (const other of [{...scope, playerId: "other"}, {...scope, sessionId: "save-b"}, {...scope, mode: "story_scene"}]) {
    assert.throws(() => recallYiyuEvidence(state, other, "蓝色", 4), /SCOPE_MISMATCH/);
  }
  const input = {state, scope, turn: 4, unlockedFacts: []};
  const hidden = buildYiyuContinuityPrompt(input, "蓝色");
  assert.equal(hidden.includes("报告引起的担心"), false);
  assert.equal(hidden.includes("我喜欢低饱和"), false);
  assert.equal(buildYiyuContinuityPrompt({...input, unlockedFacts: ["report-seen"]}, "蓝色").includes("报告引起的担心"), true);
});

test("affect survives unrelated discussion and resolves only explicitly", () => {
  let state = setYiyuAffect(createYiyuContinuity(scope), scope, {emotion: "irritated", cause: "约定被取消，还没谈清楚", sourceId: "event:2", turn: 2, requiresFacts: []});
  const before = JSON.stringify(state);
  const prompt = buildYiyuContinuityPrompt({state, scope, turn: 20, unlockedFacts: []}, "晚饭吃什么");
  assert.ok(prompt.includes("约定被取消"));
  assert.equal(JSON.stringify(state), before);
  state = setYiyuAffect(state, scope, null);
  assert.equal(state.affect, null);
});

test("source-less records and identity collisions are rejected; retrieval is bounded", () => {
  let state = createYiyuContinuity(scope);
  assert.throws(() => remember(state, evidence({sourceId: ""})), /INVALID_MEMORY/);
  assert.throws(() => remember(state, evidence({turn: -1})), /INVALID_MEMORY/);
  state = remember(state, evidence());
  assert.throws(() => remember(state, evidence({topic: "different"})), /ID_CONFLICT/);
  for (let i = 2; i < 140; i++) state = remember(state, evidence({id: `line-${i}`, topic: `blue.${i}`, turn: i}));
  assert.equal(state.memories.length, 128);
  assert.equal(recallYiyuEvidence(state, scope, "蓝色", 140).length, 4);
});

test("current caller remains compatible and supplied memory reaches the system prompt", () => {
  const context = {mode: scope.mode, sceneId: "lab", sceneTitle: "lab", sceneGoal: "闲聊", location: "未指定", time: "未指定", knownFacts: [], mentalState: openChatYiyuMentalState,
    recentDialogue: [{speaker: "韩悠米", text: "蓝色要怎么改？"}]};
  assert.ok(buildYiyuSystemPrompt(context).includes("未提供持久记忆"));
  const continuity = {state: remember(createYiyuContinuity(scope), evidence()), scope, turn: 10, unlockedFacts: []};
  assert.ok(buildYiyuSystemPrompt({...context, continuity}).includes("message:1"));
  assert.throws(() => buildYiyuSystemPrompt({...context, mode: "story_scene", continuity}), /MODE_MISMATCH/);
  const reply = {dialogue: "蓝色可以留着，先减小面积试试。", emotion: "warm", action: "点点头"};
  assert.equal(parseYiyuReply(JSON.stringify({dialogue: JSON.stringify(reply)})).dialogue, reply.dialogue);
  const repaired = parseYiyuReply('{"dialogue":"我确实有点累。（她揉了揉眼睛）不过我会等你。”,","emotion":"warm"}');
  assert.equal(repaired.dialogue, "我确实有点累。不过我会等你。");
  const smartQuoteLeak = parseYiyuReply('{"dialogue":"先抱我一下，好吗？”，“emotion”:“warm","action":"抬眼看你"}');
  assert.equal(smartQuoteLeak.dialogue, "先抱我一下，好吗？");
  assert.equal(smartQuoteLeak.emotion, "warm");
  const duplicateLeak = parseYiyuReply('{"dialogue":"我愿意。”，“那就过来吧。","emotion":"warm"}');
  assert.equal(duplicateLeak.dialogue, "我愿意。");
});

test("open-chat prompt stays bounded and emits a stream-friendly compact schema", () => {
  const recentDialogue = Array.from({length: 10}, (_, index) => ({
    speaker: index % 2 ? "伊语" : "韩悠米", text: `唯一轮次-${index}`
  }));
  const prompt = buildYiyuSystemPrompt({mode: scope.mode, sceneId: "lab", sceneTitle: "lab",
    sceneGoal: "自由聊天", location: "未指定", time: "未指定", knownFacts: [],
    mentalState: openChatYiyuMentalState, recentDialogue});
  const outputRules = prompt.slice(prompt.indexOf("【严格输出】"));
  assert.ok(prompt.length < 5200, `open-chat prompt grew to ${prompt.length} characters`);
  assert.equal(prompt.includes("唯一轮次-0"), false);
  assert.equal(prompt.includes("唯一轮次-2"), true);
  assert.match(outputRules, /\{"dialogue":/);
  assert.equal(outputRules.includes("relationshipDelta"), false);
  assert.equal(outputRules.includes("storyTrigger"), false);
  assert.equal(outputRules.includes('"action"'), false);
  assert.equal(prompt.includes("Gina"), false);
  assert.equal(prompt.includes("privateIntimacyWithHanYomi"), false);
  const relevantPrompt = buildYiyuSystemPrompt({mode: scope.mode, sceneId: "lab", sceneTitle: "lab",
    sceneGoal: "自由聊天", location: "未指定", time: "未指定", knownFacts: [],
    mentalState: openChatYiyuMentalState, recentDialogue: [{speaker: "韩悠米", text: "Gina 今天吃饭了吗？"}]});
  assert.match(relevantPrompt, /Gina/);
  const intimatePrompt = buildYiyuSystemPrompt({mode: scope.mode, sceneId: "lab", sceneTitle: "lab",
    sceneGoal: "自由聊天", location: "未指定", time: "未指定", knownFacts: [],
    mentalState: openChatYiyuMentalState, recentDialogue: [{speaker: "韩悠米", text: "我想跟你去天台做爱。"}]});
  assert.match(intimatePrompt, /privateIntimacyWithHanYomi/);
  assert.match(intimatePrompt, /惊讶、不安、好奇、心动、犹豫和欲望可以同时存在/);
  assert.match(intimatePrompt, /至少呈现两层反应/);
  assert.match(intimatePrompt, /未知条件一律用疑问或条件表达/);
  assert.match(intimatePrompt, /必须直接回应角色自己听见后的身体感受和态度/);
  const riskPrompt = buildYiyuSystemPrompt({mode: scope.mode, sceneId: "lab", sceneTitle: "lab",
    sceneGoal: "自由聊天", location: "未指定", time: "未指定", knownFacts: [],
    mentalState: openChatYiyuMentalState, recentDialogue: [{speaker: "韩悠米", text: "我能不带套吗？"}]});
  assert.match(riskPrompt, /privateIntimacyWithHanYomi/);
  assert.match(riskPrompt, /避孕、近期检查、停止条件/);
});

test("story prompt exposes a compact director contract without anchoring on fallback dialogue", () => {
  const prompt = buildYiyuSystemPrompt({
    mode: "story_scene", sceneId: "00-1", sceneTitle: "深夜工作室", sceneGoal: "确认是否一起回家",
    location: "工作室", time: "23:30", knownFacts: ["两人是成年恋人"], mentalState: openChatYiyuMentalState,
    recentDialogue: [{speaker: "韩悠米", text: "等我一下，明天要不要一起看电影？"}],
    directorInstruction: "固定兜底台词：这句绝对不能进入模型提示。",
    directorBrief: {
      beatId: "00-1-departure", playerDeviation: "on_beat", deviationStreak: 0, interventionLevel: 0,
      dramaticQuestion: "DRAMATIC_QUESTION_SECRET", desiredMovement: "先回答看电影的邀约，再说明会等待。",
      allowedReveals: ["两人同居"], forbiddenReveals: ["余秋即将来电"]
    }
  });
  assert.match(prompt, /本轮必须完成：先回答看电影的邀约，再说明会等待/);
  assert.match(prompt, /绝不能揭示：余秋即将来电/);
  assert.match(prompt, /先完整回应玩家最后一句/);
  assert.match(prompt, /未来邀约、猜测和玩笑不是已发生事实/);
  assert.equal(prompt.includes("这句绝对不能进入模型提示"), false);
  assert.equal(prompt.includes("DRAMATIC_QUESTION_SECRET"), false);
});

test("Gaoyang uses technical framing only for work and directly addresses adult invitations", () => {
  const base = {mode: "open_personality_test", sceneId: "lab", sceneTitle: "高扬专属会话",
    sceneGoal: "自由聊天", location: "未指定", time: "未指定", knownFacts: [],
    mentalState: openChatGaoyangMentalState};
  const intimate = buildGaoyangSystemPrompt({...base, recentDialogue: [
    {speaker: "韩悠米", text: "我想和你做爱。别拿工作和技术术语岔开。"}
  ]});
  assert.match(intimate, /adultConversation/);
  assert.match(intimate, /不要默认韩悠米是在开玩笑或试探/);
  assert.match(intimate, /亲密邀约要回答她自己的意愿或犹豫/);
  assert.equal(intimate.includes("problemSolving"), false);
  const companionship = buildGaoyangSystemPrompt({...base, recentDialogue: [
    {speaker: "韩悠米", text: "今天工作开会累坏了，陪我坐一会儿吧。"}
  ]});
  assert.equal(companionship.includes("problemSolving"), false);
  assert.equal(companionship.includes("像人一样面对未知"), false);
  const ambiguous = buildGaoyangSystemPrompt({...base, recentDialogue: [
    {speaker: "韩悠米", text: "我想和你更亲近一点，你怎么想？"}
  ]});
  assert.match(ambiguous, /不要自行推定为性邀约/);
  assert.equal(ambiguous.includes("adultConversation"), false);
  const work = buildGaoyangSystemPrompt({...base, recentDialogue: [
    {speaker: "韩悠米", text: "这个项目的排期和需求冲突怎么解决？"}
  ]});
  assert.match(work, /problemSolving/);
  assert.equal(work.includes("adultConversation"), false);
});
