# 美术模块

负责场景、立绘、道具、图标、音频和素材规范。

## 生成总执行（2026-10-04）

所有待重做图片从零重新生成，不在现有图上修改或做风格迁移；旧图只提供设定、规划和风格依据。候选不合格则重新生成，不叠加修图。完整约束见根目录 `AGENTS.md` 与 `ART_DIRECTION.md`，优先于历史制作方法。

## 当前有效基线（2026-09-22）

- 当前唯一主页背景：`public/assets/art/backgrounds/menu-night-manuscript.png`，1920×1080；用户认可的六人夏夜工作室群像，伊语为白吊带/浅蓝衬衫/黑裙黑丝，知微在当前图中仍为牛仔裙。源稿 `modules/art/reviews/menu-camisole-selected.png` 保留。
- 本次清理必须保持封面字节不变，SHA256：`8867E21ABA1220A93FDBF800919C715FDA3D334640036961E99AB924B0055A4B`。
- 用户现行方向：夏季校园、蓝色夜景配局部暖灯、自然人物互动、服装与材质因角色而异、减少斑驳和 AI 微纹理。知微为团队中年龄最大，后续造型应成熟；当前封面存在厚衣和幼态衣装，不代表已完成夏装统一，不在清理任务中擅自重绘。
- 新增可用场景：`public/assets/art/backgrounds/scene-dorm-entrance-summer-night.png`，纯背景；剧情接入状态以 UI/对话当前记录为准。
- `reviews/` 只保留当前采用源稿 `menu-camisole-selected.png`、紧邻上一版源稿 `wardrobe-five/02.png`、对应提示词和仍在使用的宿舍场景提示词。其他抽卡候选和旧封面已按用户要求清理，不得从旧记录恢复。
- 本模块不修改 UI 交互、剧情或项目交接文件。清理资产前先移除调用方引用，章节/剧情/人物衣装不能仅因含红色而删除。

- `source/`：原始参考图与制作源素材。
- `public/assets/art/backgrounds/`：正式背景与场景。
- `public/assets/art/characters/`：角色立绘、表情和人物展示图。
- `public/assets/art/props/`：剧情道具和线索图。
- `public/assets/art/ui/`：头像、图标等界面素材。
- `public/assets/audio/`：运行时音频。

正式素材移动或改名时，必须同步更新代码引用；已用于剧情的资源路径不能静默变化。

## 最新版本规则

- `public/assets/` 只保存游戏当前实际使用的版本。
- 正式运行素材使用稳定文件名，不再追加 `-v2`、`-v3` 等历史编号。
- 迭代素材时使用根目录 `Update-ProjectAsset.ps1` 替换同名文件并保持资源路径不变；脚本只保留当前版和 `.previous/` 中的紧邻上一版。
- 临时生成图和对比稿不要放入 `public/assets/`；确认采用后再覆盖正式文件。
- 代码/文本追溯使用 Git；二进制素材最多保留一个 previous，不长期堆放更多旧副本。
