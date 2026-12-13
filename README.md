# shuxue-kejian

三年级数学课件。在线打开：https://qinkaibao.github.io/shuxue-kejian/


## 创作资料包（给新模型直接开写）

要把错题线索和写作规则交给任何大模型来写新的数学故事，请从这里开始：

- 入口：[docs/README.md](docs/README.md)
- 一页提示：[docs/START.md](docs/START.md)
- 在 GitHub 打开：https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/README.md

公开资料已经去掉姓名、照片和个人成绩。题面是结构重述，不是原卷。没有发布许可时不要自动上线。


首页是总目录。读题闯关（审题与数量关系）在 [/chuangguan/](https://qinkaibao.github.io/shuxue-kejian/chuangguan/)。

新故事/练习必须接入成绩单并加入首页目录。每个页面顶部要有固定栏：回目录、回主页、关卡、进度。会判对错的页面把「交作业」也放在顶栏，调用 `KejianReport.submit()`（`KejianReport.open()` 用于家长本地查看或导出成绩单，不触发上传）。

错题练习册和长度单位换算用 `common/play.js`：主页、按知识点分的关卡地图、阅读理解→分析解答→回顾反思、右侧「我的解答」。星星和读题闯关一样：没看讲解 3 颗，看 1 次 2 颗，看更多 1 颗。进度仍写回原来的键 `lianxi_kejian_v1`、`danwei-lianxi-v1`（做完的题 `correct: true`，并多记 `stars`）。旧数据里已经做对的题会当成 3 颗星，不会清掉。

会判对错的页面这样做（新页面完整参数签名与可复用骨架请先读 [docs/site-conventions.md](docs/site-conventions.md)）：

1. 在页面脚本前严格按顺序引入 `../common/report.js`、`../common/nav.js`、`questions.js`、`practice.js`（根目录页面用 `common/...`）。
2. 调用 `KejianReport.mount({ id, name, questions:[{id, brief, tag}], legacySolved, noButton })`。`questions` 按题号排列，`tag` 写知识点，例如「长度换算/分米↔厘米」。
3. 判错时调用 `KejianReport.miss(题号, '孩子实际写下的错答')`，整题做对时调用 `KejianReport.pass(题号, '作答内容')`。空着没填、还没提交或非有效整数，不要计入 `miss`。
4. 恢复进度调用 `KejianReport.restorePractice({ pageId, questions, solved, misses, mark, paint })`（题卡容器用 `box-<题号>`），并监听 `kejian-progress-synced` 事件在云端同步后刷新。
5. 清空进度时调用 `KejianReport.clear()`。成绩单存在单独的键 `kejian-report-v1:<页面id>`，不要改各页原来的进度键。
6. 发布时在 `index.html`、`docs/stories/INDEX.md`、`docs/stories/stories.json`、`docs/stories/reserved-slugs.json`、`docs/STATUS.md` 同步登记，新的排在前面。

读题闯关的进度键是 `math_shenti_v1`。同域名下路径变了，这个字符串也不能改。

持续协作请从 [项目状态与协作记录](docs/STATUS.md) 进入，里面记录本轮选题、写作参考、交互约定与后续试读事项。
