# Dreaming Now 模块目录

项目按职责分为四个模块。`app/`、`build/`、`.openai/` 等目录是框架和打包入口，不属于具体业务模块，不应为了归类而移动。

| 模块 | 目录 | 负责内容 |
| --- | --- | --- |
| 程序 | `modules/program/` | 数据库、本地模型、运行时、存档、API 支撑 |
| 美术 | `modules/art/`、`public/assets/art/` | 源素材、正式场景、角色、道具和界面素材 |
| 对话 | `modules/dialogue/` | 章节、剧情节点、角色资料、PE、回复逻辑 |
| UI 交互 | `modules/ui/` | 页面、样式、组件、动画、热点和响应式 |

稳定入口：

- 页面路由：`app/page.tsx`，仅转发 UI 模块。
- 全局样式：`app/globals.css`，仅引入 UI 模块样式。
- API 路由：`app/api/`，调用程序或对话模块。
- 发布素材：`public/assets/`，运行时使用 `/assets/...` URL。
- 本地模型：`models/`，属于程序基础设施，但不参与前端构建和版本提交。

跨模块修改前先确认接口；资源 ID、场景 ID 和事件名不得静默改名。
