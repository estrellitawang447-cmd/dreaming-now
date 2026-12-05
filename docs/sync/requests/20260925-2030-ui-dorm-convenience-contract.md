status: resolved
from: ui
to: dialogue
created_at: 2026-09-25 20:30 Asia/Shanghai
blocking: yes

# 00-3 宿舍楼下与 00-4 便利店可玩剧情契约

## 原因

用户要求依据 `剧本/序章-宿舍楼下至便利店.txt` 推进完整可玩体验，并在语义 beat 上切换人物立绘。当前 `scene-02.ts` 只把玩家带到宿舍楼下等待态；没有 00-3/00-4 状态机、分支记录、逐 beat 投影或保存恢复字段。UI 不能复制剧本事实或自行判定“说破报告”等剧情语义。

## 请求的稳定 view model

请由剧情模块实现可序列化的 00-3/00-4 状态与纯函数，并向 UI 投影：

- `scene`：`dormitory | convenience_store | ending`
- `beat`：稳定语义 beat ID，不用台词文本充当 ID
- `speaker`、`emotion`、`poseKey`、`backgroundKey`
- `inputAvailable`、`recommendations`
- `branchFlags`：至少覆盖保持隐瞒、温和关心、报告说破、道歉/尊重、持续追问导致关系下降、拒绝夜宵、余秋已退场
- `actors`：韩悠米/伊语/余秋的可见性及各自 emotion/poseKey
- `nextAction`：`advance | await_input | finish`

同时提供自由输入意图处理、逐 beat 推进和旧 `scene-02` 宿舍等待态到 00-3 的确定迁移。固定播放阶段必须返回 `inputAvailable: false`；推荐只提供文本，不自动提交。状态需随现有正式存档保存并在刷新后恢复，不改变既有事实边界。

## 必须覆盖的路线

- 正常隐瞒；温和关心；说破后道歉并尊重边界；持续追问导致关系反馈下降。
- 余秋拿盒后退场，之后不再显示或发言。
- 拒绝夜宵时跳过 00-4 店内段；同意时完成便利店谈话与收束。
- 未补完的“余秋过往”只能使用剧本现有中性占位，不新增身份、诊断、家庭或身体经历事实。

## UI 已准备

`modules/ui/scenePresentation.ts` 已定义同形的表现层类型、透明 cutout fallback、说破分支姿态锁定与退场隐藏规则；剧情契约就绪后 UI 再接真实状态，不伪称当前已可玩。

## 验收

上述路线均有纯函数测试和 JSON 往返测试；输入锁不会穿透固定 beat；刷新恢复 scene/beat/branchFlags/actors；剧情 STATUS 更新后通知 UI 接入。

## 2026-09-27 完成记录

- 剧情已交付 `scene-03-04.ts` 的可序列化状态与 view；UI 已接入 00-3/00-4、固定 beat 锁、自由输入、余秋退场显隐、便利店跳过/进入和可选存档字段。
- 00-3/00-4 正式背景与部分情绪立绘已经使用稳定路径；缺失姿态保持安全 fallback。
- 领域/UI 回归和 Mac 生产构建通过。真实浏览器隔离存档的全路线保存/刷新由总集成回归继续覆盖，不再阻塞契约本身关闭。
