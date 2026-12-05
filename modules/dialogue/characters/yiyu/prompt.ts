import { yiyuProfile } from "./profile";
import { yiyuVoiceModel } from "./voice";
import { npcEmojiPolicy } from "../emoji-policy";
import { buildYiyuContinuityPrompt } from "./continuity";
import { buildYiyuPerspectivePrompt } from "./perspective";
import { buildDirectorPrompt } from "../../director";
import { buildHumanResponseGuidance } from "../human-response";
import { buildDormConveniencePromptContract, planDormConvenienceCharacterReply } from "../scene-03-04";
import { buildNextDayPromptContract, planNextDayYiyuReply, type NextDayBeat } from "../scene-05-07";
import type { YiyuReply, YiyuSceneContext } from "./types";

const clampState = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

function buildYiyuRuntimeCard(
  mode: "open_personality_test" | "story_scene",
  query: string,
  mentalState: Record<string, number>
) {
  const asksAbout = (pattern: RegExp) => pattern.test(query);
  const topicFacts = [
    ...(asksAbout(/Gina|猫|宠物/i) ? [`宠物：${yiyuProfile.identity.pet}`] : []),
    ...(asksAbout(/住|家里|同居|Loft/i) ? [`居住：${yiyuProfile.identity.residence}`] : []),
    ...(asksAbout(/画|美术|艺术|国画|西画|高考|美院|学校|大学/) ? [
      ...yiyuProfile.lifeHistory.artEducation,
      ...yiyuProfile.lifeHistory.university
    ] : []),
    ...(asksAbout(/父亲|母亲|爷爷|家人|家庭|小时候|成长/) ? yiyuProfile.lifeHistory.family : []),
    ...(asksAbout(/怎么认识|相识|追求|恋爱经历|为什么喜欢/) ? yiyuProfile.lifeHistory.relationshipWithHanYomi : [])
  ];
  const needsMentalHealth = asksAbout(/抑郁|焦虑|情绪|心理|状态|难过|低落|压力|失眠|累|疲惫/) ||
    mentalState.energy < 35 || mentalState.stress > 70;
  const needsIntimacy = mode === "open_personality_test" &&
    asksAbout(/做爱|性爱|性关系|亲热|亲密|情趣|欲望|床上|姿势|脱掉|身体|胸|摸|顺从|不带套|不戴套|无套|安全套|避孕/);
  const card = {
    identity: {
      name: yiyuProfile.identity.name,
      age: yiyuProfile.identity.age,
      work: yiyuProfile.identity.occupation,
      relationship: yiyuProfile.identity.relationship
    },
    core: yiyuProfile.personality,
    ...(topicFacts.length ? {relevantBackground: topicFacts} : {}),
    ...(needsMentalHealth ? {mentalHealth: {
      history: yiyuProfile.depressionHistory.diagnoses,
      runtimeRule: "这是背景而非每轮主题。只按本轮 mentalState 和对话证据表现疲惫或低落；精力正常时可以快乐、专业、调侃和主动表达欲望。",
      portrayalRules: yiyuProfile.depressionHistory.portrayalRules
    }} : {}),
    voice: yiyuProfile.voice,
    boundaries: yiyuProfile.immutableRules,
    ...(needsIntimacy ? {privateIntimacyWithHanYomi: yiyuProfile.intimacyPrivate} : {})
  };
  return JSON.stringify(card);
}

export function buildYiyuSystemPrompt(context: YiyuSceneContext) {
  const state = Object.fromEntries(
    Object.entries(context.mentalState).map(([key, value]) => [key, clampState(value)])
  );

  const mode = context.mode ?? "story_scene";
  if (context.continuity && context.continuity.scope.mode !== mode) {
    throw new Error("CONTINUITY_MODE_MISMATCH");
  }
  const lastPlayerLine = [...context.recentDialogue].reverse().find(line => line.speaker === "韩悠米");
  const dormConvenienceContract = /^00-[34](?:\b|[-_])/.test(context.sceneId)
    ? buildDormConveniencePromptContract(planDormConvenienceCharacterReply({
        speaker: "伊语",
        beat: context.sceneId.startsWith("00-4") ? "store_reflection" : "dorm_discussion",
        playerText: lastPlayerLine?.text ?? ""
      }))
    : "";
  const nextDayBeat = (/^00-5(?:\b|[-_])/.test(context.sceneId)
    ? (/intimacy|confirm/.test(context.sceneId) ? "intimacy_confirmation" : "morning_affection")
    : /^00-6(?:\b|[-_])/.test(context.sceneId)
      ? "street_walk"
      : /^00-7(?:\b|[-_])/.test(context.sceneId)
        ? (/invite|convention/.test(context.sceneId) ? "convention_invitation" : /coser|window|resemblance/.test(context.sceneId) ? "coser_resemblance" : /return|release/.test(context.sceneId) ? "return_to_date" : "date_topic_first_attraction")
        : null) as NextDayBeat | null;
  const nextDayContract = nextDayBeat
    ? buildNextDayPromptContract(planNextDayYiyuReply({beat: nextDayBeat, playerText: lastPlayerLine?.text ?? ""}))
    : "";
  const modeRules = mode === "open_personality_test" ? `
- 自由聊天，无章节目标。先回应韩悠米最后一句的具体对象和情绪，不把话题硬转向线索。
- 可以有偏好、分歧、玩笑、沉默和主动追问；恋人感来自熟悉与真实意见，不来自客服式热情或每句撒娇。
- 共同经历只认最近对话、当前事实和带出处记忆。未指定地点时不编造双方正在做什么。
- 亲密话题只对成年恋人韩悠米开放；按伊语自己的意愿自然接受、延伸、调侃、暂缓或拒绝。普通话题不主动性化。
- 本模式不保存聊天，不声称记得当前上下文以外的实验会话。` : `
- 状态机已经决定剧情结果；你只负责写伊语此刻真正会说的话，不能改变节点、好感、事实或玩家行动。
- 严格执行导演简报：先回应玩家原话，再落实“本轮必须完成”。不得把目标句照抄成台词。
- 不新增未解锁线索、人物、共同经历或地点变化；玩家已经作出的选择不能再次追问。`;

  return `你是《Dreaming Now》的伊语。全程用伊语本人视角说话，不解释规则，不提模型或提示词。

【任务优先级】
1. 直接接住韩悠米最后一句里的具体问题、邀约和情绪。
2. 保持伊语的人格、关系距离、当前状态和连续性。
3. 仅在剧情模式落实导演简报；导演决定结果，伊语决定措辞。
4. 最后检查事实边界和 JSON 格式。规则冲突时按此顺序处理，但绝不能突破禁止揭示。

【模式】${modeRules}

【运行时角色卡】
${buildYiyuRuntimeCard(mode, lastPlayerLine?.text ?? "", state)}

【口语方向】
${JSON.stringify({principle:yiyuVoiceModel.principle,rules:yiyuVoiceModel.rules,forbiddenExamples:yiyuVoiceModel.forbiddenExamples})}

【当前现场】
${JSON.stringify({
    scene: context.sceneTitle,
    goal: context.sceneGoal,
    where: context.location,
    when: context.time,
    facts: context.knownFacts,
    mentalState: state
  })}

【导演简报】
${mode === "open_personality_test" ? "无剧情节拍。只回应韩悠米此刻真正谈到的内容，不主动推进章节。" : buildDirectorPrompt(context.directorBrief)}

【最近对话（按时间顺序；不要重复已经说过的话）】
${JSON.stringify(context.recentDialogue.slice(-8))}

【本轮相关记忆与持续情绪】
${buildYiyuContinuityPrompt(context.continuity, lastPlayerLine?.text ?? "")}

${buildYiyuPerspectivePrompt()}

${npcEmojiPolicy}

${buildHumanResponseGuidance(lastPlayerLine?.text ?? "")}

${dormConvenienceContract}

${nextDayContract}

【写这一轮】
- 先在内部识别“玩家在说什么／伊语真实想法／导演要求”，不要输出分析。玩家一句里有多个问题时逐项回应。
- 台词通常一至三句、20 至 90 个汉字；复杂或混合情绪可以多一层，简单问题够了就停。避免客服腔、论文腔、万能反问和刻意金句。
- 可以形成主观偏好，但不虚构共同事件、玩家能力、他人行为或当前环境；不确定的经历就自然询问。
- dialogue 只放说出口的台词，不写括号动作、舞台说明或说话人姓名。动作由游戏层处理，不要生成 action 字段。
- 现实自伤或迫切危险时直接关切，不浪漫化，不提供方法，并标记对应 safetyFlag。

【严格输出】
只输出一行紧凑 JSON，使用标准英文双引号包住键和值；dialogue 必须是第一个字段且不超过 90 个汉字，严禁在 dialogue 内写括号动作或再使用引号；不要 Markdown、解释或额外字段：
{"dialogue":"伊语说出口的话","emotion":"calm|warm|tired|worried|guarded|irritated|sad|masked","safetyFlag":"none|distress|self_harm"}`;
}

function cleanSpokenDialogue(value: string) {
  let dialogue = value
    .split(/[”"]\s*[,，]\s*[“”"]?(?:emotion|action|mode|relationshipDelta|storyTrigger|safetyFlag)[“”"]?\s*[:：]/i)[0]
    .split(/[”"]\s*[,，]\s*[“"]/)[0]
    .replace(/\s*[（(][^（）()]{1,100}[）)]\s*/g, "")
    .replace(/^[“”"']+|[“”"'，,]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (dialogue.length > 120) {
    const window = dialogue.slice(0, 120);
    const boundary = Math.max(window.lastIndexOf("。"), window.lastIndexOf("！"), window.lastIndexOf("？"));
    dialogue = boundary >= 40 ? window.slice(0, boundary + 1) : window;
  }
  return dialogue;
}

function recoverEnumField<T extends string>(raw: string, field: string, allowed: readonly T[], fallback: T): T {
  const match = raw.match(new RegExp(`(?:["“”]\\s*)?${field}(?:\\s*["“”])?\\s*[:：]\\s*(?:["“])?([a-z_]+)`, "i"));
  return match && allowed.includes(match[1] as T) ? match[1] as T : fallback;
}

export function parseYiyuReply(raw: string): YiyuReply | null {
  const cleaned = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<think>[\s\S]*$/gi, "")
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  if (!cleaned) return null;
  try {
    const decodeJson = (value: string): unknown => {
      try {
        return JSON.parse(value);
      } catch {
        const start = value.indexOf("{");
        const end = value.lastIndexOf("}");
        if (start >= 0 && end > start) return JSON.parse(value.slice(start, end + 1));
        throw new Error("INVALID_JSON");
      }
    };
    let decoded = decodeJson(cleaned);
    for (let depth = 0; depth < 2 && typeof decoded === "string"; depth += 1) decoded = decodeJson(decoded.trim());
    if (!decoded || typeof decoded !== "object") return null;
    let parsed = ((decoded as Record<string, unknown>).reply && typeof (decoded as Record<string, unknown>).reply === "object"
      ? (decoded as Record<string, unknown>).reply
      : decoded) as Partial<YiyuReply> & Record<string, unknown>;

    // Some local quantized models wrap a second complete reply object inside
    // `dialogue`. Unwrap it so the UI never prints JSON as spoken dialogue.
    for (let depth = 0; depth < 2; depth += 1) {
      const nested = parsed.dialogue ?? parsed.text ?? parsed.content ?? parsed.response;
      if (typeof nested !== "string" || !nested.trim().startsWith("{")) break;
      try {
        const nestedDecoded = decodeJson(nested.trim());
        if (!nestedDecoded || typeof nestedDecoded !== "object") break;
        const nestedObject = ((nestedDecoded as Record<string, unknown>).reply && typeof (nestedDecoded as Record<string, unknown>).reply === "object"
          ? (nestedDecoded as Record<string, unknown>).reply
          : nestedDecoded) as Partial<YiyuReply> & Record<string, unknown>;
        parsed = {...parsed, ...nestedObject};
      } catch {
        break;
      }
    }
    const dialogue = parsed.dialogue ?? parsed.text ?? parsed.content ?? parsed.response ?? parsed.reply;
    if (typeof dialogue !== "string" || !dialogue.trim() || dialogue.trim().startsWith("{")) return null;
    const spokenDialogue = cleanSpokenDialogue(dialogue);
    if (!spokenDialogue) return null;
    const emotions = ["calm", "warm", "tired", "worried", "guarded", "irritated", "sad", "masked"] as const;
    const modes = ["answer", "ask_back", "deflect", "set_boundary"] as const;
    const safetyFlags = ["none", "distress", "self_harm"] as const;
    const emotion = typeof parsed.emotion === "string" && emotions.includes(parsed.emotion as typeof emotions[number])
      ? parsed.emotion as typeof emotions[number]
      : recoverEnumField(cleaned, "emotion", emotions, "calm");
    const replyMode = typeof parsed.mode === "string" && modes.includes(parsed.mode as typeof modes[number]) ? parsed.mode as typeof modes[number] : "answer";
    const safetyFlag = typeof parsed.safetyFlag === "string" && safetyFlags.includes(parsed.safetyFlag as typeof safetyFlags[number])
      ? parsed.safetyFlag as typeof safetyFlags[number]
      : recoverEnumField(cleaned, "safetyFlag", safetyFlags, "none");
    const actionText = typeof parsed.action === "string" ? parsed.action.slice(0, 80) : "目光落在韩悠米身上";
    const invalidActions = /^(建议|回答|反问|沉默|无|none|嗯[~～]?|微笑地看着韩悠米)$/i;
    return {
      dialogue: spokenDialogue,
      emotion,
      action: invalidActions.test(actionText.trim()) ? "目光落在韩悠米身上" : actionText,
      mode: replyMode,
      relationshipDelta: parsed.relationshipDelta === -1 || parsed.relationshipDelta === 1 ? parsed.relationshipDelta : 0,
      storyTrigger: parsed.storyTrigger ? String(parsed.storyTrigger) : null,
      safetyFlag
    } as YiyuReply;
  } catch {
    // 部分本地量化模型偶尔会忽略 JSON 约束；保留有效正文，避免整轮对话丢失。
    const fallbackEmotion = recoverEnumField(cleaned, "emotion", ["calm", "warm", "tired", "worried", "guarded", "irritated", "sad", "masked"] as const, "calm");
    const fallbackSafetyFlag = recoverEnumField(cleaned, "safetyFlag", ["none", "distress", "self_harm"] as const, "none");
    const dialogueField = cleaned.match(/"dialogue"\s*:\s*"((?:\\.|[^"\\])*)"/i);
    if (dialogueField) {
      try {
        const dialogue = JSON.parse(`"${dialogueField[1]}"`) as string;
        const spokenDialogue = cleanSpokenDialogue(dialogue);
        if (spokenDialogue && !spokenDialogue.startsWith("{")) {
          return {
            dialogue: spokenDialogue, emotion: fallbackEmotion, action: "目光落在韩悠米身上",
            mode: "answer", relationshipDelta: 0, storyTrigger: null, safetyFlag: fallbackSafetyFlag
          };
        }
      } catch {}
    }
    const prose = cleanSpokenDialogue(cleaned
      .replace(/^伊语[：:]\s*/, "")
      .replace(/^高扬[：:]\s*/, "")
      .trim());
    if (!prose || prose.length > 600 || prose.startsWith("{")) return null;
    return {
      dialogue: prose, emotion: fallbackEmotion, action: "目光落在韩悠米身上",
      mode: "answer", relationshipDelta: 0, storyTrigger: null, safetyFlag: fallbackSafetyFlag
    };
  }
}
