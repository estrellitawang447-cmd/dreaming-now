# 原剧本请求：次日 loft、约会、窗外 coser 美术

- 来源模块：原剧本编写（`剧本/`）
- 目标模块：美术资产（`modules/art/`、`public/assets/`）
- 状态：in_progress（场景与核心造型已交付；情绪扩展/亲密转场仍待补齐）
- 是否阻塞完整体验：是

## 权威源稿与顺序

阅读 `剧本/次日-公寓至漫展邀约.txt`。先完成上一幕尚未交付的余秋/伊语情绪立绘和 `20260925-2030-art-dorm-store-assets`，然后制作本幕；不让新幕抢占上游必需素材。保持当前蓝色透明 UI 与正式封面不变。

## 需要的正式素材

1. 16:9 场景：精心布置、温馨高级的双层 loft 清晨卧室/起居视角；含浴缸和淋浴的大浴室；会展中心附近充满真实漫展人流的街道；靠落地窗的牛排馆；餐厅透过虚化的两人、桌面与玻璃对焦窗外三位 coser 的专用镜头；展馆入口外景。背景图不烘焙主角或 UI，并给透明对话框留空间。
2. 成年情侣晨间造型：用户于 2026-09-27 将伊语睡衣更新为黑色真丝与黑色蕾丝边吊带睡裙、黑色轻薄晨袍；悠米宽松睡衣 T 恤。亲密支线可用双人侧卧/半卧构图、亲吻、交握手与晨光；悠米可脱 T 恤展示胸腹肌线条，但保留短裤/床单遮蔽。浴室以雾玻璃、水珠、湿发和衣物边缘表现刚冲澡；人物再次出现时已穿好不透明遮蔽衣物，不制作透视睡衣或裸露细节。
3. 成年情侣下午日装：伊语象牙白真丝上衣、深石墨高腰长裙、克制银饰及低跟皮鞋；悠米浅沙色短外套、黑色细针织、深灰宽腿裤及皮鞋。需要先用当前正确的人物身份图校准脸、银紫发与身材，再做街道/牛排馆/入口连续使用的造型及好奇、怀疑、撒娇、坦诚、期待姿态。
4. 窗外三人是《赛博朋克：边缘行者》的露西、大卫、贝瑞卡 cosplay；镜头表现他们向展馆移动。露西造型的人有成熟迷人的气场与修长体态，远景中令人想到余秋，但不可加入能确认身份的标牌、姓名或相认画面。避免窥视身体的特写。大卫的黄色外套和贝瑞卡的鲜明造型应能让玩家读出三人是一组。
5. 每项请给交互分工稳定资源路径、用途、构图安全区与 poseKey。优先按场景和语境切换真正不同的表情/动作，不把一张中性图重复命名为多种情绪。

## 制作与验收

- 正式文件使用稳定路径；替换二进制通过 `Update-ProjectAsset.ps1`，只保留当前和 `.previous/` 一份回退。不要留下多代候选或临时渲染。
- 逐图核对人物身份、衣装连续、四肢连接、手指、鞋、道具、光源方向与透明边缘；1920×1080 背景及透明立绘按现有正式规格交付。
- 当前图像生成服务曾不稳定；失败时明确记录已完成范围，不能把未产出素材列为完成。更新 `modules/art/STATUS.md`，本请求全部验收后标记 resolved。

## 2026-09-27 首批正式交付

### 场景（均为 1920×1080 不透明 PNG）

| scene key | 正式路径 | 构图安全区 |
| --- | --- | --- |
| `loft_morning` | `/assets/art/backgrounds/scene-loft-morning.png` | 左右可叠双人；下方约 25% 对话框区 |
| `loft_bathroom_morning` | `/assets/art/backgrounds/scene-loft-bathroom-morning.png` | 中部浴缸/淋浴叙事区；下方约 25% |
| `convention_street_afternoon` | `/assets/art/backgrounds/scene-convention-street-afternoon.png` | 左右中近景可放立绘；下方约 25% |
| `steakhouse_window_afternoon` | `/assets/art/backgrounds/scene-steakhouse-window-afternoon.png` | 双侧卡座站位；下方桌面可被对话框覆盖 |
| `steakhouse_window_cosers` | `/assets/art/backgrounds/scene-steakhouse-window-cosers.png` | 专用事件镜头，不建议再叠主角立绘；前景情侣虚焦、窗外三人对焦 |
| `convention_entrance_afternoon` | `/assets/art/backgrounds/scene-convention-entrance-afternoon.png` | 左右可放立绘；下方约 28% 低对比 |
| `loft_bathroom_couple_damp` | `/assets/art/backgrounds/scene-loft-bathroom-couple-damp.png` | 双人浴后事件图；下方约 22% 对话框区 |

街道、餐厅与入口采用偏写实电影环境；漫展布置、搬运箱、整理假发和排队行为提供故事痕迹。专用窗景只表达“似曾相识”，未加入姓名、标牌或身份确认信息。

### 核心人物造型（均为 1024×1536 RGBA PNG）

| poseKey | 正式路径 | 用途 |
| --- | --- | --- |
| `yiyu.loft_morning` | `/assets/art/characters/dialogue-yiyu-loft-morning-cutout.png` | 黑色真丝蕾丝边睡裙与黑色晨袍；银紫发、高挑纤细模特比例 |
| `hanyoumi.loft_morning` | `/assets/art/characters/dialogue-hanyoumi-loft-morning-cutout.png` | 宽松深灰蓝睡衣 T 恤、居家短裤 |
| `yiyu.date_curious` | `/assets/art/characters/dialogue-yiyu-date-curious-cutout.png` | 象牙白真丝无袖上衣、石墨高腰长裙、低跟鞋 |
| `hanyoumi.date_neutral` | `/assets/art/characters/dialogue-hanyoumi-date-neutral-cutout.png` | 浅沙短外套、黑针织、深灰宽腿裤、皮鞋 |

透明立绘上下均完整，适合左右站位；建议头顶保留约 6%、脚底保留约 4% 的 UI 缩放余量。

### 2026-09-27 用户复核修订

- `steakhouse_window_cosers` 已覆盖：露西造型者按余秋正式人物卡面锁定浅灰金短碎发、蓝灰眼、细圆框眼镜、清秀中性脸和修长体态；仍不以文字或标牌确认身份。
- `steakhouse_window_afternoon` 已覆盖为更现代的落地窗牛排馆：浅石材、黑色细框、开放式服务台、线性灯具与现代焦糖皮卡座，移除旧式酒墙、老照片和古典台灯。
- `yiyu.loft_morning` 与 `yiyu.date_curious` 均以正式 `ui-yiyu-campus-studio-portrait.png` 为身份参考重新生成，锁定成熟冷艳脸、银紫长发和高挑纤细模特体型；旧文件各保留一份于 `.previous/`。
- 新增 `loft_bathroom_couple_damp`：伊语与韩悠米均按正式卡面锁定身份，穿好不透明黑色/炭灰浴袍，以湿发、发梢水珠、微湿袖口、雾镜和淋浴玻璃水珠表达浴后状态。

### 尚未完成

- 伊语下午造型的怀疑、撒娇、坦诚、期待等独立动作；不得把 `date_curious` 重命名复用冒充。
- 双人亲吻、交握手与晨光的非露骨亲密转场图。
- 早先独立生成的伊语夜间情绪组仍需逐张按同一正式卡面进行完整身份一致性复核；本轮只确认并替换了次日晨间与下午核心造型。

因此本请求保持 `in_progress`，不能标记 resolved。
