## 2026-12-05：GitHub 发布前验证

- 已复用现有依赖执行七个现有测试文件，Node 测试报告为 37/37 通过、0 失败、0 跳过，覆盖工位拾取/离开门禁与 JSON 存档恢复、人物连续性、语义契约、剧情演出输入门禁、故事图与意图识别。
- 以 GitHub Pages 子路径 `/dreaming-now/` 启动仅本机访问的静态预览：首页返回 HTTP 200，77 个脚本/样式/图标/图片/音频资源 HEAD 全部返回 200，JS/CSS MIME 类型正确。
- 原部署项目身份已从本公开文档移除；没有更改 GameApp、剧情规则、美术或存档。
- 验证记录保存在发布工作区的 `verification-tests.tap` 和 `verification-http.json`，不作为游戏运行资产上传。浏览器操作与正式 Pages 部署由总发布任务继续验收。
- 既有范围限制保持：静态站主剧情可走离线回退，独立自由 AI 会话需要本地 Ollama 及服务端 API。

## 2026-12-05：GitHub Pages 发布入口

- 在单独的 GitHub 发布副本中新增 `pages/index.html`、`pages/main.tsx`、`vite.pages.config.ts` 与 `build/build-pages.mjs`，复用原 `GameApp.tsx`、UI 样式、剧情和正式素材，不修改原项目。
- `npm run build:pages` 生成根目录 `index.html`、`game/` 和 `.nojekyll`。GitHub Pages 根路径为 `/dreaming-now/`；正式运行素材仍仅位于 `public/assets/`，不复制为第二份。
- 构建时将客户端资源前缀统一为 `/dreaming-now/public/assets/`，并处理 CSS 公共资源；临时 `dist-pages/` 在复制后移除。
- `vite.config.ts` 使用不含账号信息的 `d1/r2=null` 默认配置，不要求发布原 Sites 的 `.openai/hosting.json`。
- 验证：Vite 生产构建通过（45 个模块）；生成入口、CSS、JS 路径正确，74 个产物内静态素材路径全部存在，没有残留根 `/assets/`，临时产物未重复保留。浏览器试玩验收由总发布任务继续。
- 范围限制：GitHub Pages 为静态前端；主剧情保留现有 API 失败回退，自由人物 AI 会话仍需本地 Ollama 和服务端接口。未把静态部署描述为完整在线模型服务。

# 总集成同步状态

## 2026-10-11：同步个人界面的 Dreaming Now 线上网站

- 用户要求把个人界面中的旧网站同步为 canonical 本地当前版本，并重新打开。复用 `.openai/hosting.json` 的 `[部署身份已移除]`，保留原公开权限及 `https://dreaming-now-galgame.yjsixsixsix.chatgpt.site`；发布前线上为 2026-08-18 的第 3 版。
- 本轮归总集成：发布已有 app/modules/public/assets，不重写界面、剧情或美术。`.gitignore` 增补 tmp、未采用美术参考/评审/staging/衣橱目录的源仓库排除；这些本地文件保留，未采用衣橱不接入游戏。
- 验证：Setup-Mac 完成，Sites 正式构建通过，现有 UI/剧情/人物/意图回归 37/37 通过，git diff --check 通过。canonical 3002 原未监听，启动唯一服务后首页 HTTP 200。未操作用户存档，未声称完整路线实机回归通过。
- 发布限制：现有 `/api/yiyu` 固定访问 `127.0.0.1:11434`，云端无法调用用户电脑的 Ollama；本次不擅自公开本地模型或替换模型服务。当前章节/美术接入范围保持原代码，未完成素材装配不因发布视为完成。
- 发布状态：源码与构建已准备，待源仓库推送、保存版本及部署结果确认。无新增故事/资源/API 契约，无新增跨模块请求。

## 2026-09-26：美术增量接入当前网页

- 读取美术、UI、对话、程序状态与开放请求后，仅将已交付的便利店背景、四张伊语情绪 cutout 和余秋抱盒 cutout 接入 UI 表现映射；美术覆盖的伊语既有立绘路径由网页原引用直接生效。没有提前播放 00-3/00-4 剧情，也未修改剧情状态、存档或模型接口。
- Mac 生产构建及 UI 场景映射 5/5 测试通过；canonical `http://localhost:3002/` 已启动，资源 URL 均为 200，00-1 实机画面已显示更新的银紫发伊语。未完成的道歉/宿舍姿态继续 fallback；00-3/00-4 仍等待剧情模块契约 `20260925-2030-ui-dorm-convenience-contract`。

更新时间：2026-09-23（Asia/Shanghai）

## 当前基线

- 唯一项目：`E:\codex\galgame\galgame`
- 唯一测试地址：`http://localhost:3002/`
- 页面入口：`app/page.tsx` → `modules/ui/GameApp.tsx`
- 运行素材：`public/assets/`，只保存当前使用版本
- 当前开发范围：第 00 章第 01 节

## 最近集成

- 2026-09-23 已在 Apple Silicon Mac 上完成外接盘原生环境切换：Windows `node_modules` 安全移入 `.dev-platform/windows-x64`，项目内安装并校验 Node.js 22.13.0 arm64，Mac 依赖安装成功。`Setup-Mac.sh` 固定刷新项目内 Corepack 0.34.0，解决 Node 22.13 自带旧 Corepack 无法识别当前 pnpm 签名密钥的问题；仍严格使用锁定的 pnpm 11.19.0。
- Mac 生产构建通过，canonical `Start-Game-Mac.sh` 已在外接盘根目录启动；`http://127.0.0.1:3002/` 返回 HTTP 200，唯一监听进程为该项目的 Node 服务。未移动、删除或覆盖业务源码、正式素材、模型和用户存档。

- 余秋工位的解谜现明确为工作室内的特殊调查界面：取得盒子后结束调查，在同一工作室完成收尾对话和关灯锁门，再进入宿舍楼下；UI 按钮、故事线、剧本和运行时旁白已统一删除“返回工作室”的错误表达。保留内部 `studio_departure` 阶段名以兼容已有存档。

- 完成 macOS 到 Windows 的开发环境迁移：启动脚本改为跨平台写法，并加入 E 盘专用的一键安装、启动和构建脚本。
- pnpm 已配置为 exFAT 兼容的 hoisted/copy 模式；依赖缓存、状态、临时文件和 Windows 原生依赖全部位于项目目录。
- Windows 生产构建通过；`http://localhost:3002/` 返回 200；两项剧情回归测试通过。
- Ollama 0.33.3 Windows 免安装版已部署到 `tools/ollama-windows/`，13.5 GB 千问模型保留在 `models/ollama/`；RTX 4080 SUPER CUDA 加载和非思考短回复均已实测通过。
- Ollama 使用 15 分钟模型加载窗口、30 分钟显存驻留、CUDA 12 后端和本地模式；首次从 E 盘加载约需十分钟，后续请求复用已加载模型。
- 项目已按程序、美术、对话、UI 交互四个模块归类。
- 已移除运行目录中的历史素材副本，正式素材改用稳定文件名。
- 已清理重复 Galgame 服务，固定复用 3002 端口。
- 已建立多任务同步协议和模块状态文件。
- 新增根目录 `Refresh-ProjectContext.ps1`；所有项目对话在每个用户新回合开始工作前都必须重新读取当前磁盘状态，长对话不得沿用旧代码记忆。
- 世界页人物会话只显示纯台词；正式游戏会把伊语动作作为独立旁白显示；伊语回复解析已兼容嵌套和重复编码 JSON，避免字段原文出现在对话框。

## 集成要求

- 专用任务完成后先更新本模块 `STATUS.md`。
- 总集成任务在合并点读取四份状态、开放请求和 Git 状态。
- 每个对话在每轮工作前运行 `Refresh-ProjectContext.ps1`；修改完成后必须先把持久决定与改动写入所属模块状态，再发送最终回复。
- 跨模块装配完成后运行构建，并回归“新游戏 → 序幕 → 00-1 对话 → 余秋工位”。

## 当前开放阻塞

- 无。


## 2026-09-11 用户授权的工位离场接入

- 本轮按用户明确要求将既有 dialogue/scene-02 接入当前 UI，消费美术宿舍背景；未改入口、配置、包依赖、API、共享节点或剧情文本。
- GameApp 以 00-2 内部 workstation.phase 呈现工位、工作室收尾、宿舍；继续按钮由权威 foundArchiveBox/canContinue 控制。保持本地 3002、新版深蓝透明 UI 和主页资产。
- 已实机走通拿盒子 → 继续查看眼镜 → 工作室双人对话 → 宿舍；控制台无 error/warn。生产构建通过，15/15 领域/原有回归通过。未操作保存覆盖现有书签；新阶段浏览器存档恢复与报告/alone UI 路径尚未实测。
- 完成请求 20260911-2045-dialogue-workstation-departure；原 20260825-1328 仍有普通物品历史旁白未完成。后续宿舍剧情未扩写。

## 2026-09-22 Codex 打开项目卡顿与单一内嵌预览优化

- 用户要求编辑项目时只在 Codex 程序对话框中保留游戏网页，并降低每次打开项目时的卡顿；未修改剧情、UI 设计、素材或浏览器存档。
- `vite.config.ts` 将模型、工具、美术源稿/评审/归档、网页参考、PPT 与检查数据、文档、剧本、运行日志、缓存和构建目录排除出开发服务器文件监听；正式运行素材 `public/assets/` 仍保留热更新能力。
- `Keep-Game-Running.ps1` 在启动前识别已有后台监督进程，并清理崩溃或重启后遗留的失效 PID/心跳标记；`启动网站.cmd` 不再用 3 秒 HTTP 超时判断服务是否存在，避免首次编译稍慢时误开第二个服务；`Start-Game.ps1` 也会复用已有后台实例。
- `.gitignore` 排除项目本地缓存、运行状态、PPT 检查产物、美术源稿和网页抓取参考，减少无关文件进入变更视图；README 记录 Codex 项目主目录必须选内层 Git 根 `E:\codex\galgame\galgame`。
- 验证：PowerShell 启动脚本语法通过；生产构建通过；`http://localhost:3002/` 返回 200；连续两次启动后 supervisor PID 保持相同，系统只有一个 `vinext dev --port 3002`；Codex 内嵌浏览器中仅保留一个游戏标签，页面标题正确，控制台无 error/warn。
## 2026-09-22：00-2 千问输入与推荐回复恢复

- 用户明确要求启用本地千问，并恢复正式游戏界面的输入模式和 AI 推荐回复。本轮完成 dialogue + UI 装配：工位自由调查和伊语同行的宿舍楼下可用原 ReplyWorkbench；确定性报告/离场字幕及 alone 分支仍锁定输入。
- 千问进程已从项目内 `Start-Ollama.ps1` 启动，27B 模型已预热并保持 30 分钟；合成 story_scene 请求返回 200。未修改程序 API 文件。
- 事实边界由 dialogue 的 scene02 plan 提供，UI 不让模型决定物品发现、盒子内容、密码、余秋到场或剧情状态。输入与推荐只恢复表达通道，不改变既有调查顺序和存档结构。
- 验证：18 项联合回归通过、生产构建通过、canonical 3002 实机确认输入/推荐入口及三张推荐卡；未发送或保存用户真实聊天。流式 API/UI 请求仍 open，不将本轮完整响应称为流式。

## 2026-09-22：覆盖更新与两版本保留机制

- 用户要求项目内容修改采用覆盖逻辑，文件系统只保留当前版和紧邻上一版，避免 `v2/v3/final/copy`、预览和缓存持续堆积。
- 新增 `Update-ProjectAsset.ps1`：正式二进制文件保持稳定路径；覆盖前将旧当前版写入 `.previous/` 同相对路径并覆盖更老 previous；项目内 replacement 在成功更新后默认删除。代码和文本仍只用 Git 回溯，不创建本地 old/bak 副本。
- 更新 AGENTS、CURRENT_VERSION、README、Art README/STATUS 与 UI STATUS，明确生成预览、检查导出、网页抓取、构建目录和缓存不是版本，正式结果落位后应清理。
- 已删除可再生成的 `.codex-tmp`、`dist`、`.next`、`.vinext`、失效 `.runtime`，未引用的 UI Pinterest 离线网页包，多代旧封面候选/归档，PPT 第一版及检查导出、macOS 元数据目录、外层旧菜单抓取文件、TypeScript 构建缓存和与 pnpm 重复的 `package-lock.json`。PPT v3 已改为稳定当前文件名，v2 移入 `.previous/` 同名路径；封面仅保留当前源稿与上一版源稿。
- `Stop-Game-Background.ps1` 改为先停监督进程再停服务，避免监督器在停止窗口内重启服务；同时校验 PID 对应命令行，避免 PID 复用时误停其他进程。
- 保留模型、依赖/离线包缓存、正式 `public/assets`、人物源素材、用户存档与当前运行需要的 Wrangler 状态；运行中的 canonical 服务会锁定其 SQLite，不能把活跃状态误判为垃圾。
- 清理约释放 254 MB；`Update-ProjectAsset.ps1` 已用临时夹具验证当前内容更新、上一版保留和 replacement 自动删除，PowerShell 语法与生产构建通过，正式封面 SHA256 未变化，canonical 3002 返回 200。

## 2026-09-23：移动硬盘双平台环境与七对话分工

- 用户要求同一块移动硬盘可在 Windows 和 macOS 来回开发，并在 Mac Codex 项目中保留侧栏顺序：程序、原剧本编写、剧情、美术资产、交互、对话、优化。
- 新增 `Setup-Windows.ps1` 与 Mac 的 setup/start/build/stop/Ollama/refresh 脚本。源码、剧本、正式资产和模型只保留一份；`node_modules`、pnpm/npm/Corepack 缓存、临时目录和 Wrangler 状态按 `.dev-platform/<platform>/` 隔离，平台切换时移动活动依赖槽，不复制业务文件。
- Mac 缺少合格 Node.js 时由 setup 下载并校验项目内 Node.js 22.13.0；Ollama 程序需在 Mac 一次性安装，模型继续使用项目 `models/ollama/`。Windows 启动/构建脚本会阻止误用 Mac 依赖。
- 新增 `.gitattributes` 固定 shell 脚本 LF 与二进制不转换；仓库设置 `core.autocrlf=false`、`core.filemode=false`，适配 exFAT 往返。
- 新增 `.codex/workstreams.json`、七份对话开场职责、`.codex/README.md` 与 `docs/CODEX_WORKSTREAMS.md`。应用侧栏属于 Codex 账号/本机状态，项目内配置负责可核验地恢复同名顺序和职责；每个分工仍遵守模块所有权与同步请求。
- `vite.config.ts` 将平台状态迁入 `.dev-platform` 并排除该目录的开发监听，Mac Seatbelt 轮询保留。Codex 只需打开内嵌 `http://localhost:3002/`，无需外部浏览器或重复画面标签。
- 验证：全部 PowerShell 脚本解析通过；七份 Mac shell 脚本由 Bash `-n` 验证通过且均为纯 LF；工作流 JSON 可解析并含七项正确顺序；生产构建通过；当前 canonical 3002 返回 HTTP 200。未在无 Mac 主机的情况下声称实际执行 macOS 原生依赖或 Metal 模型加载。
