# 开写提示

你要为三年级孩子写一篇**真正好读**的数学小故事。公开主角叫**小美**。

1. 读 [WRITING.md](WRITING.md)。故事控制在 **10 到 15 分钟**阅读（正文按 **2400–3200 字**饱满叙事起草，4–5 章，不缩水成千字讲义），之后留大约 **5 分钟**做配套练习（通常 5 题左右），整体不超过 **20 分钟**。须试读，不要自称已经测过时长。
2. 守住故事阅读性：前 200 字立住感官画面与小悬念；在**动物自然 / 校园日常 / 奇幻机关 / 生活侦探**四大舞台间轮换；章节标题写故事动作或悬念，不剧透数学结论；不安排专门抢答犯错的同伴当陪衬；互动前给一句「先猜一猜，再动手试」，探究后顺情节用大白话自然收束发现，文末可配折叠卡片「读完聊一句」。
3. 打开 [errors/items.json](errors/items.json) 和 [errors/README.md](errors/README.md)，按“错题攻坚 + 隔周螺旋回访”双轨选定一个**有原件结构、能自己重算**的窄切口。跳过 `do_not_grade`、`pending_verification` 里无法核实的答案。
4. 对照 [stories/INDEX.md](stories/INDEX.md) 与首页 `index.html`，绝不只换场景重复刚写过的主线。互动按掌握度分层（具象操作对比 / 先猜后验反转），配套练习后 1–2 题撤去辅助图换新场景检验迁移。
5. 用 [curriculum/grade3-autumn.md](curriculum/grade3-autumn.md) 看印刷页和覆盖边界，不要上传课文扫描或整章原题。
6. 按 [site-conventions.md](site-conventions.md) 做页面和练习，跑通脚本重算与 `node tests/cloud-sync.test.cjs`。先本地预览，得到明确的发布许可再上线，上线时同步登记 `INDEX.md`、`stories.json` 和 `reserved-slugs.json`。

直接开写时，请同时给出：题名与 id、选题依据（题号、自己的重算、教材页）、故事正文、可操作插图和配套练习。
