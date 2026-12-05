# Dreaming Now 模块迁移总指南

模块目录迁移已完成。此文件用于说明职责边界，不得再次从旧单体页面恢复项目。2026-09-11 用户确认只保留当前 UI 和封面；所有新任务先读 `docs/CURRENT_VERSION.md`、`modules/ui/DESIGN_DIRECTION.md` 与四份 STATUS，禁止恢复旧红色漫画交互。

## 分支职责

| 分支 | 负责内容 | 不负责内容 |
| --- | --- | --- |
| Galagame程序 | 运行时、剧情状态机、存档、API、本地模型接入 | 视觉稿、台词创作、具体 UI 美化 |
| Galagame_美术资产 | 场景、立绘、道具、图标、音频及资产规范 | 游戏逻辑、对话判断、组件交互 |
| Galagame_对话 | 剧本节点、角色 PE、回复逻辑、推荐输入、语义事件 | 页面布局、存档实现、素材加工 |
| Galagame_UI交互 | 页面结构、组件、动画、热点、响应式和可用性 | 擅自推进剧情、改写台词、替换素材 |

## 当前项目事实

- 前端入口是 `modules/ui/GameApp.tsx`；首页用 `HomeLaunch.tsx`，人物用 `CastFolio.tsx`，回应用 `ReplyWorkbench.tsx`。样式由 `game.css`、`home-launch.css`、`interaction.css` 与最终 `presentation.css` 组成；封面为 `menu-night-manuscript.png` 当前文件。
- 当前主要制作范围是第 00 章第 01 节；未开放章节应保持锁定。
- 剧情推进必须由确定性状态机控制，模型只负责理解输入和润色回复。
- 伊语接口为 `POST /api/yiyu`，角色资料位于 `modules/dialogue/characters/`。
- 剧情存档键为 `dreaming-now:story-save`，设置键为 `dreaming-now:settings`。
- 余秋工位中的木质密码盒是“点击后带走”的任务物品，不是密码解谜。

## 推荐目录边界

```text
app/                         # 框架路由、API 与稳定转发入口
modules/program/             # 数据库、本地模型、运行时和存档
modules/dialogue/chapters/   # 章节与场景数据
modules/dialogue/characters/ # 角色资料、PE、类型
modules/art/                 # 原始美术素材与资产规范
modules/ui/                  # 页面、样式、组件与交互
public/assets/               # 正式运行时美术与音频
docs/branches/               # 四个模块的交接说明
```

## 共享数据契约

各分支不要直接读取彼此内部实现，应通过稳定对象交换数据：

```ts
type DialogueTurn = {
  speaker: string;
  text: string;
  emotion?: string;
};

type StoryEvent = {
  type: string;
  payload?: Record<string, unknown>;
};

type SceneViewModel = {
  sceneId: string;
  backgroundAsset: string;
  characters: Array<{ id: string; pose: string; active: boolean }>;
  dialogue: DialogueTurn[];
  recommendations: string[];
};

type AssetEntry = {
  id: string;
  kind: "background" | "portrait" | "prop" | "audio" | "ui";
  src: string;
};
```

事件名、资源 ID 和场景 ID 一旦被其他模块使用，不得静默改名。

## 迁移顺序

1. 冻结当前可运行版本并记录关键路径截图。
2. 程序分支先抽离公共类型、状态机和存档适配层。
3. 对话分支将剧本内容改成纯数据与语义事件。
4. 美术分支建立资产清单，保留旧路径兼容映射。
5. UI 分支将 `modules/ui/GameApp.tsx` 拆成组件，但不改剧情规则。
6. 每迁移一个模块，都从“新游戏 → 序幕 → 00-1 对话 → 余秋工位”回归一次。

## 合并检查表

- `npm run build` 通过，浏览器控制台无新增错误。
- 新游戏从序幕旁白开始，不直接跳入对话。
- 背景在序幕和第一幕对话中保持一致。
- 存档、设置和 ESC 菜单仍可用。
- 玩家输入不会被错误角色或错误阶段处理。
- 资源无拉伸、透明底正确、16:9 画面不溢出。
- 交互点与画面物体位置一致。
- 未开放章节保持灰色且不可进入。

## 新任务开场方式

在新的任务中先让开发者阅读本总指南，再阅读对应分支说明书，并明确：

> 只修改本分支拥有的模块。遇到跨模块需求，先写清接口和所需资源，不要自行改动其他模块。
