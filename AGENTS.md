# Agent & Maintainer Guide (`shuxue-kejian`)

This repository powers a Grade 3 Chinese math interactive picture-book and practice site hosted on GitHub Pages:
- Live site: https://qinkaibao.github.io/shuxue-kejian/
- Repository: https://github.com/qinkaibao/shuxue-kejian

---

## 0. Mandatory Step 0 — Sync with `origin/main` First

Cloud sandboxes and persistent containers (Codex Cloud Environments, Cursor, Claude Code, Antigravity, local clones) often cache an older checkout on disk. **Before reading rules, picking a topic, or editing any file, ALWAYS verify your git state against `origin/main`:**

```bash
git fetch origin --prune
git status -sb
git log -n 3 --oneline HEAD..origin/main
```

- If `HEAD..origin/main` is non-empty (your local branch or `work` branch is behind `origin/main`) and your working tree is clean, fast-forward or reset/checkout onto the latest `origin/main` **before** reading `docs/*` or `index.html`.
- If you have uncommitted local work on a stale branch, stop and warn the user or rebase onto `origin/main` first so you never read outdated writing rules or overwrite newer catalog entries.

---

## 1. Repository Architecture & Maintenance Map

Pure static HTML/CSS/JS (zero build step, deployed directly from `main` via GitHub Pages). CI (`.github/workflows/test.yml`) runs `node tests/cloud-sync.test.cjs` on every push and PR.

### A. Core Shared Runtime (`common/` — READ-ONLY unless explicitly asked to modify)
- `common/report.js` (`window.KejianReport`): Per-page grading, attempt history, first-wrong capture, formal homework submission receipts (`local` / `pending` / `confirmed`), report modal (`#krOverlay`), and bidirectional cloud progress sync (dispatches `kejian-progress-synced`).
- `common/nav.js` (`window.SiteNav`): Sticky top navigation bar (`--sn-h`), chapter/question jump sheet (`#snSheet`), unfinished-work leave reminders, and story-read receipts (`读完了`).
- `common/play.js`: Legacy 3-stage interactive practice engine (`阅读理解 → 分析解答 → 回顾反思`) used by `lianxi/` and `danwei-lianxi/`.

### B. Immutable `localStorage` Keys (NEVER rename — preserves student history)
- `kejian-report-v1:<pageId>` — Per-page question status, attempts, `firstWrong`, and `pageExtras`.
- `kejian-home-submits-v1` — Homepage formal homework cards and cloud receipt status.
- `kejian-story-read-v1:<pageId>` — Story completion (`读完了`) receipts.
- Legacy module keys: `math_shenti_v1` (`chuangguan/`), `lianxi_kejian_v1` (`lianxi/`), `danwei-lianxi-v1` (`danwei-lianxi/`), plus `cuoti/` and `daily-practice/` local keys.

### C. Major Content & Feature Modules
1. **Interactive Picture-Book Stories & Companion Practice** (`<slug>/` + `<slug>-lianxi/` + plain-text archive `数学小故事/YYYY-MM-DD_故事版_<标题>.md`):
   - **Current Story Standard (2026-12-16+)**: **1500–2000 Chinese characters** across 4 chapters (~10 min reading); **9 WebP illustrations** (`1200×675` explicit `width`/`height`: **1 cover** with `fetchpriority="high"` + **2 illustrations per chapter** with `loading="lazy" decoding="async"`); **4 zero-dependency interactive SVG widgets** (1 per chapter, click/keyboard accessible, preceded by「先猜一猜，再动手试」and followed by a plain-language discovery box); working `body.large-text` font toggle (`大字阅读`).
   - **Current Practice Standard (2026-12-16+)**: Natural question count (**typically 5–9 questions**, ~8–10 min, mixing visual/SVG tasks, integer fill-in, multi-select, and choice, with the last 1–2 questions removing visual scaffolds + 0–2 spiral review items); **single「提交答案」button per card** (blank/non-integer warns without counting a miss; wrong answer shows brief retry prompt and calls `KejianReport.miss(qid, answerText)`; **3 consecutive misses** reveal a **default-collapsed** `<details>` hint); bottom actions for「交作业 · 生成成绩单」(`KejianReport.submit()`) and「查看成绩单」(`KejianReport.open()`).
   - **Canonical Reference Templates**:
     - Latest 9-image scroll story + single-button practice: `airship-scale/` + `airship-scale-lianxi/`, `amber-tide/` + `amber-tide-lianxi/`
     - Paged-mode (`paged-mode`) `SiteNav` chapter sync reference: `snow-relay/story.js`
     - Multi-step custom state (`updatePageExtras`) reference: `otter-trail-lianxi/practice.js`
2. **Daily Practice v2** (`daily-practice/`): 5 topics, 960 questions, 60-day check-in, auto wrong-question collector, and 6-day formula cards (not counted toward the legacy `/162` star total on the homepage).
3. **Dual Error-Clue Banks**:
   - `cuoti/data.json` (+ `cuoti/index.html`, `cuoti-lianxi/`): On-site wrong-question notebook and category practice.
   - `docs/errors/items.json` + `docs/errors/counts.json` + `docs/errors/README.md`: Desensitized structural clues for story/practice authoring. Keep both banks and `counts.json` synchronized when adding new error records.
4. **Special & Earlier Modules** (`chuangguan/`, `lianxi/`, `danwei-lianxi/`, `changdu/`, `heji/`, `tianping/`, early single-file pages): Preserve backward compatibility; check [docs/errata-status.md](docs/errata-status.md) before assuming older review notes are still unfixed.
5. **5-File Release Registry** (must be updated together whenever publishing a new story + practice, newest entries first):
   - `docs/stories/reserved-slugs.json`
   - `docs/stories/INDEX.md` (wrap `id` in backticks, e.g. `` `airship-scale` ``)
   - `docs/stories/stories.json`
   - `index.html` (`ITEMS` array)
   - `docs/STATUS.md`

---

## 2. Writing or Maintaining — Required Reading Order

When writing a new math story/practice or maintaining existing pages, read in order (relative paths; also readable via `raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/...`):

1. [docs/STATUS.md](docs/STATUS.md) — Latest project state, recent topics, and verification notes
2. [docs/START.md](docs/START.md) — One-page quick-start checklist
3. [docs/WRITING.md](docs/WRITING.md) — Full pedagogical, narrative, illustration (9-image + 4-widget), and single-button practice rules
4. [docs/site-conventions.md](docs/site-conventions.md) — Exact `SiteNav` / `KejianReport` contracts, reusable code skeletons, SVG layout audit rules, and release checklist
5. [docs/errors/README.md](docs/errors/README.md), [docs/errors/counts.json](docs/errors/counts.json), and [docs/errors/items.json](docs/errors/items.json) — Desensitized error clues
6. [docs/stories/INDEX.md](docs/stories/INDEX.md) — All existing stories/practices (never duplicate a recent core topic with a reskinned setting)
7. [docs/curriculum/README.md](docs/curriculum/README.md) & [docs/errata-status.md](docs/errata-status.md) — Grade 3 textbook boundaries & historical errata status

Kit overview: [docs/README.md](docs/README.md)

---

## 3. Non-Negotiable Guardrails

- **Privacy**: Public protagonist is **小美**. Never include real student names, nicknames, photos, personal scores, or raw textbook/worksheet scans anywhere in code, docs, alt text, or commits (`tests/cloud-sync.test.cjs` enforces a forbidden-word scan).
- **Never guess `SiteNav` or `KejianReport` signatures from memory**: Read [docs/site-conventions.md](docs/site-conventions.md), `common/nav.js`, `common/report.js`, and `airship-scale/` + `airship-scale-lianxi/` first, and reuse the verified glue skeleton.
- **Never pollute live cloud reports during testing**: When running headless/local browser verification, intercept or rewrite `REPORT_UPLOAD_URL` **in memory** in your local dev server or browser network interceptor (never modify `common/report.js` on disk, and never send test clicks of「读完了」or「交作业」to the production cloud endpoint).
- **Mandatory pre-ship verification**:
  1. Independently recompute every math value via script and verify countable objects in every illustration match the prose.
  2. Run `node tests/cloud-sync.test.cjs` (all tests must pass).
  3. Audit **every `<svg>` across all interactive widget states and all practice questions** for text-border overlap, horizontal/vertical `viewBox` clipping, sticky-header `scroll-margin-top` on chapters and `.q-card`, and `390px` mobile overflow.
- **No auto-publish**: Do not commit/push or publish to `main` without explicit user permission. Never commit offline single-file previews (`*-offline.html`), local test scripts, or raw worksheet photos.

## 每次续做（协作约定）

1. **先同步主干**：先执行 `git fetch origin --prune`，确认当前工作区已对齐最新 `origin/main`，再阅读 [项目状态与协作记录](docs/STATUS.md) 与 [网站与验收约定](docs/site-conventions.md)。
2. **双轨选题与证据边界**：复习选题要把全库错题、近期新增线索、可用的线上作答与已读回执、以及 [故事索引](docs/stories/INDEX.md) 对照，再落到具体题目的操作和问法。既看一次做对，也看多次后做对和做过未对；无法读取云端个人记录时如实说明边界，不臆测长期掌握度。公开文档只记课程决定、依据和验证状态，绝不写个体成绩与私密称呼。
3. **可操作与无障碍**：故事与练习都用能看、能数、能操作的数学图；任何拖动操作必须同时提供点击按钮或键盘等价操作。
4. **闭环留痕**：完成一次试读、修订或获准发布后，在 [docs/STATUS.md](docs/STATUS.md) 补记日期、覆盖线索、验证边界和下一次试读要观察的问题。
