/* 全站顶栏：目录、主页、关卡、进度。故事页支持已读回执（含跳往配套练习自动打卡）、点段防串行高亮与系统语音伴读；练习页支持交作业提醒。 */
(function (global) {
  var styled = false;
  var navScript = document.currentScript;
  if (!navScript) {
    var scripts = document.querySelectorAll('script[src]');
    for (var s = 0; s < scripts.length; s++) {
      if (/\/nav\.js(?:[?#]|$)/.test(scripts[s].src)) navScript = scripts[s];
    }
  }
  var reportURL = navScript && navScript.src ? new URL('report.js', navScript.src).href : '';
  var reportLoading = null;
  var READ_PREFIX = 'kejian-story-read-v1:';
  var HOME_KEY = 'kejian-home-submits-v1';

  function ensureReport() {
    if (global.KejianReport && global.KejianReport.submitStoryRead) return Promise.resolve(global.KejianReport);
    if (reportLoading) return reportLoading;
    reportLoading = new Promise(function (resolve, reject) {
      if (!reportURL) { reject(new Error('report.js path unavailable')); return; }
      var script = document.createElement('script');
      script.src = reportURL;
      script.onload = function () {
        if (global.KejianReport && global.KejianReport.submitStoryRead) resolve(global.KejianReport);
        else reject(new Error('Reading upload unavailable'));
      };
      script.onerror = function () { reject(new Error('report.js failed to load')); };
      document.head.appendChild(script);
    });
    return reportLoading;
  }

  function pageIdFromPath() {
    var parts = location.pathname.replace(/\/index\.html?$/i, '/').split('/').filter(Boolean);
    return parts.pop() || 'index';
  }

  function readRecord(pageId) {
    try { return JSON.parse(localStorage.getItem(READ_PREFIX + pageId) || 'null'); }
    catch (e) { return null; }
  }

  function saveReading(record, uploadUpdate) {
    var saved = false;
    try {
      var previous = readRecord(record.pageId);
      if (!uploadUpdate || (previous && previous.submissionId === record.submissionId)) {
        localStorage.setItem(READ_PREFIX + record.pageId, JSON.stringify(record));
      }
      saved = true;
    } catch (e) {}
    try {
      var records = JSON.parse(localStorage.getItem(HOME_KEY) || '{}');
      if (!records || typeof records !== 'object' || Array.isArray(records)) records = {};
      // 上传回调不能覆盖随后提交的练习成绩单。
      if (!uploadUpdate || (records[record.pageId] && records[record.pageId].submissionId === record.submissionId)) {
        records[record.pageId] = record;
        localStorage.setItem(HOME_KEY, JSON.stringify(records));
      }
    } catch (e) {}
    return saved;
  }

  function ensureStyle() {
    if (styled) return;
    styled = true;
    var css = ''
      + 'body.has-site-nav{padding-top:var(--sn-h,calc(46px + env(safe-area-inset-top,0px)))}'
      + 'body.has-site-nav :where(h1,h2,.chap,.gate){scroll-margin-top:calc(var(--sn-h,46px) + 12px)}'
      + '.site-nav{position:fixed;top:0;left:0;right:0;z-index:60;background:#fff8e7;'
      + 'font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC","Source Han Sans SC",sans-serif}'
      + '.sn-row{display:flex;gap:6px;align-items:center;flex-wrap:nowrap;overflow-x:auto;'
      + 'padding:calc(4px + env(safe-area-inset-top,0px)) max(8px,env(safe-area-inset-right,0px)) 6px max(8px,env(safe-area-inset-left,0px));box-shadow:0 2px 0 #f1c26b;'
      + 'font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC","Source Han Sans SC",sans-serif}'
      + '.sn-btn{border:none;background:#ffd166;border-radius:12px;font-size:16px;min-height:36px;padding:0 10px;font-weight:bold;color:#5a3d00;box-shadow:0 2px 0 #e0a800;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;white-space:nowrap;cursor:pointer}'
      + '.sn-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #e0a800}'
      + '.sn-speak-btn.sn-speaking{background:#16805d;color:#fff;box-shadow:0 2px 0 #0f5a41}'
      + '.sn-title{font-weight:bold;font-size:16px;color:#e8590c;white-space:nowrap;flex:0 0 auto}'
      + '.sn-prog{margin-left:auto;font-weight:bold;color:#8a6d3b;font-size:15px;white-space:nowrap;flex:0 0 auto}'
      + '.sn-track{height:6px;width:100%;background:#ead8b2;overflow:hidden}'
      + '.sn-fill{height:100%;width:0;background:#16805d}'
      + '.sn-reading{display:block;text-align:center;margin:24px auto;padding:16px;max-width:560px}'
      + '.sn-read-btn{display:block;width:100%;min-height:64px;border:0;border-radius:18px;padding:14px 24px;background:#16805d;color:#fff;font: bold 26px/1.4 sans-serif;cursor:pointer;touch-action:manipulation}'
      + '.sn-read-btn:disabled{background:#d9e2dc;color:#46564c;cursor:default}'
      + '.sn-read-btn.sn-read-done{background:#d6f2e4;color:#146443}'
      + '.sn-read-hint{font-size:16px;line-height:1.6;color:#625742;margin:12px 0 0}'
      + 'body.has-site-nav :where(.story-card,.chapter,article) > p{border-radius:10px;transition:background-color .16s ease,box-shadow .16s ease}'
      + 'p.sn-focus-para{background:rgba(255,224,138,.36);box-shadow:-4px 0 0 #e8590c,0 0 0 5px rgba(255,224,138,.24)}'
      + 'p.sn-reading-para{background:rgba(183,240,216,.46);box-shadow:-4px 0 0 #16805d,0 0 0 5px rgba(183,240,216,.28)}'
      + '.sn-sheet{position:fixed;left:0;right:0;bottom:0;top:var(--sn-h,46px);z-index:59;background:rgba(40,24,0,.35)}'
      + '.sn-panel{background:#fff;margin:10px;border-radius:18px;padding:12px;max-height:70vh;overflow:auto;box-shadow:0 8px 24px rgba(0,0,0,.15)}'
      + '.sn-panel b{display:block;color:#c2410c;font-size:22px;margin-bottom:8px}'
      + '.sn-panel button{display:block;width:100%;text-align:left;border:none;background:#fff8e7;border-radius:12px;min-height:48px;margin:6px 0;padding:8px 12px;font-size:20px;font-weight:bold;color:#333}'
      + '@media(max-width:700px){.sn-title{display:none}.sn-btn{font-size:14px;min-height:32px;padding:0 8px;border-radius:10px}.sn-prog{font-size:13px}}'
      + '.sn-leave{position:fixed;inset:0;z-index:80;background:rgba(40,24,0,.45);display:flex;align-items:center;justify-content:center;'
      + 'padding:max(16px,env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) max(16px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));box-sizing:border-box;'
      + 'font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC","Source Han Sans SC",sans-serif}'
      + '.sn-leave-card{background:#fff8e7;border-radius:18px;padding:22px 18px 16px;max-width:420px;width:100%;box-shadow:0 8px 24px rgba(0,0,0,.18);box-sizing:border-box}'
      + '.sn-leave-card p{font-size:20px;line-height:1.65;color:#333;margin:0 0 16px;font-weight:bold}'
      + '.sn-leave-actions{display:flex;flex-direction:column;gap:10px}'
      + '.sn-leave-go{display:block;width:100%;min-height:56px;border:none;border-radius:14px;padding:12px 16px;background:#16805d;color:#fff;font-size:20px;font-weight:bold;box-shadow:0 3px 0 #0f5a41;cursor:pointer;touch-action:manipulation}'
      + '.sn-leave-go:active{transform:translateY(2px);box-shadow:0 1px 0 #0f5a41}'
      + '.sn-leave-skip{display:block;width:100%;min-height:52px;border:none;border-radius:14px;padding:12px 16px;background:#ffd166;color:#5a3d00;font-size:18px;font-weight:bold;box-shadow:0 3px 0 #e0a800;cursor:pointer;touch-action:manipulation}'
      + '.sn-leave-skip:active{transform:translateY(2px);box-shadow:0 1px 0 #e0a800}'
      + '.sn-leave-pulse{outline:4px solid #16805d;outline-offset:4px;animation:sn-leave-pulse .7s ease 0s 3}'
      + '@keyframes sn-leave-pulse{0%,100%{box-shadow:0 0 0 0 rgba(22,128,93,.35)}50%{box-shadow:0 0 0 8px rgba(22,128,93,0)}}';
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }

  function headings() {
    var hs = Array.prototype.slice.call(document.querySelectorAll('h2.chap'));
    if (!hs.length) hs = Array.prototype.slice.call(document.querySelectorAll('h2'));
    if (!hs.length) hs = Array.prototype.slice.call(document.querySelectorAll('.chapter'));
    return hs.filter(function (h) { return h.closest && !h.closest('#snSheet, #siteNav, #krOverlay, #kejian-report'); });
  }

  function scrollTop() {
    return document.documentElement.scrollTop || document.body.scrollTop || window.scrollY || 0;
  }

  function chapterIndex(hs) {
    var idx = -1;
    hs.forEach(function (h, i) {
      if (h.getBoundingClientRect().top <= 100) idx = i;
    });
    return idx;
  }

  function chapterLabel(hs, idx) {
    if (!hs.length) return '阅读中';
    return '第 ' + Math.max(1, idx + 1) + ' / ' + hs.length + ' 章';
  }

  function closeSheet() {
    var sheet = document.getElementById('snSheet');
    if (sheet) sheet.hidden = true;
  }

  function openChapters() {
    var sheet = document.getElementById('snSheet');
    var hs = headings();
    if (!hs.length) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    var html = '<div class="sn-panel"><b>选一章</b>';
    hs.forEach(function (h, i) {
      if (!h.id) h.id = 'sn-c-' + i;
      var name = (h.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 28);
      html += '<button type="button" data-go="' + h.id + '">' + (i + 1) + ' ' + name + '</button>';
    });
    sheet.innerHTML = html + '</div>';
    sheet.hidden = false;
    Array.prototype.forEach.call(sheet.querySelectorAll('button'), function (btn) {
      btn.onclick = function () {
        var el = document.getElementById(btn.getAttribute('data-go'));
        closeSheet();
        if (el) { try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { el.scrollIntoView(); } }
      };
    });
  }

  function isPracticeHref(href) {
    return /(?:^|\/)[a-z0-9-]+-lianxi(?:\/|$|[?#]|index\.html)/i.test(String(href || ''));
  }

  function mount(opts) {
    opts = opts || {};
    if (document.getElementById('siteNav')) return;
    var openedAt = new Date();
    var hs = headings();
    var reading = opts.reading === true || (opts.reading !== false && !opts.report && hs.length > 0);
    var pageId = opts.pageId || pageIdFromPath();
    var completed = reading && readRecord(pageId);
    completed = completed && completed.kind === 'story-read' && completed.summary && completed.summary.read === true;
    var maxScrollPct = 0;
    var chaptersReached = 0;
    var readButton, readHint;
    var canSpeak = reading && !!(global.speechSynthesis && typeof global.SpeechSynthesisUtterance === 'function');
    ensureStyle();
    document.body.classList.add('has-site-nav');
    var bar = document.createElement('header');
    bar.id = 'siteNav';
    bar.className = 'site-nav';
    var speakBtnHTML = canSpeak ? '<button type="button" class="sn-btn sn-speak-btn" id="snSpeak" aria-pressed="false" title="朗读故事正文">🔊 听故事</button>' : '';
    var work = opts.report ? '<button type="button" class="sn-btn" id="snWork">交作业</button>' : '';
    bar.innerHTML = '<div class="sn-row"><a class="sn-btn" id="snDir" href="' + (opts.dir || '../index.html') + '">🏠 回总目录</a>' +
      '<button type="button" class="sn-btn" id="snHome">本页开头</button>' +
      '<button type="button" class="sn-btn" id="snMap">关卡</button>' +
      speakBtnHTML +
      '<button type="button" class="sn-btn" id="snReload">🔄 刷新</button>' +
      '<div class="sn-title">' + (opts.title || '') + '</div>' +
      '<div class="sn-prog" id="snProg"></div>' + work + '</div>' +
      '<div class="sn-track" id="snTrack" role="progressbar" aria-label="本页已到达的阅读进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="sn-fill" id="snFill"></div></div>';
    var sheet = document.createElement('div');
    sheet.id = 'snSheet';
    sheet.hidden = true;
    document.body.insertBefore(sheet, document.body.firstChild);
    document.body.insertBefore(bar, document.body.firstChild);
    function syncBar() {
      document.documentElement.style.setProperty('--sn-h', bar.offsetHeight + 'px');
    }
    syncBar();
    window.addEventListener('resize', syncBar, { passive: true });
    var leaveOverlay = null;
    function storyCanMarkRead() {
      return (hs.length > 0 && chaptersReached === hs.length) || maxScrollPct >= 0.9;
    }
    function leaveReminderKind() {
      if (reading && !completed && storyCanMarkRead()) return 'story';
      if (opts.report && global.KejianReport && typeof global.KejianReport.needsHomeworkReminder === 'function'
        && global.KejianReport.needsHomeworkReminder(pageId)) return 'homework';
      return '';
    }
    function closeLeaveReminder() {
      if (!leaveOverlay) return;
      var parent = leaveOverlay.parentNode;
      if (parent && parent.removeChild) parent.removeChild(leaveOverlay);
      else if (leaveOverlay.remove) leaveOverlay.remove();
      leaveOverlay = null;
    }
    function focusActionButton(isStory) {
      var el = isStory
        ? (readButton || document.getElementById('snRead'))
        : (document.getElementById('snWork') || document.getElementById('submit-work') || document.getElementById('krGo'));
      if (!el) return;
      try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (err) {
        try { el.scrollIntoView(); } catch (err2) {}
      }
      el.classList.add('sn-leave-pulse');
      if (el.focus) { try { el.focus(); } catch (err3) {} }
      window.setTimeout(function () { el.classList.remove('sn-leave-pulse'); }, 2400);
    }
    function showLeaveReminder(kind, onLeave) {
      closeLeaveReminder();
      closeSheet();
      var isStory = kind === 'story';
      var overlay = document.createElement('div');
      overlay.id = 'snLeave';
      overlay.className = 'sn-leave';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', 'snLeaveMsg');
      var card = document.createElement('div');
      card.className = 'sn-leave-card';
      var msg = document.createElement('p');
      msg.id = 'snLeaveMsg';
      msg.textContent = isStory
        ? '你已经读到结尾了，先点下面的「读完了」，再离开吧。'
        : '题目都做完了，先点「交作业」，再离开吧。';
      var actions = document.createElement('div');
      actions.className = 'sn-leave-actions';
      var goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.id = 'snLeaveGo';
      goBtn.className = 'sn-leave-go';
      goBtn.textContent = isStory ? '去点读完了' : '去点交作业';
      var skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.id = 'snLeaveSkip';
      skipBtn.className = 'sn-leave-skip';
      skipBtn.textContent = '还是离开';
      goBtn.onclick = function () {
        closeLeaveReminder();
        focusActionButton(isStory);
      };
      skipBtn.onclick = function () {
        closeLeaveReminder();
        onLeave();
      };
      actions.appendChild(goBtn);
      actions.appendChild(skipBtn);
      card.appendChild(msg);
      card.appendChild(actions);
      overlay.appendChild(card);
      document.body.appendChild(overlay);
      leaveOverlay = overlay;
      if (goBtn.focus) { try { goBtn.focus(); } catch (err) {} }
    }
    function isModifiedClick(e) {
      return !!(e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || (e.button != null && e.button !== 0)));
    }
    function requestLeave(e, proceed) {
      if (isModifiedClick(e)) return;
      if (e && e.preventDefault) e.preventDefault();
      var kind = leaveReminderKind();
      if (!kind) { proceed(); return; }
      showLeaveReminder(kind, proceed);
    }
    document.getElementById('snHome').onclick = function () {
      closeSheet();
      if (opts.home) opts.home();
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    document.getElementById('snMap').onclick = function () {
      if (opts.map) { closeSheet(); opts.map(); return; }
      var opened = document.getElementById('snSheet');
      if (opened && !opened.hidden) closeSheet();
      else openChapters();
    };
    document.getElementById('snDir').onclick = function (e) {
      requestLeave(e, function () { location.href = opts.dir || '../index.html'; });
    };
    document.getElementById('snReload').onclick = function (e) {
      requestLeave(e, function () {
        var u = new URL(location.href);
        u.searchParams.set('r', String(Date.now()));
        location.replace(u.toString());
      });
    };
    if (opts.report) {
      document.getElementById('snWork').onclick = function () {
        if (global.KejianReport && global.KejianReport.submit) global.KejianReport.submit();
      };
    }
    sheet.onclick = function (e) { if (e.target === sheet) closeSheet(); };

    var focusedPara = null;
    var speakingActive = false;
    var readingPara = null;

    function clearReadingPara() {
      if (readingPara && readingPara.classList) readingPara.classList.remove('sn-reading-para');
      readingPara = null;
    }

    function stopSpeaking() {
      speakingActive = false;
      clearReadingPara();
      if (canSpeak) {
        try { global.speechSynthesis.cancel(); } catch (e) {}
        var sb = document.getElementById('snSpeak');
        if (sb) {
          sb.textContent = '🔊 听故事';
          sb.classList.remove('sn-speaking');
          sb.setAttribute('aria-pressed', 'false');
        }
      }
    }

    if (canSpeak) {
      var speakBtn = document.getElementById('snSpeak');
      if (speakBtn) {
        speakBtn.onclick = function () {
          if (speakingActive) {
            stopSpeaking();
            return;
          }
          var nodes = Array.prototype.slice.call(
            document.querySelectorAll('main .story-card p, main .chapter p, main article p, article p, .chapter p')
          );
          var seen = [];
          var paras = nodes.filter(function (p) {
            if (!p || seen.indexOf(p) >= 0) return false;
            seen.push(p);
            if (p.closest && p.closest('.widget-box, .end-cta, .summary-grid, .sn-reading, .cover-card, details:not([open])')) return false;
            if (p.offsetParent === null) return false;
            return !!(p.textContent && p.textContent.replace(/\s+/g, '').length > 1);
          });
          if (!paras.length) return;
          var startIdx = 0;
          if (focusedPara && paras.indexOf(focusedPara) >= 0) {
            startIdx = paras.indexOf(focusedPara);
          } else {
            for (var i = 0; i < paras.length; i++) {
              if (paras[i].getBoundingClientRect && paras[i].getBoundingClientRect().top >= 48) {
                startIdx = i;
                break;
              }
            }
          }
          try { global.speechSynthesis.cancel(); } catch (e) {}
          speakingActive = true;
          speakBtn.textContent = '⏹ 停朗读';
          speakBtn.classList.add('sn-speaking');
          speakBtn.setAttribute('aria-pressed', 'true');

          function speakAt(idx) {
            if (!speakingActive || idx >= paras.length) {
              stopSpeaking();
              return;
            }
            var p = paras[idx];
            clearReadingPara();
            readingPara = p;
            if (p.classList) p.classList.add('sn-reading-para');
            if (p.getBoundingClientRect) {
              var r = p.getBoundingClientRect();
              var vh = window.innerHeight || document.documentElement.clientHeight || 700;
              if (r.top < 70 || r.bottom > vh - 40) {
                try { p.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
              }
            }
            var utter = new global.SpeechSynthesisUtterance((p.textContent || '').replace(/\s+/g, ' ').trim());
            utter.lang = 'zh-CN';
            utter.rate = 0.92;
            utter.onend = function () {
              if (!speakingActive) return;
              speakAt(idx + 1);
            };
            utter.onerror = function () {
              stopSpeaking();
            };
            try {
              global.speechSynthesis.speak(utter);
            } catch (err) {
              stopSpeaking();
            }
          }
          speakAt(startIdx);
        };
      }
      window.addEventListener('pagehide', stopSpeaking);
    }

    if (reading) {
      var footer = document.createElement('div');
      footer.className = 'sn-reading';
      footer.innerHTML = '<button type="button" class="sn-read-btn" id="snRead" disabled aria-describedby="snReadHint">读完了</button>' +
        '<p class="sn-read-hint" id="snReadHint" role="status">先翻到故事结尾，再点读完了（轻点正文段落可高亮防串行）</p>';
      var main = document.querySelector('main');
      var cta = main && main.querySelector ? (main.querySelector('.end-cta') || main.querySelector('a.cta-link')) : null;
      var lastChapter = hs.length && hs[hs.length - 1];
      var article = lastChapter && lastChapter.closest('article, section, .chapter');
      if (cta && cta.parentNode && cta.parentNode.insertBefore) cta.parentNode.insertBefore(footer, cta);
      else if (main) main.appendChild(footer);
      else if (article && article.parentNode && article.parentNode.insertBefore) article.parentNode.insertBefore(footer, article.nextSibling);
      else document.body.appendChild(footer);
      readButton = document.getElementById('snRead');
      readHint = document.getElementById('snReadHint');
      if (completed) readHint.textContent = '这篇故事已经读完了';
      function restoreReading() {
        var record = readRecord(pageId);
        completed = !!(record && record.summary && record.summary.read === true);
        if (completed) {
          maxScrollPct = Math.max(maxScrollPct, Number(record.summary.maxScrollPct) || 1);
          chaptersReached = Math.max(chaptersReached, Number(record.summary.chaptersReached) || hs.length);
          readHint.textContent = '这篇故事已经读完了';
        }
        paint();
      }
      window.addEventListener('kejian-progress-synced', function (event) {
        if (event.detail && event.detail.pageId === pageId) restoreReading();
      });
      function syncReading() {
        ensureReport().then(function (report) { return report.syncFromCloud({ pageId: pageId }); })
          .then(restoreReading).catch(function () {});
      }
      syncReading();
      window.addEventListener('pageshow', syncReading);

      function recordStoryReadNow() {
        paint();
        if (completed || !storyCanMarkRead()) return false;
        var now = new Date();
        var payload = {
          kind: 'story-read', pageId: pageId, pageName: opts.title || pageId, when: now.toISOString(),
          summary: { read: true, chaptersReached: chaptersReached, chaptersTotal: hs.length, maxScrollPct: maxScrollPct },
          openedAt: openedAt.toISOString(), durationSec: Math.floor((now - openedAt) / 1000)
        };
        var record = Object.assign({}, payload, {
          uploaded: false, submissionId: Date.now().toString(36) + Math.random().toString(36).slice(2)
        });
        var saved = saveReading(record, false);
        completed = true;
        paint();
        readHint.textContent = (saved ? '本机已记住。' : '本机未能保存。') + '正在发送阅读反馈…';
        function onUploaded(ok) {
          record.uploaded = !!ok;
          saveReading(record, true);
          readHint.textContent = (saved ? '本机已记住。' : '本机未能保存。') +
            (ok ? '阅读反馈请求已发出。' : '阅读反馈暂未发出。');
        }
        ensureReport().then(function (report) { report.submitStoryRead(payload, onUploaded); }).catch(function () { onUploaded(false); });
        return true;
      }

      readButton.onclick = function () {
        if (readButton.disabled || completed) return;
        recordStoryReadNow();
      };

      // 1) 已读到故事结尾后直接点「去挑战配套练习」链接时自动补记已读回执，避免漏打卡
      // 2) 轻点故事正文段落可切换防串行点读高亮
      document.addEventListener('click', function (e) {
        var target = e && e.target;
        if (!target || !target.closest) return;
        var link = target.closest('a[href]');
        if (link) {
          if (!isModifiedClick(e) && isPracticeHref(link.getAttribute('href')) && !completed && storyCanMarkRead()) {
            stopSpeaking();
            recordStoryReadNow();
          }
          return;
        }
        if (target.closest('button, input, select, textarea, summary, label, figcaption, .widget-box, .end-cta, .summary-grid, .sn-reading, .site-nav, .book-bar, .cover-card')) {
          return;
        }
        if (global.getSelection && String(global.getSelection() || '').length > 0) return;
        var para = target.closest('p');
        if (!para || !para.closest || !para.closest('.story-card, .chapter, article')) return;
        if (focusedPara === para) {
          para.classList.remove('sn-focus-para');
          focusedPara = null;
        } else {
          if (focusedPara && focusedPara.classList) focusedPara.classList.remove('sn-focus-para');
          para.classList.add('sn-focus-para');
          focusedPara = para;
        }
      });
    }
    function paint() {
      var el = document.getElementById('snProg');
      if (!el) return;
      var root = document.documentElement;
      var scrollHeight = Math.max(root.scrollHeight, document.body.scrollHeight);
      var clientHeight = root.clientHeight || window.innerHeight || document.body.clientHeight;
      var maxScroll = scrollHeight - clientHeight;
      var pct = maxScroll > 0 ? scrollTop() / maxScroll : 0;
      maxScrollPct = Math.max(maxScrollPct, Math.min(1, Math.max(0, pct)));
      var idx = chapterIndex(hs);
      chaptersReached = Math.max(chaptersReached, idx + 1);
      el.textContent = opts.progress ? opts.progress() : chapterLabel(hs, idx);
      document.getElementById('snFill').style.width = (maxScrollPct * 100) + '%';
      document.getElementById('snTrack').setAttribute('aria-valuenow', Math.round(maxScrollPct * 100));
      if (readButton) {
        var canRead = (hs.length > 0 && chaptersReached === hs.length) || maxScrollPct >= 0.9;
        readButton.disabled = !!completed || !canRead;
        readButton.textContent = completed ? '已读完' : '读完了';
        readButton.classList.toggle('sn-read-done', !!completed);
        readButton.title = completed ? '这篇故事已经读完了' : canRead ? '点一下，记下已读完' : '先翻到故事结尾，再点读完了';
        if (!completed) readHint.textContent = canRead ? '读完故事后，点一下记下来（直接去配套练习也会自动记为已读）' : '先翻到故事结尾，再点读完了';
      }
    }
    window.addEventListener('scroll', paint, { passive: true });
    window.addEventListener('touchmove', paint, { passive: true });
    window.addEventListener('resize', paint, { passive: true });
    window.addEventListener('load', function () { syncBar(); paint(); }, { passive: true });
    paint();
  }

  global.SiteNav = { mount: mount };
})(window);
