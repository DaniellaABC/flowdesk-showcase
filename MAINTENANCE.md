# 维护与分享 · Maintenance

这个仓库只维护展示页和 Lite。网页直接读取 docs 中的源文件。请不要把商业目录、授权文件、公司表格或个人数据复制进来。

| 我要改什么 | 在哪里改 |
|---|---|
| 首页文案、试用邀请、装箱示意 | `docs/assets/story.js` |
| 表格导入、选列、分组、去重、汇总 | `docs/assets/lite.js` |
| Excel 和 CSV 文件解析、写入 | `docs/assets/excelio.js` |
| 深浅色、排版和字号 | `docs/assets/base.css` 和 `layout.css` |
| 案例表格和界面文字 | `docs/assets/examples.js` 和 `labels.js` |
| 分享按钮、链接规则 | `docs/assets/links.js` |
| 虚构数据和预制案例 | `docs/assets/fixtures.js`，只使用虚构数据 |
| 入口结构和脚本加载顺序 | `docs/index.html` |

## 一次修改的流程

1. 在 GitHub Desktop 克隆本仓库，修改前先同步 main。在 VS Code 打开克隆的目录。较大改动先建分支测试。
2. 改一个地方，打开 docs/index.html 检查。试用示例应得到 40、36，切换装箱规则应显示 7、8。再运行 `node tests/check.cjs`。
3. 在 CHANGELOG.md 记录对用户有影响的变化。检查 GitHub Desktop 的 Changes，只提交预期的代码。提交并 Push origin。分支上的改动需要合入 main 才会上线。
4. Pages 使用 main 的 /docs。等 Pages 部署成功后打开固定链接检查。用户重新加载可访问更新，已经下载的离线副本不自动更新。
5. 如有错误，在本地撤销有问题的提交，测试后推送新的修复提交。保留历史，不强制改写分支。

## Publishing

The site is a static project under `docs/`. Configure GitHub Pages from the main branch and the /docs folder once. Check the deployment before sharing. Keep spreadsheet data and confidential configuration outside the entire public repository, including its history. The standalone copies in dist are generated locally and intentionally untracked.
