# 程序模块状态

更新时间：2026-09-25（Asia/Shanghai）

## 2026-09-25：R18 成人语境下的自然角色回复

- 用户确认本作是 R18 游戏，希望本地对话在成人亲密语境中可以自然、直接地表达，而不是回避或只给含糊套话；同时不能明显牺牲模型能力与人物一致性。
- 修改 `app/api/yiyu/route.ts`：继续使用官方 `qwen3.5:9b-q4_K_M`，在既有角色 PE 之前加入模型接入层约束——全员明确成年；仅在玩家主动进入或导演简报已经建立双方自愿的成人亲密语境时允许直接具体表达；不得说教、跳出角色或回避；普通对话不得被主动色情化，也不得越过导演事实、人物意愿和关系阶段。
- 实测并淘汰 `Qwen3.5-text-9B-NSFW-RP-RolePlay` Q4_K_M 候选：完整伊语 PE 下虽不拒绝成人话题，但约 100 秒才完成，回复呈泛化服侍型角色，明显损失伊语人格。已从项目 Ollama 清单删除该候选及失败下载残片，释放约 5.6GB；没有删除正式模型。
- 验证：正式 9B 完整伊语 PE 的成人语境冷切换请求 HTTP 200（约 119 秒），返回直接且符合人物距离的中文回复；普通疲惫安慰请求 HTTP 200（约 28 秒），没有被强行色情化；两次均解析为游戏回复结构，来源为 `qwen3.5-9b:q4_k_m`。
- 持久决定：R18 表达必须建立在成年、双方自愿和当前剧情/关系语境之上；“更敢说”不能以人物降智、泛化色情化或破坏剧情导演控制为代价。

## 2026-09-25：16GB Mac 本地千问切换为 Qwen3.5 9B

- 用户确认删除现有 27B 模型并改用能力尽量接近、适合本机内存的模型。已删除 `hf.co/Unrestricted/Qwen3.6-27B-Uncensored-HauhauCS-Balanced:IQ3_M`（约 13.5GB；可按原模型名重新下载恢复），并从 Ollama 官方仓库安装 `qwen3.5:9b-q4_K_M`（约 6.6GB）。模型文件继续只保存在外接硬盘项目的 `models/ollama/`。
- 修改 `app/api/yiyu/route.ts`：运行模型和返回来源标识切换到 `qwen3.5:9b-q4_K_M`；角色 PE、剧情导演约束、8192 上下文、历史窗口和 API 请求结构均未改变。
- 选型理由：Qwen3.5 9B 属于更新一代官方模型，Q4_K_M 比旧 27B 的 IQ3_M 量化精度更高，并能在 16GB 统一内存中为系统、上下文和游戏服务保留运行空间。用户要求后续替代模型不能以明显牺牲中文角色表达和指令遵循为代价。
- 验证：Ollama 清单仅保留新模型，SHA256 下载校验成功；完整伊语开放模式冷启动 HTTP 200（约 109 秒），驻留后的连续开放对话 HTTP 200（约 28 秒），`story_scene` 导演约束请求 HTTP 200（约 31 秒）。三次均返回可解析 JSON、自然中文台词与正确来源标识；网站 `127.0.0.1:3002` 返回 HTTP 200；macOS 生产构建通过。
- 未修改 UI、美术、剧情状态机或用户存档。旧的 dialogue 历史实测结果仍保留原模型来源，属于历史记录，不应改写。

## 2026-09-24：外接盘 macOS 千问运行时启用

- 用户确认本对话所需模型与配置均以外接硬盘项目为准。本轮保留既有 `models/ollama/`，未重新下载 13.5GB 模型。
- 新增项目内官方 Ollama 0.34.4 macOS 运行包：`tools/ollama-macos/Ollama.app`；Windows 版 `tools/ollama-windows/` 保持不变。
- 修改 `Start-Ollama-Mac.sh`：优先使用项目内 macOS Ollama，再回退 PATH 或 `/Applications/Ollama.app`；继续固定 `OLLAMA_MODELS`、15 分钟加载、30 分钟驻留和禁用云端。
- Ollama 首次生成的 `id_ed25519` 与公钥已迁入 `.dev-platform/macos-arm64/ollama-home/.ollama/`；用户目录的 `.ollama` 仅为指向该外接盘目录的符号链接，实际配置字节不留在 Mac 内置盘。
- 对外 API 契约与剧情控制权未改变；未修改 `app/api/yiyu/route.ts`、对话提示、剧情、UI 或美术。
- 验证：官方应用签名校验通过；Ollama 监听 `127.0.0.1:11434`，离线模式开启；`/api/tags` 识别既有 `Qwen3.6-27B ... IQ3_M`；Apple M4 Metal 加速启用。8192 上下文空请求预载 HTTP 200（约 364 秒），驻留后的极短本地推理返回“千问已连接”、HTTP 200（约 161 秒）。
- 性能说明：16GB 统一内存下 27B 模型采用 Metal/CPU 混合加载；完整伊语开放模式提示约 3400 token，冷启动整段 JSON 在 20 分钟客户端验证窗口内未完成。服务已启用，但低延迟流式体验仍由开放请求 `20260911-2043-dialogue-streaming-api` 与 `20260911-2044-dialogue-streaming-ui` 跟进。

- 所有者：Galagame 程序任务
- 当前入口：`app/api/`、`modules/program/`
- 当前职责：API、数据库、本地模型、运行时、存档与状态支撑
- 当前基线：剧情推进由确定性状态机控制，模型不决定节点
- 最近变化：Windows 与 macOS 原生运行文件、依赖缓存、临时文件、Ollama 程序、身份配置与模型均固定在外接盘项目目录；网站固定使用 3002 端口；本地千问使用 8192 上下文、15 分钟加载窗口和 30 分钟驻留；伊语 API 返回明确的本地模型错误信息
- 修改文件：`app/api/yiyu/route.ts`、`Start-Ollama.ps1`、`Setup-Ollama.ps1`、`Start-Game.ps1`、`Keep-Game-Running.ps1`、`Stop-Game-Background.ps1`、`Build-Game.ps1`、`启动网站.cmd`、`启动千问.cmd` 及项目运行配置
- 对外契约变化：伊语 API 继续使用 `open_lab` / `story_scene` 两种模式；本地模型不可用时返回 `503 LOCAL_MODEL_UNAVAILABLE`
- 开放请求：`20260911-2043-dialogue-streaming-api`、`20260911-2044-dialogue-streaming-ui`
- 最近验证：Windows 生产构建通过；3002 canonical 网站返回 200；Windows CUDA 与 macOS Apple M4 Metal 均完成 Ollama/千问本地调用验证
