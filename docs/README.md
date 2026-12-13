# 数学故事创作资料包

这是给**任何大模型或作者**用的公开入口。仓库里没有孩子的姓名、照片、成绩或原卷扫描。读完下列文件后，你就可以自己选题、写故事和配套练习。

站点：https://qinkaibao.github.io/shuxue-kejian/  
本目录在 GitHub：https://github.com/qinkaibao/shuxue-kejian/tree/main/docs  
本说明：[GitHub](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/README.md) · [raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/README.md)

## 先读这些（按顺序）

1. [START.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/START.md)（[raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/START.md)）——一页开写提示。
2. [WRITING.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/WRITING.md)（[raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/WRITING.md)）——阅读时间、数学思维和叙事规则。
3. [errors/README.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/errors/README.md) 与 [errors/items.json](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/errors/items.json)（[raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/errors/items.json)）——332 条脱敏线索。
4. [stories/INDEX.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/stories/INDEX.md) 与 [stories/stories.json](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/stories/stories.json)（[raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/stories/stories.json)）——已有主题，避免重复。
5. [curriculum/README.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/curriculum/README.md) ——教材页码与覆盖边界（无扫描件）。
6. [site-conventions.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/site-conventions.md)（[raw](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/docs/site-conventions.md)）——`SiteNav` / `KejianReport` 真实签名、可直接复用的页面骨架、机关避坑与 5 处发布索引。
7. [errata-status.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/errata-status.md) ——哪些旧问题已经改过，哪些仍不能猜。

完整清单见 [MANIFEST.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/MANIFEST.md)。

## 样板源码与底座（raw 可直接读取）

写新页面时**先读真实骨架，只换内容不改底座**，不要凭记忆猜 `SiteNav` / `KejianReport` 参数：

- 共用底座（只读勿改）：[common/nav.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/common/nav.js) · [common/report.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/common/report.js)
- 故事样板：全文滚动 [origami-lamp/story.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/origami-lamp/story.js) · 翻页模式 [snow-relay/story.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/snow-relay/story.js)
- 练习样板：标准单选/填数/分步 [origami-lamp-lianxi/practice.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/origami-lamp-lianxi/practice.js) · 多步涂格与 `updatePageExtras` [otter-trail-lianxi/practice.js](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/otter-trail-lianxi/practice.js)
- 全站回归测试：[tests/cloud-sync.test.cjs](https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/tests/cloud-sync.test.cjs)

## 然后你可以做什么

- 依据错题线索和教材边界，**自己决定**写哪一个窄主题。
- 直接产出完整故事、真正可数的插图，以及可在手机上操作的练习。
- 对照 [stories/reserved-slugs.json](https://github.com/qinkaibao/shuxue-kejian/blob/main/docs/stories/reserved-slugs.json) 选一个从未用过的 id。

没有人明确要求发布或上线时，不要提交、不要推送、不要覆盖已经上线的故事。先给出本地预览。

## 读数据时请记住

- 路径都是仓库内的相对路径，也可以用上面的 raw 地址直接读取。不要依赖某台机器上的绝对路径。
- 题面是结构重述，不是原卷；原答不是正确答案；旧错不是当前掌握程度。
- 创作目录 332 个编号、364 处。网站错题本 254 个编号，其中 219 个与创作目录重合。两库按编号去重共 367 个。待核线索不能当作已判错。

## 文件树

```
docs/
  README.md                 本入口
  START.md                  最短开写提示
  WRITING.md                写作规则
  site-conventions.md       网站与验收
  errata-status.md          勘误状态
  MANIFEST.md               文件清单
  errors/                   错题线索
  stories/                  已有故事索引
  curriculum/               自写教材对照
```
