# 网站与验收约定

正式站点：https://qinkaibao.github.io/shuxue-kejian/  
仓库：https://github.com/qinkaibao/shuxue-kejian

---

## 0. 开工前先对齐 `origin/main`

在复用的云环境或旧本地分支上开始任何读写前，先运行 `git fetch origin --prune && git status -sb` 并确认当前分支包含最新 `origin/main`，切勿在落后的旧分支副本上读取规则或修改目录索引。

---

## 1. 先读真实样板，不凭摘要猜接口

`common/nav.js`、`common/report.js`、`common/play.js` 是全站共用底座，**没有明确要求时严禁修改**。

**写新页面胶水代码前，禁止凭记忆或简写摘要猜接口签名**；必须先对照真实源码与最新通过全站回归的 **9 图 4 机关 + 单按钮提交** 现行样板，做到**只换内容不改底座**（固定复用导航、进度同步、成绩单挂载与恢复、云端事件监听、全角数字校验骨架，只替换正文、插画、题目数据与局部机关逻辑）：

| 角色 | 仓库路径 | raw 直读地址 |
|---|---|---|
| 顶栏与已读底座 | `common/nav.js` | https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/common/nav.js |
| 成绩单与云同步底座 | `common/report.js` | https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/common/report.js |
| **现行绘本首选样板（9 图 4 机关·全文滚动）** | `airship-scale/index.html`、`airship-scale/story.js`、`airship-scale/style.css`（另见 `amber-tide/`） | https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/airship-scale/story.js |
| **现行练习首选样板（单按钮 + 连错 3 次折叠提示）** | `airship-scale-lianxi/practice.js`、`questions.js`（另见 `amber-tide-lianxi/`） | https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/airship-scale-lianxi/practice.js |
| 专项参考：翻页模式（`paged-mode`） | `snow-relay/story.js`、`snow-relay/style.css`（注：早期 5 图篇，仅参考翻页导航同步） | https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/snow-relay/story.js |
| 专项参考：多步涂格与 `updatePageExtras` | `otter-trail-lianxi/practice.js`（仅参考扩展状态持久化） | https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/otter-trail-lianxi/practice.js |
| 全站自动化回归脚本 | `tests/cloud-sync.test.cjs` | https://raw.githubusercontent.com/qinkaibao/shuxue-kejian/main/tests/cloud-sync.test.cjs |

---

## 2. 故事页结构、9 图加载属性与 `SiteNav.mount` 真实契约

建议目录：`<slug>/index.html`、`style.css`、`story.js`（插画放 `<slug>/images/` 或 `<slug>/img/`，全篇共 **9 张 `1200×675` WebP**：1 张封面 + 每章 2 张插画）。

- **9 张插画 HTML 硬性约定**（参考 `airship-scale/index.html` 与 `amber-tide/index.html`）：
  - 全部 9 张 `<img>` 必须显式写明 `width="1200" height="675"` 防止布局偏移（CLS）；
  - **首张封面图**：加 `fetchpriority="high"`，**不加** `loading="lazy"`；
  - **其余 8 张章节插画**：统一加 `loading="lazy" decoding="async"`。
- **大字阅读开关**：顶栏按钮切换 `document.body.classList.toggle('large-text')` 并更新 `aria-pressed`，`style.css` 中 `body.large-text` 必须真实放大正文、导语与互动提示字号。
- **脚本顺序**：严格先 `../common/nav.js`，再 `story.js`。
- **`SiteNav.mount(opts)` 真实参数**：
  - `title`：故事标题（字符串）
  - `pageId`：`'<slug>'`
  - `reading`：`true`（挂载底部「读完了」按钮与离开提醒）
  - `dir`：`'../index.html'`
  - `progress`：`() => string`（返回顶栏右上角 `#snProg` 文本，如 `'第 1 / 4 章'`）
  - `home`：`() => void`（可选，覆盖顶栏「本页开头」按钮行为）
  - `map`：`() => void`（可选，覆盖顶栏「关卡」按钮行为）

### 双顶栏防遮挡 CSS

若页面自带 sticky `.book-bar`，必须避让全站固定顶栏 `--sn-h`，且章节锚点必须预留双顶栏高度：

```css
.book-bar {
  position: sticky;
  top: var(--sn-h, 0px);
}
/* 全文滚动用 .story-card[id], .story-card h2；翻页模式用 .chapter */
.chapter,
.story-card[id],
.story-card h2 {
  scroll-margin-top: calc(var(--sn-h, 46px) + 96px);
}
```

### 翻页模式（`paged-mode`）必抄骨架

**高频踩坑**：若用 `display: none` 隐藏非当前章，隐藏章节的 `getBoundingClientRect().top` 为 `0 <= 100`。若不传 `progress`，`common/nav.js` 会把右上角章号永久卡死在 `第 N / N 章`，且顶栏「关卡」抽屉 `#snSheet` 点击无法切换到隐藏章节。

直接复用以下骨架（注意 `currentChap` 与 `bookEl` **必须在 `SiteNav.mount` 之前声明**，因为 `SiteNav.mount` 挂载时会同步执行一次 `progress()`）：

```js
var currentChap = 1;
var bookEl = document.getElementById('book');

if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
  window.SiteNav.mount({
    title: '<故事标题>',
    pageId: '<slug>',
    reading: true,
    dir: '../index.html',
    home: function () {
      goToChapter(1, false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    progress: function () {
      if (!bookEl || bookEl.classList.contains('paged-mode')) {
        return '第 ' + currentChap + ' / 4 章';
      }
      var chaps = Array.prototype.slice.call(document.querySelectorAll('.chapter'));
      var idx = 0;
      chaps.forEach(function (c, i) {
        if (c.getBoundingClientRect().top <= 220) idx = i;
      });
      return '第 ' + (idx + 1) + ' / 4 章';
    }
  });
  var snSheet = document.getElementById('snSheet');
  if (snSheet) {
    snSheet.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button[data-go]') : null;
      if (!btn) return;
      var targetEl = document.getElementById(btn.getAttribute('data-go'));
      var chapEl = targetEl && targetEl.closest ? targetEl.closest('.chapter') : null;
      if (chapEl && chapEl.getAttribute('data-chap')) {
        goToChapter(Number(chapEl.getAttribute('data-chap')), true);
      }
    }, true);
  }
}

function refreshSiteNavProgress() {
  try { window.dispatchEvent(new Event('scroll')); } catch (e) {}
}

function goToChapter(n, shouldScroll) {
  currentChap = n;
  document.querySelectorAll('.chap-dot').forEach(function (d) {
    d.classList.toggle('current', Number(d.getAttribute('data-chap')) === n);
  });
  document.querySelectorAll('.chapter').forEach(function (c) {
    c.classList.toggle('active', Number(c.getAttribute('data-chap')) === n);
  });
  refreshSiteNavProgress();
  var target = document.getElementById('chap-' + n);
  if (shouldScroll !== false && target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
// 切换 paged-mode 时也要调用 refreshSiteNavProgress()
```

### 全文滚动模式要点

- 在 `SiteNav.mount` 传入 `progress` 回调，阈值取 `getBoundingClientRect().top <= 240`（因 `scroll-margin-top` 约 `142px`，阈值过小会导致刚跳章时慢一章）。
- 挂载 passive `scroll` 与 `load` 监听同步 `.chap-dot.current` 高亮（完整写法见 `airship-scale/story.js`）。

### 互动机关避坑清单

1. **位置交换 / 翻转不丢状态**：互换上下或左右位置时，必须交换底层已操作状态（如已涂格数组）并重算计数与比较反馈，绝不清零重画；若用户取消涂色或修改答案，应清除过期的通过提示。
2. **分步机关防误点覆盖**：多步机关（如“先对折再剪”“先切虚线再嵌片”）完成前一步后禁用该步按钮，点「重置」时再恢复，避免重复点击覆盖后续引导提示。
3. **SVG 留白与防重叠**：
   - 底部图注基线 `y` 须比上方最底图形边界（如最后一行 `<rect>` 底边）至少多留 `16–20px`（`y >= rectBottom + fontSize + 6`），且 `viewBox` 底边再多留 `≥ 10px` 防止贴底裁切；
   - 中文图注按 `中文字符数 × fontSize × 1.05` 估算总宽，必须完整落在 `viewBox`（左右各留 `≥ 8px`）及所属卡片 `<rect>` 内，绝不截断或溢出边框；
   - 格内可数圆点/图标须围绕单元格中心对称排布，避免偏左/偏下造成视觉误读。
4. **无障碍操作**：所有拖动操作必须同时提供点击按钮或键盘等价操作。

---

## 3. 练习页结构与 `KejianReport` 真实契约

建议目录：`<slug>-lianxi/index.html`、`questions.js`、`practice.js`、`practice.css`（完整样板见 `airship-scale-lianxi/` 与 `amber-tide-lianxi/`）。

- **脚本顺序（严禁调换）**：`../common/report.js` → `../common/nav.js` → `questions.js` → `practice.js`。
- **`SiteNav.mount`（练习页）**：
  - 必传 `report: true`、`reading: false`、`pageId: '<slug>-lianxi'`、`reportId: '<slug>-lianxi'`、`total: QS.length`、`dir: '../index.html'`、`progress: () => done + ' / ' + QS.length`。
  - 在 `updateProgress()` 中同时刷新 `#snProg.textContent`。
- **题卡跳转防遮挡**：`.q-card` 必须设置 `scroll-margin-top: calc(var(--sn-h, 48px) + 12px)`，避免点击顶栏「关卡」抽屉跳题时题头被粘性导航栏遮住。
- **单按钮与连错 3 次折叠提示（2026-12-16 现行标准）**：每题只放一个 **「提交答案」** 按钮（不放“重置本题”等冗余按钮）；答错只给一句简短重交提示，连错满 **3 次**（`misses[q.id] >= 3` 且未答对）时才显现**默认收起**的 `<details class="hint-box" id="hint-<qid>">`（`open = false`，答对后自动隐藏）。

### `KejianReport` 核心 API 真实签名（高频错点）

1. **`KejianReport.mount(options)`**
   - **必须传 `{ id, name, questions, noButton?, legacySolved?, stepBased? }`**。
   - `id` 为 `<slug>-lianxi`；`questions` 为 `[{ id, brief, tag, category? }]`（建议用 `CATEGORY_MAP` 将每题映射到错题专题分类名）。
   - 页底自建 `#submitBtn`（「交作业 · 生成成绩单」）与 `#reviewBtn`（「查看成绩单」）时，传 `noButton: true`；若省略 `noButton`，底座会自动在页底挂载按钮。
   - **严禁传 `{ reportId, total }` 代替 `{ id, questions }`**——缺少 `id` 会退回 `'page'` 键并丢失首页进度卡，缺少 `questions` 会使成绩单显示 `0 / 0 (0%)`。

2. **`KejianReport.pass(qid, answer)` 与 `KejianReport.miss(qid, answer)`**
   - 判对/判错时**必须把学生实际作答字符串作为第 2 参数传入**，否则成绩单「首次错答」与 `attempts` 无法记录具体错因。
   - **空白或非有效数字输入只温和提示，绝不调用 `miss()`**。数字输入框建议 `type="text" inputmode="numeric" autocomplete="off"`，配合全角数字转半角（`[０-９]`）和 `/^\d+$/` 校验。

3. **`KejianReport.restorePractice(config)` 与云端同步**
   - **只接受单个配置对象** `{ pageId, questions, solved, misses, mark, paint }`。
   - **严禁写成 `restorePractice(pageId, callback)`**——`common/report.js` 内部直接访问 `config.pageId` 与 `config.solved`，传字符串会直接抛出 `TypeError` 中断后续脚本绑定。
   - 题卡 DOM ID 约定：容器 `#box-<qid>`、反馈 `#fb-<qid>`、连错 3 次折叠提示 `#hint-<qid>`（早期旧版两错讲解页兼容 `#ans-<qid>`）。
   - 必须监听 `kejian-progress-synced` 事件，在 `event.detail && event.detail.pageId === PAGE_ID` 时重新执行 `restore()`。

4. **其他常用方法**
   - `KejianReport.submit()`：保存正式 `homework` 成绩卡到 `kejian-home-submits-v1`、弹出成绩单浮层 `#krOverlay` 并上传。
   - `KejianReport.open()`：仅本地打开成绩单浮层供家长复制或导出 HTML，**不触发上传**。
   - `KejianReport.clear()`：清空本页进度并标记 `cleared`。
   - `KejianReport.updatePageExtras(extras)`：保存页面自定义交互状态（如涂格数组，随进度快照同步）。

### 练习页胶水底座骨架（可直接复用，完整实现见 `airship-scale-lianxi/practice.js`）

```js
var PAGE_ID = '<slug>-lianxi';
var QS = window.<PageQuestions> || [];
var solved = {};
var misses = {};
var CATEGORY_MAP = { /* q1: '看图列式与数量关系', ... */ };

if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
  window.SiteNav.mount({
    title: '<练习标题>',
    pageId: PAGE_ID,
    report: true,
    reportId: PAGE_ID,
    reading: false,
    total: QS.length,
    dir: '../index.html',
    progress: function () {
      return QS.filter(function (q) { return !!solved[q.id]; }).length + ' / ' + QS.length;
    }
  });
}

if (window.KejianReport && typeof window.KejianReport.mount === 'function') {
  window.KejianReport.mount({
    id: PAGE_ID,
    name: '<练习标题>',
    noButton: true,
    questions: QS.map(function (q) {
      return { id: q.id, brief: q.stem, tag: q.tag, category: CATEGORY_MAP[q.id] || q.tag };
    })
  });
}

function normNum(s) {
  return String(s == null ? '' : s).replace(/[０-９]/g, function (c) {
    return String.fromCharCode(c.charCodeAt(0) - 65248);
  }).trim();
}

function syncHint(q) {
  var box = document.getElementById('hint-' + q.id);
  if (!box) return;
  var shouldShow = !solved[q.id] && Number(misses[q.id] || 0) >= 3 && !!q.hint;
  box.classList.toggle('show', shouldShow);
  if (!shouldShow) box.open = false;
}

function updateProgress() {
  var done = QS.filter(function (q) { return !!solved[q.id]; }).length;
  var el = document.getElementById('progText');
  if (el) el.textContent = '已完成：' + done + ' / ' + QS.length;
  var sn = document.getElementById('snProg');
  if (sn) sn.textContent = done + ' / ' + QS.length;
}

function restore() {
  if (window.KejianReport && typeof window.KejianReport.restorePractice === 'function') {
    window.KejianReport.restorePractice({
      pageId: PAGE_ID,
      questions: QS,
      solved: solved,
      misses: misses,
      mark: markQuestion, // 题卡容器 id 须为 box-<q.id>
      paint: updateProgress
    });
  }
  QS.forEach(function (q) {
    if (!solved[q.id]) {
      // 未做对题卡解除锁定并复位待作答状态
      setCardLocked(q, false);
    }
    syncHint(q); // 恢复连错 >= 3 次时的默认收起提示入口
  });
  updateProgress();
}

renderQuestions();
restore();

var submitBtn = document.getElementById('submitBtn');
if (submitBtn) submitBtn.addEventListener('click', function () {
  if (window.KejianReport) window.KejianReport.submit();
});
var reviewBtn = document.getElementById('reviewBtn');
if (reviewBtn) reviewBtn.addEventListener('click', function () {
  if (window.KejianReport) window.KejianReport.open();
});

window.addEventListener('kejian-progress-synced', function (e) {
  if (e.detail && e.detail.pageId === PAGE_ID) restore();
});
```

---

## 4. 标识、5 处发布索引与跨模型交付约定

- 新 `slug`、`pageId`、`reportId` 必须全站唯一。已占用名单见 [stories/reserved-slugs.json](stories/reserved-slugs.json)。
- 公开主角叫**小美**。页面、文稿、图注里不要出现真实姓名、照片、个人成绩和作为称呼的禁止私密词。
- **发布时必须同步更新以下 5 处文件**（新条目排在最前，`total` 与条目计数全站一致）：
  1. `docs/stories/reserved-slugs.json`：追加 `<slug>` 与 `<slug>-lianxi`。
  2. `docs/stories/INDEX.md`：更新顶部总条数；故事表与练习表首行插入新条目，**`id` 列必须用反引号包裹**（如 `` `origami-lamp` ``），否则 `tests/cloud-sync.test.cjs` 会报错。
  3. `docs/stories/stories.json`：更新 `counts` 并在 `items` 开头插入故事和练习对象。
  4. `index.html`：在 `ITEMS` 数组开头加入故事和练习条目（故事条目建议同时填上 `cover: '<slug>/images/01-cover.webp'` 与 `stage: '奇幻机关' | '自然探险' | '校园日常' | '生活侦探'`，首页「今日故事书桌」与绘本书架会自动展示真实封面图并归入对应题材书架；保留全部旧条目）。
  5. `docs/STATUS.md`：记录发布日期、覆盖线索、修改/验证边界和下一次试读观察点。
- **跨模型交付包约定**（如在网盘预写后交由另一模型上线）：交付压缩包内只放 `<slug>/`、`<slug>-lianxi/` 与 `数学小故事/YYYY-MM-DD_故事版_<标题>.md`；单文件离线预览 `*-offline.html`、交付说明 `CODEX_DEPLOY_GUIDE.md`、原卷扫描、本地测试脚本均不得提交进公开仓库。

---

## 5. 预览、验收与安全测试

- 离线预览可以做成单文件，禁用网络和报告服务，供本地打开；默认留在本地，不随故事自动上传。
- 正式源才进入本仓库对应目录。发布须有明确授权，使用当时最新的远端主干，不要用过时的本地脏副本覆盖。
- 不要强制推送，不要 `reset --hard` 到已发布的历史上，不要跳过钩子来提交，也不要为了一次提交改全局 git 配置。

发布前至少完成以下验收：

1. **独立重算与图文一致**：用脚本独立重算全部得数，逐张目视核对插图可数对象与文字、算式一致。
2. **全站回归脚本**：在仓库根目录运行 `node tests/cloud-sync.test.cjs` 并确保全部通过（自动检查全站 JS/内联脚本语法、隐私词扫描、`kejian-progress-synced` 订阅、首页链接存在性及 `reserved-slugs.json`/`stories.json`/`INDEX.md` 一致性）。
3. **SVG 逐态布局审计与视觉抽检（发布前必查）**：对故事页全部机关（必须覆盖**所有点击/分步状态**，不能只看初始态）及练习页全部配图，逐一校验 `<text>` 与 `<rect>`/`<circle>` 的坐标边界，确保 **0 处文字压线/重叠、0 处左右或上下裁切、格内可数对象居中对齐**，并确认章节与 `.q-card` 锚点跳转不被粘性顶栏遮挡。
4. **交互全流程验证**：覆盖章节导航、大字阅读开关、翻页/滚动顶栏同步、机关状态保留、空白不计错、单按钮「提交答案」（答对锁定、答错简短提示可无顾虑重交、连错 3 次显现默认收起的折叠思路提示入口）、做对记录尝试次数与首次错答、刷新按 `pageId` 恢复及「交作业 · 生成成绩单」/「查看成绩单」浮层渲染（旧版双按钮练习仍兼容原首错提示/两错讲解/重置校验）。
5. **本地测试禁止向线上报告服务写入假数据**：在本地浏览器验证 `submit()` 或 `progress` 时，必须在本地测试服务器响应 `/common/report.js` 时于**内存中**将 `REPORT_UPLOAD_URL` 替换为本地桩路由（不修改磁盘上的 `common/report.js`），或通过浏览器网络拦截屏蔽上报域名，绝不向线上报告服务写入测试成绩。
6. **如实记录验证边界**：插图若导出为静态栅格，要写明那不是真实手机或浏览器截图；未做真机验收或未实测真实云端提交就要照实说明。

更早的站点说明仍在仓库根目录 [README.md](https://github.com/qinkaibao/shuxue-kejian/blob/main/README.md) 里，其中关于 `KejianReport` 的接入思路对旧页面仍然有效，但新页面的完整参数签名与骨架以本文档及 `common/report.js` 源码为准。
