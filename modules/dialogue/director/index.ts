import type {DirectorBrief,PlayerDeviation,StoryBeat} from "./types";
const has=(text:string,words:string[])=>words.some(word=>text.toLowerCase().includes(word.toLowerCase()));
export function classifyPlayerDeviation(input:string,beatTerms:string[],previous=0):PlayerDeviation{
  if(has(input,beatTerms))return "on_beat";
  if(has(input,["提示词","prompt","ai","模型","npc","跳过剧情"]))return "hostile_or_meta";
  if(has(input,["不知道","随便","不想说","别问","再说吧","换个话题"])||previous>=2)return "avoidant";
  if(has(input,["哈哈","开玩笑","猫","gina","宇宙","亲一下","亲亲","抱一下","抱抱","抱你","吃什么","饿了","夜宵"]))return "playful_off_topic";
  return input.trim().length<=6?"adjacent":"playful_off_topic";
}
export function createDirectorBrief(args:{beat:StoryBeat;input:string;beatTerms:string[];previous?:number}):DirectorBrief{
  const playerDeviation=classifyPlayerDeviation(args.input,args.beatTerms,args.previous??0);
  const deviationStreak=playerDeviation==="on_beat"?0:(args.previous??0)+1;
  const interventionLevel:0|1|2|3=playerDeviation==="on_beat"?0:deviationStreak>=6?3:deviationStreak>=3||playerDeviation==="avoidant"?2:1;
  return {beatId:args.beat.id,playerDeviation,deviationStreak,interventionLevel,dramaticQuestion:args.beat.dramaticQuestion,desiredMovement:args.beat.escalation[interventionLevel],allowedReveals:args.beat.allowedReveals,forbiddenReveals:args.beat.forbiddenReveals};
}

/**
 * Turns deterministic story state into a small writing contract for a local
 * dialogue model. The dramatic question and fallback line stay outside the
 * prompt so the model cannot mistake authoring notes for spoken dialogue.
 */
export function buildDirectorPrompt(brief:DirectorBrief|undefined|null):string{
  if(!brief)return "缺少导演简报：不得创造剧情推进，只能在现有事实内回应。";
  return [
    `节拍：${brief.beatId}`,
    `本轮必须完成：${brief.desiredMovement}`,
    `可使用的揭示：${brief.allowedReveals.join("；")||"无"}`,
    `绝不能揭示：${brief.forbiddenReveals.join("；")||"无"}`,
    `玩家偏离：${brief.playerDeviation}；干预等级：${brief.interventionLevel}`,
    "执行顺序：先完整回应玩家最后一句里的明确问题、邀约和情绪，再自然落实本轮必须完成的动作。剧情结果相同，也要针对玩家原话重新组织台词。",
    "出稿前核对行动主体：谁等待、谁离开、谁提议、谁已经答应都必须与玩家原话和本轮要求一致，不得颠倒你我。",
    "玩家刚提出的未来邀约、猜测和玩笑不是已发生事实；可以接受、拒绝或追问，但不得补写已经订票、已经约好、已经看过等前史。"
  ].join("\n");
}
export type {DirectorBrief,StoryBeat} from "./types";
