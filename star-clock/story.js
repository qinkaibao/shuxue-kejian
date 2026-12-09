(function () {
  let currentChap = 1;
  const bookEl = document.getElementById('book');

  // Mount SiteNav automatically when deployed on the main site
  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '发条钟塔的碎星拼图',
      pageId: 'star-clock',
      reading: true,
      dir: '../index.html',
      home: function () {
        goToChapter(1, false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      progress: function () {
        if (!bookEl || bookEl.classList.contains('paged-mode')) {
          return '第 ' + currentChap + ' / 4 章';
        }
        const chaps = Array.prototype.slice.call(document.querySelectorAll('.chapter'));
        let idx = 0;
        chaps.forEach(function (c, i) {
          if (c.getBoundingClientRect().top <= 180) idx = i;
        });
        return '第 ' + (idx + 1) + ' / 4 章';
      }
    });
    const snSheet = document.getElementById('snSheet');
    if (snSheet) {
      snSheet.addEventListener('click', function (e) {
        const btn = e.target && e.target.closest ? e.target.closest('button[data-go]') : null;
        if (!btn) return;
        const targetEl = document.getElementById(btn.getAttribute('data-go'));
        const chapEl = targetEl && targetEl.closest ? targetEl.closest('.chapter') : null;
        if (chapEl && chapEl.dataset.chap) {
          goToChapter(Number(chapEl.dataset.chap), true);
        }
      }, true);
    }
  }

  // === Gentle Web Audio Music Box ===
  let soundOn = true;
  let audioCtx = null;
  function playNote(freq, duration, delay) {
    if (!soundOn) return;
    duration = duration || 0.26;
    delay = delay || 0;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    } catch (e) {}
  }
  function playClick() { playNote(587.33, 0.13, 0); }
  function playWarn() { playNote(261.63, 0.22, 0); playNote(233.08, 0.24, 0.11); }
  function playChime() {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { playNote(f, 0.34, i * 0.085); });
  }
  function playFanfare() {
    [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5].forEach(function (f, i) { playNote(f, 0.4, i * 0.1); });
  }

  // === Navigation & Progress State ===
  const solved = { 1: false, 2: false, 3: false, 4: false };
  const modeBtn = document.getElementById('modeToggle');
  const soundBtn = document.getElementById('soundToggle');
  const starCounter = document.getElementById('starCounter');
  const celebrateBox = document.getElementById('celebrateBox');

  function showFb(el, cls, html) {
    el.className = 'feedback show ' + cls;
    el.innerHTML = html;
  }

  function markSolved(chap) {
    if (!solved[chap]) {
      solved[chap] = true;
      const dot = document.querySelector('.chap-dot[data-chap="' + chap + '"]');
      if (dot) dot.classList.add('solved');
      const st = document.getElementById('status-' + chap);
      if (st) { st.textContent = '✦ 星徽已点亮'; st.classList.add('done'); }
      const count = Object.values(solved).filter(Boolean).length;
      starCounter.innerHTML = '已点亮星徽：<strong>' + count + ' / 4</strong>';
      if (count === 4) {
        if (celebrateBox) celebrateBox.classList.add('show');
        playFanfare();
      } else {
        playChime();
      }
    }
  }

  function refreshSiteNavProgress() {
    try { window.dispatchEvent(new Event('scroll')); } catch (e) {}
  }

  function goToChapter(n, scrollTarget) {
    currentChap = n;
    document.querySelectorAll('.chap-dot').forEach(function (d) {
      d.classList.toggle('current', Number(d.dataset.chap) === n);
    });
    document.querySelectorAll('.chapter').forEach(function (c) {
      c.classList.toggle('active', Number(c.dataset.chap) === n);
    });
    refreshSiteNavProgress();
    const target = document.getElementById('chap-' + n);
    if (scrollTarget && target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (bookEl.classList.contains('paged-mode') && target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  document.querySelectorAll('.chap-dot').forEach(function (btn) {
    btn.addEventListener('click', function () {
      playClick();
      goToChapter(Number(btn.dataset.chap), true);
    });
  });
  document.querySelectorAll('[data-goto]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      playClick();
      goToChapter(Number(btn.dataset.goto), true);
    });
  });

  if (modeBtn) {
    modeBtn.addEventListener('click', function () {
      playClick();
      const isPaged = bookEl.classList.toggle('paged-mode');
      modeBtn.classList.toggle('active', isPaged);
      modeBtn.textContent = isPaged ? '📖 绘本翻页' : '📜 全文滚动';
      refreshSiteNavProgress();
    });
  }
  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      soundBtn.textContent = soundOn ? '🔔 音效：开' : '🔕 音效：关';
      if (soundOn) playClick();
    });
  }

  // === Lightbox ===
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCap = document.getElementById('lightboxCap');
  document.querySelectorAll('.zoomable').forEach(function (wrap) {
    wrap.addEventListener('click', function () {
      const img = wrap.querySelector('img');
      if (!img) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCap.textContent = wrap.dataset.cap || img.alt || '';
      lightbox.classList.add('open');
    });
  });
  if (lightbox) {
    lightbox.addEventListener('click', function () { lightbox.classList.remove('open'); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') lightbox.classList.remove('open');
    });
  }

  // =========================================================
  // WIDGET 1: Stained Glass 2x2 & Brass Fraction Dial
  // =========================================================
  const glassState = [true, true, true, false];
  const glassCells = document.querySelectorAll('#glassGrid .glass-cell');
  const glassMeta = document.getElementById('glassMeta');
  const fb1 = document.getElementById('fb1');

  function renderGlass() {
    const litCount = glassState.filter(Boolean).length;
    glassCells.forEach(function (cell, i) {
      const lit = glassState[i];
      cell.classList.toggle('lit', lit);
      cell.classList.toggle('dark', !lit);
      cell.setAttribute('aria-pressed', String(lit));
      cell.textContent = lit ? '1/4' : '暗格';
    });
    const extra = litCount === 4 ? ' ✨ <strong>4/4 ＝ 1</strong>（整块全亮满！）' : '';
    glassMeta.innerHTML = '整块平均分成 <strong>4</strong> 格：亮着 <strong>' + litCount + '</strong> 格，暗着 <strong>' + (4 - litCount) + '</strong> 格。' + extra;
  }

  glassCells.forEach(function (cell, i) {
    cell.addEventListener('click', function () {
      playClick();
      glassState[i] = !glassState[i];
      renderGlass();
      if (glassState.filter(Boolean).length === 4) {
        showFb(fb1, 'info', '哇！4 格全点亮就是 4 个 1/4，也就是 <strong>4/4 ＝ 1</strong>，凑成完整的一整块！点暗任意 1 格还能试回 3/4 开门哦。');
      }
    });
  });

  document.querySelectorAll('#dialButtons .act-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const pick = Number(btn.dataset.val);
      const litCount = glassState.filter(Boolean).length;
      document.querySelectorAll('#dialButtons .act-btn').forEach(function (b) { b.classList.remove('selected'); });
      btn.classList.add('selected');
      if (litCount === 0) {
        playWarn();
        showFb(fb1, 'warn', '现在一格都没亮呢！先点击上面的方格点亮几格，再拨密码盘吧。');
        return;
      }
      if (pick === litCount) {
        if (litCount === 3) {
          showFb(fb1, 'ok', '咔嗒——门闩弹开啦！亮着的是 <strong>3 个 1/4</strong>，读作<strong>四分之三</strong>，写作 <strong>3/4</strong>！暗着的那 1 格才是 1/4。试试把最后 1 格也点亮看看 4/4！');
          markSolved(1);
        } else if (litCount === 4) {
          showFb(fb1, 'ok', '答对啦！4 格全亮是 <strong>4/4</strong>，正好等于完整的 <strong>1</strong>！');
          markSolved(1);
        } else {
          playChime();
          showFb(fb1, 'ok', '没错！现在亮着 ' + litCount + ' 格，就是 ' + litCount + ' 个 1/4，写作 <strong>' + litCount + '/4</strong>！调回 3 格亮着拨 3/4，就能帮小美打开故事里的门哦。');
        }
      } else {
        playWarn();
        if (litCount === 3 && pick === 1) {
          showFb(fb1, 'warn', '嗡——铜门没开！<strong>1/4</strong> 是<strong>暗着的那 1 格</strong>，铜牌问的是<strong>亮着的部分</strong>哟，快数数亮着的有几个 1/4？');
        } else {
          showFb(fb1, 'warn', '再数数看：现在亮着 <strong>' + litCount + '</strong> 格，每格是 1/4，合起来该拨到几分之四呢？');
        }
      }
    });
  });

  // =========================================================
  // WIDGET 2: Star Pie Slot & Fraction Cutter
  // =========================================================
  const slotFill = document.getElementById('slotFill');
  const fb2 = document.getElementById('fb2');

  document.getElementById('try18Btn').addEventListener('click', function () {
    playWarn();
    slotFill.innerHTML = '<path d="M 0 0 L 0 -50 A 50 50 0 0 1 35.35 -35.35 Z" fill="#5BA5E8" stroke="#1F5388" stroke-width="2" />';
    showFb(fb2, 'warn', '晃荡、晃荡……<strong>1/8</strong> 只填满了凹槽的一半！虽然 8 比 4 大，但平均分成 8 份后每份切得更碎，反而比 1/4 小了一半。');
  });

  document.getElementById('stackBtn').addEventListener('click', function () {
    playClick();
    slotFill.innerHTML =
      '<path d="M 0 0 L 0 -50 A 50 50 0 0 1 50 0 Z" fill="#F6B84C" fill-opacity="0.45" stroke="#9B6215" stroke-width="1.8" />' +
      '<path d="M 0 0 L 0 -50 A 50 50 0 0 1 35.35 -35.35 Z" fill="#5BA5E8" fill-opacity="0.88" stroke="#1F5388" stroke-width="2" />' +
      '<path d="M 0 0 L 35.35 -35.35 A 50 50 0 0 1 50 0 Z" fill="#5BA5E8" fill-opacity="0.42" stroke="#1F5388" stroke-width="1.6" stroke-dasharray="3 2" />';
    showFb(fb2, 'info', '一眼看清啦！<strong>2 块 1/8 并排拼在一起</strong>，才刚好盖住 <strong>1 块 1/4</strong>。同样大的饼，切得份数越多，每一份越小！');
  });

  document.getElementById('try14Btn').addEventListener('click', function () {
    slotFill.innerHTML = '<path d="M 0 0 L 0 -50 A 50 50 0 0 1 50 0 Z" fill="#F6B84C" stroke="#FFF4C2" stroke-width="2.2" />';
    showFb(fb2, 'ok', '严丝合缝！暖金色的光桥接上啦！同样大的星饼，<strong>1/4 ＞ 1/8</strong>，因为只分 4 份时，每 1 份比分成 8 份大得多！');
    markSolved(2);
  });

  function renderCutPie(n) {
    const svg = document.getElementById('cutSvg');
    const note = document.getElementById('cutNote');
    const cx = 55, cy = 55, r = 46;
    const rad = (2 * Math.PI) / n;
    const x1 = cx + r * Math.sin(0), y1 = cy - r * Math.cos(0);
    const x2 = cx + r * Math.sin(rad), y2 = cy - r * Math.cos(rad);
    const largeArc = rad > Math.PI ? 1 : 0;
    let lines = '';
    for (let i = 0; i < n; i++) {
      const a = i * rad;
      lines += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r * Math.sin(a)).toFixed(1) + '" y2="' + (cy - r * Math.cos(a)).toFixed(1) + '" stroke="#B87D28" stroke-width="1.5" />';
    }
    svg.innerHTML =
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#FFF4DA" stroke="#B87D28" stroke-width="2" />' +
      '<path d="M ' + cx + ' ' + cy + ' L ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + largeArc + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' Z" fill="#F6B84C" />' +
      lines +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#9B6215" stroke-width="2" />';
    const desc = {
      2: '平均分成 <strong>2 份</strong>，每 1 份是 <strong>1/2</strong>（整整半张饼，最大！）。',
      4: '平均分成 <strong>4 份</strong>，每 1 份是 <strong>1/4</strong>（比 1/2 小一半）。',
      6: '平均分成 <strong>6 份</strong>，每 1 份是 <strong>1/6</strong>（越来越瘦啦）。',
      8: '平均分成 <strong>8 份</strong>，每 1 份是 <strong>1/8</strong>（切得最碎，每份最小！）。'
    };
    note.innerHTML = desc[n];
  }
  renderCutPie(4);
  document.querySelectorAll('#cutButtons .act-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      playClick();
      document.querySelectorAll('#cutButtons .act-btn').forEach(function (b) { b.classList.remove('selected'); });
      btn.classList.add('selected');
      renderCutPie(Number(btn.dataset.n));
    });
  });

  // =========================================================
  // WIDGET 3A: Gong 1/8 vs Button 1/2 (Trap check)
  // =========================================================
  const fb3a = document.getElementById('fb3a');
  const beamA = document.getElementById('beamA');
  const panAL = document.getElementById('panAL');
  const panAR = document.getElementById('panAR');
  function tiltScale(beam, pL, pR, deg) {
    beam.style.transform = 'rotate(' + deg + 'deg)';
    pL.style.transform = 'rotate(' + (-deg) + 'deg)';
    pR.style.transform = 'rotate(' + (-deg) + 'deg)';
  }
  document.getElementById('guessGongLeft').addEventListener('click', function () {
    playChime();
    tiltScale(beamA, panAL, panAR, -11);
    showFb(fb3a, 'ok', '好眼力，没上当！大铜锣的 <strong>1/8</strong> 果然把左边沉沉压下去了！要比分数大小，前提必须是<strong>原来的整体一样大</strong>。继续看下方同大星饼天平吧！');
  });
  document.getElementById('guessBtnRight').addEventListener('click', function () {
    playWarn();
    tiltScale(beamA, panAL, panAR, -11);
    showFb(fb3a, 'warn', '咚！天平狠狠往<strong>左边</strong>沉下去了！虽然 1/2 听起来比 1/8 大，但右边只是小纽扣的一半，左边却是大铜锣的 1/8！<strong>整体大小不同时，不能直接拿分数比大小</strong>。');
  });

  // =========================================================
  // WIDGET 3B: Identical 8-slice Pies Balance (3/8 vs 5/8)
  // =========================================================
  const beamB = document.getElementById('beamB');
  const panBL = document.getElementById('panBL');
  const panBR = document.getElementById('panBR');
  const panBLContent = document.getElementById('panBLContent');
  const panBRContent = document.getElementById('panBRContent');
  const fb3b = document.getElementById('fb3b');
  let leftEighths = 3;
  let rightEighths = 5;

  function makeSlicesSVG(count, color, stroke) {
    const r = 24;
    let paths = '<circle cx="0" cy="-24" r="' + r + '" fill="#FFF8E8" stroke="#D9C398" stroke-width="1.4" stroke-dasharray="3 2" />';
    for (let i = 0; i < count; i++) {
      const a1 = (i * 2 * Math.PI) / 8;
      const a2 = ((i + 1) * 2 * Math.PI) / 8;
      const x1 = r * Math.sin(a1), y1 = -24 - r * Math.cos(a1);
      const x2 = r * Math.sin(a2), y2 = -24 - r * Math.cos(a2);
      paths += '<path d="M 0 -24 L ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + r + ' ' + r + ' 0 0 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' Z" fill="' + color + '" stroke="' + stroke + '" stroke-width="1.3" />';
    }
    return paths;
  }

  function renderScaleB() {
    panBLContent.innerHTML = makeSlicesSVG(leftEighths, '#F6B84C', '#9B6215') +
      '<text x="0" y="28" text-anchor="middle" font-size="12" font-weight="800" fill="#1E2B45">左盘：' + leftEighths + '/8</text>';
    panBRContent.innerHTML = makeSlicesSVG(rightEighths, '#5BA5E8', '#1F5388') +
      '<text x="0" y="28" text-anchor="middle" font-size="12" font-weight="800" fill="#1E2B45">右盘：' + rightEighths + '/8</text>';
    document.getElementById('leftFracTxt').textContent = leftEighths + '/8';
    document.getElementById('rightFracTxt').textContent = rightEighths + '/8';
    document.getElementById('pressHeavierBtn').textContent = '按下更重一边的铜钮（' + leftEighths + '/8 vs ' + rightEighths + '/8）';
    const diff = rightEighths - leftEighths;
    tiltScale(beamB, panBL, panBR, Math.max(-11, Math.min(11, diff * 3.5)));
  }
  renderScaleB();

  document.getElementById('leftMinus').addEventListener('click', function () { if (leftEighths > 1) { leftEighths--; playClick(); renderScaleB(); } });
  document.getElementById('leftPlus').addEventListener('click', function () { if (leftEighths < 8) { leftEighths++; playClick(); renderScaleB(); } });
  document.getElementById('rightMinus').addEventListener('click', function () { if (rightEighths > 1) { rightEighths--; playClick(); renderScaleB(); } });
  document.getElementById('rightPlus').addEventListener('click', function () { if (rightEighths < 8) { rightEighths++; playClick(); renderScaleB(); } });
  document.getElementById('pressHeavierBtn').addEventListener('click', function () {
    if (leftEighths === rightEighths) {
      playClick();
      showFb(fb3b, 'info', '两边都是 <strong>' + leftEighths + '/8</strong>，天平水平一样重！调成不一样多，再按下铜钮试试。');
    } else {
      const winner = rightEighths > leftEighths ? ('右边 ' + rightEighths + '/8') : ('左边 ' + leftEighths + '/8');
      const sym = rightEighths > leftEighths ? (rightEighths + '/8 ＞ ' + leftEighths + '/8') : (leftEighths + '/8 ＞ ' + rightEighths + '/8');
      showFb(fb3b, 'ok', '轰隆隆——石墙滑开啦！两张饼同样大、每份都是 1/8，' + winner + ' 拿的份数更多，所以 <strong>' + sym + '</strong>！');
      markSolved(3);
    }
  });

  // =========================================================
  // WIDGET 4: Attic 5x4 Tile Puzzle (1/6 -> 6 connected tiles)
  // =========================================================
  const ROWS = 4, COLS = 5;
  const FIXED_KEY = '1,1';
  const PILLAR_KEY = '1,2';
  const placed = new Set([FIXED_KEY]);
  const tileBoard = document.getElementById('tileBoard');
  const tileCounter = document.getElementById('tileCounter');
  const fb4 = document.getElementById('fb4');

  const demoPatterns = [
    ['1,1', '2,1', '3,1', '3,2', '3,3', '3,4'], // Exact L-shape wrapping pillar (4+2)
    ['1,1', '0,1', '0,2', '0,3', '0,4', '1,4'], // Top arch
    ['1,1', '2,1', '2,2', '2,3', '2,4', '1,4'], // U-key wrap
    ['1,1', '1,0', '2,0', '2,1', '3,1', '3,2']  // Staircase
  ];
  let demoIdx = 0;

  function renderTileBoard() {
    tileBoard.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const key = r + ',' + c;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'tile-cell';
        if (key === PILLAR_KEY) {
          btn.classList.add('pillar');
          btn.disabled = true;
          btn.innerHTML = '🏛️<br>石柱';
          btn.setAttribute('aria-label', '第' + (r + 1) + '行第' + (c + 1) + '列，老石柱挡住了');
        } else if (key === FIXED_KEY) {
          btn.classList.add('fixed');
          btn.innerHTML = '✦<br>1/6';
          btn.setAttribute('aria-label', '第' + (r + 1) + '行第' + (c + 1) + '列，起点蓝砖，占整块的1/6');
        } else {
          const isPlaced = placed.has(key);
          if (isPlaced) {
            btn.classList.add('placed');
            btn.textContent = '✦';
          } else {
            btn.textContent = '+';
          }
          btn.setAttribute('aria-label', '第' + (r + 1) + '行第' + (c + 1) + '列，' + (isPlaced ? '已铺蓝砖' : '空方格'));
          btn.addEventListener('click', function () {
            playClick();
            if (placed.has(key)) placed.delete(key);
            else placed.add(key);
            renderTileBoard();
          });
        }
        tileBoard.appendChild(btn);
      }
    }
    const n = placed.size;
    const rem = 6 - n;
    const remTxt = rem > 0
      ? '还差 <strong>' + rem + '</strong> 块'
      : (rem === 0 ? '正好 <strong>6</strong> 块，可以通电试试啦！' : '多铺了 <strong>' + (-rem) + '</strong> 块，点掉多余的吧');
    tileCounter.innerHTML = '已铺亮：<strong>' + n + '</strong> / 6 块（' + remTxt + '）';
  }

  function isConnected(keySet) {
    const arr = Array.from(keySet);
    if (!arr.length) return false;
    const visited = new Set([arr[0]]);
    const queue = [arr[0]];
    while (queue.length) {
      const parts = queue.shift().split(',').map(Number);
      const r = parts[0], c = parts[1];
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
        const nk = (r + d[0]) + ',' + (c + d[1]);
        if (keySet.has(nk) && !visited.has(nk)) {
          visited.add(nk);
          queue.push(nk);
        }
      });
    }
    return visited.size === keySet.size;
  }

  document.getElementById('checkTilesBtn').addEventListener('click', function () {
    const n = placed.size;
    if (n !== 6) {
      playWarn();
      if (n < 6) {
        showFb(fb4, 'warn', '现在只有 <strong>' + n + '</strong> 块蓝砖。起点那 1 块要是整块板的 <strong>1/6</strong>，整块板一共需要 <strong>6</strong> 块，还得再铺 ' + (6 - n) + ' 块哦！');
      } else {
        showFb(fb4, 'warn', '现在铺了 <strong>' + n + '</strong> 块蓝砖，这样起点那 1 块就变成 <strong>1/' + n + '</strong> 而不是 1/6 啦！点掉 ' + (n - 6) + ' 块试试。');
      }
      return;
    }
    if (!isConnected(placed)) {
      playWarn();
      showFb(fb4, 'warn', '块数正好是 6 块，但有几块没手拉手连在一起，电流过不去呀！把 6 块蓝砖边靠边连成一整块星光板吧。');
      return;
    }
    showFb(fb4, 'ok', '叮咚——顶楼的八音盒星穹重新转起来啦！哪怕绕开老石柱拼成特别的新形状，只要一共有 <strong>6 块</strong>同样大小的蓝砖连在一起，起点那 1 块就稳稳占着整块板的 <strong>1/6</strong>！');
    markSolved(4);
  });

  document.getElementById('resetTilesBtn').addEventListener('click', function () {
    playClick();
    placed.clear();
    placed.add(FIXED_KEY);
    fb4.className = 'feedback';
    renderTileBoard();
  });

  document.getElementById('demoShapeBtn').addEventListener('click', function () {
    playClick();
    placed.clear();
    demoPatterns[demoIdx].forEach(function (k) { placed.add(k); });
    demoIdx = (demoIdx + 1) % demoPatterns.length;
    renderTileBoard();
    showFb(fb4, 'info', '你看，这也是一种把 6 块蓝砖连在一起的拼法！你可以直接点「通电试一试」，也可以自己挪动其中一两块，拼出属于你自己的 6 块星光板。');
  });

  renderTileBoard();
})();
