window.KiteClubQuestions = [
  {
    id: 'q1',
    type: 'choice',
    tag: '长度单位与换算',
    stem: '1. 把一条长 3 米 2 分米的彩绳连续对折两次后，原来的长度是现在每小段的（ ）倍，现在每小段长（ ）分米。',
    options: [
      'A. 2 倍、16 分米',
      'B. 4 倍、8 分米',
      'C. 4 倍、16 分米'
    ],
    answer: 1,
    hint: '对折 1 次分 2 段，连续对折 2 次分 2 × 2 ＝ 4 段（4 倍）；3 米 2 分米 ＝ 32 分米，32 ÷ 4 ＝ 8 分米。',
    visual: '<svg viewBox="0 0 460 66" width="100%" role="img" aria-label="连续对折两次四等分"><rect x="8" y="8" width="444" height="50" rx="10" fill="#fffaf2" stroke="#e4cfa8"/><rect x="34" y="21" width="94" height="24" rx="4" fill="#e5f4ea" stroke="#2d7a4d"/><rect x="132" y="21" width="94" height="24" rx="4" fill="#e5f4ea" stroke="#2d7a4d"/><rect x="230" y="21" width="94" height="24" rx="4" fill="#e5f4ea" stroke="#2d7a4d"/><rect x="328" y="21" width="94" height="24" rx="4" fill="#e5f4ea" stroke="#2d7a4d"/><text x="230" y="38" text-anchor="middle" font-size="12.5" font-weight="700" fill="#215e3a">总长 32 分米，连续对折两次 ＝ 4 等段</text></svg>'
  },
  {
    id: 'q2',
    type: 'input',
    tag: '看图列式与数量关系',
    stem: '2. 操场上挂着 8 盏红灯笼和 35 盏黄灯笼。黄灯笼再挂（ ）盏，就正好是红灯笼盏数的 5 倍。',
    unit: '盏',
    answer: 5,
    placeholder: '填整数',
    hint: '先找准基准量“红灯笼的 5 倍”：8 × 5 ＝ 40（盏），再算 40 － 35 ＝ 5（盏）。'
  },
  {
    id: 'q3',
    type: 'input',
    tag: '多位数乘一位数',
    stem: '3. 口算巧算：8 × 25 ＝（ ）。',
    unit: '',
    answer: 200,
    placeholder: '填整数',
    hint: '记住黄金搭档 4 × 25 ＝ 100，8 × 25 就是 2 个 100，等于 200。'
  },
  {
    id: 'q4',
    type: 'input',
    tag: '多位数乘一位数',
    stem: '4. 先算括号再算乘法：26 × (56 ÷ 7) ＝（ ）。',
    unit: '',
    answer: 208,
    placeholder: '填整数',
    hint: '先算 56 ÷ 7 ＝ 8，再算 26 × 8：20 × 8 ＝ 160，6 × 8 ＝ 48，160 ＋ 48 ＝ 208。'
  },
  {
    id: 'q5',
    type: 'input',
    tag: '两级混合运算',
    stem: '5. 先除后加，背准口诀：48 ＋ 32 ÷ 8 ＝（ ）。',
    unit: '',
    answer: 52,
    placeholder: '填整数',
    hint: '口诀“四八三十二”，所以 32 ÷ 8 ＝ 4，再算 48 ＋ 4 ＝ 52。'
  },
  {
    id: 'q6',
    type: 'choice',
    tag: '质量单位与换算',
    stem: '6. 一台圆盘秤盘面单位是“千克”，最大刻度标着 10。填空：“这个秤一次最多能称（ ）重的物品。”哪一项填得最规范？',
    options: [
      'A. 10',
      'B. 10千克',
      'C. 10克'
    ],
    answer: 1,
    hint: '括号后面没有印质量单位，填写时要把数字和盘面单位“千克”一起写完整。'
  },
  {
    id: 'q7',
    type: 'choice',
    tag: '括号与运算顺序',
    stem: '7. 被减数是 60，减数是 18 ＋ 12。题目要求“列出综合算式并计算”，下面哪一项写得完全正确？',
    options: [
      'A. 60 － 18 ＋ 12 ＝ 54',
      'B. 60 － (18 ＋ 12)',
      'C. 60 － (18 ＋ 12) ＝ 30'
    ],
    answer: 2,
    hint: '减数是 18 ＋ 12 的和，必须加小括号，而且题目要求“并计算”，要写出最终结果 ＝ 30。'
  },
  {
    id: 'q8',
    type: 'input',
    tag: '多位数乘一位数',
    stem: '8. 【撤图挑战】脱式计算：24 × (63 ÷ 7) ＝（ ）。',
    unit: '',
    answer: 216,
    placeholder: '填整数',
    hint: '先算括号 63 ÷ 7 ＝ 9；再算 24 × 9：20 × 9 ＝ 180，4 × 9 ＝ 36，合起来 216（别漏加进位 3）。'
  }
];
