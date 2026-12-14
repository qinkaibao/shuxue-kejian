window.BerryCaseQuestions = [
  {
    id: 'q1',
    num: 1,
    tag: '求整体的几分之几',
    tagClass: '',
    type: 'number',
    unit: '颗',
    stem: '一盒草莓一共 36 颗，平均装在 9 个同样大的格子里。小美吃了其中的 2/9，她一共吃了多少颗草莓？',
    svg: function () {
      var cells = '';
      for (var i = 0; i < 9; i++) {
        var col = i % 3;
        var row = Math.floor(i / 3);
        var x = 28 + col * 74;
        var y = 14 + row * 44;
        var fill = i < 2 ? '#fde3d8' : '#fffdf8';
        var dots =
          '<circle cx="' + (x + 25) + '" cy="' + (y + 13) + '" r="4.5" fill="#d94f4f"/>' +
          '<circle cx="' + (x + 45) + '" cy="' + (y + 13) + '" r="4.5" fill="#d94f4f"/>' +
          '<circle cx="' + (x + 25) + '" cy="' + (y + 27) + '" r="4.5" fill="#d94f4f"/>' +
          '<circle cx="' + (x + 45) + '" cy="' + (y + 27) + '" r="4.5" fill="#d94f4f"/>';
        cells += '<rect x="' + x + '" y="' + y + '" width="70" height="40" rx="5" fill="' + fill + '" stroke="#58698c" stroke-width="2"/>' + dots;
      }
      return '<svg viewBox="0 0 280 172" width="265" aria-label="36颗草莓平均装在9格，每格4颗，其中2格涂浅红表示吃掉的2/9">' +
        cells +
        '<text x="140" y="162" text-anchor="middle" font-size="12" fill="#41506b" font-weight="700">共 36 颗 · 平均 9 格 · 阴影为 2/9</text>' +
        '</svg>';
    },
    answer: 8,
    hint: '先求 1 份是多少颗：36 颗平均分给 9 格，每格几颗？再算 2 格一共有几颗。',
    explain: '先用总数除以分母求 1 份：36 ÷ 9 ＝ 4（颗）；再乘分子取 2 份：4 × 2 ＝ 8（颗）。'
  },
  {
    id: 'q2',
    num: 2,
    tag: '逆向求剩下部分',
    tagClass: '',
    type: 'number',
    unit: '个',
    stem: '教学楼走廊里一共有 24 个水龙头，其中 3/8 没拧紧还在滴水。请问已经拧紧的水龙头有多少个？',
    svg: function () {
      var cells = '';
      for (var i = 0; i < 8; i++) {
        var x = 16 + i * 32;
        var isLeak = i < 3;
        cells += '<rect x="' + x + '" y="22" width="32" height="42" fill="' + (isLeak ? '#d8e8fa' : '#e8f5ec') + '" stroke="#3d5a99" stroke-width="2"/>' +
          '<text x="' + (x + 16) + '" y="47" text-anchor="middle" font-size="11.5" fill="#22304a" font-weight="700">3个</text>';
      }
      return '<svg viewBox="0 0 288 94" width="280" aria-label="24个水龙头平均分成8份，前3份没拧紧，后5份已拧紧">' +
        cells +
        '<text x="64" y="15" text-anchor="middle" font-size="11.5" fill="#2c5fa8" font-weight="700">没拧紧 3/8</text>' +
        '<text x="192" y="15" text-anchor="middle" font-size="11.5" fill="#227248" font-weight="700">已拧紧 ？个</text>' +
        '<text x="144" y="83" text-anchor="middle" font-size="12" fill="#41506b" font-weight="700">总数 24 个 · 每份 24 ÷ 8 ＝ 3 个</text>' +
        '</svg>';
    },
    answer: 15,
    hint: '看清问题问的是“已经拧紧”的，不是“没拧紧”的！可以先算没拧紧的 9 个再用 24 减，或者直接算剩下的 5/8。',
    explain: '1 份是 24 ÷ 8 ＝ 3（个）。没拧紧的有 3 × 3 ＝ 9（个），已拧紧的有 24 − 9 ＝ 15（个）；也可以直接看剩下 5 份：5 × 3 ＝ 15（个）。'
  },
  {
    id: 'q3',
    num: 3,
    tag: '归一问题',
    tagClass: '',
    type: 'number',
    unit: '元',
    stem: '买 4 支同样的水彩笔一共花了 28 元。照这样计算，买 9 支这样的水彩笔需要多少元？',
    svg: function () {
      var top = '';
      var bot = '';
      for (var i = 0; i < 4; i++) {
        top += '<rect x="' + (20 + i * 26) + '" y="18" width="26" height="24" fill="#fde9c7" stroke="#b96d1b" stroke-width="2"/>';
      }
      for (var j = 0; j < 9; j++) {
        bot += '<rect x="' + (20 + j * 26) + '" y="62" width="26" height="24" fill="#dce7fb" stroke="#3d5a99" stroke-width="2"/>';
      }
      return '<svg viewBox="0 0 280 114" width="272" aria-label="4支共28元与9支共多少元的条形对比图">' +
        top +
        '<text x="132" y="35" font-size="12.5" fill="#9a5010" font-weight="800">4 支共 28 元</text>' +
        bot +
        '<text x="137" y="105" text-anchor="middle" font-size="12.5" fill="#2c4c7e" font-weight="800">9 支共 ？元</text>' +
        '</svg>';
    },
    answer: 63,
    hint: '“照这样计算”意思是每支价钱不变。先求 1 支多少元（28 ÷ 4），再乘 9。',
    explain: '先归一求 1 支的价钱：28 ÷ 4 ＝ 7（元）；再求 9 支的总价：7 × 9 ＝ 63（元）。'
  },
  {
    id: 'q4',
    num: 4,
    tag: '归总辨析',
    tagClass: '',
    type: 'choice',
    stem: '下面哪个实际问题，可以用综合算式「6 × 12 ÷ 9」来解决？',
    options: [
      { value: 'A', label: 'A. 一本故事书，每天读 6 页，12 天正好读完；如果每天读 9 页，几天能读完？' },
      { value: 'B', label: 'B. 6 盒彩笔一共 12 元，照这样计算，买 9 盒彩笔需要多少元？' },
      { value: 'C', label: 'C. 合唱队每排站 6 人，站了 9 排，后来走了 12 人，现在还剩多少人？' }
    ],
    answer: 'A',
    hint: '先看第一步「6 × 12」是在求什么不变的总量，再看第二步「÷ 9」是不是把总量按每份 9 来分。',
    explain: 'A 中书的总页数不变，先归总 6 × 12 ＝ 72（页），再按每天 9 页去分：72 ÷ 9 ＝ 8（天），正好对应 6 × 12 ÷ 9。B 是 12 ÷ 6 × 9，C 是 6 × 9 − 12。'
  },
  {
    id: 'q5',
    num: 5,
    tag: '连箱称重与单位换算',
    tagClass: '',
    type: 'two_num',
    label1: '1 瓶果汁重',
    unit1: '千克',
    label2: '，空木箱重',
    unit2: '克',
    stem: '把同样的果汁瓶放进同一个木箱里一起称：装 2 瓶连箱共重 5 千克，装 5 瓶连箱共重 11 千克。请问 1 瓶果汁重多少千克？空木箱重多少克？（注意第二个空的单位是克！）',
    svg: function () {
      return '<svg viewBox="0 0 300 118" width="290" aria-label="左秤2瓶加空箱5千克，右秤5瓶加空箱11千克">' +
        '<rect x="16" y="18" width="120" height="72" rx="10" fill="#fffdf8" stroke="#3d5a99" stroke-width="2"/>' +
        '<text x="76" y="42" text-anchor="middle" font-size="13" fill="#22304a" font-weight="800">2 瓶 ＋ 空箱</text>' +
        '<text x="76" y="72" text-anchor="middle" font-size="16" fill="#c87c24" font-weight="800">5 千克</text>' +
        '<rect x="164" y="18" width="120" height="72" rx="10" fill="#fffdf8" stroke="#3d5a99" stroke-width="2"/>' +
        '<text x="224" y="42" text-anchor="middle" font-size="13" fill="#22304a" font-weight="800">5 瓶 ＋ 空箱</text>' +
        '<text x="224" y="72" text-anchor="middle" font-size="16" fill="#c87c24" font-weight="800">11 千克</text>' +
        '<text x="150" y="109" text-anchor="middle" font-size="12" fill="#41506b" font-weight="700">两秤相减，空箱抵消：多出 3 瓶 ＝ 多出 6 千克</text>' +
        '</svg>';
    },
    answer1: 2,
    answer2: 1000,
    hint: '先两秤相减抵消空箱：5 − 2 ＝ 3 瓶重 11 − 5 ＝ 6 千克，算出 1 瓶几千克；再代回左秤减掉 2 瓶得到空箱（千克），最后别忘乘 1000 换成克！',
    explain: '多放 5 − 2 ＝ 3 瓶，重了 11 − 5 ＝ 6 千克，所以 1 瓶重 6 ÷ 3 ＝ 2 千克。2 瓶重 2 × 2 ＝ 4 千克，空木箱重 5 − 4 ＝ 1 千克 ＝ 1000 克。'
  },
  {
    id: 'q6',
    num: 6,
    tag: '树杈图综合算式',
    tagClass: '',
    type: 'choice',
    stem: '看下面的计算树杈：先算 72 − 18 ＝ 54，再算 54 ÷ 6 ＝ 9。把这两步合并成一个综合算式，下面哪一个写得对？',
    svg: function () {
      return '<svg viewBox="0 0 280 122" width="268" aria-label="计算树杈图：72减18得54，54除以6得9">' +
        '<rect x="30" y="10" width="44" height="28" rx="6" fill="#fffdf8" stroke="#3d5a99" stroke-width="2"/>' +
        '<text x="52" y="29" text-anchor="middle" font-size="14" font-weight="800" fill="#1f3254">72</text>' +
        '<rect x="114" y="10" width="44" height="28" rx="6" fill="#fffdf8" stroke="#3d5a99" stroke-width="2"/>' +
        '<text x="136" y="29" text-anchor="middle" font-size="14" font-weight="800" fill="#1f3254">18</text>' +
        '<text x="94" y="29" text-anchor="middle" font-size="16" font-weight="800" fill="#c87c24">−</text>' +
        '<line x1="52" y1="38" x2="94" y2="56" stroke="#3d5a99" stroke-width="2"/>' +
        '<line x1="136" y1="38" x2="94" y2="56" stroke="#3d5a99" stroke-width="2"/>' +
        '<rect x="72" y="56" width="44" height="28" rx="6" fill="#fff2dc" stroke="#c87c24" stroke-width="2"/>' +
        '<text x="94" y="75" text-anchor="middle" font-size="14" font-weight="800" fill="#a6520e">54</text>' +
        '<rect x="176" y="56" width="44" height="28" rx="6" fill="#fffdf8" stroke="#3d5a99" stroke-width="2"/>' +
        '<text x="198" y="75" text-anchor="middle" font-size="14" font-weight="800" fill="#1f3254">6</text>' +
        '<text x="146" y="75" text-anchor="middle" font-size="16" font-weight="800" fill="#c87c24">÷</text>' +
        '<line x1="94" y1="84" x2="146" y2="96" stroke="#3d5a99" stroke-width="2"/>' +
        '<line x1="198" y1="84" x2="146" y2="96" stroke="#3d5a99" stroke-width="2"/>' +
        '<rect x="124" y="92" width="44" height="26" rx="6" fill="#e7f6ee" stroke="#227248" stroke-width="2"/>' +
        '<text x="146" y="110" text-anchor="middle" font-size="14" font-weight="800" fill="#227248">9</text>' +
        '</svg>';
    },
    options: [
      { value: 'A', label: 'A. 72 − 18 ÷ 6 ＝ 9' },
      { value: 'B', label: 'B. (72 − 18) ÷ 6 ＝ 9' },
      { value: 'C', label: 'C. 72 − (18 ÷ 6) ＝ 9' }
    ],
    answer: 'B',
    hint: '不加括号时，除法会抢在减法前面先算。要让 72 − 18 先算，应该把哪一步用小括号包起来？',
    explain: '要把中间结果 54 换成原来的减法 72 − 18，而减法比除法优先级低，必须添小括号保护它，写成 (72 − 18) ÷ 6 ＝ 9。'
  },
  {
    id: 'q7',
    num: 7,
    tag: '撤图迁移',
    tagClass: 'no-fig',
    type: 'number',
    unit: '千克',
    stem: '【撤图挑战】一桶装满水的铁桶连桶共重 12 千克，倒出一半的水后，连桶共重 7 千克。请问空铁桶重多少千克？',
    answer: 2,
    hint: '两次称重里铁桶一直都在，少掉的 12 − 7 ＝ 5 千克是什么的重量？再算出整桶水多重！',
    explain: '12 − 7 ＝ 5（千克）是一半水的重量，整桶水重 5 × 2 ＝ 10（千克），所以空铁桶重 12 − 10 ＝ 2（千克）。'
  },
  {
    id: 'q8',
    num: 8,
    tag: '复训回访 · 撤图',
    tagClass: 'review',
    type: 'number',
    unit: '',
    stem: '【旧账本复训】站台调度单上有一道中间带 0 的连续退位减法：604 − 289 ＝ ？请你算一算并把得数填在下面。',
    answer: 315,
    hint: '个位 4 不够减 9，十位是 0 得先向百位借 1 变成 10，再借 1 给个位后，十位只剩 9 哦！',
    explain: '个位 14 − 9 ＝ 5，十位 9 − 8 ＝ 1，百位 5 − 2 ＝ 3，所以 604 − 289 ＝ 315（验算：315 ＋ 289 ＝ 604）。'
  }
];
