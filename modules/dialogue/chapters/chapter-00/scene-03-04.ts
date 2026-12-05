import {
  classifyDormConvenienceIntents,
  planDormConvenienceCharacterReply,
  type DormConvenienceIntent,
  type DormConveniencePoseKey
} from "../../characters/scene-03-04";
import type { YiyuEmotion } from "../../characters/yiyu/types";
import type { WorkstationState } from "./scene-02";

export type DormConvenienceBeat =
  | "dorm_discussion"
  | "dorm_boundary"
  | "notify_yuqiu"
  | "yuqiu_arrival"
  | "box_return"
  | "notice_tension"
  | "report_confronted"
  | "yuqiu_farewell"
  | "leave_dorm"
  | "snack_invitation"
  | "store_arrival"
  | "store_reflection"
  | "store_closure"
  | "complete";

export type ReportApproach = "direct" | "wait" | "care_first" | "uncertain";
export type NightSnackChoice = "inside" | "accompany" | "skip" | null;

export type DormConvenienceState = {
  version: 1;
  beat: DormConvenienceBeat;
  upstreamBranch: "with_yiyu" | "alone" | "undecided";
  viewedMedicalReport: boolean;
  reportApproach: ReportApproach | null;
  privacyBoundarySet: boolean;
  yuqiuNotified: boolean;
  boxReturnedClosed: boolean;
  reportDisclosed: boolean;
  yuqiuRefusedExplanation: boolean;
  yuqiuHasLeft: boolean;
  relationshipStrain: 0 | 1 | 2;
  snackChoice: NightSnackChoice;
  storeReflectionComplete: boolean;
  lineIndex: number;
};

export type DormConvenienceLine = {
  speaker: "韩悠米" | "伊语" | "余秋" | "旁白";
  text: string;
  emotion: YiyuEmotion;
  poseKey: DormConveniencePoseKey | null;
};

export type DormConvenienceReply = {
  state: DormConvenienceState;
  line: DormConvenienceLine;
  intents: DormConvenienceIntent[];
};

const fixedLines: Partial<Record<DormConvenienceBeat, DormConvenienceLine[]>> = {
  yuqiu_arrival: [
    { speaker: "旁白", text: "玻璃门被推开。余秋披着宽松外套匆匆下楼，视线先落在仍然合着的原木盒上。", emotion: "calm", poseKey: null },
    { speaker: "余秋", text: "悠米哥，伊语姐——这么晚还麻烦你们，真的不好意思。", emotion: "worried", poseKey: "yuqiu.hurried_apology" }
  ],
  store_arrival: [
    { speaker: "旁白", text: "便利店的自动门响了一声。暖气和加热柜的热气迎面扑来，两人在靠窗的高脚桌旁坐下。", emotion: "calm", poseKey: null },
    { speaker: "伊语", text: "突然吃点东西以后，才觉得今晚真的发生了好多事。", emotion: "warm", poseKey: "yiyu.warm_relaxed" }
  ]
};

export function createDormConvenienceState(workstation: WorkstationState): DormConvenienceState | null {
  if (workstation.phase !== "dormitory" || !workstation.foundArchiveBox) return null;
  return {
    version: 1,
    beat: workstation.branch === "with_yiyu" ? "dorm_discussion" : "notify_yuqiu",
    upstreamBranch: workstation.branch,
    viewedMedicalReport: workstation.viewedMedicalReport,
    reportApproach: null,
    privacyBoundarySet: workstation.branch === "alone",
    yuqiuNotified: false,
    boxReturnedClosed: false,
    reportDisclosed: false,
    yuqiuRefusedExplanation: false,
    yuqiuHasLeft: false,
    relationshipStrain: 0,
    snackChoice: null,
    storeReflectionComplete: false,
    lineIndex: 0
  };
}

function reportApproach(input: string): ReportApproach {
  if (/直接|问清楚|当面问|说清楚/.test(input)) return "direct";
  if (/没事|还好|安全|担心|关心/.test(input)) return "care_first";
  if (/不确定|未必|可能不是|信息不足/.test(input)) return "uncertain";
  return "wait";
}

function line(speaker: DormConvenienceLine["speaker"], text: string, emotion: YiyuEmotion, poseKey: DormConveniencePoseKey | null): DormConvenienceLine {
  return { speaker, text, emotion, poseKey };
}

function replyFor(speaker: "伊语" | "余秋", beat: Parameters<typeof planDormConvenienceCharacterReply>[0]["beat"], input: string) {
  return planDormConvenienceCharacterReply({ speaker, beat, playerText: input });
}

export function dormConvenienceView(state: DormConvenienceState) {
  const fixed = fixedLines[state.beat];
  const currentLine = fixed?.[state.lineIndex] ?? null;
  const canInput = !fixed && state.beat !== "complete";
  const recommendations: Partial<Record<DormConvenienceBeat, string[]>> = {
    dorm_discussion: ["先别直接问。那张报告不是她主动给我们看的。", "先确认她今晚没事，其他的以后再说。"],
    dorm_boundary: ["如果她愿意说，我们就听；她不愿意，我们别逼她。", "以后只留意她主动说出来的事。"],
    notify_yuqiu: ["我给她发消息，让她下来拿盒子。", "好，先把盒子还给她。"],
    box_return: ["盒子一直关着，我们没动密码锁。", "东西交给你就好，以后记得收好。"],
    notice_tension: ["没什么，就是太晚了，我们都有点累。", "找盒子时有点担心你。你今晚还好吗？"],
    report_confronted: ["只看到了露出来的部分。对不起，我们已经放回去了。", "你不想说就不用说，我们不会逼你。"],
    yuqiu_farewell: ["晚安，早点休息。", "去吧，我们也回家了。"],
    leave_dorm: ["先回家吧，今晚脑子已经转不动了。", "至少我们没有再逼她。走吧。"],
    snack_invitation: ["好，吃点热的再走。", "我不饿，不过可以陪你进去。", "太晚了，直接回家吧。"],
    store_reflection: ["别替她下结论，等她自己愿意说。", "至少她从没直接跟我说过。"],
    store_closure: ["先到这里吧，等她愿意主动说明。", "回家休息，明天再说。"]
  };
  return {
    scene: state.beat.startsWith("store_") ? "convenience_store" as const : "dormitory" as const,
    beatId: `00-${state.beat.startsWith("store_") ? "4" : "3"}-${state.beat}`,
    line: currentLine,
    canInput,
    canAdvance: Boolean(currentLine),
    recommendations: canInput ? recommendations[state.beat] ?? [] : [],
    showYiyu: state.upstreamBranch === "with_yiyu",
    showYuqiu: !state.yuqiuHasLeft && ["yuqiu_arrival", "box_return", "notice_tension", "report_confronted", "yuqiu_farewell"].includes(state.beat),
    nextAction: state.beat === "complete" ? "start_next_morning" as const : currentLine ? "advance_fixed_beat" as const : "submit_reply" as const
  };
}

export function advanceDormConvenienceBeat(state: DormConvenienceState): DormConvenienceState {
  const lines = fixedLines[state.beat];
  if (!lines) return state;
  if (state.lineIndex + 1 < lines.length) return { ...state, lineIndex: state.lineIndex + 1 };
  return { ...state, beat: state.beat === "yuqiu_arrival" ? "box_return" : "store_reflection", lineIndex: 0 };
}

export function advanceDormConvenience(input: string, state: DormConvenienceState): DormConvenienceReply | null {
  const value = input.trim();
  if (!value || !dormConvenienceView(state).canInput) return null;
  const intents = classifyDormConvenienceIntents(value);
  const mentionsReport = intents.includes("mention_report");
  const characterBeat = state.beat === "report_confronted" ? "report_confronted"
    : state.beat === "store_reflection" || state.beat === "store_closure" ? "store_reflection"
      : state.beat === "yuqiu_farewell" || state.beat === "leave_dorm" ? "farewell"
        : state.beat === "box_return" ? "box_return"
          : state.beat === "notice_tension" ? "notice_tension"
            : state.beat === "snack_invitation" ? "snack_invitation" : "dorm_discussion";
  const speaker = ["box_return", "notice_tension", "report_confronted", "yuqiu_farewell"].includes(state.beat) ? "余秋" : "伊语";
  const plan = replyFor(speaker, characterBeat, value);
  let next = state;
  let text = plan.fallbackDialogue;

  if (state.beat === "dorm_discussion") {
    next = { ...state, beat: "dorm_boundary", reportApproach: reportApproach(value) };
    text = state.viewedMedicalReport ? "信息还不够。今晚别把她堵在宿舍门口问，先把边界想清楚。" : "我们没有看到能说明什么的事实。先把盒子还给她就好。";
  } else if (state.beat === "dorm_boundary") {
    next = { ...state, beat: "notify_yuqiu", privacyBoundarySet: true };
    text = "那就这样：不再碰她的私人物品，只听她自己愿意说出来的事。";
  } else if (state.beat === "notify_yuqiu") {
    if (/打开|密码|里面/.test(value)) text = "盒子不能打开。先原样还给余秋，再等她自己决定说什么。";
    else if (!/消息|通知|打电话|叫她|下来|还给|拿盒子/.test(value)) text = "先把盒子还给她。你通知她下来吧。";
    else {
      next = { ...state, beat: "yuqiu_arrival", yuqiuNotified: true, lineIndex: 0 };
      text = "好，只说盒子找到了。";
    }
  } else if (["box_return", "notice_tension", "yuqiu_farewell"].includes(state.beat) && mentionsReport) {
    next = { ...state, beat: "report_confronted", boxReturnedClosed: true, reportDisclosed: true, yuqiuRefusedExplanation: true, relationshipStrain: 1 };
    text = "……我现在不想说这个。盒子谢谢你们，报告的事先别问了，好吗？";
  } else if (state.beat === "box_return") {
    next = { ...state, beat: "notice_tension", boxReturnedClosed: true };
  } else if (state.beat === "notice_tension") {
    next = { ...state, beat: "yuqiu_farewell" };
  } else if (state.beat === "report_confronted") {
    const pressed = intents.includes("continue_pressing");
    const blamed = intents.includes("blame_yiyu");
    next = { ...state, beat: "leave_dorm", yuqiuHasLeft: true, relationshipStrain: pressed || blamed ? 2 : 1 };
    text = pressed ? "我已经说了，现在不想谈。盒子谢谢你们，我先上去了。" : blamed ? "这不是谁替谁承担的问题。我现在不想说，先上去了。" : "我现在不想解释。谢谢你们把盒子送来，晚安。";
  } else if (state.beat === "yuqiu_farewell") {
    next = { ...state, beat: "leave_dorm", yuqiuHasLeft: true };
  } else if (state.beat === "leave_dorm") {
    next = { ...state, beat: state.upstreamBranch === "alone" ? "complete" : "snack_invitation" };
    text = state.upstreamBranch === "alone" ? "余秋已经回宿舍了。你收好手机，独自沿校门方向回家。" : state.reportDisclosed ? "走吧。我们已经知道她现在不想说，别再回去追问。" : "走吧。刚才比开项目答辩还紧张。";
  } else if (state.beat === "snack_invitation") {
    const skip = intents.includes("decline_snack");
    const accompany = intents.includes("accompany_inside") && /不饿/.test(value);
    next = { ...state, beat: skip ? "complete" : "store_arrival", snackChoice: skip ? "skip" : accompany ? "accompany" : "inside", lineIndex: 0 };
    text = skip ? "好，那我们直接回家。今晚的事先放到明天。" : "走，吃点热的再回去。";
  } else if (state.beat === "store_reflection") {
    next = { ...state, beat: "store_closure", storeReflectionComplete: true };
    text = "先别替她下结论。无论我们记起什么，都不能代替她自己说明。";
  } else if (state.beat === "store_closure") {
    next = { ...state, beat: "complete", storeReflectionComplete: true };
    text = "嗯。我们能做的就是不越界，等她愿意开口。吃完回家吧。";
  }

  return { state: next, line: line(speaker, text, plan.emotion, plan.poseKey), intents };
}
