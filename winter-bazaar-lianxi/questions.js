/* 冬日书市的双格木匣 · 配套 8 道练习题数据（全部得数经独立脚本核验） */
window.WinterBazaarQuestions = [
  {
    id: 'q1',
    type: 'number',
    tag: '第 1 题 · 配对求总差',
    stem: '美术摊位上，水彩笔每盒 16 元，蜡笔每盒 11 元。张老师给画室买了 7 盒水彩笔和 7 盒蜡笔，买蜡笔比买水彩笔一共少花多少元？',
    visual: (function () {
      var s = '<svg viewBox="0 0 520 154" role="img" aria-label="7盒16元水彩笔与7盒11元蜡笔上下对齐">';
      s += '<rect x="6" y="6" width="508" height="142" rx="12" fill="#fffaf1" stroke="#dfd0b8" stroke-width="1.4"/>';
      for (var i = 0; i < 7; i++) {
        var x = 18 + i * 70;
        s += '<rect x="' + x + '" y="22" width="60" height="34" rx="7" fill="#355e8c"/>';
        s += '<text x="' + (x + 30) + '" y="44" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">16元</text>';
        s += '<line x1="' + (x + 30) + '" y1="58" x2="' + (x + 30) + '" y2="74" stroke="#c6791b" stroke-width="1.6" stroke-dasharray="3,2"/>';
        s += '<rect x="' + x + '" y="76" width="60" height="34" rx="7" fill="#d98732"/>';
        s += '<text x="' + (x + 30) + '" y="98" text-anchor="middle" font-size="13" font-weight="700" fill="#ffffff">11元</text>';
      }
      s += '<text x="260" y="134" text-anchor="middle" font-size="13" font-weight="700" fill="#6b5b4d">上排 7 盒水彩笔（每盒 16 元），下排 7 盒蜡笔（每盒 11 元）</text>';
      s += '</svg>';
      return s;
    })(),
    answer: 35,
    unit: '元',
    placeholder: '填整数',
    hint: '可以把 1 盒水彩笔和 1 盒蜡笔配成一对：先算 1 对少花几元（16 － 11），再乘一共有 7 对。'
  },
  {
    id: 'q2',
    type: 'choice',
    tag: '第 2 题 · 多几颗与多几盒',
    stem: '果脯摊做了 42 颗红山楂球和 30 颗黄橘子球，每 6 颗装成一盒出售。红山楂球比黄橘子球多装几盒？',
    visual: '<svg viewBox="0 0 520 124" role="img" aria-label="42颗红山楂球与30颗黄橘子球每6颗装一盒">'
      + '<rect x="6" y="6" width="508" height="112" rx="12" fill="#fffaf1" stroke="#dfd0b8" stroke-width="1.4"/>'
      + '<rect x="22" y="24" width="152" height="76" rx="10" fill="#fbe8e6" stroke="#c94b3b" stroke-width="1.5"/>'
      + '<text x="98" y="54" text-anchor="middle" font-size="14" font-weight="800" fill="#8f2418">红山楂球</text>'
      + '<text x="98" y="82" text-anchor="middle" font-size="15" font-weight="800" fill="#8f2418">共 42 颗</text>'
      + '<rect x="190" y="34" width="140" height="56" rx="28" fill="#fff2db" stroke="#c6791b" stroke-width="1.6"/>'
      + '<text x="260" y="67" text-anchor="middle" font-size="13.8" font-weight="800" fill="#7c4208">每 6 颗装 1 盒</text>'
      + '<rect x="346" y="24" width="152" height="76" rx="10" fill="#fff4d8" stroke="#d4891c" stroke-width="1.5"/>'
      + '<text x="422" y="54" text-anchor="middle" font-size="14" font-weight="800" fill="#8b4e06">黄橘子球</text>'
      + '<text x="422" y="82" text-anchor="middle" font-size="15" font-weight="800" fill="#8b4e06">共 30 颗</text>'
      + '</svg>',
    options: [
      'A. 12 盒',
      'B. 7 盒',
      'C. 2 盒',
      'D. 5 盒'
    ],
    answer: 2,
    hint: '看清问的是“多几盒”而不是“多几颗”！先算出多出来的颗数（42 － 30），再看这些颗数按每 6 颗一盒能装几盒。'
  },
  {
    id: 'q3',
    type: 'number',
    tag: '第 3 题 · 总差还原单差',
    stem: '文具团购架上，6 本硬壳笔记本一共卖 54 元，6 本软皮草稿本一共卖 30 元。单买 1 本软皮草稿本比 1 本硬壳笔记本便宜多少元？',
    visual: '<svg viewBox="0 0 520 132" role="img" aria-label="6本硬壳笔记本共54元与6本软皮草稿本共30元">'
      + '<rect x="6" y="6" width="508" height="120" rx="12" fill="#fffaf1" stroke="#dfd0b8" stroke-width="1.4"/>'
      + '<rect x="24" y="22" width="224" height="88" rx="10" fill="#e8eff8" stroke="#365d8a" stroke-width="1.5"/>'
      + '<text x="136" y="54" text-anchor="middle" font-size="14" font-weight="800" fill="#1e3d63">硬壳笔记本（整捆 6 本）</text>'
      + '<text x="136" y="86" text-anchor="middle" font-size="15" font-weight="800" fill="#1e3d63">6 本共 54 元</text>'
      + '<rect x="272" y="22" width="224" height="88" rx="10" fill="#ebf6ee" stroke="#2c7a4b" stroke-width="1.5"/>'
      + '<text x="384" y="54" text-anchor="middle" font-size="14" font-weight="800" fill="#1b5432">软皮草稿本（整捆 6 本）</text>'
      + '<text x="384" y="86" text-anchor="middle" font-size="15" font-weight="800" fill="#1b5432">6 本共 30 元</text>'
      + '</svg>',
    answer: 4,
    unit: '元',
    placeholder: '填整数',
    hint: '54 － 30 算出的是“6 本合起来”的总差价；题目问的是“单买 1 本”便宜几元，记得除以 6（或先各自除以 6 算单价再相减）。'
  },
  {
    id: 'q4',
    type: 'multi',
    badge: '多选题 · 选 2 项',
    tag: '第 4 题 · 双算法与漏括号辨析',
    stem: '班级图书角搬来 40 本故事书和 24 本科普书，每 8 本扎成一捆。要求“故事书比科普书多几捆”，下面哪些算式是正确的？（请选出所有正确算式）',
    options: [
      'A. 40 ÷ 8 － 24 ÷ 8',
      'B. (40 － 24) ÷ 8',
      'C. 40 － 24 ÷ 8',
      'D. 40 － 24'
    ],
    answers: [0, 1],
    hint: '既可以“各自先除以 8 算出捆数再相减”，也可以“用小括号先算出多出的本数再除以 8”；注意没有小括号时会先算除法哦！'
  },
  {
    id: 'q5',
    type: 'number',
    tag: '第 5 题 · 单件对整盒比差价',
    stem: '百货摊上，1 个地球仪卖 42 元，4 支同样的钢笔装成一盒共卖 36 元。1 个地球仪比 1 支钢笔贵多少元？',
    visual: '<svg viewBox="0 0 520 132" role="img" aria-label="1个地球仪42元与4支一盒钢笔共36元">'
      + '<rect x="6" y="6" width="508" height="120" rx="12" fill="#fffaf1" stroke="#dfd0b8" stroke-width="1.4"/>'
      + '<rect x="24" y="22" width="212" height="88" rx="10" fill="#fff3dc" stroke="#c6791b" stroke-width="1.6"/>'
      + '<text x="130" y="54" text-anchor="middle" font-size="14" font-weight="800" fill="#7c2d23">地球仪（单件 1 个）</text>'
      + '<text x="130" y="86" text-anchor="middle" font-size="15" font-weight="800" fill="#7c2d23">1 个 42 元</text>'
      + '<rect x="260" y="22" width="236" height="88" rx="10" fill="#f3ece1" stroke="#8f724c" stroke-width="1.6"/>'
      + '<text x="378" y="54" text-anchor="middle" font-size="14" font-weight="800" fill="#4f391d">礼盒钢笔（4 支装一盒）</text>'
      + '<text x="378" y="86" text-anchor="middle" font-size="15" font-weight="800" fill="#4f391d">4 支共 36 元</text>'
      + '</svg>',
    answer: 33,
    unit: '元',
    placeholder: '填整数',
    hint: '左边 42 元本来就是 1 个地球仪，不能除以 4！先用除法把右边“4 支共 36 元”拆成 1 支钢笔多少元，再用 42 去减。'
  },
  {
    id: 'q6',
    type: 'number',
    tag: '第 6 题 · 撤图独立迁移',
    stem: '学校体育室买回 1 个新足球花了 65 元，又买回 5 根同样的长跳绳一共花了 45 元。1 个新足球比 1 根长跳绳贵多少元？',
    answer: 56,
    unit: '元',
    placeholder: '填整数',
    hint: '先在脑海里看清两边份数：足球已经是 1 个（65 元），跳绳是 5 根合起来 45 元。先算出 1 根跳绳几元，再和 65 元比高低。'
  },
  {
    id: 'q7',
    type: 'number',
    isReview: true,
    tag: '第 7 题 · 复训回访（分数求剩余量）',
    stem: '自然角里一株迎春竹总长 35 厘米，埋在花盆泥土里的部分占总长度的 4/5，剩下的露在泥土外面。露在泥土外面的部分长多少厘米？',
    answer: 7,
    unit: '厘米',
    placeholder: '填整数',
    hint: '把总长 35 厘米平均分成 5 份，泥土里占了 4/5，露在外面的就是 1 － 4/5 ＝ 1/5（也就是 5 份里的 1 份），用 35 ÷ 5 试一试！'
  },
  {
    id: 'q8',
    type: 'number',
    isReview: true,
    tag: '第 8 题 · 复训回访（倍数补差）',
    stem: '校园植物角种了 8 盆薄荷，多肉植物已经有 34 盆。再搬来多少盆多肉植物，多肉植物的盆数就正好是薄荷的 5 倍？',
    answer: 6,
    unit: '盆',
    placeholder: '填整数',
    hint: '先盯住基准量“薄荷 8 盆”算出它的 5 倍一共需要多少盆（8 × 5），再减去现在已经有的 34 盆。'
  }
];
