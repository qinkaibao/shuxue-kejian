window.SnowRelayQuestions = [
  {
    id: 'q1', num: 1, tag: '核心方法 · 同分母比较', tagClass: '',
    type: 'choice',
    stem: '两条一样长的彩带都平均分成 6 段。红彩带用了 4/6，蓝彩带用了 5/6，哪条彩带用得多？',
    figHtml: '<div style="font-size:13px;font-weight:700;">红彩带（4/6）</div><div class="strip"><span class="red"></span><span class="red"></span><span class="red"></span><span class="red"></span><span></span><span></span></div><div style="font-size:13px;font-weight:700;">蓝彩带（5/6）</div><div class="strip"><span class="blue"></span><span class="blue"></span><span class="blue"></span><span class="blue"></span><span class="blue"></span><span></span></div>',
    opts: ['红彩带（4/6）', '蓝彩带（5/6）', '一样多'],
    ans: '蓝彩带（5/6）',
    hint: '两条彩带总长一样、每段也一样大，数一数哪条涂色段数更多。',
    explain: '整体相同、分母都是 6，5 份比 4 份多 1 份，所以 5/6 ＞ 4/6，蓝彩带用得多。'
  },
  {
    id: 'q2', num: 2, tag: '核心方法 · 同分子比较', tagClass: '',
    type: 'choice',
    stem: '两块一模一样大的长条巧克力，上面平均分成 4 块，下面平均分成 8 块，各拿 1 块，哪一块更大？',
    figHtml: '<div style="font-size:13px;font-weight:700;">上条（1/4）</div><div class="strip"><span class="orange">1/4</span><span></span><span></span><span></span></div><div style="font-size:13px;font-weight:700;">下条（1/8）</div><div class="strip"><span class="blue">1/8</span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>',
    opts: ['上面的 1/4 更大', '下面的 1/8 更大', '两块一样大'],
    ans: '上面的 1/4 更大',
    hint: '同样大的巧克力，切成的块数越多，每一块是变宽了还是变窄了？',
    explain: '整体相同、都只取 1 份时，平均分的份数越少，每一份反而越大，所以 1/4 ＞ 1/8。'
  },
  {
    id: 'q3', num: 3, tag: '反例辨析 · 平均分前提', tagClass: '',
    type: 'choice',
    stem: '一根 12 米长的跳绳被剪成 3 段，分别是 3 米、4 米、5 米。第一段（3 米）能用 1/3 表示吗？',
    figHtml: '<div class="strip"><span class="red" style="flex:3">3m</span><span style="flex:4">4m</span><span style="flex:5">5m</span></div>',
    opts: ['能，因为正好剪成了 3 段', '不能，因为这 3 段没有平均分'],
    ans: '不能，因为这 3 段没有平均分',
    hint: '想一想：用 1/3 表示每一段时，三段长度必须满足什么硬条件？',
    explain: '12 米平均分成 3 段每段应是 4 米。这里 3 米、4 米、5 米长短不等，没有平均分，不能写成 1/3。'
  },
  {
    id: 'q4', num: 4, tag: '错题弱项 · 不等整体', tagClass: '',
    type: 'choice',
    stem: '甲盒有 12 颗草莓，吃了 1/2；乙盒有 20 颗草莓，吃了 1/4。哪一盒吃掉的草莓颗数更多？',
    figHtml: '<div style="font-size:13px;color:#56697f;">提示：先分别算出两盒各自吃掉了多少颗，再比较！</div>',
    opts: ['甲盒吃得多', '乙盒吃得多', '两盒一样多'],
    ans: '甲盒吃得多',
    hint: '算一算：12 颗的 1/2 是 12 ÷ 2 ＝ 几颗？20 颗的 1/4 是 20 ÷ 4 ＝ 几颗？',
    explain: '甲盒吃了 12 ÷ 2 ＝ 6 颗，乙盒吃了 20 ÷ 4 ＝ 5 颗。6 ＞ 5，所以甲盒吃得多。'
  },
  {
    id: 'q5', num: 5, tag: '撤图迁移 · 独立算', tagClass: 'no-fig',
    type: 'choice',
    stem: '《动物百科》共 80 页，小美看了 1/4；《童话集》共 30 页，小美看了 1/2。哪本书看的页数更多？',
    figHtml: '',
    opts: ['《动物百科》看得多', '《童话集》看得多', '两本看得一样多'],
    ans: '《动物百科》看得多',
    hint: '整体页数不同，分别算一算：80 ÷ 4 和 30 ÷ 2 各是多少页？',
    explain: '《动物百科》看了 80 ÷ 4 ＝ 20 页，《童话集》看了 30 ÷ 2 ＝ 15 页。20 ＞ 15，所以《动物百科》看得多。'
  },
  {
    id: 'q6', num: 6, tag: '复训回访 · 数字编码', tagClass: 'review',
    type: 'input',
    stem: '接力赛号牌共 4 位：第 1 位年级，第 2–3 位班级（不足两位左补 0），第 4 位棒次。请写出“三年级 5 班第 1 棒”的号牌：',
    figHtml: '',
    ans: '3051',
    hint: '数一数是不是 4 位数，5 班前面别忘了补 0 占位！',
    explain: '三年级写 3，5 班占两位写 05，第 1 棒写 1，合起来是 3051。'
  },
  {
    id: 'q7', num: 7, tag: '复训回访 · 数字编码', tagClass: 'review',
    type: 'choice',
    stem: '按照同样的 4 位号牌规则，号牌 4103 表示哪一位同学？',
    figHtml: '',
    opts: ['四年级 1 班第 3 棒', '四年级 10 班第 3 棒', '一年级 40 班第 3 棒'],
    ans: '四年级 10 班第 3 棒',
    hint: '按“1 位年级 | 2 位班级 | 1 位棒次”把 4103 切开看：4 | 10 | 3。',
    explain: '第 1 位 4 代表四年级，第 2–3 位 10 代表 10 班，第 4 位 3 代表第 3 棒。'
  }
];
