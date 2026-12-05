# Codex 项目对话分工

项目固定使用以下七个对话，顺序与用户现有侧栏一致：

| 对话 | 主要职责 | 权威目录/状态 |
| --- | --- | --- |
| 程序 | API、数据库、运行时、本地模型 | `modules/program/`、`app/api/`、`modules/program/STATUS.md` |
| 原剧本编写 | 创作源稿、场次目标、对白意图 | `剧本/` |
| 剧情 | 章节事实、状态机、节点与导演约束 | `modules/dialogue/chapters/`、`modules/dialogue/STATUS.md` |
| 美术资产 | 源素材、正式运行资产与替换 | `modules/art/`、`public/assets/`、`modules/art/STATUS.md` |
| 交互 | UI、操作、动效与可访问性 | `modules/ui/`、`modules/ui/STATUS.md` |
| 对话 | 人物资料、语气、提示词与回退台词 | `modules/dialogue/characters/`、`modules/dialogue/STATUS.md` |
| 优化 | 性能、构建、缓存、跨平台与总集成 | 项目配置、`docs/sync/INTEGRATION_STATUS.md` |

七个对话共享根目录 `AGENTS.md` 和 `docs/SYNC_PROTOCOL.md`。同一文件只能由其拥有者修改；原剧本、剧情和对话虽然同属内容生产，但分别负责创作源稿、可执行事实、角色语言，不互相覆盖。换电脑时 `.codex/workstreams.json` 和 `.codex/workstreams/*.md` 是恢复侧栏名称、顺序和开场职责的权威清单。
