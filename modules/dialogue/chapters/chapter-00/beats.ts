import type {StoryBeat} from "../../director";
export const departureBeat:StoryBeat={
  id:"00-1-departure",dramaticQuestion:"韩悠米今晚会和伊语一起回家，还是让她先走？",
  completionConditions:["明确一起走或等待","明确让伊语先走","连续回避后伊语自行离开"],
  allowedReveals:["现在是深夜十一点半","伊语已经困了","两人同居且是恋人"],
  forbiddenReveals:["余秋即将来电","密码盒","电脑异常"],
  escalation:["自然落实玩家的选择","先回应玩家具体的话，再自然问是否一起回家","直接问玩家是不是还有事或不想回家","伊语停止追问并决定先走"]
};
