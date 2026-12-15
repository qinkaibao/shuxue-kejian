window.AcornFerryQuestions = [
  {
    id: 'q1',
    num: 1,
    tag: '读写与平均分',
    tagClass: '',
    type: 'choice',
    stem: '一块长方形木板被平均分成了 5 份，涂色部分占其中的 1 份。关于涂色部分的分数读法和写法，下面哪一项完全正确？',
    svg: function () {
      var cells = '';
      for (var i = 0; i < 5; i++) {
        var x = 25 + i * 54;
        var fill = i === 2 ? '#fde3b4' : '#fffdf8';
        cells += '<rect x="' + x + '" y="16" width="54" height="44" fill="' + fill + '" stroke="#2f6350" stroke-width="2"/>';
      }
      return '<svg viewBox="0 0 320 96" width="308" aria-label="长方形平均分成5份，中间1份涂色">' +
        cells +
        '<text x="160" y="82" text-anchor="middle" font-size="12" fill="#1e4638" font-weight="700">一共平均分成 5 份，涂色 1 份</text>' +
        '</svg>';
    },
    options: [
      { value: 'A', label: 'A. 读作：5分之一，写作：1/5' },
      { value: 'B', label: 'B. 读作：五分之一，写作：1/5' },
      { value: 'C', label: 'C. 读作：四分之一，写作：1/4' }
    ],
    answer: 'B',
    hint: '先数清连同涂色块一共是几份（共 5 份，不是 4 份），再记牢：读作必须全写汉字！',
    explain: '连同涂色格一共平均分成 5 份，涂色占 1 份，写作 1/5；读作要写汉字“五分之一”，不能写成阿拉伯数字“5分之一”。'
  },
  {
    id: 'q2',
    num: 2,
    tag: '整体的几分之几',
    tagClass: '',
    type: 'choice',
    stem: '篮子里一共有 12 颗松果，平均分成 4 份，每份 3 颗。把虚线框起来的这 1 份送给小松鼠，它占整篮松果的几分之几？',
    svg: function () {
      var cells = '';
      for (var i = 0; i < 4; i++) {
        var x = 24 + i * 74;
        var bg = i === 0 ? '#fde7c8' : '#fffdf8';
        var dash = i === 0 ? ' stroke-dasharray="5 3" stroke="#c67a1e"' : ' stroke="#586962"';
        cells += '<rect x="' + x + '" y="16" width="66" height="62" rx="8" fill="' + bg + '"' + dash + ' stroke-width="2"/>';
        var cx = x + 33;
        cells +=
          '<circle cx="' + cx + '" cy="34" r="6" fill="#8b5228"/>' +
          '<circle cx="' + (cx - 13) + '" cy="56" r="6" fill="#8b5228"/>' +
          '<circle cx="' + (cx + 13) + '" cy="56" r="6" fill="#8b5228"/>';
      }
      return '<svg viewBox="0 0 340 116" width="324" aria-label="12颗松果平均分成4份，每份3颗，第1份用虚线框起">' +
        cells +
        '<text x="170" y="102" text-anchor="middle" font-size="12" fill="#1e4638" font-weight="700">12 颗平均分成 4 份，框出其中 1 份（3 颗）</text>' +
        '</svg>';
    },
    options: [
      { value: 'A', label: 'A. 3/4（因为框里有 3 颗松果）' },
      { value: 'B', label: 'B. 1/4（因为一共分 4 份，框了其中 1 份）' },
      { value: 'C', label: 'C. 1/3（因为每份正好有 3 颗松果）' }
    ],
    answer: 'B',
    hint: '分数先数“份数”，不直接抄“颗数”：整篮一共平均分成几份？虚线框占了其中的几份？',
    explain: '把 12 颗松果看作一个整体平均分成 4 份，分母是 4；框起其中的 1 份，分子是 1，所以是 1/4（每份有 3 颗，但分子数的是份数）。'
  },
  {
    id: 'q3',
    num: 3,
    tag: '同分母比大小',
    tagClass: '',
    type: 'choice',
    stem: '把两条同样长的木板都平均分成 7 段：左边涂色 3/7，右边涂色 5/7。圆圈里应该填哪个符号？  3/7 ○ 5/7',
    svg: function () {
      var top = '', bot = '';
      var x0 = 66, bw = 238, cw = bw / 7;
      for (var i = 0; i < 7; i++) {
        top += '<rect x="' + (x0 + i * cw).toFixed(2) + '" y="16" width="' + cw.toFixed(2) + '" height="24" fill="' + (i < 3 ? '#b8e3c9' : '#fffdf8') + '" stroke="#1e4638" stroke-width="1.8"/>';
        bot += '<rect x="' + (x0 + i * cw).toFixed(2) + '" y="54" width="' + cw.toFixed(2) + '" height="24" fill="' + (i < 5 ? '#f9d79b' : '#fffdf8') + '" stroke="#a6520e" stroke-width="1.8"/>';
      }
      return '<svg viewBox="0 0 330 112" width="316" aria-label="两条7等分木板对比：上条涂3格，下条涂5格">' +
        '<text x="20" y="33" font-size="13" font-weight="800" fill="#1e4638">3/7</text>' + top +
        '<text x="20" y="71" font-size="13" font-weight="800" fill="#a6520e">5/7</text>' + bot +
        '<text x="165" y="100" text-anchor="middle" font-size="12" fill="#2f6380" font-weight="700">每份都是 1/7，比一比谁取的份数多</text>' +
        '</svg>';
    },
    options: [
      { value: '>', label: 'A. ＞（3/7 大于 5/7）' },
      { value: '<', label: 'B. ＜（3/7 小于 5/7）' },
      { value: '=', label: 'C. ＝（一样大）' }
    ],
    answer: '<',
    hint: '两条木板都分成 7 份，每份一样大！3 份比 5 份多还是少？开口永远朝向更大的一边。',
    explain: '同分母分数每份大小相同，3 个 1/7 比 5 个 1/7 少，所以 3/7 ＜ 5/7（开口朝右）。'
  },
  {
    id: 'q4',
    num: 4,
    tag: '同分子比大小',
    tagClass: '',
    type: 'choice',
    stem: '两条同样长的薄荷糕：左边平均切成 4 块取 1 块（1/4），右边平均切成 7 块取 1 块（1/7）。圆圈里应该填哪个符号？  1/4 ○ 1/7',
    svg: function () {
      var top = '', bot = '';
      var x0 = 66, bw = 238;
      for (var i = 0; i < 4; i++) {
        top += '<rect x="' + (x0 + i * (bw / 4)).toFixed(2) + '" y="16" width="' + (bw / 4).toFixed(2) + '" height="24" fill="' + (i < 1 ? '#b8e3c9' : '#fffdf8') + '" stroke="#1e4638" stroke-width="1.8"/>';
      }
      for (var j = 0; j < 7; j++) {
        bot += '<rect x="' + (x0 + j * (bw / 7)).toFixed(2) + '" y="54" width="' + (bw / 7).toFixed(2) + '" height="24" fill="' + (j < 1 ? '#f9d79b' : '#fffdf8') + '" stroke="#a6520e" stroke-width="1.8"/>';
      }
      return '<svg viewBox="0 0 330 112" width="316" aria-label="等长薄荷糕：上条4等分涂1份，下条7等分涂1份">' +
        '<text x="20" y="33" font-size="13" font-weight="800" fill="#1e4638">1/4</text>' + top +
        '<text x="20" y="71" font-size="13" font-weight="800" fill="#a6520e">1/7</text>' + bot +
        '<text x="165" y="100" text-anchor="middle" font-size="12" fill="#2f6380" font-weight="700">同样长的一条糕，分得越碎，每份越小</text>' +
        '</svg>';
    },
    options: [
      { value: '>', label: 'A. ＞（1/4 大于 1/7）' },
      { value: '<', label: 'B. ＜（1/4 小于 1/7）' },
      { value: '=', label: 'C. ＝（一样大）' }
    ],
    answer: '>',
    hint: '看图上涂色的第一段：切成 4 份的 1 份长，还是切成 7 份的 1 份长？',
    explain: '同样大的整体，平均分成 4 份，每份比平均分成 7 份大得多，所以 1/4 ＞ 1/7（开口朝左）。'
  },
  {
    id: 'q5',
    num: 5,
    tag: '同分母加法辨错',
    tagClass: '',
    type: 'choice',
    stem: '一只 8 格松子盒，上午装进 2/8，下午又装进 3/8。一天一共装了这盒松子的几分之几？（2/8 ＋ 3/8 ＝ ？）',
    svg: function () {
      var cells = '';
      for (var i = 0; i < 8; i++) {
        var x = 22 + i * 35;
        var bg = i < 2 ? '#fde7b6' : (i < 5 ? '#d6a46d' : '#fffdf8');
        cells += '<rect x="' + x + '" y="22" width="35" height="36" fill="' + bg + '" stroke="#6c4524" stroke-width="2"/>';
      }
      return '<svg viewBox="0 0 324 98" width="312" aria-label="8格松子盒：前2格浅黄表示上午2/8，中间3格棕色表示下午3/8，后3格为空">' +
        cells +
        '<text x="57" y="15" text-anchor="middle" font-size="11" fill="#a6520e" font-weight="800">上午 2/8</text>' +
        '<text x="145" y="15" text-anchor="middle" font-size="11" fill="#6c4524" font-weight="800">下午 3/8</text>' +
        '<text x="162" y="82" text-anchor="middle" font-size="12" fill="#1e4638" font-weight="700">盒子总格数还是 8 格，一共装满了几格？</text>' +
        '</svg>';
    },
    options: [
      { value: '5/16', label: 'A. 5/16（分子加分子，分母加分母）' },
      { value: '5/8', label: 'B. 5/8（分母 8 不变，2 ＋ 3 ＝ 5）' },
      { value: '6/8', label: 'C. 6/8（一共装了 6 格）' }
    ],
    answer: '5/8',
    hint: '盒子不会越装越多格哦！总格数还是 8 格，数一数浅黄和棕色合起来占了 8 格里的几格？',
    explain: '同分母分数相加，分母不变（还是 8 格），分子相加：2 ＋ 3 ＝ 5，所以 2/8 ＋ 3/8 ＝ 5/8，不能把分母加成 16。'
  },
  {
    id: 'q6',
    num: 6,
    tag: '1 减几分之几',
    tagClass: '',
    type: 'two_num',
    label1: '还剩分子',
    unit1: '，分母',
    label2: '（即',
    unit2: '分之几）',
    stem: '一盒平均分成 7 格的坚果，小松鼠已经吃掉了 3/7。请算一算 1 − 3/7，把剩下部分的「分子」和「分母」分别填在下面：',
    svg: function () {
      var cells = '';
      for (var i = 0; i < 7; i++) {
        var x = 26 + i * 38;
        var bg = i < 3 ? '#e2e6e4' : '#c6ebd4';
        cells += '<rect x="' + x + '" y="18" width="38" height="38" fill="' + bg + '" stroke="#1e4638" stroke-width="2"/>' +
          '<text x="' + (x + 19) + '" y="41" text-anchor="middle" font-size="11" font-weight="700" fill="#22302a">' + (i < 3 ? '已吃' : '剩下') + '</text>';
      }
      return '<svg viewBox="0 0 320 96" width="308" aria-label="7格坚果盒：前3格已吃，后4格剩下">' +
        cells +
        '<text x="160" y="80" text-anchor="middle" font-size="12" fill="#1e4638" font-weight="700">一整盒 1 ＝ 7/7，吃掉 3/7 还剩几分之几？</text>' +
        '</svg>';
    },
    answer1: 4,
    answer2: 7,
    hint: '先把一整盒 1 变成 7/7，再用 7/7 − 3/7：分母 7 不变，分子 7 − 3 等于几？',
    explain: '把 1 改写成 7/7，7/7 − 3/7 ＝ 4/7，所以分子填 4，分母填 7。'
  },
  {
    id: 'q7',
    num: 7,
    tag: '撤图迁移 · 求具体数量',
    tagClass: 'no-fig',
    type: 'number',
    unit: '颗',
    stem: '【撤图挑战】仓库里有一筐 20 颗板栗，小水獭搬走了这筐板栗的 3/5。请问小水獭一共搬走了多少颗板栗？',
    answer: 12,
    hint: '先按分母 5 平均分：20 ÷ 5 算出 1 份有几颗；再乘分子 3，算出 3 份一共几颗！',
    explain: '先求 1 份：20 ÷ 5 ＝ 4（颗）；再求 3 份：4 × 3 ＝ 12（颗）。'
  },
  {
    id: 'q8',
    num: 8,
    tag: '撤图迁移 · 已知1份反推整体',
    tagClass: 'no-fig',
    type: 'number',
    unit: '颗',
    stem: '【撤图挑战】护林员叔叔把一袋松子平均分成 4 份，倒出其中的 1/4，数一数正好是 6 颗。这袋松子原来一共有多少颗？',
    answer: 24,
    hint: '1/4 表示平均分成了 4 份，其中的 1 份有 6 颗。那 4 份合起来一共有多少颗？',
    explain: '每 1 份是 6 颗，整袋共有这样的 4 份，所以原来一共有 6 × 4 ＝ 24（颗）。'
  }
];
