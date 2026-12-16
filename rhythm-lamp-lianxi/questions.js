window.RhythmLampQuestions = [
  {
    id: 'q1',
    num: 1,
    tag: '量级估算与末尾0',
    tagClass: '',
    type: 'choice',
    stem: '排练室又送来 6 盒彩纸星星，每盒 650 颗。先估一估大概几千颗，再选出 650 × 6 的正确得数：',
    svg: function () {
      var boxes = '';
      for (var i = 0; i < 6; i++) {
        var x = 16 + i * 54;
        boxes +=
          '<rect x="' + x + '" y="16" width="46" height="40" rx="6" fill="#fde3b4" stroke="#c67a1e" stroke-width="1.8"/>' +
          '<text x="' + (x + 23) + '" y="41" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">650</text>';
      }
      return '<svg viewBox="0 0 352 90" width="336" aria-label="6盒每盒650颗彩纸星星">' +
        boxes +
        '<text x="176" y="76" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">6 盒 × 每盒 650 颗（65 个十 × 6）</text>' +
        '</svg>';
    },
    options: [
      { value: 'A', label: 'A. 390' },
      { value: 'B', label: 'B. 3600' },
      { value: 'C', label: 'C. 3900' }
    ],
    answer: 'C',
    hint: '先估量级：2 盒就已经 1300 颗了，390 肯定太小！65 个十乘 6 得 390 个十，别漏了末尾的 0。',
    explain: '65 × 6 = 390，表示 390 个十，末尾添回 0 就是 3900（也可以想 600×6=3600，50×6=300，合起来 3900）。'
  },
  {
    id: 'q2',
    num: 2,
    tag: '中间有0乘法',
    tagClass: '',
    type: 'number',
    unit: '颗',
    stem: '5 块节拍灯板，每块装 308 颗灯珠。看下面数位槽，算出 308 × 5 一共需要多少颗灯珠？',
    svg: function () {
      var slots = [
        { lbl: '百位', val: '3', x: 56, bg: '#fffdf8' },
        { lbl: '十位', val: '0', x: 142, bg: '#e9ecef' },
        { lbl: '个位', val: '8', x: 228, bg: '#fde3b4' }
      ];
      var out = '';
      slots.forEach(function (s) {
        out +=
          '<text x="' + (s.x + 34) + '" y="20" text-anchor="middle" font-size="11" fill="#586962">' + s.lbl + '</text>' +
          '<rect x="' + s.x + '" y="26" width="68" height="42" rx="8" fill="' + s.bg + '" stroke="#2f6350" stroke-width="2"/>' +
          '<text x="' + (s.x + 34) + '" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#1e4638">' + s.val + '</text>';
      });
      return '<svg viewBox="0 0 352 100" width="336" aria-label="308乘5数位槽示意图">' +
        out +
        '<text x="176" y="88" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">个位 8 × 5 = 40，进上来的 4 坐进十位空槽！</text>' +
        '</svg>';
    },
    answer: 1540,
    hint: '从个位乘起：8×5=40 写 0 进 4；十位 0×5+4=4；百位 3×5=15，按顺序合起来。',
    explain: '308 × 5：个位 8×5=40 写 0 进 4，十位 0×5+4=4，百位 3×5=15，所以 308 × 5 = 1540 颗。'
  },
  {
    id: 'q3',
    num: 3,
    tag: '同分子比大小',
    tagClass: '',
    type: 'choice',
    stem: '两条一模一样长的节拍彩带，上面平均分成 5 份取 1 份（1/5），下面平均分成 8 份取 1 份（1/8）。比较 1/5 ○ 1/8：',
    svg: function () {
      var barW = 240, sx = 68, out = '';
      out += '<text x="36" y="38" text-anchor="middle" font-size="13" font-weight="800" fill="#1e4638">1/5</text>';
      for (var i = 0; i < 5; i++) {
        var w = barW / 5;
        out += '<rect x="' + (sx + i * w) + '" y="18" width="' + w + '" height="28" fill="' + (i === 0 ? '#f6b96b' : '#fffdf8') + '" stroke="#2f6350" stroke-width="1.6"/>';
      }
      out += '<text x="36" y="78" text-anchor="middle" font-size="13" font-weight="800" fill="#1e4638">1/8</text>';
      for (var j = 0; j < 8; j++) {
        var w2 = barW / 8;
        out += '<rect x="' + (sx + j * w2) + '" y="58" width="' + w2 + '" height="28" fill="' + (j === 0 ? '#7fc4a8' : '#fffdf8') + '" stroke="#2f6350" stroke-width="1.6"/>';
      }
      return '<svg viewBox="0 0 340 112" width="328" aria-label="1/5与1/8等长彩带对比">' +
        out +
        '<text x="170" y="104" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">先看谁相同：分子都是 1，比每份的宽窄</text>' +
        '</svg>';
    },
    options: [
      { value: '>', label: 'A. ＞（1/5 大于 1/8）' },
      { value: '<', label: 'B. ＜（1/5 小于 1/8）' },
      { value: '=', label: 'C. ＝（一样大）' }
    ],
    answer: '>',
    hint: '同样长的彩带，分成 5 份的 1 格和分成 8 份的 1 格，看图里哪一格更宽？',
    explain: '分子相同（都取 1 份），平均分的份数越少，每一份越宽，所以 1/5 ＞ 1/8。'
  },
  {
    id: 'q4',
    num: 4,
    tag: '同分母比大小',
    tagClass: '',
    type: 'choice',
    stem: '下面两条同样长的纸条都平均分成了 9 格，上面涂了 4 格（4/9），下面涂了 7 格（7/9）。比较 4/9 ○ 7/9：',
    svg: function () {
      var barW = 243, sx = 68, out = '';
      out += '<text x="36" y="38" text-anchor="middle" font-size="13" font-weight="800" fill="#1e4638">4/9</text>';
      for (var i = 0; i < 9; i++) {
        var w = barW / 9;
        out += '<rect x="' + (sx + i * w) + '" y="18" width="' + w + '" height="28" fill="' + (i < 4 ? '#f6b96b' : '#fffdf8') + '" stroke="#2f6350" stroke-width="1.5"/>';
      }
      out += '<text x="36" y="78" text-anchor="middle" font-size="13" font-weight="800" fill="#1e4638">7/9</text>';
      for (var j = 0; j < 9; j++) {
        var w2 = barW / 9;
        out += '<rect x="' + (sx + j * w2) + '" y="58" width="' + w2 + '" height="28" fill="' + (j < 7 ? '#7fc4a8' : '#fffdf8') + '" stroke="#2f6350" stroke-width="1.5"/>';
      }
      return '<svg viewBox="0 0 340 112" width="328" aria-label="4/9与7/9同分母彩带对比">' +
        out +
        '<text x="170" y="104" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">先看谁相同：分母都是 9，每格一样宽</text>' +
        '</svg>';
    },
    options: [
      { value: '>', label: 'A. ＞（4/9 大于 7/9）' },
      { value: '<', label: 'B. ＜（4/9 小于 7/9）' },
      { value: '=', label: 'C. ＝（一样大）' }
    ],
    answer: '<',
    hint: '注意这题和上一题不一样！这题分母相同，每一格一样大，4 格和 7 格谁少？开口要朝大的那边哦！',
    explain: '分母相同（都分 9 份），每份一样大，4 份比 7 份少，开口朝右，所以 4/9 ＜ 7/9。'
  },
  {
    id: 'q5',
    num: 5,
    tag: '加减互逆验算',
    tagClass: '',
    type: 'choice',
    stem: '算式 328 + 165 = 493，下面哪一个算式才能真正验算这道加法算得对不对？',
    svg: function () {
      return '<svg viewBox="0 0 340 88" width="328" aria-label="328加165等于493线段图">' +
        '<rect x="20" y="18" width="196" height="32" rx="6" fill="#d8f1e5" stroke="#2f6350" stroke-width="1.8"/>' +
        '<text x="118" y="39" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">328</text>' +
        '<rect x="216" y="18" width="104" height="32" rx="6" fill="#fde3b4" stroke="#c67a1e" stroke-width="1.8"/>' +
        '<text x="268" y="39" text-anchor="middle" font-size="12" font-weight="700" fill="#8b4d0c">+ 165</text>' +
        '<text x="170" y="74" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">总和 = 493（怎么倒推回 328？）</text>' +
        '</svg>';
    },
    options: [
      { value: 'A', label: 'A. 493 + 165 = 658' },
      { value: 'B', label: 'B. 493 − 165 = 328' },
      { value: 'C', label: 'C. 328 − 165 = 163' }
    ],
    answer: 'B',
    hint: '验算加法要“倒着拨回去”：拿总和 493 减去其中一个加数，看能不能回到另一个加数。',
    explain: '和减去一个加数等于另一个加数，所以用 493 − 165 = 328 才能真正检验原加法算式。'
  },
  {
    id: 'q6',
    num: 6,
    tag: '撤图独立算',
    tagClass: '',
    type: 'number',
    unit: '根',
    stem: '（无图独立挑战）体育室新买来 4 箱跳绳，每箱 205 根。先估一估大概八百多根，再算出 4 箱一共有多少根？',
    answer: 820,
    hint: '把 205 拆成 200 和 5 分别乘 4（或者列竖式注意中间的 0 接住个位进上来的 2）。',
    explain: '200 × 4 = 800，5 × 4 = 20，800 + 20 = 820 根（竖式：5×4=20 写 0 进 2，十位 0×4+2=2，百位 2×4=8）。'
  },
  {
    id: 'q7',
    num: 7,
    tag: '复训回访',
    tagClass: 'review',
    type: 'number',
    unit: '张',
    stem: '（无图复训 · 整千连续退位）合唱队印了 1000 张节目单，上午发给低年级 264 张，还剩多少张？算完记得用加法倒推验算一下！',
    answer: 736,
    hint: '可以把 1000 − 264 分步算：先 1000 − 200 = 800，再 800 − 64；或者算完拿结果 + 264 看看是不是等于 1000！',
    explain: '1000 − 264 = 736 张（验算：736 + 264 = 1000，百位 7+2 再加进位 1 正好是 10）。'
  }
];
