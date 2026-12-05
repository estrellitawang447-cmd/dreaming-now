# 四位人物叙事卡面接入

- 状态：resolved
- 来源：美术；目标：UI/总集成。
- 用户要求：其余角色匹配已认可的高扬/伊语卡面，生成后同步人物介绍，保留新版交互。
- 已交付：public/assets/art/characters/ui-hanyoumi-campus-studio-portrait.png、ui-xiacheng-campus-studio-portrait.png、ui-yifan-campus-studio-portrait.png（许知微）、ui-yuqiu-campus-studio-portrait.png。均 1024×1536、带背景矩形，不是剧情透明立绘。
- UI 需求：增加 uiPortraits 四条映射；从新图重制对应四张 home-card WebP（许知微缩略图仍 home-card-xuzhiwei.webp）。稳定路径覆盖用 Update-ProjectAsset.ps1，仅保留紧邻上一版。不覆盖两张正确卡面/缩略图，不改原衣装、剧情、资料、交互或存档。
- 验收：首页六卡、人物档案四幅新图正确加载与裁切；生产构建通过。美术已检查四张完整图和 HTTP 200；UI 已完成六人物 `uiPortraits` 接入，并从四张新图更新对应首页 WebP，待总集成汇总。
- 提示词：modules/art/reviews/cast-portraits-prompts.md。
