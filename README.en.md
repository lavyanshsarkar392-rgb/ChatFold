# ChatFold

**Scan the outline. Open the section you need.** · [简体中文](README.md)

ChatFold is an independent desktop Chrome extension for [ChatGPT on the web](https://chatgpt.com/). Collapse a long answer, highlight key sentences in five colors, or hide passages while you read. It is not affiliated with OpenAI.

[Download source ZIP](https://github.com/lavyanshsarkar392-rgb/ChatFold/archive/refs/heads/main.zip) · [Report an issue](https://github.com/lavyanshsarkar392-rgb/ChatFold/issues) · [MIT license](LICENSE)

![The middle section is expanded with one sentence highlighted and the section controls visible.](chatfold-demo.png)

*Rendered with ChatFold 0.1.4 on a local sample page. The live layout may vary.*

## Install

1. Download the source ZIP and extract it to a folder you will keep.
2. Open `chrome://extensions/` and enable **Developer mode**.
3. Choose **Load unpacked** and select the folder containing `manifest.json`.
4. Refresh your ChatGPT tab. Wait for the answer to finish, then choose **ChatFold → 开启阅读模式** (reading mode).

To update, overwrite the files in the same folder, reload the extension and refresh ChatGPT. Keep only one version enabled.

## Read and annotate

The current controls are in Chinese.

| Action | Control |
| --- | --- |
| Collapse all detected headings | Click the circle at the bottom right of the popup. This also starts reading mode. |
| Toggle one section | Click its title or triangle. Nested sections fold independently. |
| Mark or hide text | Select ordinary text within one box. Pick a color, × to clear, or 隐藏 to hide. |
| Undo or redo | Click the box, then press Ctrl+Z or Ctrl+Y. Each box has its own history. |
| Reset one box | Hover over it and choose 恢复原文 in the lower-right toolbar. You can undo a reset. |
| Return to the original page | Choose 显示原页 in the popup. |

## Troubleshooting

If a heading is missed, try 手动选标题 and click the heading. Press Esc to cancel. Some layouts and plain text may not be recognized.

Reading mode uses a local copy. Switch back to the original for native controls, citations and code interactions. Page updates may close reading mode. If rendering fails, disable the extension and refresh.

## Privacy

ChatFold runs only on `https://chatgpt.com/*` and does not upload conversations. It saves content fingerprints, text offsets, colors and fold states in `chrome.storage.local`. Undo history lasts only for the current reading view. Regenerated answers and layout changes may invalidate saved marks.

**Hiding is not redaction.** The original remains on the page.

## Roadmap

Improve detection in long conversations and refine the layout for narrow windows and dark mode. When reporting a bug, include your Chrome version, steps to reproduce and a screenshot with private information removed.
