window.AmberTideQuestions = [
  {
    id: 'q1',
    type: 'input',
    tag: '分数的初步认识',
    stem: '1. 一条平均分成 8 格的彩带全长 32 厘米，小美把其中的 5/8 涂上了海蓝色。涂色部分长（ ）厘米。',
    unit: '厘米',
    answer: 20,
    placeholder: '填整数',
    hint: '看清题目问的是“涂色部分”（占 5/8）！先算 1 格长 32 ÷ 8 ＝ 4（厘米），再算涂色的 5 格：4 × 5 ＝ 20（厘米）。',
    visual: '<svg viewBox="0 0 460 76" width="100%" role="img" aria-label="32厘米8格彩带涂色5格"><rect x="8" y="8" width="444" height="60" rx="10" fill="#fffaf2" stroke="#e4cfa8"/><rect x="26" y="22" width="51" height="32" rx="3" fill="#7ec3e8" stroke="#2b6fa8"/><rect x="77" y="22" width="51" height="32" rx="3" fill="#7ec3e8" stroke="#2b6fa8"/><rect x="128" y="22" width="51" height="32" rx="3" fill="#7ec3e8" stroke="#2b6fa8"/><rect x="179" y="22" width="51" height="32" rx="3" fill="#7ec3e8" stroke="#2b6fa8"/><rect x="230" y="22" width="51" height="32" rx="3" fill="#7ec3e8" stroke="#2b6fa8"/><rect x="281" y="22" width="51" height="32" rx="3" fill="#f7efe3" stroke="#8c6d46"/><rect x="332" y="22" width="51" height="32" rx="3" fill="#f7efe3" stroke="#8c6d46"/><rect x="383" y="22" width="51" height="32" rx="3" fill="#f7efe3" stroke="#8c6d46"/></svg>'
  },
  {
    id: 'q2',
    type: 'choice',
    tag: '分数的初步认识',
    stem: '2. 沙滩盒里有 20 颗贝壳，其中 1/5 是白贝壳，4/5 是金贝壳。白贝壳和金贝壳各有多少颗？',
    options: [
      'A. 白贝壳 4 颗，金贝壳 5 颗',
      'B. 白贝壳 4 颗，金贝壳 16 颗',
      'C. 白贝壳 5 颗，金贝壳 15 颗'
    ],
    answer: 1,
    hint: '都先把 20 颗平均分成 5 份：每 1 份是 20 ÷ 5 ＝ 4（颗）。白贝壳占 1 份就是 4 颗；金贝壳占 4 份就是 4 × 4 ＝ 16（颗）。'
  },
  {
    id: 'q3',
    type: 'choice',
    tag: '分数的初步认识',
    stem: '3. 下面哪个分数填在 1 －（ ）＜ 4/10 的括号里，能让不等式成立？',
    options: [
      'A. 3/10',
      'B. 5/10',
      'C. 7/10'
    ],
    answer: 2,
    hint: '把 1 看成 10/10，逐个代入算一算：10/10 － 3/10 ＝ 7/10（＞4/10，错）；10/10 － 5/10 ＝ 5/10（＞4/10，错）；10/10 － 7/10 ＝ 3/10（＜4/10，成立！）。',
    visual: '<svg viewBox="0 0 460 66" width="100%" role="img" aria-label="十格信号灯"><rect x="8" y="8" width="444" height="50" rx="10" fill="#1e2d3d" stroke="#c89a4b"/><g fill="#ffca57" stroke="#fff2b2"><rect x="24" y="18" width="38" height="30" rx="4"/><rect x="66" y="18" width="38" height="30" rx="4"/><rect x="108" y="18" width="38" height="30" rx="4"/><rect x="150" y="18" width="38" height="30" rx="4"/><rect x="192" y="18" width="38" height="30" rx="4"/><rect x="234" y="18" width="38" height="30" rx="4"/><rect x="276" y="18" width="38" height="30" rx="4"/><rect x="318" y="18" width="38" height="30" rx="4"/><rect x="360" y="18" width="38" height="30" rx="4"/><rect x="402" y="18" width="38" height="30" rx="4"/></g></svg>'
  },
  {
    id: 'q4',
    type: 'choice',
    tag: '分数的初步认识',
    stem: '4. 下面哪一组同分母分数口算全部正确？',
    options: [
      'A. 3/7 ＋ 3/7 ＝ 3/7，6/8 － 3/8 ＝ 3/8',
      'B. 3/7 ＋ 3/7 ＝ 6/7，6/8 － 3/8 ＝ 3/8',
      'C. 3/7 ＋ 3/7 ＝ 6/7，6/8 － 3/8 ＝ 4/8'
    ],
    answer: 1,
    hint: '同分母分数相加减，分母不变，分子直接相加或相减：3 ＋ 3 ＝ 6 得 6/7；6 － 3 ＝ 3 得 3/8。'
  },
  {
    id: 'q5',
    type: 'input',
    tag: '口算数位与进退位',
    stem: '5. 两位数退位减法：63 － 47 ＝（ ）。',
    unit: '',
    answer: 16,
    placeholder: '填整数',
    hint: '个位 13 － 7 ＝ 6；十位 6 借走 1 剩 5，5 － 4 ＝ 1，所以结果是 16（千万别忘十位减 1 写成 26 哦）。'
  },
  {
    id: 'q6',
    type: 'input',
    tag: '口算数位与进退位',
    stem: '6. 整十数退位减法：80 － 29 ＝（ ）。',
    unit: '',
    answer: 51,
    placeholder: '填整数',
    hint: '个位 10 － 9 ＝ 1；十位 8 借走 1 剩 7，7 － 2 ＝ 5，结果是 51（也可以巧算 80 － 30 ＋ 1 ＝ 51）。'
  },
  {
    id: 'q7',
    type: 'input',
    tag: '表内除法',
    stem: '7. 同级运算从左往右算，算完除法记得用乘法口诀回头验哦！18 ÷ 6 × 4 ＝（ ）。',
    unit: '',
    answer: 12,
    placeholder: '填整数',
    hint: '三六十八，先算 18 ÷ 6 ＝ 3（回头验 3 × 6 ＝ 18），再算 3 × 4 ＝ 12。'
  },
  {
    id: 'q8',
    type: 'input',
    tag: '多位数乘一位数',
    stem: '8. 撤图挑战：灯塔补货单上有 30 箱玻璃灯罩，每箱 60 只，一共有 60 × 30 ＝（ ）只。',
    unit: '只',
    answer: 1800,
    placeholder: '填整数',
    hint: '先算 6 × 3 ＝ 18，再数清两个乘数末尾一共有 2 个 0，添上 2 个 0 得 1800。'
  }
];
