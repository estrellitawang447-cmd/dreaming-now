status: open
from: dialogue-characters
to: 剧情、UI
created_at: 2026-09-25 21:10 Asia/Shanghai
blocking: yes

# 接入 00-3/00-4 人物语义与 poseKey 契约

## 原因

`剧本/序章-宿舍楼下至便利店.txt` 已确定宿舍楼下、余秋归还盒子、说破报告、余秋退场与便利店夜宵的剧情事实，但现有 `scene-02.ts` 只到宿舍楼下等待态。人物任务已在 `modules/dialogue/characters/scene-03-04.ts` 提供不改变剧情状态的输入语义、多意图、人物边界、fallback 与 emotion/poseKey 契约，不能越界把它实现成 chapters 状态机。

## 剧情任务需要实现

- 新增可序列化的 00-3/00-4 运行时状态与稳定 beat ID；从现有宿舍等待态确定迁移。
- 每个自由输入点先调用或等价消费人物层多意图：正常隐瞒、温和关心、过度保证、说破、诚实道歉、尊重边界、持续追问、甩锅伊语、拒绝夜宵、陪同入店、便利店反思。
- 同一句命中多个意图时必须全部保留；人物先回应玩家真实内容，再执行状态机已决定的推进。
- 状态机独占：通知余秋下楼、交还盒子、余秋退场、是否进入便利店、关系反馈、节点跳转与保存字段。模型和人物 plan 均不得决定这些结果。
- 说破后余秋明确“现在不想说”；继续逼问时结束谈话并拉开距离。不得新增身份、诊断、身体经历、就医原因或盒内物品。
- 推荐句只作为可编辑草稿，不自动提交。固定播放 beat 锁定输入。

## emotion / poseKey 稳定契约

- `emotion` 继续使用现有 `YiyuEmotion`：`calm|warm|tired|worried|guarded|irritated|sad|masked`，不得静默改类型。
- 伊语：`yiyu.worried_restrained`、`yiyu.awkward_avoidance`、`yiyu.guilty_apology`、`yiyu.relieved_tease`、`yiyu.serious_reflection`、`yiyu.warm_relaxed`。
- 余秋：`yuqiu.hurried_apology`、`yuqiu.relieved_box`、`yuqiu.suspicious_notice`、`yuqiu.hurt_guarded`、`yuqiu.restrained_farewell`。
- 映射权威在 `dormConveniencePoseEmotion`。poseKey 是语义演出标记，不代表资源已经交付；UI 应使用已有安全 fallback，等美术稳定资源覆盖。

## 推荐句与 fallback

- 推荐句沿用权威剧本各触发点，UI 只填草稿。
- 人物 fallback 由 `planDormConvenienceCharacterReply` 和 `createYuqiuSceneFallbackReply` 提供；剧情可按 beat 消费，但必须自行决定状态变化。
- 普通 00-3/00-4 不得因项目 R18 能力主动色情化；只有玩家在当前对话明确主动进入双方自愿的成人亲密话题时，才按现有全局规则处理。

## 验收

- 纯函数覆盖上述代表输入、多意图合并、JSON 往返、旧存档迁移、固定 beat 输入锁、余秋退场后不再显示/发言、拒绝夜宵跳过店内段。
- UI 接入后验证 poseKey 切换、fallback 无 404、推荐只填草稿、刷新恢复和完整流程。

