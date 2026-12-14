# Agent guide

This repository is a Grade 3 Chinese math-story site: https://qinkaibao.github.io/shuxue-kejian/

If you are asked to write a new math story, start with the public writing kit (relative paths; also readable via raw.githubusercontent.com):

1. [docs/START.md](docs/START.md)
2. [docs/WRITING.md](docs/WRITING.md)
3. [docs/errors/README.md](docs/errors/README.md) and [docs/errors/items.json](docs/errors/items.json)
4. [docs/stories/INDEX.md](docs/stories/INDEX.md)
5. [docs/curriculum/README.md](docs/curriculum/README.md)
6. [docs/site-conventions.md](docs/site-conventions.md)
7. [docs/errata-status.md](docs/errata-status.md)

Kit index: [docs/README.md](docs/README.md)

Rules in short: about 20 minutes of story reading (estimate, not a measured claim), focus on mathematical thinking, no real names/photos/scores, do not republish textbook scans, do not auto-publish without an explicit request, do not reuse reserved slugs, do not modify `common/*.js` or existing stories unless asked. **Never guess `SiteNav` or `KejianReport` signatures from memory** — read [docs/site-conventions.md](docs/site-conventions.md), `common/nav.js`, `common/report.js`, and the canonical reference templates (`origami-lamp/`, `snow-relay/`, `origami-lamp-lianxi/`) first, reuse the verified glue skeleton, and run `node tests/cloud-sync.test.cjs` **and** audit every `<svg>` (across all interactive widget steps and all practice questions) for text-border overlap, horizontal/vertical `viewBox` clipping, and sticky-header `scroll-margin-top` on chapters and `.q-card` before shipping.

## 每次续做

先看 [项目状态与协作记录](docs/STATUS.md) 与 [网站与验收约定](docs/site-conventions.md)。复习选题要把全库、新增线索、可用的作答与已读标记对照，再回到具体题目的操作和问法。既看一次做对，也看多次后做对和已尝试待复习；缺记录时说明边界。公开文档只记课程决定、依据和验证状态。故事与练习都用能操作的数学图，拖动提供点击或键盘等价操作。完成一次试读、修订或发布后，补记日期、结果和下一次要观察的问题。
