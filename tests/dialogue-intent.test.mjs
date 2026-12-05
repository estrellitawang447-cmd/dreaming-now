import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source=fs.readFileSync(new URL("../modules/dialogue/chapters/chapter-00/intent.ts",import.meta.url),"utf8");
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const module={exports:{}};
vm.runInNewContext(compiled,{module,exports:module.exports});

const {classifyDepartureTopic,isExplicitDepartureAccept,isContextualDepartureAccept}=module.exports;

assert.equal(classifyDepartureTopic("好哦亲爱的，今天你的工作做完了吗？怎么样还顺利吗"),"work_inquiry");
assert.equal(classifyDepartureTopic("亲爱的，你今天累不累？"),"wellbeing_inquiry");
assert.equal(classifyDepartureTopic("抱抱我"),"explicit_affection");
assert.equal(classifyDepartureTopic("工作还顺利吗？"),"work_inquiry");
assert.equal(isExplicitDepartureAccept("好哦"),true);
assert.equal(isExplicitDepartureAccept("好可爱"),false);
assert.equal(isExplicitDepartureAccept("好哦亲爱的，今天你的工作做完了吗？怎么样还顺利吗"),false);
assert.equal(classifyDepartureTopic("好哦亲爱的你饿了吗，待会儿要不要吃烧烤"),"food");
assert.equal(isContextualDepartureAccept("好哦亲爱的你饿了吗，待会儿要不要吃烧烤"),true);
assert.equal(isContextualDepartureAccept("好哦亲爱的，但是我今晚不回去了"),false);
assert.equal(isContextualDepartureAccept("你饿了吗，待会儿要不要吃烧烤"),false);
assert.equal(isContextualDepartureAccept("好可爱呀"),false);
assert.equal(classifyDepartureTopic("我还没处理完这个文件，得等我一下，亲爱的你这么着急回去是想跟我亲热吗？"),"explicit_affection");
assert.equal(classifyDepartureTopic("好哦亲爱的，等我一下，对了你说你最近想看的那个电影叫什么来着，我们明天去看吧。"),"movie_plan");
assert.equal(classifyDepartureTopic("等我一下，对了你觉得这件事怎么样？"),"direct_question");

console.log("dialogue intent regression tests passed");
