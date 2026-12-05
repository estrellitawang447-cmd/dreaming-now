import type { YiyuReply } from "./types";

const includesAny = (text: string, words: string[]) => words.some(word => text.includes(word));

export function createYiyuFallbackReply(playerText: string): YiyuReply {
  if (includesAny(playerText, ["余秋", "里面", "还在", "睡着"])) {
    return {dialogue:"嗯，她今天几乎没离开过电脑。你要去看看她吗？",emotion:"worried",action:"她朝工作室里面看了一眼。",mode:"ask_back",relationshipDelta:0,storyTrigger:null,safetyFlag:"none"};
  }
  if (includesAny(playerText, ["你还好吗", "累不累", "没事吧", "心情"])) {
    return {dialogue:"有一点累，还有一点不想承认我累。满意了吗，韩大制作人？",emotion:"warm",action:"她靠近半步，抬眼看着你笑了一下。",mode:"answer",relationshipDelta:1,storyTrigger:null,safetyFlag:"none"};
  }
  if (includesAny(playerText, ["一起", "等我", "陪我", "回家"])) {
    return {dialogue:"好，我在门口等你。不过只等十分钟——超时的话，你负责抱我回家。",emotion:"warm",action:"她轻轻晃了晃手里的钥匙，故意把尾音拖长。",mode:"answer",relationshipDelta:1,storyTrigger:null,safetyFlag:"none"};
  }
  return {dialogue:"好。那我在门口等你一会儿，别忙得太晚。",emotion:"tired",action:"她揉了揉手腕，没有立刻转身。",mode:"answer",relationshipDelta:0,storyTrigger:null,safetyFlag:"none"};
}

export function createYiyuOpenChatFallbackReply(playerText: string): YiyuReply {
  if (includesAny(playerText, ["累", "休息", "睡觉", "困"])) {
    return {dialogue:"被你看出来了。是有一点累，不过我现在更想听你把话说完。",emotion:"warm",action:"她托着下巴，安静地看向你。",mode:"answer",relationshipDelta:0,storyTrigger:null,safetyFlag:"none"};
  }
  if (includesAny(playerText, ["喜欢", "爱", "想你"])) {
    return {dialogue:"这种话你可以再说一遍。我不嫌多。",emotion:"warm",action:"她抿着笑意，故意没有移开视线。",mode:"answer",relationshipDelta:1,storyTrigger:null,safetyFlag:"none"};
  }
  if (includesAny(playerText, ["工作", "美术", "画", "设计"])) {
    return {dialogue:"可以聊。不过先说好，我认真起来会很挑剔——你想听真话，还是想先被我夸两句？",emotion:"calm",action:"她用指尖轻点了两下手里的画板。",mode:"ask_back",relationshipDelta:0,storyTrigger:null,safetyFlag:"none"};
  }
  return {dialogue:"嗯，我在听。你不用想怎么把话说得漂亮，直接告诉我就好。",emotion:"calm",action:"她稍稍偏过头，把注意力留给你。",mode:"answer",relationshipDelta:0,storyTrigger:null,safetyFlag:"none"};
}
