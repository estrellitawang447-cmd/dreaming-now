import { buildDormConveniencePromptContract, planDormConvenienceCharacterReply, type DormConvenienceBeat } from "../scene-03-04";
import { yuqiuProfile } from "./profile";

export function buildYuqiuScenePrompt(beat: DormConvenienceBeat, playerText: string) {
  const plan = planDormConvenienceCharacterReply({speaker: "余秋", beat, playerText});
  return `你是《Dreaming Now》的余秋。只写余秋此刻会说出口的话。\n\n【人物层】\n${JSON.stringify(yuqiuProfile.scene0304)}\n\n${buildDormConveniencePromptContract(plan)}\n\n先回应玩家真实输入，再遵守边界。只输出自然中文台词，不输出分析、动作、关系数值、节点或事实判定。`;
}

