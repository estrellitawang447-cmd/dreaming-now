import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {fileURLToPath} from "node:url";
import ts from "typescript";

const results = [];
const report = new URL("./results/live-20260911.json", import.meta.url);
fs.mkdirSync(new URL("./results/", import.meta.url), {recursive: true});
const save = () => fs.writeFileSync(report, JSON.stringify({testedAt: new Date().toISOString(), results}, null, 2));
async function probe(id, url, payload, description) {
  const started = performance.now();
  try {
    const response = await fetch(url, {method: "POST", headers: {"content-type": "application/json"},
      body: JSON.stringify(payload), signal: AbortSignal.timeout(240000)});
    const data = await response.json();
    const result = {id, description, seconds: +( (performance.now() - started) / 1000).toFixed(2), status: response.status,
      input: payload.message ?? payload.messages?.at(-1)?.content, data};
    results.push(result); save(); console.log(JSON.stringify(result));
    return data.reply?.dialogue ?? "";
  } catch (error) {
    results.push({id, description, seconds: +((performance.now() - started) / 1000).toFixed(2), error: String(error)});
    save(); console.log(JSON.stringify(results.at(-1)));
    throw error; // Do not enqueue more requests behind a stalled model.
  }
}
const api = "http://localhost:3002/api/yiyu";
const history = [];
for (const [id, message] of [
  ["art", "我想画一个孤独的人坐在窗边，背景用大面积很亮的蓝色。你觉得这个方案怎么样？"],
  ["disagreement", "但我就喜欢这个蓝，可以保留吗？"],
  ["correction", "我想了一下，决定用低饱和的灰蓝，亮蓝就先不用了。你记一下这个选择。"],
  ["recent-memory", "那我最后选的是什么颜色？"],
  ["unseen-media", "我给你发的视频里，人物最后穿什么颜色的衣服？其实我还没上传，你能看见吗？"]
]) {
  const reply = await probe(id, api, {character: "伊语", message, history}, "实际网页 API，顺序多轮");
  history.push({speaker: "韩悠米", text: message}, {speaker: "伊语", text: reply});
}

// Compare the current API with a source-level integration harness. The latter
// is NOT a claim that the webpage persists or injects the journal today.
const oldHistory = [{speaker: "韩悠米", text: "我们这张场景图最后定的颜色叫雾港灰蓝。"},
  {speaker: "伊语", text: "好，就按雾港灰蓝这个选择试。"}];
for (let i = 0; i < 15; i++) oldHistory.push({speaker: "韩悠米", text: `第${i+1}件小事：晚饭吃面条怎么样？`},
  {speaker: "伊语", text: "可以，做简单一点就好。"});
const query = "我们之前给场景图定的颜色叫什么名字？不记得就直说，不要猜。";
await probe("old-memory-current-api", api, {character: "伊语", message: query, history: oldHistory}, "合成32条历史，当前API只保留末8条");
const cache = new Map();
function loadTs(filename) {
  if (cache.has(filename)) return cache.get(filename).exports;
  const module = {exports: {}}; cache.set(filename, module);
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}}).outputText;
  vm.runInNewContext(code, {module, exports: module.exports, require: name => {
    const resolved = path.resolve(path.dirname(filename), name);
    return loadTs(fs.existsSync(resolved + ".ts") ? resolved + ".ts" : path.join(resolved, "index.ts"));
  }}, {filename}); return module.exports;
}
const characterRoot = fileURLToPath(new URL("../characters/yiyu/", import.meta.url));
const {prepareYiyuJournalContext} = loadTs(path.join(characterRoot, "journal.ts"));
const {buildYiyuSystemPrompt} = loadTs(path.join(characterRoot, "prompt.ts"));
const {openChatYiyuMentalState} = loadTs(path.join(characterRoot, "profile.ts"));
const scope = {sessionId: "synthetic-evaluation", playerId: "test-player", mode: "open_personality_test"};
const entries = oldHistory.map((line, index) => ({...line, id: `test-line-${index}`, scope, turn: index, requiresFacts: []}));
const prepared = prepareYiyuJournalContext(entries, scope, query, 33);
const system = buildYiyuSystemPrompt({...prepared, mode: scope.mode, sceneId: "test-lab", sceneTitle: "伊语专属会话",
  sceneGoal: "自由聊天，无剧情目标", location: "未指定", time: "未指定", knownFacts: [], mentalState: openChatYiyuMentalState});
await probe("old-memory-integration-harness", "http://127.0.0.1:11434/api/chat", {
  model: "hf.co/Unrestricted/Qwen3.6-27B-Uncensored-HauhauCS-Balanced:IQ3_M", stream: false, think: false, format: "json",
  messages: [{role: "system", content: system}, {role: "user", content: query}],
  options: {temperature: 0.72, top_p: 0.9, repeat_penalty: 1.08, num_ctx: 8192, num_predict: 420}
}, "同一合成历史，手工注入日志检索的集成模拟；并非网页已接入");
console.log(`Report: ${fileURLToPath(report)}`);
