# DREAMING NOW · 把我写成主角

可游玩的横版叙事游戏原型。以游戏工作室为舞台，通过自由输入、场景调查和人物关系推动故事。

[**进入游戏**](https://estrellitawang447-cmd.github.io/dreaming-now/) · [现有在线游戏](https://dreaming-now-galgame.yjsixsixsix.chatgpt.site)

![DREAMING NOW](public/assets/art/backgrounds/menu-night-manuscript.png)

## 游玩

点击「进入游戏」后选择「进入游戏 / 新游戏」。这是游戏本体，包含现有序章剧情、场景调查、人物档案与换装、故事路线图、设置及浏览器本地存档。尚未制作的后续章节保持锁定。

推荐使用电脑横屏、现代浏览器，并先点击页面启用音频。存档保存在当前浏览器，不会自动跨设备同步。

### 在线版与本地 AI

- **GitHub Pages 网页版**：直接游玩现有剧情与调查。剧情状态机使用项目原有的离线台词继续推进，不需要模型或账号。
- **本地完整版**：保留原有 AI 对话接口，可连接本机 Ollama。人物实验室的自由 AI 会话需要模型服务，GitHub Pages 不运行 Ollama，也不包含云端模型。

## 本地运行

需要 Node.js 22.13 或更高版本、pnpm 11.19。

```sh
git clone https://github.com/estrellitawang447-cmd/dreaming-now.git
cd dreaming-now
pnpm install
pnpm dev --port 3002
```

浏览器打开 http://localhost:3002/ 。如需生成式人物对话，另行运行 Ollama，并安装接口所配置的模型 `qwen3.5:9b-q4_K_M`；模型权重不包含在仓库内。

只预览网页剧情版：

```sh
pnpm dev:pages
```

## 发布 GitHub Pages

仓库同时保留游戏源码、正式素材和可直接运行的网页构建文件。无需先安装软件即可在线游玩。

1. 在 GitHub 仓库的 **Settings → Pages** 中，Source 选择 **Deploy from a branch**。
2. Branch 选择 **main**，文件夹选择 **/ (root)**，保存。
3. 等待 GitHub 完成部署后，访问上方「进入游戏」。

修改游戏源码后运行 `pnpm build:pages`，提交更新的 `index.html` 和 `game/`。正式游戏素材在 `public/assets/`，不重复拷贝。

## 项目结构

| 路径 | 内容 |
| --- | --- |
| `modules/ui/` | 游戏界面与交互 |
| `modules/dialogue/` | 人物与章节状态机 |
| `modules/program/`、`app/api/` | 本地 AI 与运行支撑 |
| `public/assets/` | 当前正式背景、立绘、道具、音频 |
| `pages/`、`vite.pages.config.ts` | GitHub Pages 构建入口 |
| `index.html`、`game/` | 可直接发布的网页游戏 |
| `docs/` | 开发与交接记录 |

当前封面及深蓝透明界面沿用原项目设计。公开仓库不包含账号配置、访问令牌、模型权重、本机缓存或浏览器存档。作品与素材权利归原权利人；未另行授予开源或商业使用许可。

