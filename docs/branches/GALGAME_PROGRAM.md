# Galagame程序：专用说明书

## 目标

维护游戏能够稳定运行的“骨架”：剧情状态、页面流程、存档、本地模型接口和模块间事件。这个分支以正确性优先，不负责重新设计视觉。

## 所有权范围

- `app/api/`
- `modules/program/`
- 章节状态机及公共 TypeScript 类型
- 本地存档、设置读写、版本迁移
- Ollama / Qwen 请求、超时、异常降级
- 路由和场景装配

修改 `modules/ui/GameApp.tsx` 时，只处理页面装配与逻辑抽离，不顺手调整视觉。

## 必须保持的规则

1. 模型不能直接决定剧情进入哪个节点，只能返回意图、语气或候选事件。
2. 状态机验证事件是否允许，再更新剧情状态。
3. 第一次进入且 00-1 未完成时显示引导；完成后不重复显示。
4. 新游戏清除剧情进度并从序幕开场，不清除用户主动保留的设置。
5. 进入游戏时背景音乐从头播放；正式剧情动画开始后按场景规则切换。
6. 余秋工位密码盒点击后触发“取得任务物品”，不得弹出密码输入玩法。

## 建议拆分

```text
modules/program/runtime/story-machine.ts
modules/program/runtime/save-store.ts
modules/program/runtime/settings-store.ts
modules/program/runtime/events.ts
modules/program/runtime/model-client.ts
modules/program/runtime/view-model.ts
```

## 模型接口原则

- 前端只请求本项目 API，不直接调用 Ollama。
- API 必须校验输入长度、角色和模式。
- 区分 `story` 与 `open_chat` 模式。
- 模型不可用时返回符合当前节点的本地降级文本，不得卡死流程。
- 不依赖模型输出严格 JSON；应有提取、校验与兜底。

建议响应结构：

```ts
type ModelReply = {
  text: string;
  intent?: string;
  emotion?: string;
  suggestedEvent?: StoryEvent;
  source: "model" | "fallback";
};
```

## 存档要求

- 当前键：`dreaming-now:story-save`。
- 设置键：`dreaming-now:settings`。
- 存档必须包含 `version`，新增字段提供默认值。
- 不直接覆盖无法识别的旧存档；先迁移，失败则提示用户新建存档。

## 验收场景

- 刷新后能恢复到正确剧情阶段。
- GO 后先进入序幕旁白，再进入第一幕对话。
- 伊语问来电者时，回答“余秋”与谎报其他人会进入不同逻辑。
- 接通余秋后伊语按剧情离开；无效输入时不会错误推进。
- 询问盒子位置时，余秋明确告知它在蓝色文件夹下面。
- API 超时或本地模型未启动时，游戏仍可继续。

## 提交规则

- 每次提交只包含一个可验证的逻辑变化。
- 改状态字段时同步更新类型、迁移函数与测试。
- 不修改正式图片像素、构图或命名；资源问题提交给美术资产分支。

## 新任务提示词

> 你负责 Dreaming Now 的程序分支。先阅读 `docs/branches/00_MODULE_MIGRATION_GUIDE.md` 和本文件。保持现有视觉、台词和资产不变，只处理状态机、存档、API、本地模型接入与运行稳定性。任何剧情推进都必须经过确定性状态机。
