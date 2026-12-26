# Claude Code / Claude Agent Entry Point

Before reading local docs, selecting a math topic, or modifying any code in this repository, **read and strictly follow [AGENTS.md](AGENTS.md) in full**.

Critical reminders from [AGENTS.md](AGENTS.md):

1. **Step 0 — Sync with `origin/main` first**: Run `git fetch origin --prune && git status -sb && git log -n 3 --oneline HEAD..origin/main` before reading rules or editing files so cached cloud/local checkouts never use stale docs or overwrite newer catalog entries.
2. **Read the current spec & status**: Start with [docs/STATUS.md](docs/STATUS.md), [docs/START.md](docs/START.md), [docs/WRITING.md](docs/WRITING.md), and [docs/site-conventions.md](docs/site-conventions.md).
3. **Current story & practice standard (2026-12-16+)**:
   - Story: 1500–2000 Chinese chars, 4 chapters, **9 WebP illustrations** (`1200×675`: 1 cover `fetchpriority="high"` + 8 chapter images `loading="lazy"`), **4 interactive SVG widgets**, working `body.large-text` font toggle.
   - Practice: Typically 5–9 questions, **single「提交答案」button**, **3 consecutive misses** reveal a default-collapsed `<details>` hint, wired to `SiteNav` + `KejianReport` (reuse `airship-scale/` and `airship-scale-lianxi/`).
4. **Guardrails**: Never modify `common/*.js` or existing stories unless asked; never include real names/nicknames/photos/scores; intercept `REPORT_UPLOAD_URL` in memory during local browser tests; run `node tests/cloud-sync.test.cjs` and audit every `<svg>` across all states; do not auto-publish without explicit user permission.
