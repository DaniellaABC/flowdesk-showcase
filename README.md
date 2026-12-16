# FlowDesk Lite

**Excel consolidation for operations teams · 跨表汇总与分发助手**

[Try Excel Lite](https://daniellaabc.github.io/flowdesk-showcase/?lang=en#tool) · [中文体验](https://daniellaabc.github.io/flowdesk-showcase/?lang=zh#tool) · [Case study](https://daniellaabc.github.io/flowdesk-showcase/?lang=en#case) · [한국어](https://daniellaabc.github.io/flowdesk-showcase/?lang=ko#tool) · [Français](https://daniellaabc.github.io/flowdesk-showcase/?lang=fr#tool)

## 76 units. Seven boxes or eight?

I built FlowDesk after repeatedly moving order lines between spreadsheets in materials planning. The arithmetic was easy to automate. The useful question was whether two orders could share a box.

| Item | Required by order | Units per box | Pooled by item | Separate orders |
|---|---|---:|---:|---:|
| M-01 | 24, 6 and 10 | 10 | 4 | 5 |
| M-02 | 24 and 12 | 12 | 3 | 3 |
| **Total** | **76 units** | | **7 boxes** | **8 boxes** |

All orders in this example are fictional. Choose a packing rule on the case page to check its effect. The downloadable example uses pooling.

## Try it in a minute

1. Open **Excel Lite** and choose **Try sample**. Two small workbooks load in your browser.
2. Group by **Item**, select **Qty** as the value, then multiply by **Usage**. Look for 40 and 36.
3. Export the workbook to inspect the summary and all five detail rows. Try **Merge rows** to see the combined input.
4. Use **Share** to copy a link to the active view in your preferred language. Only the view and language travel with it. Your files and results stay in your tab.

The case study illustrates template updates in a separate desktop pilot. Lite supports sheet and header selection, column alignment, optional duplicate removal, multiplication, grouping and Excel export. No Python, account or model is required to use Lite.

## 中文说明

我在物料计划工作中需要反复合并订单、核对用量。FlowDesk 把这些步骤做成了浏览器工具。打开**表格助手**，点**试用示例**，两张表中的 5 行订单会汇总为两种物料，需求量分别为 40 和 36。若仓库允许同料合箱，一共需要 7 箱。若必须按订单分箱，就需要 8 箱。

- 自带文件时，选择普通明细表，展开工作表设置，调整表头行并把同义列改成相同名称。
- 分组汇总会按行相乘再合计。导出文件中的 Summary 和 Data 工作表可供复核。
- 分享按钮只复制页面和语言链接。工作文件、表格内容和计算结果不随链接分享。
- **反馈**请用虚构数据描述现象和预期。请勿把真实文件、截图、客户资料或账号贴到公开 Issue 中。

## Scope and privacy

The app reads local files in memory without a spreadsheet upload endpoint or analytics. GitHub Pages serves the static assets. Use permitted, sanitized copies and verify totals. Up to 16 files and 12 MB per batch, with additional worksheet size limits. Lite accepts simple .xlsx and UTF-8 CSV tables. Hidden rows count. Cached formulas and raw date serials can differ from formatted Excel displays. Store identifiers as text. Original formatting, macros and merged-cell fill-down are outside this tool's scope.

## Maintenance

- No build step for the website. Edit the [static sources](docs/) and preview [docs/index.html](docs/index.html) locally.
- Run `node tests/check.cjs` with Node 22 or later for a dependency-free smoke test.
- Optionally run `python tools/offline.py` with Python 3.10 or later to produce two standalone HTML files in `dist/`.
- See [maintenance notes](MAINTENANCE.md) and [release history](CHANGELOG.md).

**Dongyue Zhou** · Business analysis, workflow design and testing · AI-assisted development.
