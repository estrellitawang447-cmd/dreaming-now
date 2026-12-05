status: open
from: ui
to: dialogue
created_at: 2026-08-25 13:28 Asia/Shanghai
blocking: yes

# 余秋工位调查事件、报告特殊对话与离场条件

## 背景

余秋工位的物品热点与详情 UI 已完成。现在需要把调查行为接入权威剧情状态机，不能只用 UI 本地状态，否则读档后会丢失调查顺序、报告对话进度和持续情绪。

## 用户确认的剧情规则

1. 玩家每次点击可调查物品时，底部播放一条旁白字幕，说明它是余秋的什么东西，以及韩悠米曾在什么时候见余秋拿出或使用过。
2. 点击原木密码盒后：
   - 标记盒子已经找到并由韩悠米带走。
   - 解谜画面出现“进入下一段对话”的交互按钮。
   - 玩家可以继续探索工位。
   - 该离场按钮一旦出现，在离开工位前始终显示。
3. 点击诊断报告后，触发韩悠米与伊语的一轮特殊对话；两人都非常震惊。
4. 调查顺序必须记忆：
   - 先找到盒子、后查看报告：报告对话结束后仍可选择继续探索或通过常驻按钮离开；后续说话保持明显震惊。
   - 先查看报告、后找到盒子：报告对话结束后返回工位继续调查；未找到盒子前不得离开。找到盒子后才显示/启用进入下一段对话按钮。
5. 诊断报告造成的震惊情绪从报告对话开始持续到角色离开工作室，不能在返回解谜画面或找到盒子时被重置。

## 对话模块所需实现

- 扩展权威剧情状态，至少能持久化：
  - `foundArchiveBox`
  - `viewedMedicalReport`
  - `firstMajorDiscovery: "archive-box" | "medical-report" | null`
  - `reportDialogueComplete`
  - `shockActive`
  - 调查过的普通物品 ID（如需要避免重复旁白或支持存档）
- 提供确定性的工位调查事件入口，不让模型决定事实或节点跳转。
- 提供每个物品对应的旁白字幕文案；文案需包含物品归属和韩悠米过去见余秋使用它的情境。
- 提供诊断报告特殊对话序列，明确每句说话者、文本、情绪与结束后返回工位的事件。
- 提供离开工位进入下一段对话的确定性事件与目标节点；当前 `Scene01Reply.node` 只支持 `00-1 | 00-2`，需要补充下一节点契约。
- 将上述新增状态纳入现有剧情存档可序列化结构。

## 建议给 UI 的稳定契约

具体命名可由对话模块确定，但应覆盖以下能力：

```ts
type WorkstationItemId = "archive-box" | "crumpled-paper" | "character-charm" | "small-plant" | "boxed-figure" | "reference-stack" | "sticky-note" | "eraser" | "snack-bag" | "glasses" | "computer-screen" | "storyboard";

inspectWorkstationItem(itemId, sceneState) => {
  state;
  narration: string;
  dialogue?: Array<{ speaker: "韩悠米" | "伊语" | "旁白"; text: string; emotion: string }>;
  returnToInvestigation: boolean;
  canLeaveWorkstation: boolean;
}

leaveWorkstation(sceneState) => {
  state;
  node;
  dialogue;
}
```

## UI 接入验收条件

1. 所有热点点击后均能从剧情模块取得旁白字幕。
2. 报告特殊对话播放时暂停工位热点，结束后回到同一工位状态。
3. 盒子找到后常驻显示离场按钮；未找到盒子时按钮不存在或不可用。
4. 两种调查顺序均按用户规则运行，并在保存/读取后保持。
5. `shockActive` 持续影响报告之后直到离开工作室的角色表现。

## 完成记录

- 等待对话模块实现并在本文件标记 `resolved`。

### 2026-09-11 部分交付，仍 open

- `modules/dialogue/chapters/chapter-00/scene-02.ts` 已提供调查状态、报告短对话、返回工位、拿盒子后可继续探索、工作室离场对话与宿舍楼下到达；`Scene01State.workstation` 可保存完整状态。
- API 以 state 纯函数加 workstationView 投影实现，详见 `20260911-2045-dialogue-workstation-departure` 的具体接入说明；未修改共享节点 ID。
- 用户本轮明确离场顺序为工位 → 工作室对话 → 宿舍楼下；alone 分支尊重此前伊语已离开的事实。
- 5 项工位领域测试通过，两种调查顺序与存储往返覆盖；网页尚未接入、宿舍背景尚缺，所有普通物品的历史旁白仍未完成，故不标记 resolved。
