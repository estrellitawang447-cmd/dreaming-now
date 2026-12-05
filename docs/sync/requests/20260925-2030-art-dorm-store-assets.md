# 00-3 宿舍楼下与 00-4 便利店资产接入请求

- 状态：resolved（美术资产已齐；待 UI / 总集成按稳定路径接入）
- 来源模块：美术
- 目标模块：UI 交互 / 总集成
- 日期：2026-09-25
- 是否阻塞：阻塞 00-3/00-4 正式画面接入

## 已可使用

| scene key | 正式路径 | 尺寸 | alpha | 安全区 |
| --- | --- | --- | --- | --- |
| `dormitory_night` | `/assets/art/backgrounds/scene-dorm-entrance-summer-night.png` | 1920×1080 | PNG 含 alpha 通道，但画面按不透明背景使用 | 左右中景可放双角色；下方约 28% 保持给对话框 |
| `convenience_store_midnight` | `/assets/art/backgrounds/scene-convenience-store-midnight.png` | 1920×1080 | 不透明 RGB PNG | 中央偏左/偏右中景为双角色站位；下方约 25% 为对话框安全区；窗边高脚桌位于后中景 |

便利店背景已按用户参考重做为偏写实电影质感的小型紧凑门店：借鉴 7-Eleven / 罗森常见的窄货架动线、饮料冷柜、热食柜与靠窗高脚位布局，但不复制其商标、包装或可识别品牌设计。冷白荧光、暖色热食蒸汽、深蓝街景和两份待用夜宵形成叙事焦点；没有烘焙人物、UI、对白或商标。旧空旷版本保存在 `.previous/` 同路径。

## 前段伊语立绘已覆盖

以下既有稳定路径已覆盖为同一张新的银紫染发中性母版，旧二进制分别保留在 `.previous/` 同路径：

- `/assets/art/characters/dialogue-yiyu-00-black-deep-v-cutout.png`
- `/assets/art/characters/dialogue-yiyu-00-black-deep-v-question-cutout.png`
- `/assets/art/characters/dialogue-yiyu-00-black-deep-v-surprised-cutout.png`

三张均为 1024×1536 RGBA PNG。现有 UI 无需改路径即可停止显示黑发伊语。当前三路径暂时共用中性姿势，不能据文件名声称疑问/震惊姿势已经重做。

## 2026-09-27 补齐的情绪立绘

图像生成服务恢复后，缺失姿态已全部生成并通过 1024×1536 RGBA 检查；此前的网络阻塞解除。

| poseKey | 正式路径 |
| --- | --- |
| `yiyu.guilty_apology` | `/assets/art/characters/dialogue-yiyu-guilty-apology-cutout.png` |
| `yiyu.relieved_tease` | `/assets/art/characters/dialogue-yiyu-relieved-tease-cutout.png` |
| `yuqiu.hurried_apology` | `/assets/art/characters/dialogue-yuqiu-hurried-apology-cutout.png` |
| `yuqiu.suspicious_notice` | `/assets/art/characters/dialogue-yuqiu-suspicious-notice-cutout.png` |
| `yuqiu.hurt_guarded` | `/assets/art/characters/dialogue-yuqiu-hurt-guarded-cutout.png` |
| `yuqiu.restrained_farewell` | `/assets/art/characters/dialogue-yuqiu-restrained-farewell-cutout.png` |

伊语后续统一基准：人物介绍封面的银紫染发、头顶墨镜、白色吊带、浅蓝滑肩衬衫、黑短裙、蕾丝黑丝；体型为高挑纤细、长腿、利落肩腰线并保留自然成熟曲线的模特感。此前正式剧情中的黑发伊语立绘也需在新资产完成后通过稳定路径覆盖。

计划 emotion / pose keys（路径待正式图片完成后锁定）：

- 伊语：`restrained_concern`、`awkward_averted`、`guilty_apology`、`relieved_wry`、`store_reflective`、`gentle_relaxed`
- 余秋：`rushed_apology`、`box_relief`、`suspicious_notice`、`hurt_guarded`、`restrained_goodbye`

## 2026-09-25 重试后已交付的伊语姿态

以下四张正式透明 PNG 已完成，可由 UI 按 poseKey 接入：

| poseKey | 正式路径 | 尺寸 / alpha |
| --- | --- | --- |
| `yiyu.worried_restrained` | `/assets/art/characters/dialogue-yiyu-worried-restrained-cutout.png` | 1024×1536 RGBA |
| `yiyu.awkward_avoidance` | `/assets/art/characters/dialogue-yiyu-awkward-avoidance-cutout.png` | 1024×1536 RGBA |
| `yiyu.serious_reflection` | `/assets/art/characters/dialogue-yiyu-serious-reflection-cutout.png` | 1024×1536 RGBA |
| `yiyu.warm_relaxed` | `/assets/art/characters/dialogue-yiyu-warm-relaxed-cutout.png` | 1024×1536 RGBA |

四张均为银紫染发、人物介绍封面妆造和高挑纤细比例；表情与手臂姿态分别对应担忧、回避、反思和温柔放松。其余姿态已于 2026-09-27 补齐，本请求不再需要 fallback。

### 已交付的余秋抱盒姿态

| poseKey | 正式路径 | 尺寸 / alpha |
| --- | --- | --- |
| `yuqiu.relieved_box` | `/assets/art/characters/dialogue-yuqiu-relieved-box-cutout.png` | 1024×1536 RGBA |

该立绘用于余秋从宿舍匆忙下楼并接回原木盒之后：浅灰金头发匆忙低束、圆框眼镜、米白宽松睡衣上衣、蓝灰休闲短裤、临时披上的薄灰连帽外套与拖鞋；双手抱住关闭的原木盒，四位锁扣可见，神情由歉意转为松气。不得用于接盒前的空手 beat，也不代表报告或身份事实已确认。

## 验收条件

1. 每张立绘为可解码透明 PNG，完整头脚、干净 alpha 边缘。
2. 伊语全组保持同一晚银紫染发妆造与高挑纤细比例；表情和肢体语言均有变化。
3. 余秋全组保持夏季宿舍休息装、匆忙拢发和成年身份；涉及盒子的姿势须保证双手与关闭盒子的握持可信。
4. 不把余秋的性别身份、报告含义或就医原因画成已确认事实。
5. UI 接入后再由总集成完成实际叠图、对话框安全区和场景切换验证；本请求当前不声称已接入。
