# 数学故事创作资料包

这是给**任何大模型或维护者**用的公开入口。仓库根目录还提供自动加载入口 [AGENTS.md](../AGENTS.md) 与 [CLAUDE.md](../CLAUDE.md)。仓库里没有孩子的真实姓名、私密昵称、照片、个人成绩或原卷扫描。读完下列文件后，你就可以独立维护站点，或自己选题、写新故事和配套练习。

> **持久化云环境必看（第 0 步）**：如果你运行在复用的云容器或旧本地克隆中，读文件前请先执行 `git fetch origin --prune && git status -sb`，确保当前分支已对齐最新 `origin/main`（或直接读取下方 `main` 分支的 `raw` 链接），避免读到几十次提交前的旧规则。

站点：https://qinkaibao.github.io/shuxue-kejian/  
本目录在 GitHub：https://github.com/qinkaibao/shuxue-kejian/tree/main/docs  
本说明：[GitHub](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/README.md) · [raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/README.md)

## 先读这些（按顺序）

1. [STATUS.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/STATUS.md)（[raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/STATUS.md)）——最近上线篇目、规则演进与试读观察记录。
2. [START.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/START.md)（[raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/START.md)）——一页开写与验收清单。
3. [WRITING.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/WRITING.md)（[raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/WRITING.md)）——1500–2000 字阅读节奏、9 图 4 机关绘本标准、数学思维与单按钮练习规则。
4. [site-conventions.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/site-conventions.md)（[raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/site-conventions.md)）——`SiteNav` / `KejianReport` 真实签名、可直接复用的页面骨架、插画加载属性、SVG 避坑与 5 处发布索引。
5. [errors/README.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/errors/README.md)、[errors/counts.json](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/errors/counts.json) 与 [errors/items.json](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/errors/items.json)（[raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/errors/items.json)）——脱敏错题线索（当前最新计数以 `errors/counts.json` 为准）。
6. [stories/INDEX.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/stories/INDEX.md) 与 [stories/stories.json](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/stories/stories.json)（[raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/stories/stories.json)）——全部已有故事与练习索引，严防重复换皮。
7. [curriculum/README.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/curriculum/README.md) 与 [errata-status.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/errata-status.md) ——教材页码边界（无扫描件）与历史勘误核实状态。

完整清单见 [MANIFEST.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/MANIFEST.md)。

## 样板源码与底座（raw 可直接读取）

写新页面时**先读真实骨架，只换内容不改底座**，不要凭记忆猜 `SiteNav` / `KejianReport` 参数：

- 共用底座（只读勿改）：[common/nav.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/common/nav.js) · [common/report.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/common/report.js)
- 最新 9 图 4 机关绘本样板（封面优先 + 其余懒加载 + 全文滚动）：[airship-scale/index.html](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/airship-scale/index.html) · [airship-scale/story.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/airship-scale/story.js) · [amber-tide/index.html](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/amber-tide/index.html)
- 最新单按钮练习样板（含多选/填数/单选 + 连错 3 次折叠提示）：[airship-scale-lianxi/practice.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/airship-scale-lianxi/practice.js) · [amber-tide-lianxi/practice.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/amber-tide-lianxi/practice.js)
- 专项机制参考：翻页模式顶栏同步 [snow-relay/story.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/snow-relay/story.js) · 多步涂格与 `updatePageExtras` [otter-trail-lianxi/practice.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/otter-trail-lianxi/practice.js)
- 全站回归测试：[tests/cloud-sync.test.cjs](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/tests/cloud-sync.test.cjs)

## 然后你可以做什么

- 依据错题线索和教材边界，**自己决定**写哪一个窄主题并用脚本独立重算。
- 直接产出完整故事、9 张真正可数的 `1200×675` WebP 插图、4 个互动 SVG 机关，以及可在手机上单按钮提交的配套练习。
- 对照 [stories/reserved-slugs.json](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/stories/reserved-slugs.json) 选一个从未用过的 `slug`。

没有人明确要求发布或上线时，不要提交、不要推送、不要覆盖已经上线的故事。本地浏览器测试务必在内存中拦截上报地址，严禁把测试点击写进线上成绩服务。

## 读数据时请记住

- 路径都是仓库内的相对路径，也可以用上面的 `raw` 地址直接读取。不要依赖某台机器上的绝对路径。
- 题面是结构重述，不是原卷；原答不是正确答案；旧错不是当前掌握程度。
- 错题库的最新精确条数以 [errors/counts.json](errors/counts.json) 为准（如创作目录 396 个编号 / 428 处、网站错题本 `cuoti/data.json` 319 条、两库去重合计 431 个）；故事与练习总条数以 [stories/stories.json](stories/stories.json) 与 [stories/INDEX.md](stories/INDEX.md) 为准。待核线索不能当作已判错。

## 文件树

```
AGENTS.md                   跨模型仓库总入口与全站维护地图（Codex / Cursor / Antigravity）
CLAUDE.md                   Claude Code 自动入口（指向 AGENTS.md）
docs/
  README.md                 本资料包入口
  STATUS.md                 项目最新状态与历次上线记录
  START.md                  一页开写与验收清单
  WRITING.md                写作与配图/练习规则（2026-12-16 现行标准）
  site-conventions.md       网站接口契约、代码骨架与验收清单
  errata-status.md          历史勘误状态
  MANIFEST.md               文件与 raw 直读清单
  errors/                   脱敏错题线索（items.json / counts.json）
  stories/                  已有故事与练习索引（INDEX.md / stories.json / reserved-slugs.json）
  curriculum/               自写教材页码与边界对照
```
