# FlowDesk Lite

**Everyday spreadsheet and text tools by Dongyue Zhou**
[Open in English](https://daniellaabc.github.io/flowdesk-showcase/?lang=en#guide) · [中文功能指南](https://daniellaabc.github.io/flowdesk-showcase/?lang=zh#guide) · [Français](https://daniellaabc.github.io/flowdesk-showcase/?lang=fr#guide) · [한국어](https://daniellaabc.github.io/flowdesk-showcase/?lang=ko#guide)

I built FlowDesk to reduce the time people spend copying values between spreadsheets and rewriting the same messages. Choose a tool and use a sample or your own files. No account, Python installation or repository download is needed.

| Need | Open a tool | Result |
| --- | --- | --- |
| Align different column names and remove duplicate rows | [Combine sheets](https://daniellaabc.github.io/flowdesk-showcase/?lang=en#tool) | One Excel workbook |
| Bring in related fields by one or more keys | [Match columns](https://daniellaabc.github.io/flowdesk-showcase/?lang=en#lookup) | Workbook with match status |
| Add values or multiply two fields before summing | [Group and calculate](https://daniellaabc.github.io/flowdesk-showcase/?lang=en#sum) | Summary and detail sheets |
| Separate a table by a column | [Split files](https://daniellaabc.github.io/flowdesk-showcase/?lang=en#split) | ZIP with up to 100 workbooks |
| Remove empty lines, spaces and duplicates | [Clean a list](https://daniellaabc.github.io/flowdesk-showcase/?lang=en#text) | Clipboard or text file |
| Use a template with a header like {Name} | [Personalize messages](https://daniellaabc.github.io/flowdesk-showcase/?lang=en#compose) | Drafts for review. Nothing is sent |

## Windows 桌面版与账号 / Windows desktop and optional accounts

[中文下载页及安装说明](https://daniellaabc.github.io/flowdesk-showcase/download.html) · 新版安装向导支持简体中文、英文和法文。

[Windows 10/11 x64 installer](https://github.com/DaniellaABC/flowdesk-showcase/releases/latest/download/FlowDesk-Setup.exe) · [Checksums and release notes](https://github.com/DaniellaABC/flowdesk-showcase/releases/latest) · [Feedback](https://daniellaabc.github.io/flowdesk-showcase/feedback.html?lang=en)

Windows 7.0.5 adds a selected-column workbook in the general workspace and confirmation before sharing prompts and headers with an optional, separately configured local model. Lite now lets you select columns from the first result sheet. Both copies include all result rows in those columns. Check values before sharing.

The unsigned 7.0.5 Windows preview bundles its runtime, lets you choose an installation folder, and includes a Start menu shortcut and an uninstaller. The public web tools remain available to guests. Feedback is voluntary. Copy the draft to a LinkedIn message, open it in your mail app or opt into a public GitHub issue. The page never auto-submits. Language settings now offer starter translations in Japanese and Spanish, a phrase editor and JSON exchange.

## 中文使用说明

Windows 安装程序为未签名预览版，请核对下载来源和校验值。打开语言菜单可填写译文或导入语言包。访问[体验反馈](https://daniellaabc.github.io/flowdesk-showcase/feedback.html?lang=zh)生成反馈草稿，按需发送。

打开功能指南，点击任意一项就可以开始。支持自选文件，也可用虚构示例试用。顶部可以切换工作台、语言、字号和深浅色。用“分享链接”邀请别人打开同一项功能。可以收藏网址，也可在支持安装的浏览器中选择“安装到电脑”。

普通明细表支持 .xlsx 和 UTF-8 CSV。每批最多 16 份文件、合计 12 MB、48 张有效表、约 25 万个单元格，单表另有大小限制。默认选择每份文件中第一张非空可见表。隐藏行计入数据。公式仅读取已保存的计算结果，日期可能显示为序号，保留前导零的编号应使用文本。新文件保存数据值，原始格式和宏不会复制。匹配时对照表的键必须非空且唯一。使用前请遵守所在单位的数据管理要求。

## Privacy and scope

Files and text are processed in memory in your browser. Browser settings and public app assets may be saved. Saving draft text is optional. Refreshing clears the batch. The site host receives standard page requests. Share links only specify the selected tool and language.

Use regular rectangular .xlsx or UTF-8 CSV files, up to 16 files and 12 MB total. Hidden rows count. Formulas require cached values and dates can appear as serials. Keep leading-zero IDs as text. Exports contain values. Matching requires unique nonblank reference keys and keeps unmatched source rows visible. Check the output before using it. The public web edition runs offline after caching or as a separate standalone HTML. Advanced local integrations are outside the scope of Lite.

See [maintenance](MAINTENANCE.md) for the release process.

## Optional local memory

Select **On this device** to remember the last tool and cleanup settings on this browser profile. Saving drafts in plain text is a separate choice. Workbooks are excluded. Clear the saved profile before handing the device to someone else. The random device ID never establishes identity or grants privileges.

网页的「本机记忆」默认关闭。开启后会保存上次使用的工具和清理选项，文字草稿可单独选择明文保存。清除网站数据会删除记录。桌面版 在「工具与反馈」中提供相同选项。普通邮箱登录功能尚未接通发信服务，默认未开启。当前没有真实扣款。
