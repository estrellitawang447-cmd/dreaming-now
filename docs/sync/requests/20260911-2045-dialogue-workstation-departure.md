status: resolved
from: dialogue
to: integration
created_at: 2026-09-11 20:45 Asia/Shanghai
blocking: yes

# 盒子调查 → 工作室收尾对话 → 宿舍楼下：剧情已实现，待 UI 与背景接入

## 用户本轮明确要求

拿到盒子后出现“继续”，玩家仍可查看其他物品；点击继续先回工作室，悠米与伊语聊几句，再进入宿舍楼下。不能从工位直接跳宿舍，不能要求查看全部物品或输入密码。

## 本轮交付与边界

剧情模块 `modules/dialogue/chapters/chapter-00/scene-02.ts` 已提供确定性调查、报告、离场与到达逻辑和台词。`Scene01State.workstation` 为可选持久化字段，旧存档兼容。未修改 GameApp、存档版本、资源或共享节点 ID，网页尚未接通。

这是原请求 `20260825-1328-ui-workstation-story-events` 的离场及报告状态部分实现；原请求的全部物品历史旁白仍待补充，不能标记原请求 resolved。

## 接入方式（总集成协调 UI）

1. 正式剧情工位首次进入时用 `scene01State.workstation ?? createWorkstationState(scene01State.branch)`。始终把后续返回状态写回 `scene01State.workstation`，沿用现有整份 scene01State 保存；读档不可无条件重新初始化。世界解谜实验使用独立临时状态，不写正式剧情。
2. `inspectWorkstationItem(itemId, state)` 接收现有热点 ID；盒子为 `archive-box`，报告为 `crumpled-paper`，电脑为 `computer-screen`。普通详情继续沿用现有 UI。点盒子即拿走，不加解锁输入。
3. `workstationView(state)` 返回 scene、line、showYiyu、canInspect、showContinue、canContinue、canAdvance、shockActive。`showContinue` 控制常驻按钮；`canContinue` 控制禁用；不要依赖最后查看的物品。详情关闭后按钮仍在。报告播放期间保留按钮但禁用，热点暂停。
4. 继续按钮调用 `leaveWorkstation`，同步关闭道具详情/电脑/分镜/旁白浮层，按 view.scene 切回正式工作室背景 `scene-00-transition-01-studio-entrance.png`，呈现 view.line。此时仍属于 00-2 的子阶段，无需占用已有 00-3“另一个她”。
5. 台词逐字及逐句读完后调用 `advanceWorkstationBeat`，仅将新出现的 line 追加一次回看；说话者“韩悠米”映射既有玩家高亮“你”。固定过渡中隐藏自由输入，避免误调用 advanceScene01 又回到 puzzle。
6. 报告序列结束返回工位；离场序列最后一句读完才切到 dormitory。`shockActive` 到离开工作室才清除，已看报告的事实永久保留。旧分支 alone 不重新出现伊语；正常同行分支为用户要求的两人对话。
7. dormitory 为本轮叙事终点，保留到达旁白、保存和菜单；后续剧情未编写，不要继续调用 00-1 输入逻辑。读档在 studio_departure 或 dormitory 时恢复相应背景和当前台词，不播放开头工作室序幕。

## 美术依赖

当前 `public/assets/art/backgrounds/` 没有宿舍楼下场景图。由美术提供深夜大学宿舍楼入口（门灯、台阶、校园夜色），沿用已确定画风，不烘焙角色和 UI；正式路径由总集成确认并记录。不得用工作室图片冒充宿舍或引用不存在的图片。现有工作室与人物资产可复用。

## 验收

- 未找盒子不得继续；找到后查看任意普通物品仍能继续。
- 先盒子后报告、先报告后盒子两种顺序均可完成；报告中不能跳过对话离场。
- 点继续确实先看到工作室与两人轮流说话，最后一句读完才看到宿舍楼下。
- 工位、报告、工作室对话中途和宿舍楼下的保存/读取均恢复当前阶段；新游戏清空状态。
- 世界解谜实验不改变正式存档或剧情。
- 当前剧情模块 5 项领域测试覆盖上述状态流转与 JSON 往返；UI、背景、实际浏览器存档仍需集成验收。


## 2026-09-11 接入完成

用户明确要求在本地新版修复工位卡点并接入已交付宿舍图，本轮执行 UI 接入与集成验证。此前正文为交付时说明；“背景尚缺”“网页未接通”已被本记录覆盖。

- GameApp 已调用 scene-02 的状态及投影；拿盒子后常驻继续，普通物品仍可看，点继续清理详情后回工作室；逐句读完进入宿舍。阶段保留在现有 scene01State.workstation 中，沿用整份状态保存，不改存档版本/节点 ID。
- 正式盒子详情只展示盒子图片，移除交互拨轮，新增返回工位入口。世界实验的现有玩法和正式剧情隔离。
- 宿舍背景采用美术正式资源 /assets/art/backgrounds/scene-dorm-entrance-summer-night.png；工作室、人物、主页、新版蓝色 UI 继续使用当前文件。
- 固定剧情中不显示自由回复；到达宿舍显示到达旁白，保留保存和菜单，未擅自扩展下一段剧情。报告期间暂停热点/继续，详情盖住对话时暂停打字；alone 分支隐藏伊语。
- 浏览器实测：从原有 00-2 存档进入，盒子 → 返回工位 → 眼镜详情 → 返回 → 继续 → 工作室双人逐句对话 → 宿舍楼下，新背景截图核对正常；控制台无 error/warn。
- 未覆盖用户存档，未操作新游戏；真实保存/重载新阶段未实测，JSON 序列化/分支由领域测试覆盖。报告两种顺序、alone 由领域测试覆盖，未完整实机重走。
- 旧请求 20260825-1328 的普通物品历史旁白仍未全部落实，因此旧请求保持 open。
