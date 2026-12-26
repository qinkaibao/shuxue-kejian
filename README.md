# 三年级数学小书房 (`shuxue-kejian`)

面向三年级孩子的互动数学绘本故事与配套练习小书房：先用真正好读的插画故事培养阅读习惯，再用可动手操作的图形机关和低挫败练习打开数学思维。

- 在线访问：https://qinkaibao.github.io/shuxue-kejian/
- 代码仓库：https://github.com/qinkaibao/shuxue-kejian

---

## 给大模型与维护者的统一入口

任何 AI 模型（Codex、Claude Code、Cursor、Antigravity 等）接手维护全站或创作新篇时，请直接按以下入口进入：

1. **仓库总入口与全站维护地图**：[AGENTS.md](AGENTS.md)（Claude Code 自动入口：[CLAUDE.md](CLAUDE.md)）
   - **第 0 步铁律**：任何读写前先执行 `git fetch origin --prune && git status -sb`，确保本地分支已对齐最新 `origin/main`。
2. **创作资料包总览**：[docs/README.md](docs/README.md)
3. **当前最新状态与上线记录**：[docs/STATUS.md](docs/STATUS.md)
4. **一页开写清单**：[docs/START.md](docs/START.md)
5. **唯一现行写作规范**：[docs/WRITING.md](docs/WRITING.md)（1500–2000 字单主线叙事、9 张 `1200×675` WebP 插画、4 个防剧透互动 SVG 机关、单按钮提交练习）
6. **技术接入契约与代码骨架**：[docs/site-conventions.md](docs/site-conventions.md)（`SiteNav` / `KejianReport` 真实参数签名、首选样板 `airship-scale/` 与 `amber-tide/`、SVG 逐态验收与 5 处发布索引）

公开仓库已彻底脱敏，不包含真实姓名、私密昵称、照片、个人成绩或原卷扫描。未获明确指令前禁止自动推送上线；本地浏览器测试必须在内存中拦截云端上报地址，严禁污染线上记录。

---

## 站点模块与历史兼容说明

- **首页小书房（`index.html`）**：置顶「今日故事书桌」、绘本封面书架（支持题材/状态筛选与故事↔练习成对直达）、阅读本数与通关练习双激励，以及「每日一练」与专项复习入口。
- **共用底座（`common/`，未获明确要求严禁修改）**：
  - `common/nav.js`（`SiteNav`）：全站固定顶栏、章节/关卡抽屉、故事「读完了」回执（含跳往配套练习时的自动已读衔接）、轻点段落高亮防串行与系统语音伴读。
  - `common/report.js`（`KejianReport`）：单页练习判题记录、首次错答采集、正式交作业收件状态（本机已保存 / 收件待确认 / 云端已收到）、成绩单浮层与双向云同步（`kejian-progress-synced`）。
  - `common/play.js`：早期关卡地图与「阅读理解 → 分析解答 → 回顾反思」三阶段引擎，供 `lianxi/`、`danwei-lianxi/` 等历史模块使用。
- **不可改名的 `localStorage` 历史键**（改名会丢失孩子历史记录）：
  - 新体系：`kejian-report-v1:<pageId>`、`kejian-home-submits-v1`、`kejian-story-read-v1:<pageId>`
  - 专项与早期模块：`math_shenti_v1`（读题闯关 `chuangguan/`）、`lianxi_kejian_v1`（错题练习册 `lianxi/`）、`danwei-lianxi-v1`（长度单位换算 `danwei-lianxi/`），以及 `cuoti/`、`daily-practice/` 等各自本地键。
- **自动化回归**：每次修改后运行 `node tests/cloud-sync.test.cjs`（GitHub Actions `.github/workflows/test.yml` 在每次推送与 PR 时自动执行）。
