import type { Scene01Branch } from "./scene-01";
import type { DirectorBrief } from "../../director";

export type WorkstationItemId = "archive-box" | "crumpled-paper" | "character-charm" | "small-plant" | "boxed-figure" | "reference-stack" | "sticky-note" | "eraser" | "snack-bag" | "glasses" | "computer-screen" | "storyboard";
export type WorkstationLine = {
  speaker: "韩悠米" | "伊语" | "旁白";
  text: string;
  emotion: "calm" | "warm" | "worried";
};
export type WorkstationState = {
  phase: "investigation" | "report" | "studio_departure" | "dormitory";
  branch: Scene01Branch;
  foundArchiveBox: boolean;
  viewedMedicalReport: boolean;
  firstMajorDiscovery: "archive-box" | "medical-report" | null;
  reportDialogueComplete: boolean;
  shockActive: boolean;
  inspectedItems: WorkstationItemId[];
  lineIndex: number;
};

export function createWorkstationState(branch: Scene01Branch = "with_yiyu"): WorkstationState {
  return { phase: "investigation", branch, foundArchiveBox: false, viewedMedicalReport: false,
    firstMajorDiscovery: null, reportDialogueComplete: false, shockActive: false,
    inspectedItems: [], lineIndex: 0 };
}

function reportLines(state: WorkstationState): WorkstationLine[] {
  if (state.branch === "alone") return [
    { speaker: "韩悠米", text: "余秋……？", emotion: "worried" },
    { speaker: "旁白", text: "你又看了一遍姓名栏，手指停在纸边。过了好一会儿，你才把报告放回原处。", emotion: "worried" }
  ];
  return [
    { speaker: "韩悠米", text: "伊语，你看这个名字……", emotion: "worried" },
    { speaker: "伊语", text: "……余秋？", emotion: "worried" },
    { speaker: "旁白", text: "伊语的手停在半空。你们对视了一眼，谁也没能立刻接上话。你把报告轻轻放回原处。", emotion: "worried" }
  ];
}

function departureLines(state: WorkstationState): WorkstationLine[] {
  if (state.branch === "alone") return [
    { speaker: "旁白", text: "你把余秋工位上的文件恢复原状，将原木盒收进包里。伊语已经先走了。", emotion: state.shockActive ? "worried" : "calm" },
    { speaker: "韩悠米", text: "先把盒子给余秋送过去吧。", emotion: state.shockActive ? "worried" : "calm" },
    { speaker: "旁白", text: "你检查了一遍随身的东西，关灯，锁好工作室的门，朝宿舍走去。", emotion: state.shockActive ? "worried" : "calm" }
  ];
  if (state.shockActive) return [
    { speaker: "韩悠米", text: "盒子拿好了。", emotion: "worried" },
    { speaker: "伊语", text: "嗯……刚才那张报告，我还是有点缓不过来。", emotion: "worried" },
    { speaker: "韩悠米", text: "我也是。先把东西送过去吧，别在这里乱猜了。", emotion: "worried" },
    { speaker: "伊语", text: "……好，我跟你一起。", emotion: "worried" },
    { speaker: "旁白", text: "你把盒子收好，和伊语关灯锁门。走出工作室时，两个人都比来时安静。", emotion: "worried" }
  ];
  return [
    { speaker: "韩悠米", text: "找到了，就是这个。", emotion: "calm" },
    { speaker: "伊语", text: "那走吧。你拿好，我看看灯都关了没有。", emotion: "warm" },
    { speaker: "韩悠米", text: "嗯，先去宿舍楼下，把盒子给余秋送过去。", emotion: "calm" },
    { speaker: "伊语", text: "好。钥匙带上，别一会儿又折回来。", emotion: "warm" },
    { speaker: "旁白", text: "你摸了摸口袋里的钥匙，和伊语一起关灯锁门，沿着夜里的校园小路朝宿舍走去。", emotion: "calm" }
  ];
}

/** UI renders this projection; the model never decides scene changes. */
export function workstationView(state: WorkstationState) {
  const lines = state.phase === "report" ? reportLines(state)
    : state.phase === "studio_departure" ? departureLines(state) : [];
  const line: WorkstationLine | null = state.phase === "dormitory"
    ? { speaker: "旁白", text: state.branch === "alone"
      ? "宿舍楼下的门灯还亮着。你停在台阶前，手里的原木盒仍旧合着。"
      : "宿舍楼下的门灯还亮着。你和伊语在台阶前停下，原木盒稳稳地拿在你手里。", emotion: "calm" }
    : lines[state.lineIndex] ?? null;
  return {
    scene: state.phase === "studio_departure" ? "studio" as const
      : state.phase === "dormitory" ? "dormitory" as const : "workstation" as const,
    line,
    showYiyu: state.branch !== "alone",
    canInspect: state.phase === "investigation",
    // Keep the affordance present during report dialogue, but disable until it finishes.
    showContinue: state.foundArchiveBox && (state.phase === "investigation" || state.phase === "report"),
    canContinue: state.foundArchiveBox && state.phase === "investigation",
    canAdvance: state.phase === "report" || state.phase === "studio_departure",
    shockActive: state.shockActive
  };
}

export function inspectWorkstationItem(itemId: WorkstationItemId, state: WorkstationState): WorkstationState {
  if (state.phase !== "investigation") return state;
  const next = { ...state, inspectedItems: state.inspectedItems.includes(itemId)
    ? state.inspectedItems : [...state.inspectedItems, itemId] };
  if (itemId === "archive-box") return { ...next, foundArchiveBox: true,
    firstMajorDiscovery: state.firstMajorDiscovery ?? "archive-box" };
  if (itemId === "crumpled-paper" && !state.viewedMedicalReport) return { ...next,
    viewedMedicalReport: true, firstMajorDiscovery: state.firstMajorDiscovery ?? "medical-report",
    shockActive: true, phase: "report", lineIndex: 0 };
  return next;
}

export function leaveWorkstation(state: WorkstationState): WorkstationState {
  if (!workstationView(state).canContinue) return state;
  // The investigation is a focused interaction inside the studio. Continue closes that
  // interaction and plays the studio departure beats before the dormitory scene begins.
  // Keep the persisted phase name for compatibility with existing version-2 saves.
  return { ...state, phase: "studio_departure", lineIndex: 0 };
}

/** Call only when the displayed line (including every typewriter sentence) is fully read. */
export function advanceWorkstationBeat(state: WorkstationState): WorkstationState {
  if (state.phase !== "report" && state.phase !== "studio_departure") return state;
  const lines = state.phase === "report" ? reportLines(state) : departureLines(state);
  if (state.lineIndex + 1 < lines.length) return { ...state, lineIndex: state.lineIndex + 1 };
  if (state.phase === "report") return { ...state, phase: "investigation", lineIndex: 0, reportDialogueComplete: true };
  return { ...state, phase: "dormitory", lineIndex: 0, shockActive: false };
}

export function scene02Recommendations(state: WorkstationState): string[] {
  if (state.branch === "alone") return [];
  if (state.phase === "investigation") {
    if (state.viewedMedicalReport) return [
      "刚才那张报告让我有点在意。你现在怎么想？",
      state.foundArchiveBox ? "盒子已经找到了。我们要不要再确认一下桌面？" : "余秋说盒子在蓝色文件夹下面，我们分头找找。",
      "先不要替余秋下结论，等见到她以后再问清楚。"
    ];
    return state.foundArchiveBox
      ? ["盒子找到了。我们要不要再看看桌上有没有别的线索？", "你帮我确认一下盒子，我再检查桌面。", "东西拿到了，检查完我们就去宿舍楼下吧。"]
      : ["余秋说盒子在蓝色文件夹下面，我们从那摞稿子旁边找。", "你看桌面左边，我检查电脑和文件。", "先找盒子，其他东西只看和这件事有关的。"];
  }
  if (state.phase !== "dormitory") return [];
  return state.viewedMedicalReport
    ? [
      "刚才那张报告让我有点在意。你现在怎么想？",
      "先联系余秋吧，等她下来以后让她自己说明白。",
      "盒子先不要打开，我们就在这里等余秋。"
    ]
    : [
      "我给余秋发个消息，告诉她我们已经到楼下了。",
      "盒子已经带到了。我们在这里等她下来吗？",
      "今晚折腾得够久了，交完盒子我们就回家吧。"
    ];
}

export type Scene02ReplyPlan = {
  scriptedReply: string;
  directorBrief: DirectorBrief;
  knownFacts: string[];
};

/** Keeps free input inside authored 00-2 facts; the model writes dialogue, not state changes. */
export function planScene02Reply(input: string, state: WorkstationState): Scene02ReplyPlan | null {
  if (!input.trim() || state.branch === "alone" || !["investigation", "dormitory"].includes(state.phase)) return null;
  const mentionsReport = /报告|病历|抑郁|余秋.*怎么|怎么回事/.test(input);
  const mentionsBox = /盒子|打开|密码|里面/.test(input);
  const atDormitory = state.phase === "dormitory";
  const desiredMovement = mentionsReport
    ? state.viewedMedicalReport
      ? "先回应韩悠米对报告的担心；不替余秋诊断、不猜测隐私，建议等余秋本人说明。"
      : "韩悠米尚未在本存档发现报告；只回应他当前的疑问，不得声称看见过报告或知道余秋的健康隐私。"
    : mentionsBox
      ? state.foundArchiveBox
        ? "回应盒子相关问题；盒子仍然合着，不打开、不猜密码或内容。"
        : "回应寻找盒子的问题；可以引用余秋已说明的蓝色文件夹位置，但不得声称盒子已经找到、拿起或打开。"
      : atDormitory
        ? "直接回应韩悠米这句话，保持深夜宿舍楼下等待余秋的现场感；允许自然关心和恋人间短聊，但不要强行转移话题。"
        : "直接回应韩悠米这句话，保持两人在余秋工位调查的现场感；可以讨论下一步查看哪里，但不得替玩家完成调查或改变物品状态。";
  return {
    scriptedReply: state.viewedMedicalReport
      ? "我也在想那张报告，但先别替余秋下结论。等见到她，我们听她自己说。"
      : atDormitory
        ? "嗯，我在。盒子先别动，等余秋下来再说。"
        : "我在看。余秋说盒子压在蓝色文件夹下面，我们先从那摞稿子旁边找。",
    directorBrief: {
      beatId: atDormitory ? "00-2-dormitory-wait" : "00-2-workstation-investigation",
      playerDeviation: "on_beat",
      deviationStreak: 0,
      interventionLevel: 0,
      dramaticQuestion: atDormitory ? "韩悠米和伊语在把盒子交给余秋之前，会怎样面对今晚发现的事情？" : "两人会怎样在不越界的前提下找到余秋托付的盒子？",
      desiredMovement,
      allowedReveals: [
        atDormitory ? "韩悠米和伊语已经到达宿舍楼下" : "韩悠米和伊语正在余秋的 06 号工位调查",
        state.foundArchiveBox ? "余秋的原木密码盒已经找到且仍然合着" : "余秋说原木密码盒压在蓝色文件夹下面，但尚未找到",
        ...(state.viewedMedicalReport ? ["两人在工位看见过写有余秋名字的报告"] : [])
      ],
      forbiddenReveals: ["盒子里的内容", "密码答案", "余秋尚未公开的经历或诊断", "余秋已经下楼或已经回复消息", "新的剧情人物与线索"]
    },
    knownFacts: [
      atDormitory ? "当前在深夜的宿舍楼下等待余秋。" : "当前在深夜的工作室调查余秋的 06 号工位。",
      state.foundArchiveBox ? "原木密码盒已经找到，但没有打开。" : "原木密码盒尚未找到；余秋说它压在蓝色文件夹下面。",
      ...(state.viewedMedicalReport ? ["韩悠米和伊语在余秋工位看见过一张写有余秋名字的报告，但尚未得到余秋本人的解释。"] : [])
    ]
  };
}
