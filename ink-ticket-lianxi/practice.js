(function () {
  'use strict';

  var PAGE_ID = 'ink-ticket-lianxi';
  var STORAGE_KEY = 'shuxue_practice_draft_' + PAGE_ID;
  var QUESTIONS = window.INK_TICKET_QUESTIONS || [];
  var IS_OFFLINE = !!window.INK_TICKET_OFFLINE;

  // 状态：draft 保存当前输入，attempts 保存每题错次，solved 保存是否答对，tileHistory 保存 Q5 试摆记录
  var state = loadState();

  function defaultState() {
    return {
      draft: {},
      attempts: {},
      solved: {},
      tileHistory: []
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      return {
        draft: parsed.draft || {},
        attempts: parsed.attempts || {},
        solved: parsed.solved || {},
        tileHistory: Array.isArray(parsed.tileHistory) ? parsed.tileHistory : []
      };
    } catch (e) {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function getSvg(name) {
    if (name === 'svg-q1') {
      return (
        '<svg viewBox="0 0 280 148" width="260" aria-label="竖式谜 57 乘方框等于 2方框5">' +
        '<rect x="20" y="8" width="240" height="132" rx="12" fill="#fffdf6" stroke="#d5bc8f" stroke-width="2"/>' +
        '<text x="150" y="48" font-size="28" font-weight="800" fill="#24324d" text-anchor="middle">5</text>' +
        '<text x="192" y="48" font-size="28" font-weight="800" fill="#24324d" text-anchor="middle">7</text>' +
        '<text x="108" y="88" font-size="26" font-weight="800" fill="#b84a39" text-anchor="middle">×</text>' +
        '<circle cx="192" cy="79" r="16" fill="#325d94" opacity="0.9"/>' +
        '<text x="192" y="86" font-size="18" font-weight="800" fill="#fff" text-anchor="middle">?</text>' +
        '<line x1="88" y1="100" x2="216" y2="100" stroke="#24324d" stroke-width="2.6" stroke-linecap="round"/>' +
        '<text x="108" y="130" font-size="28" font-weight="800" fill="#24324d" text-anchor="middle">2</text>' +
        '<circle cx="150" cy="121" r="16" fill="#325d94" opacity="0.9"/>' +
        '<text x="150" y="128" font-size="18" font-weight="800" fill="#fff" text-anchor="middle">?</text>' +
        '<text x="192" y="130" font-size="28" font-weight="800" fill="#24324d" text-anchor="middle">5</text>' +
        '<rect x="174" y="20" width="36" height="118" rx="8" fill="none" stroke="#c5892b" stroke-width="1.8" stroke-dasharray="4 3"/>' +
        '<text x="234" y="76" font-size="12" font-weight="700" fill="#9c6417" text-anchor="middle">先看</text>' +
        '<text x="234" y="92" font-size="12" font-weight="700" fill="#9c6417" text-anchor="middle">个位</text>' +
        '</svg>'
      );
    }
    if (name === 'svg-q2') {
      return (
        '<div id="q2-svg-wrap">' +
        '<svg viewBox="0 0 420 156" width="400" aria-label="290乘6与140乘3的数位对比竖式">' +
        '<rect x="6" y="8" width="198" height="140" rx="12" fill="#fffdf6" stroke="#d5bc8f" stroke-width="2"/>' +
        '<text x="105" y="26" font-size="12" font-weight="700" fill="#54627a" text-anchor="middle">左：290 × 6 ＝ 1740</text>' +
        '<text x="86" y="45" font-size="11" fill="#8893a6" text-anchor="middle">百</text>' +
        '<text x="120" y="45" font-size="11" fill="#8893a6" text-anchor="middle">十</text>' +
        '<text x="154" y="45" font-size="11" fill="#8893a6" text-anchor="middle">个</text>' +
        '<circle cx="86" cy="59" r="11" fill="#fdecec" stroke="#c0392b" stroke-width="2"/>' +
        '<text x="86" y="64" font-size="14" font-weight="800" fill="#c0392b" text-anchor="middle">5</text>' +
        '<text x="86" y="86" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">2</text>' +
        '<text x="120" y="86" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">9</text>' +
        '<text x="154" y="86" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">0</text>' +
        '<text x="52" y="109" font-size="20" font-weight="800" fill="#b84a39" text-anchor="middle">×</text>' +
        '<text x="154" y="109" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">6</text>' +
        '<line x1="40" y1="117" x2="174" y2="117" stroke="#24324d" stroke-width="2.2"/>' +
        '<text x="52" y="139" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">1</text>' +
        '<text x="86" y="139" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">7</text>' +
        '<text x="120" y="139" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">4</text>' +
        '<text x="154" y="139" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">0</text>' +
        '<g class="q2-hl" style="display:none">' +
        '<path d="M120 71 Q105 56 97 59" fill="none" stroke="#c0392b" stroke-width="2" stroke-dasharray="3 2"/>' +
        '<rect x="18" y="34" width="54" height="22" rx="6" fill="#fef3dc" stroke="#c5892b"/>' +
        '<text x="45" y="49" font-size="11" font-weight="700" fill="#8c5914" text-anchor="middle">50个十</text>' +
        '</g>' +
        '<rect x="216" y="8" width="198" height="140" rx="12" fill="#fffdf6" stroke="#d5bc8f" stroke-width="2"/>' +
        '<text x="315" y="26" font-size="12" font-weight="700" fill="#54627a" text-anchor="middle">右：140 × 3 ＝ 420</text>' +
        '<text x="296" y="45" font-size="11" fill="#8893a6" text-anchor="middle">百</text>' +
        '<text x="330" y="45" font-size="11" fill="#8893a6" text-anchor="middle">十</text>' +
        '<text x="364" y="45" font-size="11" fill="#8893a6" text-anchor="middle">个</text>' +
        '<text x="296" y="86" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">1</text>' +
        '<text x="330" y="86" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">4</text>' +
        '<text x="364" y="86" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">0</text>' +
        '<text x="262" y="109" font-size="20" font-weight="800" fill="#b84a39" text-anchor="middle">×</text>' +
        '<text x="364" y="109" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">3</text>' +
        '<line x1="250" y1="117" x2="384" y2="117" stroke="#24324d" stroke-width="2.2"/>' +
        '<circle cx="296" cy="131" r="14" fill="#fdecec" stroke="#c0392b" stroke-width="2"/>' +
        '<text x="296" y="139" font-size="22" font-weight="800" fill="#c0392b" text-anchor="middle">4</text>' +
        '<text x="330" y="139" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">2</text>' +
        '<text x="364" y="139" font-size="22" font-weight="800" fill="#24324d" text-anchor="middle">0</text>' +
        '<g class="q2-hl" style="display:none">' +
        '<rect x="228" y="121" width="50" height="20" rx="6" fill="#fef3dc" stroke="#c5892b"/>' +
        '<text x="253" y="135" font-size="11" font-weight="700" fill="#8c5914" text-anchor="middle">百位列</text>' +
        '</g>' +
        '</svg>' +
        '<div class="mini-tools"><button type="button" class="tool-btn" id="btn-q2-hl">🔍 点亮数位打包提示</button></div>' +
        '</div>'
      );
    }
    if (name === 'svg-q3') {
      return (
        '<svg viewBox="0 0 300 150" width="280" aria-label="竖式谜 5方框7 乘方框等于 方框方框41">' +
        '<rect x="14" y="8" width="272" height="134" rx="12" fill="#fffdf6" stroke="#d5bc8f" stroke-width="2"/>' +
        '<text x="122" y="48" font-size="28" font-weight="800" fill="#24324d" text-anchor="middle">5</text>' +
        '<circle cx="164" cy="39" r="15" fill="#325d94" opacity="0.9"/>' +
        '<text x="164" y="46" font-size="17" font-weight="800" fill="#fff" text-anchor="middle">?</text>' +
        '<text x="206" y="48" font-size="28" font-weight="800" fill="#24324d" text-anchor="middle">7</text>' +
        '<text x="80" y="88" font-size="26" font-weight="800" fill="#b84a39" text-anchor="middle">×</text>' +
        '<circle cx="206" cy="79" r="15" fill="#325d94" opacity="0.9"/>' +
        '<text x="206" y="86" font-size="17" font-weight="800" fill="#fff" text-anchor="middle">?</text>' +
        '<line x1="60" y1="100" x2="232" y2="100" stroke="#24324d" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="80" cy="121" r="14" fill="#9fb2cc"/>' +
        '<circle cx="122" cy="121" r="14" fill="#9fb2cc"/>' +
        '<text x="164" y="130" font-size="28" font-weight="800" fill="#24324d" text-anchor="middle">4</text>' +
        '<text x="206" y="130" font-size="28" font-weight="800" fill="#24324d" text-anchor="middle">1</text>' +
        '<text x="255" y="68" font-size="11" font-weight="700" fill="#9c6417" text-anchor="middle">先锁个位</text>' +
        '<text x="255" y="84" font-size="11" font-weight="700" fill="#9c6417" text-anchor="middle">再算进位</text>' +
        '</svg>'
      );
    }
    if (name === 'svg-q4') {
      return (
        '<svg viewBox="0 0 340 156" width="320" aria-label="竖式谜 7方框6 乘方框等于 5方框12">' +
        '<rect x="10" y="8" width="210" height="140" rx="12" fill="#fffdf6" stroke="#d5bc8f" stroke-width="2"/>' +
        '<text x="90" y="48" font-size="26" font-weight="800" fill="#24324d" text-anchor="middle">7</text>' +
        '<circle cx="130" cy="39" r="15" fill="#325d94" opacity="0.9"/>' +
        '<text x="130" y="46" font-size="16" font-weight="800" fill="#fff" text-anchor="middle">?</text>' +
        '<text x="170" y="48" font-size="26" font-weight="800" fill="#24324d" text-anchor="middle">6</text>' +
        '<text x="50" y="88" font-size="24" font-weight="800" fill="#b84a39" text-anchor="middle">×</text>' +
        '<circle cx="170" cy="79" r="15" fill="#325d94" opacity="0.9"/>' +
        '<text x="170" y="86" font-size="16" font-weight="800" fill="#fff" text-anchor="middle">?</text>' +
        '<line x1="34" y1="100" x2="194" y2="100" stroke="#24324d" stroke-width="2.5"/>' +
        '<text x="50" y="130" font-size="26" font-weight="800" fill="#b84a39" text-anchor="middle">5</text>' +
        '<circle cx="90" cy="121" r="15" fill="#325d94" opacity="0.9"/>' +
        '<text x="90" y="128" font-size="16" font-weight="800" fill="#fff" text-anchor="middle">?</text>' +
        '<text x="130" y="130" font-size="26" font-weight="800" fill="#24324d" text-anchor="middle">1</text>' +
        '<text x="170" y="130" font-size="26" font-weight="800" fill="#24324d" text-anchor="middle">2</text>' +
        '<rect x="230" y="16" width="100" height="54" rx="10" fill="#fef3dc" stroke="#c5892b" stroke-width="1.6"/>' +
        '<text x="280" y="38" font-size="13" font-weight="800" fill="#8c5914" text-anchor="middle">钥匙 A：2</text>' +
        '<text x="280" y="57" font-size="12" fill="#6b5026" text-anchor="middle">6×2 尾数是 2</text>' +
        '<rect x="230" y="84" width="100" height="54" rx="10" fill="#fef3dc" stroke="#c5892b" stroke-width="1.6"/>' +
        '<text x="280" y="106" font-size="13" font-weight="800" fill="#8c5914" text-anchor="middle">钥匙 B：7</text>' +
        '<text x="280" y="125" font-size="12" fill="#6b5026" text-anchor="middle">6×7 尾数是 2</text>' +
        '</svg>'
      );
    }
    return '';
  }

  function cleanNum(v) {
    return String(v == null ? '' : v).trim().replace(/[０-９]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 65248);
    });
  }

  function renderAll() {
    var listEl = document.getElementById('q-list');
    listEl.innerHTML = '';

    QUESTIONS.forEach(function (q) {
      var card = document.createElement('section');
      card.className = 'q-card' + (state.solved[q.id] ? ' is-solved' : '');
      card.id = 'card-' + q.id;

      var tagCls = 'q-tag' + (q.tagType === 'no-fig' ? ' no-fig' : q.tagType === 'review' ? ' review' : '');
      var statusText = state.solved[q.id]
        ? '✅ 已通关'
        : (state.attempts[q.id] ? '已尝试 ' + state.attempts[q.id] + ' 次' : '待作答');
      var statusCls = 'q-status' + (state.solved[q.id] ? ' ok' : (state.attempts[q.id] ? ' try' : ''));

      var html = '';
      html += '<div class="q-head">';
      html += '  <div class="q-num-wrap"><span class="q-num">第 ' + q.num + ' 题</span><span class="' + tagCls + '">' + q.tag + '</span></div>';
      html += '  <span class="' + statusCls + '" id="status-' + q.id + '">' + statusText + '</span>';
      html += '</div>';
      html += '<p class="q-stem">' + q.stem + '</p>';

      if (q.visual) {
        html += '<div class="visual-box">' + getSvg(q.visual);
        if (q.caption) html += '<div class="visual-caption">' + q.caption + '</div>';
        html += '</div>';
      }

      html += '<div class="q-body" id="body-' + q.id + '">' + renderQuestionBody(q) + '</div>';
      html += '<div class="q-actions">';
      html += '  <button type="button" class="btn-check" data-check="' + q.id + '">核对答案</button>';
      html += '  <button type="button" class="btn-reset" data-reset="' + q.id + '">重置本题</button>';
      html += '</div>';
      html += '<div class="feedback" id="fb-' + q.id + '" role="status" aria-live="polite"></div>';

      card.innerHTML = html;
      listEl.appendChild(card);

      bindQuestionEvents(q, card);
    });

    renderProgress();
  }

  function renderChoiceBlock(qid, part, savedVal, singleCol) {
    var keys = ['A', 'B', 'C', 'D'];
    var h = '<div class="sub-part">';
    h += '<div class="sub-label">' + part.label + '</div>';
    h += '<div class="opt-group' + (singleCol ? ' single-col' : '') + '">';
    part.options.forEach(function (opt, idx) {
      var sel = savedVal === opt.value ? ' selected' : '';
      h += '<button type="button" class="opt-btn' + sel + '" data-qid="' + qid + '" data-key="' + part.key + '" data-val="' + opt.value + '">';
      h += '<span class="opt-key">' + keys[idx] + '</span><span>' + opt.text + '</span>';
      h += '</button>';
    });
    h += '</div></div>';
    return h;
  }

  function renderFillBlock(qid, fields, draftObj) {
    var h = '<div class="sub-part"><div class="fill-row">';
    fields.forEach(function (f) {
      var val = (draftObj && draftObj[f.key]) || '';
      var cls = 'num-input' + (f.width === 'wide' ? ' wide' : '');
      h += '<label style="display:inline-flex;align-items:center;gap:6px;margin-right:10px;margin-bottom:4px;">';
      h += '<span>' + f.label + '</span>';
      h += '<input class="' + cls + '" type="text" inputmode="numeric" autocomplete="off" data-qid="' + qid + '" data-fkey="' + f.key + '" value="' + escapeAttr(val) + '" />';
      h += '</label>';
    });
    h += '</div></div>';
    return h;
  }

  function renderTileBoard(q, draftObj) {
    var seq = (draftObj && Array.isArray(draftObj.seq)) ? draftObj.seq : ['', '', '', ''];
    var usedIdx = (draftObj && Array.isArray(draftObj.usedIdx)) ? draftObj.usedIdx : [];
    var labels = ['百位', '十位', '个位', '乘数'];
    var h = '<div class="tile-stage" id="tile-stage-' + q.id + '">';
    h += '<div class="sub-label" style="text-align:center;margin-bottom:10px;">点按黄铜牌放入空槽（点击已放好的槽位可退回）</div>';
    h += '<div class="tile-pool">';
    q.digits.forEach(function (d, idx) {
      var used = usedIdx.indexOf(idx) !== -1 ? ' used' : '';
      h += '<button type="button" class="brass-tile' + used + '" data-tile-idx="' + idx + '" data-tile-val="' + d + '">' + d + '</button>';
    });
    h += '</div>';
    h += '<div class="slot-board">';
    for (var i = 0; i < 4; i++) {
      if (i === 3) h += '<span class="slot-op">×</span>';
      var filled = seq[i] !== '' ? ' filled' : '';
      h += '<button type="button" class="tile-slot' + filled + '" data-slot-idx="' + i + '">' + (seq[i] || '') + '<small>' + labels[i] + '</small></button>';
    }
    h += '</div>';
    h += '<div class="tile-live" id="tile-live-' + q.id + '">' + formatTileLive(seq) + '</div>';
    h += '<div class="tile-history" id="tile-hist-' + q.id + '">' + formatTileHistory() + '</div>';
    h += '</div>';
    return h;
  }

  function formatTileLive(seq) {
    if (seq.every(function (x) { return x !== ''; })) {
      var n3 = Number(seq[0] + seq[1] + seq[2]);
      var n1 = Number(seq[3]);
      return '当前摆法：<strong>' + n3 + ' × ' + n1 + ' ＝ ' + (n3 * n1) + '</strong>（觉得已是最小积就点下方「核对答案」）';
    }
    return '已放入 ' + seq.filter(function (x) { return x !== ''; }).length + ' / 4 张铜牌';
  }

  function formatTileHistory() {
    if (!state.tileHistory.length) return '';
    return state.tileHistory.slice(-5).map(function (item) {
      return '<span class="hist-chip">试过：' + item + '</span>';
    }).join('');
  }

  function renderQuestionBody(q) {
    var d = state.draft[q.id] || {};
    if (q.type === 'fill-multi') {
      return renderFillBlock(q.id, q.fields, d);
    }
    if (q.type === 'choice-pair') {
      return q.parts.map(function (p) {
        return renderChoiceBlock(q.id, p, d[p.key], false);
      }).join('');
    }
    if (q.type === 'choice-and-fill') {
      return renderChoiceBlock(q.id, q.choice, d[q.choice.key], true) + renderFillBlock(q.id, q.fields, d);
    }
    if (q.type === 'fill-and-choice') {
      return renderFillBlock(q.id, q.fields, d) + renderChoiceBlock(q.id, q.choice, d[q.choice.key], true);
    }
    if (q.type === 'tile-min') {
      return renderTileBoard(q, d);
    }
    return '';
  }

  function bindQuestionEvents(q, card) {
    // Q2 数位高亮按钮
    var hlBtn = card.querySelector('#btn-q2-hl');
    if (hlBtn) {
      hlBtn.addEventListener('click', function () {
        var active = hlBtn.classList.toggle('active');
        var gs = card.querySelectorAll('.q2-hl');
        for (var i = 0; i < gs.length; i++) {
          gs[i].style.display = active ? 'block' : 'none';
        }
        hlBtn.textContent = active ? '🔍 收起数位打包提示' : '🔍 点亮数位打包提示';
      });
    }

    // 单选按钮
    var optBtns = card.querySelectorAll('.opt-btn');
    for (var i = 0; i < optBtns.length; i++) {
      optBtns[i].addEventListener('click', function () {
        var key = this.getAttribute('data-key');
        var val = this.getAttribute('data-val');
        if (!state.draft[q.id]) state.draft[q.id] = {};
        state.draft[q.id][key] = val;
        saveState();
        var siblings = card.querySelectorAll('.opt-btn[data-key="' + key + '"]');
        for (var j = 0; j < siblings.length; j++) {
          siblings[j].classList.toggle('selected', siblings[j] === this);
        }
      });
    }

    // 填数输入框
    var inputs = card.querySelectorAll('.num-input');
    for (var k = 0; k < inputs.length; k++) {
      inputs[k].addEventListener('input', function () {
        var fkey = this.getAttribute('data-fkey');
        if (!state.draft[q.id]) state.draft[q.id] = {};
        state.draft[q.id][fkey] = cleanNum(this.value);
        saveState();
      });
    }

    // Q5 铜牌交互
    if (q.type === 'tile-min') {
      bindTileEvents(q, card);
    }

    // 核对与重置
    card.querySelector('[data-check="' + q.id + '"]').addEventListener('click', function () {
      checkQuestion(q, card);
    });
    card.querySelector('[data-reset="' + q.id + '"]').addEventListener('click', function () {
      resetQuestion(q, card);
    });
  }

  function bindTileEvents(q, card) {
    var stage = card.querySelector('#tile-stage-' + q.id);
    if (!stage) return;

    function getTileDraft() {
      if (!state.draft[q.id] || !Array.isArray(state.draft[q.id].seq)) {
        state.draft[q.id] = { seq: ['', '', '', ''], usedIdx: [null, null, null, null] };
      }
      if (!Array.isArray(state.draft[q.id].usedIdx) || state.draft[q.id].usedIdx.length !== 4) {
        state.draft[q.id].usedIdx = [null, null, null, null];
      }
      return state.draft[q.id];
    }

    function refreshTileStage() {
      var d = getTileDraft();
      var usedSet = d.usedIdx.filter(function (x) { return x !== null; });
      var poolBtns = stage.querySelectorAll('.brass-tile');
      for (var i = 0; i < poolBtns.length; i++) {
        var idx = Number(poolBtns[i].getAttribute('data-tile-idx'));
        poolBtns[i].classList.toggle('used', usedSet.indexOf(idx) !== -1);
      }
      var labels = ['百位', '十位', '个位', '乘数'];
      var slots = stage.querySelectorAll('.tile-slot');
      for (var s = 0; s < slots.length; s++) {
        slots[s].classList.toggle('filled', d.seq[s] !== '');
        slots[s].innerHTML = (d.seq[s] || '') + '<small>' + labels[s] + '</small>';
      }
      if (d.seq.every(function (x) { return x !== ''; })) {
        var n3 = Number(d.seq[0] + d.seq[1] + d.seq[2]);
        var n1 = Number(d.seq[3]);
        var rec = n3 + '×' + n1 + '=' + (n3 * n1);
        if (state.tileHistory.indexOf(rec) === -1) {
          state.tileHistory.push(rec);
        }
      }
      saveState();
      stage.querySelector('#tile-live-' + q.id).innerHTML = formatTileLive(d.seq);
      stage.querySelector('#tile-hist-' + q.id).innerHTML = formatTileHistory();
    }

    var poolBtns = stage.querySelectorAll('.brass-tile');
    for (var i = 0; i < poolBtns.length; i++) {
      poolBtns[i].addEventListener('click', function () {
        var d = getTileDraft();
        var emptySlot = d.seq.indexOf('');
        if (emptySlot === -1) return;
        d.seq[emptySlot] = this.getAttribute('data-tile-val');
        d.usedIdx[emptySlot] = Number(this.getAttribute('data-tile-idx'));
        refreshTileStage();
      });
    }

    var slots = stage.querySelectorAll('.tile-slot');
    for (var s = 0; s < slots.length; s++) {
      slots[s].addEventListener('click', function () {
        var slotIdx = Number(this.getAttribute('data-slot-idx'));
        var d = getTileDraft();
        if (d.seq[slotIdx] === '') return;
        d.seq[slotIdx] = '';
        d.usedIdx[slotIdx] = null;
        refreshTileStage();
      });
    }
  }

  function showFeedback(card, qid, cls, html) {
    var fb = card.querySelector('#fb-' + qid);
    fb.className = 'feedback show ' + cls;
    fb.innerHTML = html;
  }

  function checkQuestion(q, card) {
    var d = state.draft[q.id] || {};
    var empty = false;
    var ok = false;
    var hintMsg = '';

    if (q.type === 'fill-multi') {
      var vals = {};
      q.fields.forEach(function (f) {
        var v = cleanNum(d[f.key]);
        vals[f.key] = v;
        if (!v) empty = true;
      });
      if (!empty) {
        ok = q.fields.every(function (f) { return vals[f.key] === f.answer; });
        if (!ok) hintMsg = q.checkHint(vals);
      }
    } else if (q.type === 'choice-pair') {
      var cvals = {};
      q.parts.forEach(function (p) {
        cvals[p.key] = d[p.key] || '';
        if (!cvals[p.key]) empty = true;
      });
      if (!empty) {
        ok = q.parts.every(function (p) { return cvals[p.key] === p.answer; });
        if (!ok) hintMsg = q.checkHint(cvals);
      }
    } else if (q.type === 'choice-and-fill' || q.type === 'fill-and-choice') {
      var mvals = {};
      mvals[q.choice.key] = d[q.choice.key] || '';
      if (!mvals[q.choice.key]) empty = true;
      q.fields.forEach(function (f) {
        var v = cleanNum(d[f.key]);
        mvals[f.key] = v;
        if (!v) empty = true;
      });
      if (!empty) {
        var cOk = mvals[q.choice.key] === q.choice.answer;
        var fOk = q.fields.every(function (f) { return mvals[f.key] === f.answer; });
        ok = cOk && fOk;
        if (!ok) hintMsg = q.checkHint(mvals);
      }
    } else if (q.type === 'tile-min') {
      var seq = Array.isArray(d.seq) ? d.seq : ['', '', '', ''];
      if (seq.some(function (x) { return x === ''; })) {
        empty = true;
      } else {
        var prod = Number(seq[0] + seq[1] + seq[2]) * Number(seq[3]);
        ok = prod === q.targetProduct && seq.join('') === q.targetSeq.join('');
        if (!ok) hintMsg = q.checkHint(seq);
      }
    }

    // 空白提交不计错
    if (empty) {
      showFeedback(card, q.id, 'empty', '还有空位没填完呢，先把本题所有空位选好/填满，再点「核对答案」（空白不计错哦）。');
      return;
    }

    if (ok) {
      state.solved[q.id] = true;
      saveState();
      card.classList.add('is-solved');
      var st = card.querySelector('#status-' + q.id);
      st.textContent = '✅ 已通关';
      st.className = 'q-status ok';
      showFeedback(card, q.id, 'ok', '<strong>答对啦！</strong><div class="exp-box">' + q.explain + '</div>');
      recordPass(q.id, JSON.stringify(d));
    } else {
      state.attempts[q.id] = (state.attempts[q.id] || 0) + 1;
      saveState();
      recordMiss(q.id, JSON.stringify(d));
      var tries = state.attempts[q.id];
      var st2 = card.querySelector('#status-' + q.id);
      if (!state.solved[q.id]) {
        st2.textContent = '已尝试 ' + tries + ' 次';
        st2.className = 'q-status try';
      }
      if (tries === 1) {
        // 首错仅给一句话操作提示
        showFeedback(card, q.id, 'hint', '<strong>小提示：</strong>' + hintMsg);
      } else {
        // 两错展开完整讲解
        showFeedback(card, q.id, 'explain', '<strong>再理一遍思路：</strong>' + hintMsg + '<div class="exp-box"><strong>完整讲解：</strong>' + q.explain + '</div>');
      }
    }
    renderProgress();
  }

  function resetQuestion(q, card) {
    delete state.draft[q.id];
    delete state.attempts[q.id];
    delete state.solved[q.id];
    if (q.type === 'tile-min') {
      state.tileHistory = [];
    }
    saveState();
    card.classList.remove('is-solved');
    var st = card.querySelector('#status-' + q.id);
    st.textContent = '待作答';
    st.className = 'q-status';
    var fb = card.querySelector('#fb-' + q.id);
    fb.className = 'feedback';
    fb.innerHTML = '';
    var body = card.querySelector('#body-' + q.id);
    body.innerHTML = renderQuestionBody(q);
    bindQuestionEvents(q, card);
    renderProgress();
  }

  function renderProgress() {
    var solvedCount = QUESTIONS.filter(function (q) { return !!state.solved[q.id]; }).length;
    var total = QUESTIONS.length;
    var textEl = document.getElementById('progress-text');
    if (textEl) textEl.textContent = '已通关 ' + solvedCount + ' / ' + total + ' 题';

    var dotsEl = document.getElementById('progress-dots');
    if (dotsEl) {
      dotsEl.innerHTML = QUESTIONS.map(function (q) {
        var cls = 'dot' + (state.solved[q.id] ? ' done' : (state.attempts[q.id] ? ' wrong' : ''));
        return '<button type="button" class="' + cls + '" data-jump="card-' + q.id + '" title="跳到第 ' + q.num + ' 题">' + q.num + '</button>';
      }).join('');
      var btns = dotsEl.querySelectorAll('.dot');
      for (var i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          var el = document.getElementById(this.getAttribute('data-jump'));
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    }

    var fInfo = document.getElementById('footer-info');
    if (fInfo) {
      if (solvedCount === total) {
        fInfo.innerHTML = '🎉 <strong>全部 8 道票根谜题通关！</strong>四只黄铜胶片匣稳稳守住啦。';
      } else {
        fInfo.innerHTML = '当前进度：已完成 <strong>' + solvedCount + ' / ' + total + '</strong> 题（进度自动保存，刷新不丢）。';
      }
    }
  }

  function report() { return window.KejianReport; }
  function recordPass(qid, recorded) {
    if (IS_OFFLINE) return;
    var r = report();
    if (r && typeof r.pass === 'function') r.pass(qid, recorded);
  }
  function recordMiss(qid, recorded) {
    if (IS_OFFLINE) return;
    var r = report();
    if (r && typeof r.miss === 'function') r.miss(qid, recorded);
  }

  function openSummaryModal() {
    var mask = document.getElementById('summary-modal');
    if (!mask) return;
    var solvedCount = QUESTIONS.filter(function (q) { return !!state.solved[q.id]; }).length;
    var firstTry = QUESTIONS.filter(function (q) { return state.solved[q.id] && !state.attempts[q.id]; }).length;
    var undone = QUESTIONS.filter(function (q) { return !state.solved[q.id]; }).map(function (q) { return '第' + q.num + '题'; });
    var box = document.getElementById('summary-body');
    box.innerHTML =
      '<div><strong>本次完成：</strong>' + solvedCount + ' / ' + QUESTIONS.length + ' 题</div>' +
      '<div><strong>一次答对：</strong>' + firstTry + ' 题</div>' +
      '<div><strong>待攻克题目：</strong>' + (undone.length ? undone.join('、') : '全部搞定，一题不落！') + '</div>';
    mask.classList.add('open');
  }

  function escapeAttr(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  document.addEventListener('DOMContentLoaded', function () {
    // 站内导航与 KejianReport 成绩单挂钩（仅线上版生效）
    if (!IS_OFFLINE) {
      if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
        window.SiteNav.mount({
          title: '晕墨票根配套练习',
          pageId: PAGE_ID,
          reportId: PAGE_ID,
          report: true,
          total: QUESTIONS.length,
          progress: function () {
            var done = QUESTIONS.filter(function (q) { return !!state.solved[q.id]; }).length;
            return done + '/' + QUESTIONS.length;
          },
          dir: '../index.html'
        });
      }
      var KR = report();
      if (KR && typeof KR.mount === 'function') {
        var reportQs = QUESTIONS.map(function (q) {
          return { id: q.id, brief: q.stem.slice(0, 48), tag: q.tag };
        });
        KR.mount({
          id: PAGE_ID,
          name: '旧电影院的晕墨票根配套练习',
          questions: reportQs,
          noButton: true
        });
      }
    }

    renderAll();

    var btnSum = document.getElementById('btn-summary');
    if (btnSum) btnSum.addEventListener('click', function () { if (!IS_OFFLINE && report() && typeof report().submit === 'function') { report().submit(); } else { openSummaryModal(); } });

    var btnClose = document.getElementById('btn-close-modal');
    if (btnClose) {
      btnClose.addEventListener('click', function () {
        document.getElementById('summary-modal').classList.remove('open');
      });
    }
    var mask = document.getElementById('summary-modal');
    if (mask) {
      mask.addEventListener('click', function (e) {
        if (e.target === mask) mask.classList.remove('open');
      });
    }
  });
})();
