# UI 交互模块：当前版本

先阅读 [唯一有效设计基准](./DESIGN_DIRECTION.md) 和 [当前状态](./STATUS.md)。不要使用历史红色漫画界面、旧封面或旧聊天片段恢复 UI。

- GameApp.tsx：唯一游戏主界面。
- HomeLaunch.tsx / home-launch.css：圆环故事入口、人物/对话互斥快捷面板及专属图标。
- CastFolio.tsx：人物档案翻阅。
- ReplyWorkbench.tsx：正式回应草稿与推荐卡。
- game.css：共用布局及场景基础。
- interaction.css：档案、回应与透明对话材质。
- presentation.css：当前无衬线字体、区域排版与统一动效。

保留 /assets/art/backgrounds/menu-night-manuscript.png 当前封面。仅维护此实现；旧参考资料不是规范。内容、剧情、存档与美术修改按项目同步协议分工。
