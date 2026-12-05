status: open
from: art
to: ui
created_at: 2026-08-25 12:43 Asia/Shanghai
blocking: no

# 为“备用眼镜”接入详情弹层

## 背景

解谜场景已有 `glasses` 热点和文字提示，但点击后目前没有对应的物件详情弹层。美术模块已经完成正式透明资产。

## 所需接入

- 资源：`/assets/art/props/yuqiu-womens-photochromic-glasses.png`
- 工位画面摆放用紧边抠图：`/assets/art/props/yuqiu-womens-photochromic-glasses-cutout.png`
- 建议复用角色挂件、虾片等物件的暗色蒙版详情层。
- 图片使用 `object-fit: contain`，保持 16:9 透明画布完整显示，不裁切镜框与镜腿。
- 弹层点击外部区域关闭，并提供明确的无障碍名称“余秋的备用眼镜”。

## 验收条件

1. 点击“调查备用眼镜”后出现详情弹层。
2. 黑色镜框、烟灰至暗紫变色镜片和折叠镜腿完整显示。
3. 物件尺寸适中，四周留有安全边距，暗色蒙版与其他道具一致。
4. 关闭弹层后仍停留在余秋工位解谜界面。

## 美术补充

- `yuqiu-womens-photochromic-glasses-cutout.png` 为 1276×590 RGBA 紧边透明图，四周保留 48px 安全边距，适合直接叠放进工位画面。
- `yuqiu-womens-photochromic-glasses.png` 为 1920×1080 RGBA 详情展示图，继续用于暗色蒙版弹层。
