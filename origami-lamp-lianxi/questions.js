window.OrigamiLampQuestions = [
  {
    id: 'q1',
    num: 1,
    tag: '画虚线切等大',
    tagClass: '',
    type: 'choice',
    stem: '看下面这张长方形彩纸灯面：左半边是一整块大长方形，右半边平均分成了 3 个一样大的小长方形，其中右上角 1 小块涂亮。涂亮部分占整张灯面的几分之几？',
    hasHelperLine: true,
    svg: function (showLine) {
      return '<svg viewBox="0 0 240 130" width="230" aria-label="左半边整块，右半边平分3小块亮1块">' +
        '<rect x="20" y="10" width="200" height="108" fill="#fffdf8" stroke="#6c4524" stroke-width="3.5"/>' +
        '<rect x="120" y="10" width="100" height="36" fill="#f5c663"/>' +
        '<line x1="120" y1="10" x2="120" y2="118" stroke="#6c4524" stroke-width="3.5"/>' +
        '<line x1="120" y1="46" x2="220" y2="46" stroke="#6c4524" stroke-width="3"/>' +
        '<line x1="120" y1="82" x2="220" y2="82" stroke="#6c4524" stroke-width="3"/>' +
        (showLine
          ? '<line x1="20" y1="46" x2="120" y2="46" stroke="#d43f33" stroke-width="3" stroke-dasharray="6 4"/>' +
            '<line x1="20" y1="82" x2="120" y2="82" stroke="#d43f33" stroke-width="3" stroke-dasharray="6 4"/>'
          : '') +
        '</svg>';
    },
    options: [
      { value: '1/4', label: 'A. 1/4（一共 4 块，涂了 1 块）' },
      { value: '1/6', label: 'B. 1/6（把左半边也切匀成 3 块，一共 6 等份，涂了 1 份）' },
      { value: '1/3', label: 'C. 1/3（右边有 3 块，涂了 1 块）' }
    ],
    answer: '1/6',
    hint: '先点图下方的「画辅助虚线」：左边大长方形和右边合起来一样大，把左边也横切两刀，整张纸一共能分成几个一样大的小长方形？',
    explain: '把左半边大长方形也平均切成 3 个同样大的小长方形，整张灯面一共有 3 ＋ 3 ＝ 6 个一样大的小长方形，涂亮 1 个，所以占整张灯面的 1/6。'
  },
  {
    id: 'q2',
    num: 2,
    tag: '换等大块再数',
    tagClass: '',
    type: 'fraction',
    stem: '正方形灯面先“田”字格平均分成 4 块，左上角那块再沿对角线平分成 2 个小三角形。现在涂亮了左上角 1 个小三角形，加上右上角 1 整个小正方形。涂亮部分一共占整张正方形的几分之几？',
    hasHelperLine: true,
    svg: function (showLine) {
      return '<svg viewBox="0 0 200 170" width="190" aria-label="正方形田字格，涂亮左上1个小三角形和右上1个小正方形">' +
        '<rect x="25" y="10" width="150" height="150" fill="#fffdf8" stroke="#6c4524" stroke-width="3.5"/>' +
        '<polygon points="25,10 100,10 100,85" fill="#f5c663"/>' +
        '<rect x="100" y="10" width="75" height="75" fill="#f5c663"/>' +
        '<line x1="100" y1="10" x2="100" y2="160" stroke="#6c4524" stroke-width="3.5"/>' +
        '<line x1="25" y1="85" x2="175" y2="85" stroke="#6c4524" stroke-width="3.5"/>' +
        '<line x1="25" y1="10" x2="100" y2="85" stroke="#6c4524" stroke-width="3"/>' +
        (showLine
          ? '<line x1="100" y1="85" x2="175" y2="160" stroke="#d43f33" stroke-width="3" stroke-dasharray="6 4"/>' +
            '<line x1="175" y1="10" x2="25" y2="160" stroke="#d43f33" stroke-width="3" stroke-dasharray="6 4"/>'
          : '') +
        '</svg>';
    },
    answerNum: 3,
    answerDen: 8,
    hint: '点「画辅助虚线」把全部 4 个小正方形都沿对角线切开：一共切出 8 个一样大的小三角形，看看涂亮的部分占了几个这样的小三角形？',
    explain: '把 4 个小正方形都沿对角线平分成 2 个小三角形，整张纸共有 4 × 2 ＝ 8 个一样大的小三角形。右上角 1 个小正方形等于 2 个小三角形，加上左上角 1 个，共涂亮 2 ＋ 1 ＝ 3 个，所以是 3/8。'
  },
  {
    id: 'q3',
    num: 3,
    tag: '辨错反例',
    tagClass: '',
    type: 'choice',
    stem: '把一张平均分成 7 份的彩纸，先涂红 2/7，再涂黄 3/7。有同学列式写成：2/7 ＋ 3/7 ＝ 5/14。下面哪句话说得对？',
    svg: function () {
      var cells = '';
      for (var i = 0; i < 7; i++) {
        var fill = i < 2 ? '#e57b42' : (i < 5 ? '#f2be49' : '#fffdf8');
        cells += '<rect x="' + (15 + i * 30) + '" y="18" width="30" height="42" fill="' + fill + '" stroke="#6c4524" stroke-width="2.5"/>';
      }
      return '<svg viewBox="0 0 240 78" width="230" aria-label="平均分成7格的彩纸，2格橘红加3格金黄">' + cells + '</svg>';
    },
    options: [
      { value: 'right', label: 'A. 对的，分子 2＋3＝5，分母 7＋7＝14。' },
      { value: 'wrong_5_7', label: 'B. 不对，整张纸依然是 7 份，分母不能相加，应该是 5/7。' },
      { value: 'wrong_6_7', label: 'C. 不对，一共涂了 6/7。' }
    ],
    answer: 'wrong_5_7',
    hint: '数一数图上的长纸条：涂完红的和黄的以后，整张纸条被分成了 7 份还是 14 份？',
    explain: '2 个 1/7 加上 3 个 1/7，合起来是 5 个 1/7，也就是 5/7。同一张纸的总份数（分母 7）没有变，绝不能把分母也加起来。'
  },
  {
    id: 'q4',
    num: 4,
    tag: '同分母减法',
    tagClass: '',
    type: 'fraction',
    stem: '一盒手工果冻平均分成 9 格。原本盒子里装着 8 格（8/9），下午吃掉了 3 格（3/9），现在盒子里还剩整盒的几分之几？',
    svg: function () {
      var cells = '';
      for (var i = 0; i < 9; i++) {
        var fill = i < 5 ? '#f2be49' : (i < 8 ? '#f4e6d2' : '#fffdf8');
        var txt = (i >= 5 && i < 8) ? '<text x="' + (14 + i * 24 + 12) + '" y="44" text-anchor="middle" font-size="13" fill="#a6520e" font-weight="800">×</text>' : '';
        cells += '<rect x="' + (14 + i * 24) + '" y="18" width="24" height="40" fill="' + fill + '" stroke="#6c4524" stroke-width="2"/>' + txt;
      }
      return '<svg viewBox="0 0 244 76" width="235" aria-label="9格果冻盒，原有8格，吃掉3格剩5格">' + cells + '</svg>';
    },
    answerNum: 5,
    answerDen: 9,
    hint: '8 个 1/9 拿走 3 个 1/9，分母 9 不变，分子 8 − 3 等于几？',
    explain: '8/9 − 3/9 ＝ 5/9。整盒依然是 9 格，从 8 格里拿走 3 格，还剩 5 格，占整盒的 5/9。'
  },
  {
    id: 'q5',
    num: 5,
    tag: '分步算 1 减分数',
    tagClass: '',
    type: 'two_step_one_minus',
    den: 7,
    sub: 2,
    stem: '一整张手工彩纸（看作 1），剪走整张纸的 2/7 去折纸鹤。请分两步填出分子：先把 1 变身成几分之七，再算出还剩几分之七？',
    svg: function () {
      var cells = '';
      for (var i = 0; i < 7; i++) {
        var fill = i < 5 ? '#f2be49' : '#f4e6d2';
        var dash = i >= 5 ? ' stroke-dasharray="4 3"' : '';
        cells += '<rect x="' + (15 + i * 30) + '" y="18" width="30" height="42" fill="' + fill + '" stroke="#6c4524" stroke-width="2.2"' + dash + '/>';
      }
      return '<svg viewBox="0 0 240 78" width="230" aria-label="完整的1分成7份，剪走2份剩5份">' + cells + '</svg>';
    },
    answer1: 7,
    answer2: 5,
    hint: '减数的分母是 7，所以先把完整的 1 看成 7/7；再用 7 − 2 算出剩下的分子。',
    explain: '算 1 − 2/7 时，先把 1 变成 7/7（7 个 1/7），再减走 2 个 1/7，还剩 7 − 2 ＝ 5 个 1/7，也就是 5/7。'
  },
  {
    id: 'q6',
    num: 6,
    tag: '撤图迁移',
    tagClass: 'no-fig',
    type: 'fraction',
    stem: '【无图独立算】一本自然绘本平均分成 8 个章节。星期六上午读了整本的 3/8，下午又读了整本的 2/8。还剩整本绘本的几分之几没读？',
    answerNum: 3,
    answerDen: 8,
    hint: '先算上午和下午一共读了 3/8 ＋ 2/8 ＝ 5/8；再把整本绘本看作 1 ＝ 8/8，减去已读的 5/8。',
    explain: '一共读了 3/8 ＋ 2/8 ＝ 5/8；整本绘本是 1 ＝ 8/8，还剩 8/8 − 5/8 ＝ 3/8 没读。'
  },
  {
    id: 'q7',
    num: 7,
    tag: '复训回访 · 加减互逆',
    tagClass: 'review',
    type: 'number',
    stem: '【复训回访】已知 417 ＋ 78 ＝ 495。不用重新列竖式，请你直接写出 495 − 78 的得数：',
    answer: 417,
    unit: '',
    hint: '加数 ＋ 加数 ＝ 和，那么 和 − 一个加数 ＝ 另一个加数！看看 417 ＋ 78 ＝ 495 里的三个数。',
    explain: '由 417 ＋ 78 ＝ 495 可知，和 495 减去其中一个加数 78，结果一定是另一个加数 417。'
  },
  {
    id: 'q8',
    num: 8,
    tag: '复训回访 · 整千退位',
    tagClass: 'review',
    type: 'number',
    stem: '【复训回访】千纸暖房一共准备了 1000 张手工彩纸，冬至花灯展用掉了 259 张，还剩多少张彩纸？',
    answer: 741,
    unit: '张',
    hint: '1000 连续退位时，个位借来变成 10 − 9 ＝ 1，十位和百位各退位剩 9（9 − 5，9 − 2）；算完可以把结果加上 259 验算看看是不是 1000！',
    explain: '1000 − 259：个位 10 − 9 ＝ 1，十位 9 − 5 ＝ 4，百位 9 − 2 ＝ 7，得 741 张。验算：741 ＋ 259 ＝ 1000。'
  }
];
