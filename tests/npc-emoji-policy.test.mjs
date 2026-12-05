import assert from "node:assert/strict";
import fs from "node:fs";

const policy=fs.readFileSync(new URL("../modules/dialogue/characters/emoji-policy.ts",import.meta.url),"utf8");
const yiyuPrompt=fs.readFileSync(new URL("../modules/dialogue/characters/yiyu/prompt.ts",import.meta.url),"utf8");
const gaoyangPrompt=fs.readFileSync(new URL("../modules/dialogue/characters/gaoyang/prompt.ts",import.meta.url),"utf8");

assert.match(policy,/情绪非常饱满/);
assert.match(policy,/单轮最多 1 个/);
assert.match(policy,/最近两轮 NPC 已经使用过 emoji/);
assert.match(policy,/普通问答、工作讨论、信息说明/);
assert.match(policy,/Emoji 只能出现在 dialogue 中/);
assert.match(yiyuPrompt,/\$\{npcEmojiPolicy\}/);
assert.match(gaoyangPrompt,/\$\{npcEmojiPolicy\}/);

console.log("npc emoji policy regression tests passed");
