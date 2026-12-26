# 开写提示

你要为三年级孩子写一篇**真正好读、以图带读**的数学互动绘本故事与配套练习。公开主角叫**小美**。

0. **先对齐最新主干**：若在本地或持久化云环境（如 Codex、Cursor、Claude Code）中工作，读文档或动笔前必须先运行 `git fetch origin --prune && git status -sb`，确认当前分支已同步到最新 `origin/main`（避免读到旧快照而漏掉新规）。
1. **读 [WRITING.md](WRITING.md)（执行 2026-12-16 现行标准）**：
   - **故事篇幅与图文密度**：面向约 9 岁读者，故事阅读控制在 **10 分钟左右**，正文 **1500–2000 字**（分 4 章，精炼好读、以图带读，不写成冗长说教也不缩成千字大纲）。标配 **9 张 `1200×675` WebP 插画**（**1 张封面** `fetchpriority="high"` + **每章 2 张插画** `loading="lazy" decoding="async"`，均写明 `width="1200" height="675"`）+ **4 个可操作 SVG 互动机关**（每章 1 个，拖动须配点击或键盘等价操作）。须试读，不要自称已经测过时长。
   - **配套练习题量与单按钮交互**：**不固定题数**，按本次知识点、错题弱项与复训目标自然定题量（常见 **5–9 题**、约 **8–10 分钟**，阅读加练习合计约 **18–20 分钟**）。每题只放单按钮 **「提交答案」**（空白或非整数温和提醒不计错；答错给简短重交提示并调用 `KejianReport.miss`；**连错满 3 次**显现**默认收起**的折叠思路提示 `<details>`；页底提供「交作业 · 生成成绩单」与「查看成绩单」）。
2. **守住故事阅读性**：前 200 字立住感官画面与小悬念；在**① 动物与自然探险 ② 校园日常与好友协作 ③ 奇幻小机关/解谜 ④ 生活小侦探**四大舞台间轮换；章节标题写故事动作或悬念，不剧透数学结论；不安排专门抢答犯错的同伴当陪衬；互动前给一句「先猜一猜，再动手试」，探究后顺情节用一句大白话自然点明发现，文末可配默认折叠的「读完聊一句」，顶栏「大字阅读」（`body.large-text`）开关必须真实生效。
3. **双轨选题与独立重算**：打开 [errors/README.md](errors/README.md)、[errors/counts.json](errors/counts.json) 和 [errors/items.json](errors/items.json)，按“约 7 成近期错题攻坚 + 约 3 成螺旋回访”选定一个**有原件结构、能自己用脚本重算**的窄切口。跳过 `do_not_grade` 及 `pending_verification` 里无法核实的旧答案。
4. **防重复换皮与撤脚手架迁移**：对照最新 [stories/INDEX.md](stories/INDEX.md) 与首页 `index.html`，绝不只换场景重复近期写过的主线。练习设计先列「题目覆盖对照表」（核心方法落地、错题弱项与反例辨析、撤图新数跨场景迁移、按需 0–2 题末尾 `复训回访`），混用配图操作/填数/多选/单选，避免整套纯 3 选 1 单选，后 1–2 题主动撤去辅助图检验真理解。
5. **守住教材与隐私边界**：用 [curriculum/grade3-autumn.md](curriculum/grade3-autumn.md) 核对人教版三上印刷页和覆盖边界；严禁上传课文/原卷扫描件，严禁出现真实姓名、私密昵称、照片或个人成绩。
6. **不凭记忆手写接口，必做全态验收**：按 [site-conventions.md](site-conventions.md) 先核对 `common/nav.js`、`common/report.js` 与最新 9 图 + 单按钮标准样板（`airship-scale/` + `airship-scale-lianxi/`、`amber-tide/` + `amber-tide-lianxi/`；翻页模式另参看 `snow-relay/`），**只换内容不改 `common/*.js` 底座**。上线前必须跑通：
   - 脚本独立重算全部得数，逐张核对插图可数对象与正文一致；
   - 全站回归 `node tests/cloud-sync.test.cjs` 全部通过，且 `total` 在练习页、首页 `index.html`、`INDEX.md`、`stories.json` 中完全一致；
   - 桌面与 `390px` 窄屏逐态审计全部 `<svg>`（0 文字压线重叠、0 边界裁切、章节与 `.q-card` 粘性顶栏 `scroll-margin-top` 生效；**本地浏览器测试必须在内存中拦截 `REPORT_UPLOAD_URL`，严禁向线上写入假成绩**）。
   - 未获明确发布指令前只给本地预览，不自动推送；获准上线时同步更新 `reserved-slugs.json`、`INDEX.md`、`stories.json`、`index.html` 与 `STATUS.md`。

直接开写或修订时，请同时给出：题名与 `slug`、选题依据（线索编号、脚本重算结果、教材页码与已知边界）、题目覆盖对照表、故事正文与 9 图 4 机关、以及配套互动练习。
