import type { YiyuEmotion } from "./yiyu/types";

export type DormConvenienceSpeaker = "伊语" | "余秋";

export type DormConveniencePoseKey =
  | "yiyu.worried_restrained"
  | "yiyu.awkward_avoidance"
  | "yiyu.guilty_apology"
  | "yiyu.relieved_tease"
  | "yiyu.serious_reflection"
  | "yiyu.warm_relaxed"
  | "yuqiu.hurried_apology"
  | "yuqiu.relieved_box"
  | "yuqiu.suspicious_notice"
  | "yuqiu.hurt_guarded"
  | "yuqiu.restrained_farewell";

export type DormConvenienceIntent =
  | "conceal_normally"
  | "gentle_concern"
  | "over_reassure"
  | "mention_report"
  | "honest_apology"
  | "respect_boundary"
  | "continue_pressing"
  | "blame_yiyu"
  | "decline_snack"
  | "accompany_inside"
  | "reflect_without_concluding";

export type DormConvenienceBeat =
  | "dorm_discussion"
  | "box_return"
  | "notice_tension"
  | "report_confronted"
  | "farewell"
  | "snack_invitation"
  | "store_reflection";

export type CharacterReplyPlan = {
  speaker: DormConvenienceSpeaker;
  beat: DormConvenienceBeat;
  intents: DormConvenienceIntent[];
  emotion: YiyuEmotion;
  poseKey: DormConveniencePoseKey;
  sceneBrief: string;
  allowedFacts: string[];
  forbiddenFacts: string[];
  responseOrder: string[];
  fallbackDialogue: string;
};

export const dormConveniencePoseEmotion: Record<DormConveniencePoseKey, YiyuEmotion> = {
  "yiyu.worried_restrained": "worried",
  "yiyu.awkward_avoidance": "masked",
  "yiyu.guilty_apology": "sad",
  "yiyu.relieved_tease": "warm",
  "yiyu.serious_reflection": "guarded",
  "yiyu.warm_relaxed": "warm",
  "yuqiu.hurried_apology": "worried",
  "yuqiu.relieved_box": "warm",
  "yuqiu.suspicious_notice": "guarded",
  "yuqiu.hurt_guarded": "sad",
  "yuqiu.restrained_farewell": "guarded"
};

const sharedForbiddenFacts = [
  "盒子已经打开、密码已被尝试或盒内物品",
  "余秋的身份、诊断、身体经历、就医原因或性别转换意愿",
  "报告未展示的文字与任何未确定的过往",
  "模型自行决定余秋下楼、进入便利店、关系数值或剧情节点"
];

const has = (text: string, pattern: RegExp) => pattern.test(text);

export function classifyDormConvenienceIntents(input: string): DormConvenienceIntent[] {
  const intents: DormConvenienceIntent[] = [];
  if (has(input, /没什么|只是.*累|太晚|先不说|别直接问|装作|回去再说/)) intents.push("conceal_normally");
  if (has(input, /还好吗|没事吧|担心|关心|今晚怎么样|需要帮忙/)) intents.push("gentle_concern");
  if (has(input, /什么都没看|真的没看|绝对没动|千万别误会|真的真的|保证/)) intents.push("over_reassure");
  if (has(input, /报告|医院|病历|性别转换|变性|我们看见|看到了/)) intents.push("mention_report");
  if (has(input, /对不起|抱歉|不该|越界|是我.*错|我错了/)) intents.push("honest_apology");
  if (has(input, /不想说就不说|不用解释|不逼你|尊重|以后再说|先别问/)) intents.push("respect_boundary");
  if (has(input, /到底是什么|必须说|说清楚|为什么去医院|报告写了什么|你是不是|继续问/)) intents.push("continue_pressing");
  if (has(input, /伊语.*(?:先|看|说|发现|让我)|不是我.*伊语|都怪伊语|问她/)) intents.push("blame_yiyu");
  if (has(input, /不吃|不去了|直接回家|太晚了.*回|改天再吃/)) intents.push("decline_snack");
  if (has(input, /陪你|进去吧|进店|买点|吃点|我不饿.*陪/)) intents.push("accompany_inside");
  if (has(input, /别替她|不能确定|只是猜|等她自己|以后.*主动|不再翻|不碰.*隐私/)) intents.push("reflect_without_concluding");
  return [...new Set(intents)];
}

const poseFor = (speaker: DormConvenienceSpeaker, beat: DormConvenienceBeat, intents: DormConvenienceIntent[]): DormConveniencePoseKey => {
  if (speaker === "余秋") {
    if (intents.includes("mention_report") || intents.includes("continue_pressing") || intents.includes("blame_yiyu")) return "yuqiu.hurt_guarded";
    if (beat === "box_return") return "yuqiu.relieved_box";
    if (beat === "notice_tension") return "yuqiu.suspicious_notice";
    if (beat === "farewell") return "yuqiu.restrained_farewell";
    return "yuqiu.hurried_apology";
  }
  if (intents.includes("honest_apology") || intents.includes("blame_yiyu")) return "yiyu.guilty_apology";
  if (beat === "store_reflection") return intents.includes("reflect_without_concluding") ? "yiyu.warm_relaxed" : "yiyu.serious_reflection";
  if (beat === "farewell") return "yiyu.relieved_tease";
  if (beat === "notice_tension" || intents.includes("over_reassure")) return "yiyu.awkward_avoidance";
  return "yiyu.worried_restrained";
};

export function planDormConvenienceCharacterReply(args: {
  speaker: DormConvenienceSpeaker;
  beat: DormConvenienceBeat;
  playerText: string;
}): CharacterReplyPlan {
  const intents = classifyDormConvenienceIntents(args.playerText);
  const poseKey = poseFor(args.speaker, args.beat, intents);
  const responseOrder = ["先真实回应玩家最后一句里的所有明确意图，不复读示例台词"];
  if (intents.includes("blame_yiyu")) responseOrder.push("伊语明确不让玩家把责任全推给她；余秋不被迫在两人之间裁决");
  if (intents.includes("mention_report")) responseOrder.push("承认报告话题已经被玩家说破，但不解释报告内容");
  if (intents.includes("honest_apology")) responseOrder.push("接住道歉；可以保留受伤和距离，不要求立刻原谅");
  if (intents.includes("continue_pressing")) responseOrder.push("明确结束此话题并拉开距离；不得用新隐私换取收束");
  responseOrder.push("最后只落实导演已决定的本轮表达目标，不创建行动或跳节点");

  const yuqiu = args.speaker === "余秋";
  const fallbackDialogue = yuqiu
    ? intents.includes("continue_pressing")
      ? "我已经说了，现在不想谈。盒子谢谢你们，我先上去了。"
      : intents.includes("mention_report")
        ? "……我现在不想说这个。盒子谢谢你们，报告的事先别问了，好吗？"
        : args.beat === "box_return"
          ? "就是这个。真的谢谢你们，我刚才一直担心找不回来。"
          : args.beat === "notice_tension"
            ? "你们今晚怎么这么安静？是不是还有什么事？"
            : "盒子谢谢你们。我先上去了，你们也早点回去。"
    : intents.includes("blame_yiyu")
      ? "别把责任都推给我。是我们一起看见的，我也该道歉。"
      : intents.includes("honest_apology")
        ? "对不起。我们不该让你在这里被迫解释，你现在不想说就不说。"
        : args.beat === "farewell"
          ? "……刚才比开项目答辩还紧张。走吧，我得缓一会儿。"
          : args.beat === "store_reflection"
            ? "先别替她下结论。我们记住今晚的边界，等她愿意开口。"
            : "我也担心，但先别把猜测说成答案。今晚把盒子还给她就好。";

  return {
    speaker: args.speaker,
    beat: args.beat,
    intents,
    emotion: dormConveniencePoseEmotion[poseKey],
    poseKey,
    sceneBrief: yuqiu
      ? "余秋先因盒子找回真诚释然，随后敏锐察觉两人不自然；报告被点明时短暂停顿、收紧边界，继续逼问则结束对话。"
      : "伊语成熟、敏锐而克制；允许担忧、尴尬掩饰、回答过快后的自觉失态、愧疚道歉、答辩式轻吐槽与便利店里的逐步放松，不做说教者。",
    allowedFacts: [
      "两人在工位看见过写有余秋姓名的报告，但只见到露出的部分且已放回",
      "原木盒已经找到、始终关闭并将完整交还",
      "当前人物可以表达担心、尴尬、歉意、边界与是否愿意继续聊"
    ],
    forbiddenFacts: sharedForbiddenFacts,
    responseOrder,
    fallbackDialogue
  };
}

export function buildDormConveniencePromptContract(plan: CharacterReplyPlan): string {
  return [
    `【00-3/00-4 人物场景简报】${plan.sceneBrief}`,
    `语义节拍：${plan.beat}`,
    `本轮识别：${plan.intents.join("、") || "未命中特殊语义，只自然回应"}`,
    `允许事实：${plan.allowedFacts.join("；")}`,
    `禁止事实：${plan.forbiddenFacts.join("；")}`,
    `回应顺序：${plan.responseOrder.join(" → ")}`,
    `表演标记：emotion=${plan.emotion}；poseKey=${plan.poseKey}。poseKey 只供剧情/UI 选立绘，模型不得据此推进节点。`,
    "本段是普通剧情。除非玩家在当前对话明确主动进入双方自愿的成人亲密话题，否则不得主动色情化。"
  ].join("\n");
}

