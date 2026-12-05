import type { YiyuEmotion } from "./yiyu/types";

export type NextDayBeat =
  | "morning_affection"
  | "intimacy_confirmation"
  | "getting_ready"
  | "street_walk"
  | "coser_resemblance"
  | "return_to_date"
  | "date_topic_first_attraction"
  | "date_topic_home_detail"
  | "date_topic_care_and_independence"
  | "date_topic_one_happy_thing"
  | "date_topic_small_future_promise"
  | "convention_invitation";

export type NextDayIntent =
  | "morning_greeting"
  | "sleep_concern"
  | "ordinary_affection"
  | "explicit_adult_invitation"
  | "consent_confirmed"
  | "hesitate_or_decline_intimacy"
  | "no_touch_or_unwell"
  | "mention_yuqiu"
  | "coser_seems_like_yuqiu"
  | "coser_seems_different"
  | "identity_uncertain"
  | "attempt_follow_or_identify"
  | "invent_shared_memory"
  | "discuss_home_detail"
  | "discuss_care_boundary"
  | "choose_date_activity"
  | "agree_convention"
  | "entrance_only"
  | "decline_convention"
  | "crowd_discomfort";

export type NextDayPoseKey =
  | "yiyu.morning_sleepy_warm"
  | "yiyu.morning_affectionate"
  | "yiyu.morning_consent_check"
  | "yiyu.morning_respectful_release"
  | "yiyu.date_observant"
  | "yiyu.date_surprised_uncertain"
  | "yiyu.date_thoughtful_release"
  | "yiyu.date_candid"
  | "yiyu.date_playful_pout"
  | "yiyu.date_excited_invite"
  | "yiyu.date_concerned";

export type NextDayCharacterPlan = {
  beat: NextDayBeat;
  intents: NextDayIntent[];
  emotion: YiyuEmotion;
  poseKey: NextDayPoseKey;
  sceneBrief: string;
  responseOrder: string[];
  allowedFacts: string[];
  forbiddenFacts: string[];
  fallbackDialogue: string;
};

export const nextDayPoseEmotion: Record<NextDayPoseKey, YiyuEmotion> = {
  "yiyu.morning_sleepy_warm": "warm",
  "yiyu.morning_affectionate": "warm",
  "yiyu.morning_consent_check": "guarded",
  "yiyu.morning_respectful_release": "calm",
  "yiyu.date_observant": "calm",
  "yiyu.date_surprised_uncertain": "worried",
  "yiyu.date_thoughtful_release": "calm",
  "yiyu.date_candid": "warm",
  "yiyu.date_playful_pout": "masked",
  "yiyu.date_excited_invite": "warm",
  "yiyu.date_concerned": "worried"
};

const has = (text: string, pattern: RegExp) => pattern.test(text);

export function classifyNextDayIntents(input: string): NextDayIntent[] {
  const intents: NextDayIntent[] = [];
  const explicitAdult = has(input, /做爱|性爱|发生性关系|上床|来一次|想要你|进入你|插入|口交/);
  if (has(input, /早安|早上好|醒了/)) intents.push("morning_greeting");
  if (has(input, /睡得好吗|睡得怎么样|昨晚睡|休息好|累不累/)) intents.push("sleep_concern");
  if (!explicitAdult && has(input, /抱一下|抱抱|亲一下|亲亲|吻我|陪我躺|再躺一会|靠近一点/)) intents.push("ordinary_affection");
  if (explicitAdult) intents.push("explicit_adult_invitation");
  if (explicitAdult && has(input, /我是认真的|你也愿意|双方愿意|慢慢来|我愿意/)) intents.push("consent_confirmed");
  if (has(input, /算了|还是不要|不想了|以后再说|先抱抱|先洗漱|有点冲动|停一下|我拒绝/)) intents.push("hesitate_or_decline_intimacy");
  if (has(input, /别碰我|不想被碰|不舒服|身体不适|头晕|难受|需要休息/)) intents.push("no_touch_or_unwell");
  if (has(input, /余秋|报告|医院/)) intents.push("mention_yuqiu");
  if (has(input, /很像|像余秋|就是她|身形.*像|侧脸.*像/)) intents.push("coser_seems_like_yuqiu");
  if (has(input, /不像|认错|不是她|完全不同/)) intents.push("coser_seems_different");
  if (has(input, /不确定|看不清|别盯|无法确认|隔着玻璃|先别猜/)) intents.push("identity_uncertain");
  if (has(input, /跟踪|追上去|拍下来|偷拍|冲出去|拦住|大声喊|叫她名字/)) intents.push("attempt_follow_or_identify");
  if (has(input, /你第一次喜欢我|什么时候喜欢|我们以前|记得那次|共同回忆/)) intents.push("invent_shared_memory");
  if (has(input, /厨房|灯亮|餐桌|画稿|住在一起|家里|生活习惯/)) intents.push("discuss_home_detail");
  if (has(input, /照顾|陪我|猜心情|边界|独立|需要你|也需要被照顾/)) intents.push("discuss_care_boundary");
  if (has(input, /散步|逛店|拍照|回家|今天下午|开心的事|想做/)) intents.push("choose_date_activity");
  if (has(input, /好啊|一起去|吃完就去|陪你逛|我也想看/)) intents.push("agree_convention");
  if (has(input, /陪你到入口|入口再决定|先去看看|送你到入口/)) intents.push("entrance_only");
  if (has(input, /不想进|不逛|不去漫展|你自己去|直接回家/)) intents.push("decline_convention");
  if (has(input, /人太多|拥挤|不喜欢人多|走慢一点|喘不过气/)) intents.push("crowd_discomfort");
  return [...new Set(intents)];
}

const poseFor = (beat: NextDayBeat, intents: NextDayIntent[]): NextDayPoseKey => {
  if (intents.includes("no_touch_or_unwell")) return beat === "convention_invitation" ? "yiyu.date_concerned" : "yiyu.morning_respectful_release";
  if (intents.includes("hesitate_or_decline_intimacy")) return "yiyu.morning_respectful_release";
  if (beat === "intimacy_confirmation") return "yiyu.morning_consent_check";
  if (beat === "morning_affection") return intents.includes("ordinary_affection") ? "yiyu.morning_affectionate" : "yiyu.morning_sleepy_warm";
  if (beat === "coser_resemblance") return "yiyu.date_surprised_uncertain";
  if (beat === "return_to_date") return "yiyu.date_thoughtful_release";
  if (beat === "convention_invitation") {
    if (intents.includes("decline_convention") || intents.includes("entrance_only")) return "yiyu.date_playful_pout";
    return "yiyu.date_excited_invite";
  }
  if (beat.startsWith("date_topic_")) return "yiyu.date_candid";
  return "yiyu.date_observant";
};

export function planNextDayYiyuReply(args: {beat: NextDayBeat; playerText: string}): NextDayCharacterPlan {
  const intents = classifyNextDayIntents(args.playerText);
  const poseKey = poseFor(args.beat, intents);
  const responseOrder = ["先具体回应韩悠米最后一句中的全部问题、关心、拒绝或不适"];
  if (intents.includes("no_touch_or_unwell")) responseOrder.push("立即停止触碰或邀约并关心身体状态；不撒娇施压");
  if (intents.includes("explicit_adult_invitation")) responseOrder.push("只表达伊语自己的明确意愿；尚未得到双方明确同意时不得把亲密行为写成已经发生");
  if (intents.includes("hesitate_or_decline_intimacy")) responseOrder.push("把改变主意当作真实决定，自然回到普通晨间，不惩罚、不反复确认");
  if (intents.includes("attempt_follow_or_identify")) responseOrder.push("指出视角与距离不足以确认，不补写拍摄、跟踪、拦人或对方回应");
  if (intents.includes("mention_yuqiu")) responseOrder.push("只承认已有担心；不从报告、cosplay、身材或同行者推断余秋身份与关系");
  if (intents.includes("decline_convention") || intents.includes("entrance_only")) responseOrder.push("伊语可以说自己很想去，但尊重不入场；陪到入口不等于已经买票或同意进场");
  responseOrder.push("再自然落实导演已经确定的表达目标；模型不得决定转场、记录或节点");

  let fallbackDialogue = "今天先不聊进度。我们慢一点，看看你真正想做什么。";
  if (args.beat === "morning_affection") {
    fallbackDialogue = intents.includes("no_touch_or_unwell")
      ? "好，我不碰你。你先躺着，哪里不舒服就告诉我。"
      : intents.includes("ordinary_affection")
        ? "早安。那就再抱一会儿，咖啡晚点也没关系。"
        : "早安。昨晚回来得晚，今天慢一点也没关系。";
  } else if (args.beat === "intimacy_confirmation") {
    fallbackDialogue = intents.includes("hesitate_or_decline_intimacy") || intents.includes("no_touch_or_unwell")
      ? "好，那就不继续。先抱一会儿也行，你不用解释。"
      : "我是愿意的。不过你也要确定是现在真的想要，不是刚醒时的一时冲动。";
  } else if (args.beat === "coser_resemblance" || args.beat === "return_to_date") {
    fallbackDialogue = intents.includes("attempt_follow_or_identify")
      ? "先别追。隔着玻璃连人都看不清，认错了只会让别人难堪。"
      : "侧脸确实有一点像，可我们看不清。先别把猜测当成答案，今天还是好好约会吧。";
  } else if (args.beat === "date_topic_first_attraction") {
    fallbackDialogue = "我不替你答。你说你真正记得的就好，记不清也可以直说。";
  } else if (args.beat === "date_topic_home_detail") {
    fallbackDialogue = "我喜欢回家看见厨房那盏灯亮着。至于餐桌上的画稿——我们两个都得改。";
  } else if (args.beat === "date_topic_care_and_independence") {
    fallbackDialogue = "想陪我的时候可以直接问。我也会练习把需要说出来，不让你每次都猜。";
  } else if (args.beat === "date_topic_one_happy_thing") {
    fallbackDialogue = "这个听起来不错。今天是约会，你想做的事也要算进去。";
  } else if (args.beat === "date_topic_small_future_promise") {
    fallbackDialogue = "那就约好，忙完也给我们自己留半天。先从下一次做得到的开始。";
  } else if (args.beat === "convention_invitation") {
    fallbackDialogue = intents.includes("no_touch_or_unwell")
      ? "那先不去。你哪里不舒服？我们找个安静的地方坐一会儿。"
      : intents.includes("decline_convention")
        ? "好吧，你不想进去我不拉你。可我真的想看一眼，陪我走到入口，好不好？"
        : intents.includes("entrance_only")
          ? "好，先走到入口再决定。你没答应进场，我记得。"
          : "那吃完就去。我一路看他们的衣服，真的越看越想逛。";
  }

  return {
    beat: args.beat,
    intents,
    emotion: nextDayPoseEmotion[poseKey],
    poseKey,
    sceneBrief: "伊语在清晨自然亲密但尊重任何拒绝；下午会因相似身影短暂惊讶，随后主动放下无法证实的余秋猜测，回到有具体内容的恋人约会，最后坦率又带一点撒娇地提出漫展邀约。",
    responseOrder,
    allowedFacts: [
      "韩悠米与伊语均为成年人、稳定交往并共同居住在校外 loft",
      "窗外露西 coser 只是在侧脸、动作或轮廓上让人想起余秋，但隔着玻璃无法确认",
      "伊语本来就对服装、假发、道具和角色设计如何落到现实感兴趣",
      "玩家实际说出的生活细节、边界与共同记忆才可作为两人往事"
    ],
    forbiddenFacts: [
      "替韩悠米编造喜欢伊语的具体时刻、共同经历、承诺或调查行为",
      "确认或否认露西 coser 是余秋，或从 cosplay、身材、同行者推断报告含义、性别身份和关系",
      "把普通拥抱、亲吻、撒娇或同床醒来自动升级为性邀约",
      "把犹豫或拒绝写成欲拒还迎，或用关系惩罚、撒娇压力推翻拒绝",
      "由模型决定亲密支线、出门、进入餐厅、话题计数、是否入场、关系数值或节点跳转"
    ],
    fallbackDialogue
  };
}

export function buildNextDayPromptContract(plan: NextDayCharacterPlan): string {
  return [
    `【00-5/00-7 人物场景简报】${plan.sceneBrief}`,
    `语义节拍：${plan.beat}`,
    `本轮识别：${plan.intents.join("、") || "无特殊语义，只自然回应"}`,
    `允许事实：${plan.allowedFacts.join("；")}`,
    `禁止事实：${plan.forbiddenFacts.join("；")}`,
    `回应顺序：${plan.responseOrder.join(" → ")}`,
    `表演标记：emotion=${plan.emotion}；poseKey=${plan.poseKey}。poseKey 只供剧情/UI 选立绘。`,
    "台词保持自然、具体、简短。普通剧情不得主动色情化；明确成人邀约也必须先确认伊语自己的意愿，任何拒绝都立即生效。亲密演出最多承接到非直观转场，不描述性交可视细节。"
  ].join("\n");
}
