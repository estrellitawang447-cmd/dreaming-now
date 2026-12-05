# Dreaming Now 当前唯一版本

本项目只维护一套可运行版本，所有后续修改都在这套版本上继续迭代。

## 2026-09-11 用户确认的唯一表现基准

保留当前深蓝透明 UI、现代无衬线字体、左侧分区纵列、圆环开始/继续入口、人物档案与双向气泡图标，以及当前六人校园工作室封面。旧红色漫画交互与旧封面已弃用，禁止根据历史聊天、旧说明或缓存构建恢复。

所有新任务必须先读 `modules/ui/DESIGN_DIRECTION.md` 和 `modules/ui/STATUS.md`；它们是当前 UI 行为与表现说明，不使用历史迭代记录作为并行方案。当前唯一封面是 `/assets/art/backgrounds/menu-night-manuscript.png`。后续维护默认保持画面与操作，不重新设计。

## 唯一入口

- 框架页面入口：`app/page.tsx`
- 当前主界面实现：`modules/ui/GameApp.tsx`
- 当前样式：`modules/ui/game.css`、`home-launch.css`、`interaction.css`、`presentation.css`（最终字体/排版/动效）
- 当前剧情数据：`modules/dialogue/`
- 当前程序支撑：`modules/program/` 与 `app/api/`
- 当前运行素材：`public/assets/`

## 迭代规则

1. 不复制 `GameApp-old.tsx`、`page-v2.tsx` 等历史页面。
2. 不在运行素材目录保存同一素材的 `v1`、`v2`、`v3` 副本。
3. 新版本直接修改当前文件或覆盖同名正式素材；代码和文本的上一版交给 Git。
4. 需要本地回退的二进制素材使用根目录 `Update-ProjectAsset.ps1`：稳定路径保存当前版，`.previous/` 只保存紧邻上一版；再次覆盖时同步覆盖旧的 previous，不产生第三版。
5. 临时生成图、检查导出、预览渲染、下载网页、缓存和构建目录在正式文件落位后删除，不作为项目版本来源。
6. `.next/`、`.vinext/` 和 `dist/` 都是构建产物，不能手工引用其中的旧文件。
7. 序幕、过场和正式对话必须互斥显示，不能叠加在同一画面。

判断“最新版”时，以本文件列出的源码入口为准，不以旧截图、缓存页面或构建产物为准。

多任务协作还必须读取 `docs/SYNC_PROTOCOL.md` 和四个 `modules/*/STATUS.md`。各专用任务只更新自己的模块状态；跨模块装配由总集成任务完成。

## 跨平台开发基准

- Windows 和 macOS 使用移动硬盘上的同一份源码、剧本、正式资产和 Ollama 模型，不复制项目版本。
- 原生依赖与运行缓存不能跨系统混用；通过 `Setup-Windows.ps1` 与 `Setup-Mac.sh` 在 `.dev-platform/<platform>/` 中切换各自环境。
- Codex 项目固定保留“程序、原剧本编写、剧情、美术资产、交互、对话、优化”七个对话分工，权威映射见 `docs/CODEX_WORKSTREAMS.md` 与 `.codex/workstreams.json`。
