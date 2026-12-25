window.AirshipScaleQuestions = [
  {
    id: 'q1',
    type: 'input',
    tag: '看图列式与数量关系',
    stem: '1. 两架天平都稳稳平着：1 只大鹅重 18 千克，1 只大鹅和 2 只大鸭一样重，2 只大鸭又和 3 只母鸡一样重。1 只母鸡重（ ）千克。',
    unit: '千克',
    answer: 6,
    placeholder: '填整数',
    hint: '先看第一架天平：2 只大鸭合起来和 1 只大鹅一样重，都是 18 千克；再看第二架天平，3 只母鸡合起来也是 18 千克，把 18 平均分成 3 份算一算吧。',
    visual: '<svg viewBox="0 0 460 124" width="100%" role="img" aria-label="天平等量替换：1只大鹅18千克等于2只大鸭，2只大鸭等于3只母鸡">'
      + '<rect x="8" y="8" width="444" height="108" rx="10" fill="#fffaf0" stroke="#e0cfa9"/>'
      + '<line x1="42" y1="68" x2="206" y2="68" stroke="#7d5821" stroke-width="4" stroke-linecap="round"/>'
      + '<polygon points="116,90 132,90 124,68" fill="#9e7432"/>'
      + '<rect x="40" y="34" width="66" height="28" rx="6" fill="#ffe39e" stroke="#c47d1e" stroke-width="1.8"/>'
      + '<text x="73" y="53" text-anchor="middle" font-size="12" font-weight="800" fill="#6b4104">1鹅 18kg</text>'
      + '<rect x="142" y="34" width="66" height="28" rx="6" fill="#e7eff8" stroke="#2f6c8f" stroke-width="1.8"/>'
      + '<text x="175" y="53" text-anchor="middle" font-size="12" font-weight="800" fill="#1c3552">2 只大鸭</text>'
      + '<text x="124" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#586675">天平① 平衡</text>'
      + '<line x1="254" y1="68" x2="418" y2="68" stroke="#7d5821" stroke-width="4" stroke-linecap="round"/>'
      + '<polygon points="328,90 344,90 336,68" fill="#9e7432"/>'
      + '<rect x="252" y="34" width="66" height="28" rx="6" fill="#e7eff8" stroke="#2f6c8f" stroke-width="1.8"/>'
      + '<text x="285" y="53" text-anchor="middle" font-size="12" font-weight="800" fill="#1c3552">2 只大鸭</text>'
      + '<rect x="354" y="34" width="66" height="28" rx="6" fill="#e7f6ee" stroke="#1f764d" stroke-width="1.8"/>'
      + '<text x="387" y="53" text-anchor="middle" font-size="12" font-weight="800" fill="#1f764d">3 只母鸡</text>'
      + '<text x="336" y="106" text-anchor="middle" font-size="11.5" font-weight="700" fill="#586675">天平② 平衡</text>'
      + '</svg>'
  },
  {
    id: 'q2',
    type: 'choice',
    tag: '看图列式与数量关系',
    stem: '2. 乐乐比豆豆高 8 厘米，小美比乐乐矮 3 厘米。把三人画到同一根身高标尺上，他们中谁最矮？',
    options: [
      'A. 豆豆最矮',
      'B. 小美最矮',
      'C. 乐乐最矮'
    ],
    answer: 0,
    hint: '把豆豆标在标尺的 0 格：乐乐比豆豆高 8 厘米，站在 +8 格；小美比乐乐矮 3 厘米，从 +8 往回退 3 格，落在哪个位置？比比谁最靠左！',
    visual: '<svg viewBox="0 0 460 114" width="100%" role="img" aria-label="三人身高标尺示意图">'
      + '<rect x="8" y="8" width="444" height="98" rx="10" fill="#fffaf0" stroke="#e0cfa9"/>'
      + '<text x="230" y="28" text-anchor="middle" font-size="12.5" font-weight="700" fill="#586675">← 越往左越矮　　　身高标尺　　　越往右越高 →</text>'
      + '<text x="230" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="#2f6c8f">小美从乐乐往左退 3cm，会落在哪一侧？</text>'
      + '<line x1="44" y1="70" x2="416" y2="70" stroke="#1c3552" stroke-width="3" stroke-linecap="round"/>'
      + '<circle cx="80" cy="70" r="6" fill="#1f764d"/>'
      + '<text x="80" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="#1f764d">豆豆(基准)</text>'
      + '<circle cx="380" cy="70" r="6" fill="#c47d1e"/>'
      + '<text x="380" y="92" text-anchor="middle" font-size="12" font-weight="700" fill="#a6540d">乐乐(+8cm)</text>'
      + '</svg>'
  },
  {
    id: 'q3',
    type: 'input',
    tag: '括号与运算顺序',
    stem: '3. 要使算式 7 × (□ ＋ 4) ＝ 63 成立，□ 里应该填（ ）。',
    unit: '',
    answer: 5,
    placeholder: '填整数',
    hint: '先把括号里的 (□ ＋ 4) 盖上铜盖子：7 × 盖子 ＝ 63，先用除法算出盖子是多少，再减去 4 就能求出 □！'
  },
  {
    id: 'q4',
    type: 'input',
    tag: '括号与运算顺序',
    stem: '4. 小美在整理旧笔记时，看到有人把 (60 ＋ □) ÷ 5 漏写小括号，错算成了 60 ＋ □ ÷ 5，算出的结果是 64。这道题原来带括号的正确结果是（ ）。',
    unit: '',
    answer: 16,
    placeholder: '填整数',
    hint: '走稳两步！第一步按错算 60 ＋ □ ÷ 5 ＝ 64，先求 □ ÷ 5 是几，再乘 5 算出 □；第二步别停下，把 □ 放回带括号的 (60 ＋ □) ÷ 5 算出真正得数！',
    visual: '<svg viewBox="0 0 460 96" width="100%" role="img" aria-label="漏括号错算两步倒推示意图">'
      + '<rect x="8" y="8" width="444" height="80" rx="10" fill="#fffaf0" stroke="#e0cfa9"/>'
      + '<rect x="22" y="22" width="196" height="52" rx="8" fill="#fff3dc" stroke="#c47d1e" stroke-width="1.8"/>'
      + '<text x="120" y="43" text-anchor="middle" font-size="12" font-weight="800" fill="#8f4e0c">第一步：按错式倒推 □</text>'
      + '<text x="120" y="63" text-anchor="middle" font-size="12.5" font-weight="700" fill="#222d3a">60 ＋ □ ÷ 5 ＝ 64</text>'
      + '<text x="230" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#1c3552">→</text>'
      + '<rect x="242" y="22" width="196" height="52" rx="8" fill="#e7f6ee" stroke="#1f764d" stroke-width="1.8"/>'
      + '<text x="340" y="43" text-anchor="middle" font-size="12" font-weight="800" fill="#1f764d">第二步：代入原式求真解</text>'
      + '<text x="340" y="63" text-anchor="middle" font-size="12.5" font-weight="700" fill="#222d3a">(60 ＋ □) ÷ 5 ＝ ？</text>'
      + '</svg>'
  },
  {
    id: 'q5',
    type: 'multi',
    tag: '辨析与推理',
    badge: '多选（选出全部正确项）',
    stem: '5. 下面四句话里，哪些说法是正确的？（请点选所有正确选项，再提交）',
    options: [
      'A. 2 袋同样的大米和 1 箱 10 千克的梨一样重，那么 1 袋大米重 5 千克',
      'B. 算 5 × (□ ＋ 2) ＝ 35 时，可以先算 35 ÷ 5 ＝ 7，再算 7 － 2 ＝ 5',
      'C. 甲比乙重 10 千克，丙比甲轻 4 千克，所以三人中丙最轻',
      'D. 把 (40 ＋ □) ÷ 4 错算成 40 ＋ □ ÷ 4 ＝ 42，算出 □ ＝ 8 后，正确结果就是 8'
    ],
    answers: [0, 1],
    hint: '逐条检验：A 看 10 千克平均分 2 袋；B 先算 35 ÷ 5 再减 2；C 把乙标在 0 格，甲在 +10、丙退 4 格在哪儿？D 求出 □ 后别忘放回带括号的原式再算一遍！'
  },
  {
    id: 'q6',
    type: 'input',
    tag: '撤图迁移 · 差倍',
    stem: '6. 撤图挑战：红盒和蓝盒里原来装的贴纸一样多。红盒用掉 19 张，蓝盒用掉 7 张后，蓝盒剩下的张数正好是红盒剩下的 4 倍。原来每个盒子里有（ ）张贴纸。',
    unit: '张',
    answer: 23,
    placeholder: '填整数',
    hint: '原来两盒一样多，红盒比蓝盒多用掉 19 － 7 ＝ 12 张，所以蓝盒比红盒多剩下 12 张。蓝盒剩的是红盒的 4 倍，多出 4 － 1 ＝ 3 份，先算 1 份（红盒剩下的），再加回红盒用掉的 19 张！'
  },
  {
    id: 'q7',
    type: 'input',
    tag: '复训回访 · 分数',
    isReview: true,
    stem: '7. 【复训回访】一根长 35 厘米的木条被平均分成 7 格，其中 4/7 涂上了绿色，其余没有涂色。没有涂色的部分长（ ）厘米。',
    unit: '厘米',
    answer: 15,
    placeholder: '填整数',
    hint: '审清问的是“没涂色部分”！涂了 4/7，没涂色占 1 － 4/7 ＝ 3/7。先算 1 格有多长（35 ÷ 7），再乘没涂色的份数！'
  },
  {
    id: 'q8',
    type: 'input',
    tag: '复训回访 · 退位减',
    isReview: true,
    stem: '8. 【复训回访】被减数是 80，减数是 18 ＋ 19，综合算式 80 － (18 ＋ 19) 的得数是（ ）。',
    unit: '',
    answer: 43,
    placeholder: '填整数',
    hint: '先算小括号里的 18 ＋ 19，再用 80 去减这个和。个位 0 不够减向十位借 1 后，十位 8 记得先减 1 变成 7 再减哦！'
  }
];
