'use strict';
const quiltQuestions = [
  {
    id:'q1', brief:'兔子出门了', tag:'连续加减/辨认抵消的一组',
    prompt:'被窝原来是空的。6 只兔子钻进去，又钻进 4 只老鼠。6 只兔子全出去了。谁还在被窝里？',
    scenes:[
      { label:'进6只兔', cue:'被角动了一下。', groups:{ rabbit:6 } },
      { label:'进4只鼠', cue:'又来了一拨。', groups:{ rabbit:6, upstairs:4 } },
      { label:'出6只兔', cue:'兔子都出门了。', groups:{ upstairs:4 } }
    ],
    options:['6 只兔子','4 只老鼠','一只也没有'], answer:'4 只老鼠',
    hint:'演到第三幕，看看爬出去的是哪一拨。'
  },
  {
    id:'q2', brief:'给结尾选一句台词', tag:'连续加减/由结果推断方向',
    prompt:'现在被窝里有 4 只老鼠。小美想让结尾有 8 只老鼠一起打呼噜。试演一下，该在戏本上添哪一笔？',
    prelude:{ cue:'先看看原来的客人。', groups:{ upstairs:4 } },
    scenes:[
      { label:'走了4只', cue:'去吃早饭啦。', groups:{} },
      { label:'又来4只', cue:'门口又响起了脚步声。', groups:{ upstairs:4, downstairs:4 } }
    ],
    options:['＋4','－4'], answer:'＋4',
    hint:'试试两种走法，看看哪一场能凑出两排老鼠。'
  },
  {
    id:'q3', brief:'等一等，我的鞋带！', tag:'连续加减/检验是否全部离开',
    prompt:'7 只兔子先钻进空被窝，接着来了 4 只老鼠。7 只兔子全走了。老鼠也想走，可只有 3 只爬了出去。被窝里还剩几只小动物？',
    scenes:[
      { label:'进7只兔', cue:'兔子先到。', groups:{ rabbit:7 } },
      { label:'进4只鼠', cue:'老鼠也来了。', groups:{ rabbit:7, upstairs:4 } },
      { label:'出7只兔', cue:'兔子出门了。', groups:{ upstairs:4 } },
      { label:'出3只鼠', cue:'谁还在系鞋带？', groups:{ upstairs:1 } }
    ],
    field:'还剩', unit:'只', answer:'1',
    hint:'先把兔子的进出放在一边，比一比老鼠进来几只、出去几只。'
  },
  {
    id:'q4', brief:'小美的戏票盒', tag:'连续加减/相同数的两次增加',
    prompt:'盒里原有 85 张戏票。小美放进 15 张，取出 85 张，最后又放进 15 张。现在有多少张票？',
    field:'盒里有', unit:'张', answer:'30',
    hint:'用手比划两次放票的动作，看最后那 15 张是往盒里去，还是往外去。'
  },
  {
    id:'q5', brief:'空出来的书架', tag:'连续加减/辨错',
    prompt:'架上有 37 本书，放上 23 本，又拿走 37 本。最后做哪件事，才能让书架正好空出来？',
    options:['再放上 23 本','再拿走 23 本'], answer:'再拿走 23 本',
    hint:'先想原有的书拿走以后，刚放上去的那一摞还在不在。'
  },
  {
    id:'q6', brief:'复训回访 · 归来的小船', tag:'同级混合运算/三位数先减后加',
    prompt:'湖面上原有 604 艘小纸船。捞起 278 艘，又放下 154 艘。现在湖面上有几艘小纸船？',
    field:'湖面上有', unit:'艘', answer:'480',
    hint:'分两步写，先算捞起后湖面还剩多少，再核对第二步的符号。'
  }
];
