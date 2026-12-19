window.CedarTrailQuestions = [
  {
    id: 'q1',
    type: 'input',
    tag: '线和角',
    stem: '1. 在射线 AM 上先画出长 5 厘米的线段 AB，再用圆规在射线方向接画等长线段 BC（使 BC ＝ AB）。从点 A 到点 C 一共长（ ）厘米。',
    unit: '厘米',
    answer: 10,
    placeholder: '填整数',
    hint: 'AB 长 5 厘米，圆规截出的等长线段 BC 也是 5 厘米，两段首尾相连：5 ＋ 5 ＝ 10 厘米。',
    visual: '<svg viewBox="0 0 460 72" width="100%" role="img" aria-label="射线AM上AB与BC等长示意"><rect x="8" y="8" width="444" height="56" rx="10" fill="#fffaf2" stroke="#e4cfa8"/><line x1="48" y1="38" x2="404" y2="38" stroke="#4a3721" stroke-width="2.5"/><polygon points="412,38 400,32 400,44" fill="#4a3721"/><circle cx="48" cy="38" r="4.5" fill="#c44536"/><circle cx="178" cy="38" r="4.5" fill="#c44536"/><circle cx="308" cy="38" r="4.5" fill="#c44536"/><text x="48" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#4a3721">A</text><text x="178" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#4a3721">B</text><text x="308" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#4a3721">C</text><text x="412" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="#4a3721">M</text><text x="113" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#2d7a4d">5 厘米</text><text x="243" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#1f6f8b">BC ＝ AB</text></svg>'
  },
  {
    id: 'q2',
    type: 'choice',
    tag: '线和角',
    stem: '2. 关于三角形里的角，下面哪种说法完全正确？',
    options: [
      'A. 一个三角形最多可以有 2 个直角',
      'B. 一个三角形最少有 2 个锐角，最多只有 1 个直角或钝角',
      'C. 把一个角的两条边画长一倍，这个角就会变大'
    ],
    answer: 1,
    hint: '如果有 2 个直角，两条边平行根本围不成三角形；角的大小只看开口，不看边长。'
  },
  {
    id: 'q3',
    type: 'choice',
    tag: '线和角',
    stem: '3. 七巧板里的 3 号木片是正方形，有 4 个直角。想把其中一个直角改成“比直角更大的角”，应该怎么做？',
    options: [
      'A. 把直角的两条边延长画长一点',
      'B. 把两条边张开的口子比三角尺的直角张得更宽',
      'C. 把两条边往里合拢一点'
    ],
    answer: 1,
    hint: '比直角大的角叫钝角，要让两条边的开口张到直角三角尺的外面去。'
  },
  {
    id: 'q4',
    type: 'choice',
    tag: '分数的初步认识',
    stem: '4. 一块正方形菜地，下面一整半种胡萝卜，左上角四分之一再平均分成两半，其中一半种白菜。白菜地占整块菜地的几分之几？',
    options: [
      'A. 1/4',
      'B. 1/6',
      'C. 1/8'
    ],
    answer: 2,
    hint: '把整块正方形补齐等分虚线，正好平均分成 8 个一样大的小格，白菜地占其中 1 格，就是 1/8。',
    visual: '<svg viewBox="0 0 460 112" width="100%" role="img" aria-label="正方形菜地分块"><rect x="8" y="8" width="444" height="96" rx="10" fill="#fffaf2" stroke="#e4cfa8"/><rect x="186" y="16" width="44" height="20" fill="#cbe8c8" stroke="#5c4a35"/><rect x="186" y="36" width="44" height="20" fill="#f5f2e6" stroke="#5c4a35"/><rect x="230" y="16" width="44" height="40" fill="#dfead6" stroke="#5c4a35"/><rect x="186" y="56" width="88" height="40" fill="#f9d6b3" stroke="#5c4a35"/><rect x="186" y="16" width="88" height="80" fill="none" stroke="#4a3721" stroke-width="2"/><text x="208" y="30" text-anchor="middle" font-size="10" font-weight="700" fill="#215e3a">白菜</text><text x="230" y="80" text-anchor="middle" font-size="11" font-weight="700" fill="#a84915">胡萝卜</text></svg>'
  },
  {
    id: 'q5',
    type: 'choice',
    tag: '分数的初步认识',
    stem: '5. 把一条彩带平均分成 6 份，每份是它的（ ）分之一；小红剪了 2/6，小刚剪了 3/6，两人一共剪了这条彩带的（ ）。',
    options: [
      'A. 6、5/6 米',
      'B. 六、5/6',
      'C. 六、5/6 条'
    ],
    answer: 1,
    hint: '“几分之一”写读作要用汉字“六”；问一共剪了这条彩带的几分之几，结果 5/6 后面不加单位。'
  },
  {
    id: 'q6',
    type: 'input',
    tag: '万以内的加法和减法',
    stem: '6. 【撤图挑战】粮仓里原有 420 袋松子，运走 80 袋后，还剩（ ）袋。',
    unit: '袋',
    answer: 340,
    placeholder: '填整数',
    hint: '十位 2 减 8 不够向百位借 1，12 － 8 ＝ 4，百位 4 退 1 剩 3，别忘退位减 1！'
  },
  {
    id: 'q7',
    type: 'input',
    tag: '万以内的加法和减法',
    stem: '7. 【撤图挑战】笔算三位数退位减法：645 － 273 ＝（ ）。',
    unit: '',
    answer: 372,
    placeholder: '填整数',
    hint: '个位 5 － 3 ＝ 2；十位 14 － 7 ＝ 7；百位 6 退 1 剩 5，5 － 2 ＝ 3。'
  },
  {
    id: 'q8',
    type: 'input',
    tag: '万以内的加法和减法',
    stem: '8. 【撤图挑战】不进位加法看清数位：432 ＋ 215 ＝（ ）。',
    unit: '',
    answer: 647,
    placeholder: '填整数',
    hint: '个位 2 ＋ 5 ＝ 7 没满十，不用进位！十位 3 ＋ 1 ＝ 4，百位 4 ＋ 2 ＝ 6。'
  }
];
