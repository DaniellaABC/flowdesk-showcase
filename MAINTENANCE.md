# Maintaining FlowDesk Lite

GitHub Pages serves the docs directory on main. All runtime files are static. No CDN, analytics, upload backend or API token is required.

- Run `node tests/check.cjs` with Node 22 or newer. Set TEST_OUT to a scratch directory for workbook samples.
- Run `python tools/offline.py` to build a portable HTML in dist. These tools are only for maintainers.
- For local testing, serve docs over localhost and check all routes, including their query languages. Test uploads, downloads, the install prompt on supported browsers, and offline reloads after the service worker is active.
- Add new assets to the shell in docs/sw.js and increment the cache version for each release. Bundle new scripts, update the offline builder and repeat the checks.
- Only publish public code, generic copy and fictional samples. Do not commit real workbooks, licenses for customer accounts, keys or private editions.
- Share the guide with #guide. Old #case links also open the guide.
