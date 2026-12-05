import { planDormConvenienceCharacterReply, type DormConvenienceBeat } from "../scene-03-04";

export function createYuqiuSceneFallbackReply(beat: DormConvenienceBeat, playerText: string) {
  return planDormConvenienceCharacterReply({speaker: "余秋", beat, playerText});
}

