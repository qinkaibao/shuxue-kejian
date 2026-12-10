'use strict';
(function () {
  var IS_OFFLINE = !!window.INK_TICKET_STORY_OFFLINE;

  if (!IS_OFFLINE && window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '旧电影院的晕墨票根',
      pageId: 'ink-ticket',
      reading: true,
      dir: '../index.html'
    });
  }

  // === Gentle Brass Chime & Click Sound ===
  var soundOn = true;
  var audioCtx = null;
  function playNote(freq, dur, delay) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var t = audioCtx.currentTime + (delay || 0);
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (dur || 0.25));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + (dur || 0.25) + 0.02);
    } catch (e) {}
  }
  function playClick() { playNote(520, 0.07, 0); }
  function playWarn() { playNote(240, 0.14, 0); playNote(210, 0.16, 0.12); }
  function playUnlock() {
    playNote(523.25, 0.2, 0);
    playNote(659.25, 0.2, 0.11);
    playNote(783.99, 0.24, 0.22);
    playNote(1046.5, 0.36, 0.34);
  }

  // === State & Paging ===
  var STORE_KEY = 'ink-ticket-story-v1';
  var solved = {};
  try {
    var saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    if (saved && saved.solved) solved = saved.solved;
  } catch (e) {}

  var currentChap = 1;
  var pagedMode = true;
  var bookEl = document.getElementById('book');
  var chapters = Array.prototype.slice.call(document.querySelectorAll('.chapter'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.chap-dot'));

  function saveSolved() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ solved: solved })); } catch (e) {}
  }

  function updateHeader() {
    var count = [1, 2, 3, 4].filter(function (n) { return !!solved[n]; }).length;
    var counter = document.getElementById('lockCounter');
    if (counter) counter.innerHTML = '已打开黄铜匣：<strong>' + count + ' / 4</strong>';
    dots.forEach(function (btn) {
      var c = Number(btn.getAttribute('data-chap'));
      btn.classList.toggle('current', pagedMode && c === currentChap);
      btn.classList.toggle('solved', !!solved[c]);
    });
    var celeb = document.getElementById('celebrateBox');
    if (celeb) celeb.classList.toggle('show', count === 4);
  }

  function goToChapter(n, scroll) {
    currentChap = Math.min(4, Math.max(1, Number(n) || 1));
    chapters.forEach(function (ch) {
      ch.classList.toggle('active', Number(ch.getAttribute('data-chap')) === currentChap);
    });
    updateHeader();
    if (scroll) {
      var target = document.getElementById('chap-' + currentChap);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function markSolved(chapNum) {
    solved[chapNum] = true;
    saveSolved();
    var card = document.getElementById('widget-' + chapNum);
    if (card) {
      card.classList.add('unlocked');
      var badge = card.querySelector('.lock-badge');
      if (badge) badge.textContent = '🔓 已打开 ' + chapNum + ' 号黄铜匣';
    }
    playUnlock();
    updateHeader();
  }

  function showFb(el, cls, html) {
    el.className = 'feedback show ' + cls;
    el.innerHTML = html;
  }

  // Mode & Sound toggles
  var modeBtn = document.getElementById('modeToggle');
  if (modeBtn) {
    modeBtn.addEventListener('click', function () {
      playClick();
      pagedMode = !pagedMode;
      bookEl.classList.toggle('paged-mode', pagedMode);
      modeBtn.classList.toggle('active', pagedMode);
      modeBtn.textContent = pagedMode ? '📖 绘本翻页' : '📜 全文连读';
      updateHeader();
    });
  }
  var soundBtn = document.getElementById('soundToggle');
  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      soundBtn.textContent = soundOn ? '🔔 音效：开' : '🔕 音效：关';
      if (soundOn) playClick();
    });
  }

  dots.forEach(function (btn) {
    btn.addEventListener('click', function () {
      playClick();
      goToChapter(btn.getAttribute('data-chap'), true);
    });
  });
  document.querySelectorAll('[data-goto]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      playClick();
      goToChapter(btn.getAttribute('data-goto'), true);
    });
  });

  // Lightbox for all illustrations
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightboxImg');
  var lbCap = document.getElementById('lightboxCap');
  document.querySelectorAll('.illus img, .cover-art img').forEach(function (img) {
    img.addEventListener('click', function () {
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = img.getAttribute('data-cap') || img.alt || '';
      lb.classList.add('open');
    });
  });
  if (lb) {
    lb.addEventListener('click', function () { lb.classList.remove('open'); });
  }

  // =========================================================
  // Widget 1 (Ch1): 47 × □ ＝ 2□2
  // =========================================================
  var w1Mul = document.getElementById('w1-mul');
  var w1Ten = document.getElementById('w1-ten');
  var w1Clue = document.getElementById('w1-clue');
  var w1Fb = document.getElementById('w1-fb');

  function syncW1Display() {
    var m = w1Mul.value;
    var t = w1Ten.value;
    var mulEl = document.getElementById('w1-blot-mul');
    var tenEl = document.getElementById('w1-blot-ten');
    var carryEl = document.getElementById('w1-carry');
    mulEl.textContent = m || '?';
    mulEl.classList.toggle('filled', !!m);
    tenEl.textContent = t || '?';
    tenEl.classList.toggle('filled', !!t);
    if (m) {
      var prod1 = 7 * Number(m);
      var c = Math.floor(prod1 / 10);
      var tail = prod1 % 10;
      carryEl.innerHTML = c > 0 ? ('<span class="carry-chip">进 ' + c + '</span>') : '';
      w1Clue.innerHTML = '个位试算：7 × ' + m + ' ＝ <strong>' + prod1 + '</strong>（尾数是 <strong>' + tail + '</strong>' + (tail === 2 ? '，正好对上票根的 2！' : '，不是 2 哦') + '）';
    } else {
      carryEl.innerHTML = '';
      w1Clue.textContent = '拨动一位乘数转轮，看看 7 乘几的尾数正好是 2！';
    }
  }
  w1Mul.addEventListener('change', function () { playClick(); syncW1Display(); });
  w1Ten.addEventListener('change', function () { playClick(); syncW1Display(); });

  document.getElementById('w1-check').addEventListener('click', function () {
    var m = w1Mul.value, t = w1Ten.value;
    if (!m || !t) {
      showFb(w1Fb, 'info', '先把「一位乘数」和「积的十位」两个蓝墨点都拨出数字，再来拉提手开锁吧。');
      return;
    }
    if (m !== '6') {
      playWarn();
      var card = document.getElementById('widget-1');
      card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
      showFb(w1Fb, 'warn', '铜锁咔哒卡住了！看看个位：7 × ' + m + ' ＝ ' + (7 * Number(m)) + '，尾数不是 2，只有 7 × 6 ＝ 42 尾数才是 2 哦。');
      return;
    }
    if (t === '4') {
      playWarn();
      var card2 = document.getElementById('widget-1');
      card2.classList.remove('shake'); void card2.offsetWidth; card2.classList.add('shake');
      showFb(w1Fb, 'warn', '哇！你踩中了和小美一样的进位陷阱！4 × 6 ＝ 24 没错，但个位 7 × 6 ＝ 42 进上来的 <strong>4</strong> 还没加进去呢：24 ＋ 4 ＝ ？');
      return;
    }
    if (t === '8') {
      showFb(w1Fb, 'ok', '啪嗒——一号黄铜匣弹开啦！<strong>47 × 6 ＝ 282</strong>：《小蝌蚪找妈妈》胶片盘顺利取出！');
      markSolved(1);
    } else {
      playWarn();
      showFb(w1Fb, 'warn', '一位乘数 6 已经锁死啦！现在算十位 4 × 6 ＋ 个位进上来的 4，再拨一次积的十位试试。');
    }
  });

  // =========================================================
  // Widget 2 (Ch2): Carry-4 place value + 3□9 × □ ＝ □□33
  // =========================================================
  var w2CarryOk = false;
  var w2CarryFb = document.getElementById('w2-carry-fb');
  var w2Bundles = document.getElementById('w2-bundles');
  document.querySelectorAll('[data-w2c]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      playClick();
      var v = btn.getAttribute('data-w2c');
      document.querySelectorAll('[data-w2c]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      if (v === 'hundred') {
        w2CarryOk = true;
        w2Bundles.style.display = 'flex';
        showFb(w2CarryFb, 'ok', '答对啦！十位 8 个十 × 5 ＝ 40 个十，刚好打包成 <strong>4 个百（400）</strong> 坐到百位头顶！带着这双火眼金睛破下面二号票根吧。');
      } else {
        w2Bundles.style.display = 'none';
        showFb(w2CarryFb, 'warn', '再看清 8 住在哪一位：它在十位上（8 个十），8 个十 × 5 ＝ 40 个十，每 10 个十合成 1 个百，所以进上去的 4 住在百位哦！');
      }
    });
  });

  var w2Mul = document.getElementById('w2-mul');
  var w2Mid = document.getElementById('w2-mid');
  var w2Clue = document.getElementById('w2-clue');
  var w2Fb = document.getElementById('w2-fb');

  function syncW2Display() {
    var m = w2Mul.value;
    var mid = w2Mid.value;
    var mulEl = document.getElementById('w2-blot-mul');
    var midEl = document.getElementById('w2-blot-mid');
    var c10 = document.getElementById('w2-carry10');
    mulEl.textContent = m || '?';
    mulEl.classList.toggle('filled', !!m);
    midEl.textContent = mid || '?';
    midEl.classList.toggle('filled', !!mid);
    if (m) {
      var p1 = 9 * Number(m);
      var c = Math.floor(p1 / 10);
      c10.innerHTML = c > 0 ? ('<span class="carry-chip">进 ' + c + '</span>') : '';
      w2Clue.innerHTML = '个位 9 × ' + m + ' ＝ <strong>' + p1 + '</strong>（尾数 ' + (p1 % 10) + '，向十位进 <strong>' + c + '</strong>）';
    } else {
      c10.innerHTML = '';
      w2Clue.textContent = '先看个位 9 × □ 尾数是 3，锁死乘数并标出进位！';
    }
  }
  w2Mul.addEventListener('change', function () { playClick(); syncW2Display(); });
  w2Mid.addEventListener('change', function () { playClick(); syncW2Display(); });

  document.getElementById('w2-check').addEventListener('click', function () {
    var m = w2Mul.value, mid = w2Mid.value;
    if (!m || !mid) {
      showFb(w2Fb, 'info', '先把一位乘数和被乘数十位都选好，再来验算开锁吧。');
      return;
    }
    if (m !== '7') {
      playWarn();
      showFb(w2Fb, 'warn', '先看个位：9 乘几的尾数是 3？背一背 9 的口诀「七九六十三」！');
      return;
    }
    if (mid === '9') {
      playWarn();
      showFb(w2Fb, 'warn', '差点甩开进位 6 啦！如果十位填 9，7 × 9 ＋ 6 ＝ 69，积的十位就变成 9 而不是 3 啦。想想 7 × □ ＋ 6 尾数为 3，7 × □ 尾数该是 7！');
      return;
    }
    if (mid === '1') {
      document.getElementById('w2-p1').textContent = '2';
      document.getElementById('w2-p2').textContent = '2';
      document.getElementById('w2-p1').classList.add('filled');
      document.getElementById('w2-p2').classList.add('filled');
      showFb(w2Fb, 'ok', '咔哒——二号黄铜匣弹开！<strong>319 × 7 ＝ 2233</strong>，《大闹天宫》胶片盘到手啦！' + (w2CarryOk ? '' : '（也别忘了顺手点一下上面红圈“4”的数位问题哦）'));
      markSolved(2);
    } else {
      playWarn();
      showFb(w2Fb, 'warn', '乘数 7 锁死，个位进上来了 6。试着算一算 7 × ' + mid + ' ＋ 6 ＝ ' + (7 * Number(mid) + 6) + '，尾数还不是 3 哦！');
    }
  });

  // =========================================================
  // Widget 3 (Ch3): 6□4 × □ ＝ 4□68 (Two keys 2 vs 7 + Est)
  // =========================================================
  var w3Key = '';
  var w3EstShown = false;
  var w3Mid = document.getElementById('w3-mid');
  var w3Hun = document.getElementById('w3-hun');
  var w3Fb = document.getElementById('w3-fb');

  document.getElementById('w3-est-btn').addEventListener('click', function () {
    playClick();
    w3EstShown = true;
    document.getElementById('w3-est-box').style.display = 'block';
    document.getElementById('w3-key2').classList.add('eliminated');
    showFb(w3Fb, 'info', '估算称重完成：6□4 ＜ 700，700 × 2 ＝ 1400 远远够不到四千多，淘汰假钥匙 2，快选定真钥匙 7 并推算中间两空吧！');
  });

  document.querySelectorAll('[data-w3k]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      playClick();
      w3Key = btn.getAttribute('data-w3k');
      document.querySelectorAll('[data-w3k]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      var mulEl = document.getElementById('w3-blot-mul');
      mulEl.textContent = w3Key;
      mulEl.classList.add('filled');
      var c10 = document.getElementById('w3-carry10');
      c10.innerHTML = w3Key === '7' ? '<span class="carry-chip">进 2</span>' : '<span class="carry-chip">进 0</span>';
    });
  });

  w3Mid.addEventListener('change', function () {
    playClick();
    var el = document.getElementById('w3-blot-mid');
    el.textContent = w3Mid.value || '?';
    el.classList.toggle('filled', !!w3Mid.value);
  });
  w3Hun.addEventListener('change', function () {
    playClick();
    var el = document.getElementById('w3-blot-hun');
    el.textContent = w3Hun.value || '?';
    el.classList.toggle('filled', !!w3Hun.value);
  });

  document.getElementById('w3-check').addEventListener('click', function () {
    var mid = w3Mid.value, hun = w3Hun.value;
    if (!w3Key) {
      showFb(w3Fb, 'info', '先从「钥匙 2」和「钥匙 7」里选出真乘数（拿不准就点「先估最高位」称一称）！');
      return;
    }
    if (w3Key === '2') {
      playWarn();
      showFb(w3Fb, 'warn', '假钥匙 2 插不进四千多的锁眼！就算把 6□4 往大估成 700，700 × 2 也才 1400，赶紧换钥匙 7 试试！');
      return;
    }
    if (!mid || !hun) {
      showFb(w3Fb, 'info', '真钥匙 7 已经锁死啦！再把「被乘数十位」和「积的百位」两个空选出来。');
      return;
    }
    if (mid !== '2') {
      playWarn();
      showFb(w3Fb, 'warn', '个位 4 × 7 ＝ 28 进 2，十位需要「7 × □ ＋ 2」尾数是 6，也就是 7 × □ 尾数为 4——想想「二七十四」！');
      return;
    }
    if (hun !== '3') {
      playWarn();
      showFb(w3Fb, 'warn', '624 × 7 的个位和十位都对啦！十位 2 × 7 ＋ 2 ＝ 16 向百位进 1，所以百位是 6 × 7 ＋ 1 ＝ 43，积的百位写几呢？');
      return;
    }
    showFb(w3Fb, 'ok', '咔哒——三号黄铜匣弹开！<strong>624 × 7 ＝ 4368</strong>，《神笔马良》胶片盘稳稳取出！');
    markSolved(3);
  });

  // =========================================================
  // Widget 4 (Ch4): Four Brass Tiles 8, 4, 3, 1 -> min product 348 × 1
  // =========================================================
  var w4Digits = [8, 4, 3, 1];
  var w4Seq = ['', '', '', ''];
  var w4Used = [null, null, null, null];
  var w4Hist = [];
  var w4Fb = document.getElementById('w4-fb');

  function renderW4() {
    var usedSet = w4Used.filter(function (x) { return x !== null; });
    document.querySelectorAll('#w4-pool .brass-tile').forEach(function (btn) {
      var idx = Number(btn.getAttribute('data-idx'));
      btn.classList.toggle('used', usedSet.indexOf(idx) !== -1);
    });
    var labels = ['百位', '十位', '个位', '乘数'];
    document.querySelectorAll('#w4-slots .tile-slot').forEach(function (slot) {
      var s = Number(slot.getAttribute('data-slot'));
      slot.classList.toggle('filled', w4Seq[s] !== '');
      slot.innerHTML = (w4Seq[s] || '') + '<small>' + labels[s] + '</small>';
    });
    var live = document.getElementById('w4-live');
    if (w4Seq.every(function (x) { return x !== ''; })) {
      var n3 = Number(w4Seq[0] + w4Seq[1] + w4Seq[2]);
      var n1 = Number(w4Seq[3]);
      var prod = n3 * n1;
      var rec = n3 + '×' + n1 + '=' + prod;
      if (w4Hist.indexOf(rec) === -1) w4Hist.push(rec);
      live.innerHTML = '当前摆法：<strong>' + n3 + ' × ' + n1 + ' ＝ ' + prod + '</strong>';
    } else {
      live.textContent = '已放好 ' + w4Seq.filter(function (x) { return x !== ''; }).length + ' / 4 张铜牌（点击槽里的牌可退回）';
    }
    document.getElementById('w4-hist').innerHTML = w4Hist.slice(-5).map(function (r) {
      return '<span class="hist-chip">' + r + '</span>';
    }).join('');
  }

  document.querySelectorAll('#w4-pool .brass-tile').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var empty = w4Seq.indexOf('');
      if (empty === -1) return;
      playClick();
      w4Seq[empty] = btn.getAttribute('data-val');
      w4Used[empty] = Number(btn.getAttribute('data-idx'));
      renderW4();
    });
  });

  document.querySelectorAll('#w4-slots .tile-slot').forEach(function (slot) {
    slot.addEventListener('click', function () {
      var s = Number(slot.getAttribute('data-slot'));
      if (w4Seq[s] === '') return;
      playClick();
      w4Seq[s] = '';
      w4Used[s] = null;
      renderW4();
    });
  });

  document.getElementById('w4-reset').addEventListener('click', function () {
    playClick();
    w4Seq = ['', '', '', ''];
    w4Used = [null, null, null, null];
    w4Fb.className = 'feedback';
    renderW4();
  });

  document.getElementById('w4-check').addEventListener('click', function () {
    if (w4Seq.some(function (x) { return x === ''; })) {
      showFb(w4Fb, 'info', '请把 8、4、3、1 四张铜牌全部放进卡槽，再来试试开锁！');
      return;
    }
    var n3 = Number(w4Seq[0] + w4Seq[1] + w4Seq[2]);
    var n1 = Number(w4Seq[3]);
    var prod = n3 * n1;
    if (prod === 348) {
      showFb(w4Fb, 'ok', '咔哒——四号黄铜匣弹开啦！<strong>348 × 1 ＝ 348</strong> 是全场最轻的最小积冠军，《雪孩子》胶片盘顺利取出来，怀旧夜马上开映！');
      markSolved(4);
    } else if (n1 !== 1) {
      playWarn();
      showFb(w4Fb, 'warn', '现在算出来是 <strong>' + prod + '</strong>，还可以更轻！试试把最小的铜牌 <strong>1</strong> 放进一位乘数槽，让整个三位数只乘 1 遍！');
    } else {
      playWarn();
      showFb(w4Fb, 'warn', '把 1 放乘数槽太聪明啦！现在得数是 <strong>' + prod + '</strong>，再把上面的 3、4、8 按从小到大排在百位、十位、个位，会更小哦！');
    }
  });

  // Init
  [1, 2, 3, 4].forEach(function (n) {
    if (solved[n]) {
      var card = document.getElementById('widget-' + n);
      if (card) {
        card.classList.add('unlocked');
        var badge = card.querySelector('.lock-badge');
        if (badge) badge.textContent = '🔓 已打开 ' + n + ' 号黄铜匣';
      }
    }
  });
  syncW1Display();
  syncW2Display();
  renderW4();
  goToChapter(1, false);
})();
