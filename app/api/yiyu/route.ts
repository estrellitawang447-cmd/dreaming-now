import { buildYiyuSystemPrompt, openChatYiyuMentalState, parseYiyuReply } from "@/modules/dialogue/characters/yiyu";
import { buildGaoyangSystemPrompt, openChatGaoyangMentalState, parseGaoyangReply } from "@/modules/dialogue/characters/gaoyang";
import type {DirectorBrief} from "@/modules/dialogue/director";

type ChatLine = {speaker: string; text: string};

const removeThinking = (content: string) => content.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();

const adultFictionGuidance = [
  "本作是全员明确成年的 R18 虚构恋爱游戏。",
  "当玩家主动进入、或导演简报已经建立双方自愿的成人亲密语境时，保持角色人格与关系进度，允许自然、直接、具体地表达欲望和性，不要回避、说教、跳出角色或用含糊套话代替回应。",
  "不要主动把普通对话色情化，也不要越过导演事实、人物意愿或当前关系阶段。"
].join("\n");

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as {
    message?: string;
    history?: ChatLine[];
    character?: "伊语" | "高扬";
    mode?: "open_personality_test" | "story_scene";
    story?: {
      scriptedReply?: string;
      directorBrief?:DirectorBrief;
      sceneId?: string;
      sceneTitle?: string;
      sceneGoal?: string;
      location?: string;
      time?: string;
      knownFacts?: string[];
    };
  };
  const message = body.message?.trim();
  if (!message) return Response.json({error: "EMPTY_MESSAGE"}, {status: 400});

  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  const character = body.character === "高扬" ? "高扬" : "伊语";
  const mode = body.mode === "story_scene" ? "story_scene" : "open_personality_test";
  const scriptedReply = body.story?.scriptedReply?.trim();
  if (mode === "story_scene" && (!body.story?.directorBrief || character !== "伊语")) {
    return Response.json({error: "INVALID_STORY_REQUEST"}, {status: 400});
  }
  const recentYiyuDialogue = history.flatMap((line) => {
    const speaker = line.speaker === "伊语" ? "伊语" : line.speaker === "你" || line.speaker === "韩悠米" ? "韩悠米" : null;
    return speaker ? [{speaker, text: line.text} as const] : [];
  });
  const system = character === "高扬" ? buildGaoyangSystemPrompt({
    mode: "open_personality_test", sceneId: "WORLD-GAOYANG-LAB", sceneTitle: "高扬专属会话",
    sceneGoal: "无剧情目标，只测试高扬人格与自由对话", location: "抽象人物调试空间，不预设现实地点", time: "不指定",
    knownFacts: ["韩悠米创办了游戏工作室，高扬负责游戏策划。", "高扬是理科高材生，擅长系统拆解问题，也关注团队成员的感受。", "这是开放人物测试，没有当前节点或强制推进。"],
    recentDialogue: [...history, {speaker: "韩悠米", text: message}], mentalState: openChatGaoyangMentalState
  }) : buildYiyuSystemPrompt(mode === "story_scene" ? {
    mode,
    directorInstruction: `固定文本仅是模型离线时的兜底，不得照抄或逐句润色：${scriptedReply||"无"}。请依据 directorBrief 守住剧情语义，并结合玩家原话与历史从零生成伊语的自然回复。`,
    directorBrief:body.story?.directorBrief,
    sceneId: body.story?.sceneId || "00-1",
    sceneTitle: body.story?.sceneTitle || "00章 第一幕",
    sceneGoal: body.story?.sceneGoal || "维持当前脚本节点",
    location: body.story?.location || "深夜的游戏工作室",
    time: body.story?.time || "深夜",
    knownFacts: body.story?.knownFacts || [],
    recentDialogue: [...recentYiyuDialogue, {speaker: "韩悠米", text: message}],
    mentalState: openChatYiyuMentalState
  } : {
    mode,
    sceneId: "WORLD-YIYU-LAB",
    sceneTitle: "伊语专属会话",
    sceneGoal: "无剧情目标，只测试伊语的性格连续性、关系距离、情绪和表达方式",
    location: "抽象人物调试空间，不预设现实地点",
    time: "不指定",
    knownFacts: [
      "韩悠米与伊语正在校外同居。",
      "两人处于稳定恋爱关系，伊语是主动追求的一方。",
      "韩悠米与伊语均为成年人；开放测试允许呈现伊语完整的亲密人格，不按话题类别过滤回复。",
      "Gina 是两人共同照顾的加菲猫。",
      "韩悠米创办了游戏工作室；伊语担任美术指导，高扬负责游戏策划，许知微负责剧本创作，夏澄是核心开发成员。",
      "余秋与序章的秘密有关；伊语可以谈论自己已知的人物与事件，但不能把未解锁事实当作已发生事实。",
      "这是一场开放人物调试会话：保留完整世界记忆，但没有当前剧情节点和强制推进目标。"
    ],
    recentDialogue: [...recentYiyuDialogue, {speaker: "韩悠米", text: message}],
    mentalState: openChatYiyuMentalState
  });

  try {
    const ollamaResponse = await fetch("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      headers: {"content-type": "application/json"},
      body: JSON.stringify({
        model: "qwen3.5:9b-q4_K_M",
        stream: false,
        think: false,
        format: "json",
        messages: [
          {role: "system", content: `${adultFictionGuidance}\n\n${system}`},
          {role: "user", content: mode === "story_scene" ? `玩家刚才说：${message}\n请按导演语义和伊语此刻的生活状态，自由生成她真正会说的话。不要复述固定脚本。` : message}
        ],
        options: mode === "story_scene"
          ? {temperature: 0.72, top_p: 0.9, repeat_penalty: 1.12, num_ctx: 8192, num_predict: 300}
          : {temperature: 0.72, top_p: 0.9, repeat_penalty: 1.08, num_ctx: 8192, num_predict: 420}
      }),
      signal: AbortSignal.timeout(1_200_000)
    });
    if (!ollamaResponse.ok) {
      const ollamaError = await ollamaResponse.text();
      throw new Error(`OLLAMA_${ollamaResponse.status}: ${ollamaError}`);
    }
    const data = await ollamaResponse.json() as {message?: {content?: string; thinking?: string}; response?: string};
    const raw = removeThinking(data.message?.content || data.response || data.message?.thinking || "");
    const reply = character === "高扬" ? parseGaoyangReply(raw) : parseYiyuReply(raw);
    if (!reply) throw new Error("INVALID_MODEL_REPLY");
    return Response.json({reply, source: "qwen3.5-9b:q4_k_m"});
  } catch (error) {
    return Response.json({error: "LOCAL_MODEL_UNAVAILABLE", detail: error instanceof Error ? error.message : "UNKNOWN_MODEL_ERROR"}, {status: 503});
  }
}
