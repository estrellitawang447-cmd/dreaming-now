status: open
from: art
to: ui
created_at: 2026-08-25 13:02 Asia/Shanghai
blocking: no

# 为“白色橡皮”接入正式资产

## 背景

解谜场景已有 `eraser` 热点和文字提示，但当前没有正式详情图片。美术模块已完成使用过的日本樱花牌风格白色橡皮资产，并已按余秋工位画面重绘为二次元手绘道具风格。

## 所需接入

- 详情弹层资源：`/assets/art/props/yuqiu-used-sakura-eraser.png`
- 工位画面摆放用紧边抠图：`/assets/art/props/yuqiu-used-sakura-eraser-cutout.png`
- 两份资源均为透明背景 PNG；轮廓、暖色主光与冷蓝反光已匹配现有场景风格。
- 详情图建议复用其他独立道具的暗色蒙版，使用 `object-fit: contain`。
- 点击外部区域关闭，提供无障碍名称“余秋用过的白色橡皮”。

## 验收条件

1. 点击“调查白色橡皮”后出现详情弹层。
2. 橡皮完整显示，可辨识粉色樱花标识、`SAKURA` 字样、磨圆边角和黑色铅笔渍。
3. 物件尺寸适中，四周安全边距完整，无矩形底图。
4. 关闭后仍停留在余秋工位。
