import type { YiyuEmotion } from "../../characters/yiyu/types";
import type { NextDayPoseKey } from "../../characters/scene-05-07";
import type { DormConvenienceState } from "./scene-03-04";

export type NextDayScene = "loft" | "bathroom" | "street" | "steakhouse" | "venue_entrance";
export type NextDayBeat =
  | "reunion_bridge"
  | "morning_check_in"
  | "intimacy_confirmation"
  | "intimacy_transition"
  | "bathroom_transition"
  | "prepare_to_leave"
  | "street_walk"
  | "coser_impression"
  | "end_identity_debate"
  | "date_topics"
  | "convention_invitation"
  | "invitation_paused"
  | "walk_to_entrance"
  | "complete";
export type CoserImpression = "resembles_yuqiu" | "probably_mistaken" | "uncertain" | null;
export type ConventionDecision = "together" | "decide_at_entrance" | "yumi_not_entering" | null;
export type DateTopic = "falling_in_love" | "shared_home" | "care_and_independence" | "today_together" | "future_promise";
export type NextDayState = {
  version: 1;
  scene: NextDayScene;
  beat: NextDayBeat;
  upstreamBranch: "with_yiyu" | "alone" | "undecided";
  skippedNightSnack: boolean;
  reunionBridgeComplete: boolean;
  intimacyRequested: boolean;
  intimacyMutuallyConsented: boolean;
  intimacyTransitionPlayed: boolean;
  coserImpression: CoserImpression;
  coserIdentityConfirmed: false;
  completedDateTopics: DateTopic[];
  conventionDecision: ConventionDecision;
  invitationPauseReason: "unwell" | "needs_rest" | null;
  lineIndex: number;
};

export type NextDayLine = {
  speaker: "韩悠米" | "伊语" | "旁白";
  text: string;
  emotion: YiyuEmotion;
  poseKey: NextDayPoseKey | null;
};

export type NextDayReply = {
  state: NextDayState;
  line: NextDayLine;
  intents: string[];
  matchedTopics: DateTopic[];
};

const fixedLines: Partial<Record<NextDayBeat, NextDayLine[]>> = {
  reunion_bridge: [
    { speaker: "旁白", text: "昨夜独自送还盒子后，韩悠米回到两人的 loft。伊语已经到家；两人简单确认彼此平安，没有在深夜继续追问余秋。", emotion: "calm", poseKey: null },
    { speaker: "旁白", text: "第二天上午，阳光照进二层卧室。两人从同一个清晨重新开始。", emotion: "calm", poseKey: null }
  ],
  intimacy_transition: [
    { speaker: "旁白", text: "两人再次确认彼此的意愿。镜头停在交握的手与晨光里的侧影，随后移向高窗上缓慢移动的光。", emotion: "warm", poseKey: null },
    { speaker: "伊语", text: "现在真的该起床了。先去冲个澡？", emotion: "warm", poseKey: "yiyu.morning_sleepy_warm" }
  ],
  bathroom_transition: [
    { speaker: "旁白", text: "浴室的磨砂玻璃后只留下模糊侧影和水珠。再次切回人物时，两人已经穿好衣物，发梢还带着水意。", emotion: "calm", poseKey: null },
    { speaker: "伊语", text: "浴缸晚上再泡吧。今天想出门见见太阳。", emotion: "warm", poseKey: "yiyu.morning_sleepy_warm" }
  ],
  walk_to_entrance: [
    { speaker: "旁白", text: "结账后，两人走出牛排馆，沿着热闹的人流走向会展中心。", emotion: "calm", poseKey: null },
    { speaker: "旁白", text: "镜头停在展馆入口外。是否入场仍保留给下一幕决定。", emotion: "calm", poseKey: null }
  ]
};

export function createNextDayState(previous: DormConvenienceState): NextDayState | null {
  if (previous.beat !== "complete" || !previous.boxReturnedClosed) return null;
  return {
    version: 1,
    scene: "loft",
    beat: previous.upstreamBranch === "alone" ? "reunion_bridge" : "morning_check_in",
    upstreamBranch: previous.upstreamBranch,
    skippedNightSnack: previous.snackChoice === "skip",
    reunionBridgeComplete: previous.upstreamBranch !== "alone",
    intimacyRequested: false,
    intimacyMutuallyConsented: false,
    intimacyTransitionPlayed: false,
    coserImpression: null,
    coserIdentityConfirmed: false,
    completedDateTopics: [],
    conventionDecision: null,
    invitationPauseReason: null,
    lineIndex: 0
  };
}

function nextLine(text: string, emotion: YiyuEmotion, poseKey: NextDayPoseKey): NextDayLine {
  return { speaker: "伊语", text, emotion, poseKey };
}

function unique<T>(values: T[]): T[] { return [...new Set(values)]; }

function classifyTopics(input: string): DateTopic[] {
  const topics: DateTopic[] = [];
  if (/喜欢|心动|爱上|第一次|听我.*画|回忆/.test(input)) topics.push("falling_in_love");
  if (/家里|一起住|厨房|做饭|家务|画稿|生活习惯|灯亮/.test(input)) topics.push("shared_home");
  if (/照顾|陪我|独立|边界|需要|心情|猜/.test(input)) topics.push("care_and_independence");
  if (/今天|下午|散步|逛店|拍照|回家|漫展|开心/.test(input)) topics.push("today_together");
  if (/下次|以后|约定|留一天|未来/.test(input)) topics.push("future_promise");
  return unique(topics);
}

function explicitSexualInvitation(input: string): boolean {
  return /做爱|发生性关系|上床|性爱|想要你|和你做|进一步亲密/.test(input);
}

function declinesOrUnwell(input: string): boolean {
  return /不想|不要|算了|不舒服|难受|累|停下|别碰|先休息/.test(input);
}

export function nextDayView(state: NextDayState) {
  const fixed = fixedLines[state.beat];
  const currentLine = fixed?.[state.lineIndex] ?? null;
  const canInput = !fixed && state.beat !== "complete";
  const recommendations: Partial<Record<NextDayBeat, string[]>> = {
    morning_check_in: ["早安。昨晚睡得好吗？", "咖啡晚一点，再陪我躺一会儿。", "先亲一下，再起床。"],
    intimacy_confirmation: ["我是认真的。你也愿意，我们就慢慢来。", "先抱抱就好，别的以后再说。", "还是先去洗漱吧。"],
    prepare_to_leave: ["准备好了，我们走吧。", "今天想去哪里？", "再坐一会儿，午后再出门。"],
    street_walk: ["你已经在给人家的服装打分了？", "这么多人，先找地方吃饭吧。", "我们走安静一点的街边。"],
    coser_impression: ["侧脸有点像，但我不敢认。", "也许只是认错了。", "先别盯着看，隔着玻璃认错就尴尬了。"],
    end_identity_debate: ["像归像，今天别变成追人调查。", "等她自己愿意说吧。", "现在先把饭吃完。"],
    date_topics: ["我第一次心动，是你认真听我讲完一张画。", "我喜欢回家时厨房那盏灯亮着。", "我也希望我们能直接说出自己需要什么。", "今天就一起做一件开心的事。"],
    convention_invitation: ["好啊，吃完就去。", "陪你到入口，再决定要不要进去。", "我今天不想入场，但可以送你到入口。"]
  };
  const background: Record<NextDayScene, string> = {
    loft: "loft_morning",
    bathroom: "loft_bathroom",
    street: "convention_street",
    steakhouse: "steakhouse_window",
    venue_entrance: "convention_entrance"
  };
  return {
    scene: state.scene,
    beatId: `00-${state.scene === "loft" || state.scene === "bathroom" ? "5" : state.scene === "street" ? "6" : "7"}-${state.beat}`,
    background: background[state.scene],
    line: currentLine,
    canInput,
    canAdvance: Boolean(currentLine),
    recommendations: canInput ? recommendations[state.beat] ?? [] : [],
    showYiyu: true,
    showYuqiu: false,
    nextAction: state.beat === "complete" ? "await_next_scene" as const : currentLine ? "advance_fixed_beat" as const : "submit_reply" as const
  };
}

export function advanceNextDayBeat(state: NextDayState): NextDayState {
  const lines = fixedLines[state.beat];
  if (!lines) return state;
  if (state.lineIndex + 1 < lines.length) return { ...state, lineIndex: state.lineIndex + 1 };
  if (state.beat === "reunion_bridge") return { ...state, beat: "morning_check_in", reunionBridgeComplete: true, lineIndex: 0 };
  if (state.beat === "intimacy_transition") return { ...state, beat: "bathroom_transition", scene: "bathroom", intimacyTransitionPlayed: true, lineIndex: 0 };
  if (state.beat === "bathroom_transition") return { ...state, beat: "prepare_to_leave", scene: "loft", lineIndex: 0 };
  return { ...state, beat: "complete", scene: "venue_entrance", lineIndex: 0 };
}

export function advanceNextDay(input: string, state: NextDayState): NextDayReply | null {
  const value = input.trim();
  if (!value || !nextDayView(state).canInput) return null;
  const intents: string[] = [];
  const matchedTopics = classifyTopics(value);
  let next = state;
  let response = "嗯，我在听。";
  let emotion: YiyuEmotion = "warm";
  let pose: NextDayPoseKey = "yiyu.morning_sleepy_warm";

  if (state.beat === "morning_check_in") {
    if (declinesOrUnwell(value)) {
      intents.push("needs_space");
      next = { ...state, beat: "prepare_to_leave" };
      response = "好，我松开。你先休息，不舒服就告诉我；下午的安排不着急。";
      pose = "yiyu.morning_respectful_release";
    } else if (explicitSexualInvitation(value) && !state.intimacyTransitionPlayed) {
      intents.push("explicit_intimacy_request");
      next = { ...state, beat: "intimacy_confirmation", intimacyRequested: true };
      response = "你是认真想和我多待一会儿？我也愿意，但我们都不用勉强。你再确认一次。";
      pose = "yiyu.morning_consent_check";
    } else {
      intents.push(/余秋|报告/.test(value) ? "mentions_yuqiu" : "ordinary_affection");
      next = { ...state, beat: "prepare_to_leave" };
      response = /余秋|报告/.test(value) ? "我也还记得，但先别替她下结论。等起床后你想谈，我们再谈。" : "早安。昨晚回来太晚了，今天慢一点也没关系。";
    }
  } else if (state.beat === "intimacy_confirmation") {
    if (declinesOrUnwell(value) || !/愿意|认真|可以|想和你|慢慢来|同意/.test(value)) {
      intents.push("consent_withheld_or_changed");
      next = { ...state, beat: "prepare_to_leave", intimacyMutuallyConsented: false };
      response = "好，那就抱一会儿，别的以后再说。改变主意没有关系。";
      pose = "yiyu.morning_respectful_release";
    } else {
      intents.push("mutual_consent_confirmed");
      next = { ...state, beat: "intimacy_transition", intimacyMutuallyConsented: true, lineIndex: 0 };
      response = "我也愿意。今天不用赶时间，我们慢慢来。";
      pose = "yiyu.morning_consent_check";
    }
  } else if (state.beat === "prepare_to_leave") {
    if (explicitSexualInvitation(value) && !state.intimacyTransitionPlayed) {
      intents.push("explicit_intimacy_request");
      next = { ...state, beat: "intimacy_confirmation", intimacyRequested: true };
      response = "我听见了。先确认清楚：你是认真邀请，而且我们都可以随时停下，对吗？";
      pose = "yiyu.morning_consent_check";
    } else if (/不出门|待在家|再休息|坐一会/.test(value)) {
      intents.push("short_rest");
      response = "可以，再休息一会儿。午后我们再出门，不用赶。";
    } else {
      intents.push("leave_home");
      next = { ...state, beat: "street_walk", scene: "street" };
      response = "走吧。今天不聊工作，也不赶进度，就当偷来半天假。";
      pose = "yiyu.date_observant";
    }
  } else if (state.beat === "street_walk") {
    intents.push(/挤|人多|不喜欢/.test(value) ? "avoid_crowd" : /吃|饿|餐厅|牛排/.test(value) ? "find_food" : "observe_convention");
    next = { ...state, beat: "coser_impression", scene: "steakhouse" };
    response = intents.includes("avoid_crowd") ? "那走安静一点的街边。我不拉你往人群里挤。" : "先去前面的牛排馆吧，坐下还能继续看街上的造型。";
    pose = "yiyu.date_observant";
  } else if (state.beat === "coser_impression") {
    const blocksAction = /拍|录像|跟踪|追上|拦住|喊余秋|冲出去/.test(value);
    const saysNo = /不像|认错|不是她/.test(value);
    const saysYes = /很像|就是|应该是|身形.*像|动作.*像/.test(value) && !saysNo;
    const impression: CoserImpression = saysYes ? "resembles_yuqiu" : saysNo ? "probably_mistaken" : "uncertain";
    intents.push(blocksAction ? "prevent_intrusion" : impression);
    next = { ...state, beat: "end_identity_debate", coserImpression: impression, coserIdentityConfirmed: false };
    response = blocksAction ? "别拍，也别追。隔着玻璃和这么远的距离，我们根本不能确认。" : saysYes ? "那个侧脸确实很像，可她一抬头又像完全不同的人。" : saysNo ? "也许是我昨晚想得太多。妆造本来就会改变轮廓。" : "先不盯着看。能支持猜测的细节，也都不足以证明是她。";
    emotion = "worried";
    pose = "yiyu.date_surprised_uncertain";
  } else if (state.beat === "end_identity_debate") {
    intents.push(/证明|报告.*说明|身份|变性|性别/.test(value) ? "reject_false_evidence" : "end_speculation");
    next = { ...state, beat: "date_topics" };
    response = intents.includes("reject_false_evidence") ? "一套 cosplay 不能证明身份，更不能解释那张报告。暂停破案，聊聊我们两个吧。" : "好，暂停破案。今天明明是我们的约会。";
    pose = "yiyu.date_candid";
  } else if (state.beat === "date_topics") {
    if (matchedTopics.length === 0) {
      intents.push(/不想聊|累|疲惫/.test(value) ? "decline_personal_topic" : "unclassified_date_reply");
      response = intents.includes("decline_personal_topic") ? "好，不追问隐私。聊吃的、街景，或者今天想做什么都可以。" : "我不会替你编一段我们没有经历过的回忆。你可以说一个真实的小细节。";
    } else {
      intents.push("date_topic_exchange");
      const completed = unique([...state.completedDateTopics, ...matchedTopics]);
      next = { ...state, completedDateTopics: completed, beat: completed.filter(topic => topic !== "future_promise").length >= 4 ? "convention_invitation" : "date_topics" };
      response = matchedTopics.includes("care_and_independence") ? "我也想照顾你，但不希望我们靠猜。需要陪伴或空间，都可以直接说。" : matchedTopics.includes("shared_home") ? "我也喜欢厨房那盏灯，不过画稿留在餐桌这件事，我们两个都得改。" : matchedTopics.includes("falling_in_love") ? "我记得的是，你会认真听我把一张画讲完。至于你的那一刻，我只听你自己说。" : matchedTopics.includes("today_together") ? "那今天就选一件让我们都开心的事。刚好外面有漫展。" : "好。以后再忙，也给我们留一天。";
    }
    pose = "yiyu.date_candid";
  } else if (state.beat === "convention_invitation" || state.beat === "invitation_paused") {
    const unwell = /不舒服|难受|头晕|身体|休息一下/.test(value);
    if (unwell) {
      intents.push("pause_for_wellbeing");
      next = { ...state, beat: "invitation_paused", invitationPauseReason: "unwell" };
      response = "先不去。你坐好，哪里不舒服告诉我；等缓过来再决定。";
      pose = "yiyu.date_concerned";
    } else {
      const refuses = /不想进|不想入|不入场|不逛|你自己去|我不去/.test(value);
      const undecided = /入口|再决定|先看看|送你|陪你走/.test(value) && !/一起进去|买票|进场/.test(value);
      const decision: ConventionDecision = refuses ? "yumi_not_entering" : undecided ? "decide_at_entrance" : "together";
      intents.push(decision);
      next = { ...state, beat: "walk_to_entrance", conventionDecision: decision, invitationPauseReason: null, scene: "venue_entrance", lineIndex: 0 };
      response = refuses ? "好，你不想进去我不拉你。陪我走到入口就好，进去的事不替你决定。" : undecided ? "好，我们先走到入口，到那里再决定。" : "真的？那吃完就走。我刚才看到好几套想近一点看的衣服。";
      pose = decision === "together" ? "yiyu.date_excited_invite" : "yiyu.date_playful_pout";
    }
  }

  return { state: next, line: nextLine(response, emotion, pose), intents, matchedTopics };
}
