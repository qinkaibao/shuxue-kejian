window.StoneBridgeQuestions = [
  {
    id: 'q1',
    type: 'choice',
    tag: '第 1 题 · 质量与体积无关',
    stem: '桥头停着两辆车：左边拉着 1 吨干稻草，右边拉着 1000 千克铁块。比一比，哪一边更重？',
    visual: '<svg viewBox="0 0 540 156" role="img" aria-label="1吨干稻草与1000千克铁块重量比较图">'
      + '<rect x="6" y="6" width="528" height="144" rx="12" fill="#fffaf1" stroke="#dfd3c2" stroke-width="1.4"/>'
      + '<rect x="28" y="24" width="210" height="86" rx="10" fill="#fff4d6" stroke="#c6791b" stroke-width="1.6"/>'
      + '<text x="133" y="56" text-anchor="middle" font-size="14.5" font-weight="800" fill="#7c4a15">1 吨干稻草</text>'
      + '<text x="133" y="84" text-anchor="middle" font-size="12.5" font-weight="700" fill="#8b6b43">蓬松占地方</text>'
      + '<text x="270" y="74" text-anchor="middle" font-size="18" font-weight="900" fill="#2e5363">VS</text>'
      + '<rect x="302" y="24" width="210" height="86" rx="10" fill="#edf4f7" stroke="#3e6b7e" stroke-width="1.6"/>'
      + '<text x="407" y="56" text-anchor="middle" font-size="14.5" font-weight="800" fill="#2e5363">1000 千克铁块</text>'
      + '<text x="407" y="84" text-anchor="middle" font-size="12.5" font-weight="700" fill="#526a75">紧实个头小</text>'
      + '<text x="270" y="134" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6b5b4d">提示：先想想 1 吨等于多少千克，再比轻重</text>'
      + '</svg>',
    options: [
      'A. 1 吨干稻草更重，因为堆得更大',
      'B. 1000 千克铁块更重，因为铁块更沉',
      'C. 两边一样重，因为 1 吨 ＝ 1000 千克'
    ],
    answer: 2,
    hint: '比轻重只看重量和单位，不看个头大小。先把 1 吨换成千克，再和右边的 1000 千克比一比。'
  },
  {
    id: 'q2',
    type: 'input',
    tag: '第 2 题 · 中间补 0 换算',
    stem: '桂花阿婆又打包了一盒核桃酥，盘秤显示重 6 千克 35 克。如果全部按“克”登记，一共是多少克？',
    visual: '<svg viewBox="0 0 540 156" role="img" aria-label="6千克35克放进千位百位十位个位四格图">'
      + '<rect x="6" y="6" width="528" height="144" rx="12" fill="#fffaf1" stroke="#dfd3c2" stroke-width="1.4"/>'
      + '<rect x="26" y="24" width="110" height="82" rx="10" fill="#edf4f7" stroke="#3e6b7e" stroke-width="1.5"/>'
      + '<text x="81" y="48" text-anchor="middle" font-size="12.5" font-weight="800" fill="#2e5363">千位（千克）</text>'
      + '<text x="81" y="84" text-anchor="middle" font-size="22" font-weight="900" fill="#2e5363">6</text>'
      + '<rect x="152" y="24" width="110" height="82" rx="10" fill="#fff4d6" stroke="#c6791b" stroke-width="1.8" stroke-dasharray="5,3"/>'
      + '<text x="207" y="48" text-anchor="middle" font-size="12.5" font-weight="800" fill="#a4510d">百位（百克）</text>'
      + '<text x="207" y="84" text-anchor="middle" font-size="20" font-weight="900" fill="#a4510d">？</text>'
      + '<rect x="278" y="24" width="110" height="82" rx="10" fill="#f7f1e6" stroke="#c8b8a2" stroke-width="1.5"/>'
      + '<text x="333" y="48" text-anchor="middle" font-size="12.5" font-weight="800" fill="#5b4a3a">十位（十克）</text>'
      + '<text x="333" y="84" text-anchor="middle" font-size="22" font-weight="900" fill="#5b4a3a">3</text>'
      + '<rect x="404" y="24" width="110" height="82" rx="10" fill="#f7f1e6" stroke="#c8b8a2" stroke-width="1.5"/>'
      + '<text x="459" y="48" text-anchor="middle" font-size="12.5" font-weight="800" fill="#5b4a3a">个位（克）</text>'
      + '<text x="459" y="84" text-anchor="middle" font-size="22" font-weight="900" fill="#5b4a3a">5</text>'
      + '<text x="270" y="134" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6b5b4d">6 千克 ＝ 6000 克，百位空着别忘了写数字占位</text>'
      + '</svg>',
    unit: '克',
    placeholder: '填整数',
    answer: 6035,
    hint: '先算 6 千克等于 6000 克，再加上 35 克；注意百位没有数，要写 0 占位。'
  },
  {
    id: 'q3',
    type: 'multi',
    tag: '第 3 题 · 单位比较辨析',
    badge: '4 选 2 多选',
    stem: '下面 4 张过磅单上的比较或换算，哪两项是完全正确的？（请选出 2 项再提交）',
    visual: '<svg viewBox="0 0 540 120" role="img" aria-label="质量单位进率对照条：1吨等于1000千克，1千克等于1000克">'
      + '<rect x="6" y="6" width="528" height="108" rx="12" fill="#fffaf1" stroke="#dfd3c2" stroke-width="1.4"/>'
      + '<rect x="26" y="24" width="232" height="44" rx="10" fill="#edf4f7" stroke="#3e6b7e" stroke-width="1.5"/>'
      + '<text x="142" y="52" text-anchor="middle" font-size="14.5" font-weight="800" fill="#2e5363">1 吨 ＝ 1000 千克</text>'
      + '<rect x="282" y="24" width="232" height="44" rx="10" fill="#fff4d6" stroke="#c6791b" stroke-width="1.5"/>'
      + '<text x="398" y="52" text-anchor="middle" font-size="14.5" font-weight="800" fill="#8b4b0b">1 千克 ＝ 1000 克</text>'
      + '<text x="270" y="96" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6b5b4d">先统一成同一种单位，再逐项检查哪两项是对的</text>'
      + '</svg>',
    options: [
      'A. 500 克 ＜ 5 千克',
      'B. 3 千克 8 克 ＝ 3800 克',
      'C. 2 吨 ＝ 2000 千克',
      'D. 900 克 ＞ 1 千克'
    ],
    answers: [0, 2],
    hint: '把大单位都换成小单位再检查：5 千克是 5000 克；3 千克 8 克中间有两个 0；1 千克是 1000 克。'
  },
  {
    id: 'q4',
    type: 'input',
    tag: '第 4 题 · 吨与千克相减',
    stem: '河岸水果仓库里原本存着 3 吨苹果，今天上午运走了 1200 千克。仓库里还剩多少千克苹果？',
    visual: '<svg viewBox="0 0 540 144" role="img" aria-label="3吨苹果运走1200千克求剩余千克数线段图">'
      + '<rect x="6" y="6" width="528" height="132" rx="12" fill="#fffaf1" stroke="#dfd3c2" stroke-width="1.4"/>'
      + '<text x="270" y="34" text-anchor="middle" font-size="13.8" font-weight="800" fill="#2e5363">仓库原有：3 吨（先换成千克）</text>'
      + '<rect x="30" y="48" width="192" height="38" rx="8" fill="#f2d5c4" stroke="#b86b43" stroke-width="1.5" stroke-dasharray="5,3"/>'
      + '<text x="126" y="72" text-anchor="middle" font-size="13.5" font-weight="800" fill="#8a3d1a">运走 1200 千克</text>'
      + '<rect x="228" y="48" width="282" height="38" rx="8" fill="#e7f6ee" stroke="#1e6e4b" stroke-width="1.6"/>'
      + '<text x="369" y="72" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1e6e4b">还剩 ？ 千克</text>'
      + '<text x="270" y="116" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6b5b4d">提示：先把 3 吨换成 3000 千克，再减去运走的 1200 千克</text>'
      + '</svg>',
    unit: '千克',
    placeholder: '填整数',
    answer: 1800,
    hint: '3 吨 ＝ 3000 千克；再用 3000 减去 1200，算完可以用加法反过来验算。'
  },
  {
    id: 'q5',
    type: 'input',
    tag: '第 5 题 · 限重过桥核算',
    stem: '一座木桥限重 1 吨。小货车空车重 460 千克，车上装了 5 箱水果，每箱重 80 千克。连车带货一共重多少千克？',
    visual: '<svg viewBox="0 0 540 148" role="img" aria-label="小货车空车460千克加5箱每箱80千克水果求和图">'
      + '<rect x="6" y="6" width="528" height="136" rx="12" fill="#fffaf1" stroke="#dfd3c2" stroke-width="1.4"/>'
      + '<rect x="26" y="34" width="138" height="52" rx="10" fill="#6f8794" stroke="#394952" stroke-width="1.5"/>'
      + '<text x="95" y="56" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">空车自重</text>'
      + '<text x="95" y="76" text-anchor="middle" font-size="13.5" font-weight="800" fill="#ffffff">460 千克</text>'
      + '<text x="182" y="66" text-anchor="middle" font-size="18" font-weight="900" fill="#2e5363">＋</text>'
      + '<rect x="200" y="34" width="56" height="52" rx="8" fill="#f2c97d" stroke="#9c6217" stroke-width="1.4"/><text x="228" y="65" text-anchor="middle" font-size="12.5" font-weight="800" fill="#4a2905">80kg</text>'
      + '<rect x="264" y="34" width="56" height="52" rx="8" fill="#f2c97d" stroke="#9c6217" stroke-width="1.4"/><text x="292" y="65" text-anchor="middle" font-size="12.5" font-weight="800" fill="#4a2905">80kg</text>'
      + '<rect x="328" y="34" width="56" height="52" rx="8" fill="#f2c97d" stroke="#9c6217" stroke-width="1.4"/><text x="356" y="65" text-anchor="middle" font-size="12.5" font-weight="800" fill="#4a2905">80kg</text>'
      + '<rect x="392" y="34" width="56" height="52" rx="8" fill="#f2c97d" stroke="#9c6217" stroke-width="1.4"/><text x="420" y="65" text-anchor="middle" font-size="12.5" font-weight="800" fill="#4a2905">80kg</text>'
      + '<rect x="456" y="34" width="56" height="52" rx="8" fill="#f2c97d" stroke="#9c6217" stroke-width="1.4"/><text x="484" y="65" text-anchor="middle" font-size="12.5" font-weight="800" fill="#4a2905">80kg</text>'
      + '<text x="270" y="118" text-anchor="middle" font-size="12.5" font-weight="700" fill="#6b5b4d">先算 5 箱水果一共多少千克，再加上空车自重 460 千克</text>'
      + '</svg>',
    unit: '千克',
    placeholder: '填整数',
    answer: 860,
    hint: '先算 5 箱水果重 80 × 5，再把结果和空车自重 460 千克加起来。'
  },
  {
    id: 'q6',
    type: 'choice',
    tag: '第 6 题 · 撤图跨场景迁移',
    stem: '（无图挑战）粮店里每袋大米重 50 千克，叔叔一次运走了 20 袋大米。这些大米一共重多少吨？',
    options: [
      'A. 1000 吨',
      'B. 10 吨',
      'C. 1 吨',
      'D. 100 吨'
    ],
    answer: 2,
    hint: '先算 20 袋一共重 50 × 20 ＝ 1000 千克，注意题目问的是“多少吨”，记得把千克换算成吨哦。'
  },
  {
    id: 'q7',
    type: 'input',
    isReview: true,
    tag: '第 7 题 · 复训回访（退位减）',
    stem: '（复训回访）班级图书角原本摆着 72 本绘本，午休时同学们借走了 48 本。书架上还剩多少本绘本？',
    unit: '本',
    placeholder: '填整数',
    answer: 24,
    hint: '个位 2 减 8 不够减，向十位借 1 当 10，12 － 8 ＝ 4；十位 7 被借走 1 后只剩 6，再算 6 － 4。'
  },
  {
    id: 'q8',
    type: 'choice',
    isReview: true,
    tag: '第 8 题 · 复训回访（分数不等式）',
    stem: '（复训回访）要使 1 － (  ) ＜ 3/8 成立，括号里可以填入下面哪一个分数？',
    options: [
      'A. 4/8',
      'B. 5/8',
      'C. 6/8',
      'D. 2/8'
    ],
    answer: 2,
    hint: '先把 1 看成 8/8，把每个选项代进去算算 8/8 减去它之后，哪一个结果严格小于 3/8（等于 3/8 不算小于哦）。'
  }
];
