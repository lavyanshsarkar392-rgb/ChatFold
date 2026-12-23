# ChatFold

**先看大纲，再展开你想读的部分。** · [English](README.en.md)

![Chrome](https://img.shields.io/badge/Chrome-Manifest_V3-245c57) ![Version](https://img.shields.io/badge/version-0.1.4-31577a) [![MIT](https://img.shields.io/badge/license-MIT-62716d)](LICENSE)

读一条很长的 ChatGPT 回答时，翻到第八节，往往已经忘了第二节的重点。ChatFold 让你在原来的对话位置收起章节、标记关键句，回头看时少翻几屏。

[下载源码 ZIP](https://github.com/lavyanshsarkar392-rgb/ChatFold/archive/refs/heads/main.zip) · [安装](#安装) · [反馈问题](https://github.com/lavyanshsarkar392-rgb/ChatFold/issues)

![三个论文章节中仅展开第二节，核心结论标为黄色，右侧显示段落工具栏](chatfold-demo.png)

*使用 ChatFold 0.1.4 在本地示例页面渲染。实际排版随 ChatGPT 网页变化。*

## 安装

适用于桌面 Chrome 的 [ChatGPT 网页版](https://chatgpt.com/)。本项目独立开发，与 OpenAI 无隶属关系。

1. 点击上方「下载源码 ZIP」，解压到长期保留的文件夹。
2. 在 Chrome 地址栏输入 `chrome://extensions/`，打开「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择直接包含 `manifest.json` 的目录。
4. 刷新 ChatGPT 标签页。等回答完成，点击扩展菜单里的 **ChatFold → 开启阅读模式**。

**第一次试用**　打开一条有多个标题的回答，点击插件面板右下角的圆圈。所有已识别的标题都会收起。再点一个标题，就能单独读这一节。

## 阅读与整理

| 想做什么 | 怎么操作 |
| --- | --- |
| 展开或收起章节 | 点击标题或三角形。子标题可以单独折叠。 |
| 标记重点 | 在同一段落框内选中普通正文，点五种颜色之一。重新选中可换色，点 × 取消。 |
| 隐藏一句话 | 选中文字后点「隐藏」。原始对话仍保留这段文字。 |
| 撤销或重做 | 点击段落框后按 Ctrl+Z 或 Ctrl+Y。各框独立记录，输入框沿用原快捷键。 |
| 清除本框标记 | 鼠标移入段落框，在右下角点「恢复原文」。这一步也能撤销。 |
| 回到 ChatGPT 原页 | 在插件面板点「显示原页」。 |

## 常见问题

**没有出现段落框？** 等回答完成后重新开启，或点「手动选标题」再点击正文标题。按 Esc 取消。纯正文和某些特殊排版可能无法识别。

**引用或代码按钮不能用？** 阅读模式显示本地副本。切回「显示原页」使用原生交互。网页更新内容时，阅读模式可能自动退出。如遇渲染异常，先停用扩展并刷新网页。

**如何更新？** 用新版本文件覆盖原目录，在扩展管理页点击 ChatFold 的重新加载按钮，再刷新对话。避免同时启用多个版本。

## 隐私与保存

扩展只在 `https://chatgpt.com/*` 运行，不主动上传对话。折叠状态、文字位置、颜色和内容摘要标识保存在 `chrome.storage.local`。撤销记录只保留在当前阅读视图中。回答重新生成或网页改版后，旧标记可能无法匹配。

**隐藏不等于脱敏。** 原文仍在网页中，分享前请先检查内容。

## 后续计划

- 改进长对话与复杂标题的识别。
- 优化窄窗口和深色模式下的段落框。

欢迎提交 [Issue](https://github.com/lavyanshsarkar392-rgb/ChatFold/issues)。请附 Chrome 版本、复现步骤和去除私人信息的截图。

[MIT 许可证](LICENSE)
