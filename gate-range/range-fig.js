(function (global) {
  "use strict";
  var FONT = "Noto Sans CJK SC, Noto Sans CJK, Microsoft YaHei, sans-serif";
  var INK = "#1c2b28";
  var BG = "#fff6ea";

  function svgEl(name, attrs) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs || {}).forEach(function (k) {
      if (attrs[k] != null) e.setAttribute(k, String(attrs[k]));
    });
    return e;
  }
  function svgText(x, y, s, extra) {
    var t = svgEl("text", Object.assign({
      x: x, y: y, "font-family": FONT, "font-size": "16", fill: INK
    }, extra || {}));
    t.textContent = s;
    return t;
  }
  function clearSvg(svg) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function numberFrom(digits) {
    var n = 0;
    var i;
    for (i = 0; i < digits.length; i++) n = n * 10 + (digits[i] || 0);
    return n;
  }
  function rangeOf(digits, factor) {
    var minD = digits.map(function (d) { return d == null ? 0 : d; });
    var maxD = digits.map(function (d) { return d == null ? 9 : d; });
    var minN = numberFrom(minD);
    var maxN = numberFrom(maxD);
    return { minN: minN, maxN: maxN, minP: minN * factor, maxP: maxN * factor };
  }
  function digitWord(n) {
    var len = String(Math.abs(n)).length;
    var names = ["", "一", "两", "三", "四", "五", "六"];
    return (names[len] || String(len)) + "位数";
  }
  function placeName(len, i) {
    var names = len >= 3 ? ["百位", "十位", "个位"] : ["十位", "个位"];
    return names[i] || ("第" + (i + 1) + "位");
  }
  function xOf(v, min, max, x0, x1) {
    var t = (v - min) / (max - min);
    if (t < 0) t = 0;
    if (t > 1) t = 1;
    return x0 + (x1 - x0) * t;
  }
  function anchor(x) {
    if (x < 64) return "start";
    if (x > 326) return "end";
    return "middle";
  }
  function cmpWord(v, gate) {
    if (v < gate) return "比门线小";
    if (v > gate) return "比门线大";
    return "刚好在门线上";
  }

  function blankTalk(c, mode, dials) {
    var full = rangeOf(c.digits, c.factor);
    var curN = numberFrom(dials);
    var curP = curN * c.factor;
    var band = "空框从 0 填到 9，积从 " + full.minP + " 到 " + full.maxP + "。";
    var now = "现在拨到 " + curN + "×" + c.factor + "＝" + curP + "。";
    if (mode === "exact") {
      return "精算。" + now + cmpWord(curP, c.gate) + "。问准数、找零或刚好装满，用这个数。整段仍是 " + full.minP + " 到 " + full.maxP + "。";
    }
    var lock;
    if (full.maxP < c.gate) {
      lock = "最大的 " + full.maxP + " 仍小于 " + c.gate + "，整段都不过线。要证明都不过，看最大的一头。只看最小，方向就反了。";
    } else if (full.minP > c.gate) {
      lock = "最小的 " + full.minP + " 已经大于 " + c.gate + "，整段都过线。要证明都过，看最小的一头。只看最大，方向就反了。";
    } else if (full.minP === c.gate && full.maxP === c.gate) {
      lock = "整段刚好压在门线上，估算分不出，要精算。";
    } else {
      lock = "最小的 " + full.minP + " 在门线一边，最大的 " + full.maxP + " 在另一边。整段跨过或压住门线，不能说都过，也不能说都不过。";
    }
    return "估算。" + band + lock + now;
  }

  function spanTalk(d) {
    var low = 100 * d;
    var high = 999 * d;
    var head = "一位数拨到 " + d + "。100×" + d + "＝" + low + "，" + digitWord(low) + "。999×" + d + "＝" + high + "，" + digitWord(high) + "。";
    var mid = high < 1000
      ? "这一档两头都没到 1000，都是三位数。"
      : (low < 1000
        ? "100×" + d + " 没到 1000，是三位数；999×" + d + " 到了 1000，是四位数。"
        : "两头都到了 1000，是四位数。");
    return head + mid + "一位数最大是 9：999×9＝8991，还在 10000 左边。到了 1000 是四位，没到是三位。";
  }

  function mount(root, spec) {
    if (!root) return;
    var cases = spec.cases || [];
    var svg = root.querySelector("svg");
    if (!svg) {
      svg = svgEl("svg", { viewBox: "0 0 390 300", width: "390", role: "img" });
      root.appendChild(svg);
    }
    svg.setAttribute("role", "img");
    var controls = root.querySelector("[data-controls]");
    if (!controls) {
      controls = document.createElement("div");
      controls.setAttribute("data-controls", "");
      root.appendChild(controls);
    }
    var status = root.querySelector("[data-status]");
    if (!status) {
      status = document.createElement("p");
      status.className = "widget-status";
      status.setAttribute("data-status", "");
      status.setAttribute("aria-live", "polite");
      root.appendChild(status);
    }
    if (!root.hasAttribute("tabindex")) root.setAttribute("tabindex", "0");

    var state = { caseIndex: 0, mode: "est", active: 0, dials: {} };

    function current() { return cases[state.caseIndex] || cases[0]; }
    function dialsOf(i) {
      if (!state.dials[i]) {
        var c = cases[i];
        if (c && c.type === "span") state.dials[i] = [c.start == null ? 1 : c.start];
        else if (c && c.type === "blank") {
          state.dials[i] = c.digits.map(function (d) { return d == null ? 0 : d; });
        } else state.dials[i] = [];
      }
      return state.dials[i];
    }
    function firstBlank(c) {
      var i;
      if (!c || c.type !== "blank") return 0;
      for (i = 0; i < c.digits.length; i++) if (c.digits[i] == null) return i;
      return 0;
    }
    function dialSpec(c) {
      if (!c || c.type === "fixed") return null;
      if (c.type === "span") return { min: 1, max: 9, value: dialsOf(state.caseIndex)[0] || 1, label: "一位数" };
      var d = dialsOf(state.caseIndex);
      var i = state.active;
      return {
        min: 0,
        max: 9,
        value: d[i] || 0,
        label: placeName(c.digits.length, i) + "空框"
      };
    }
    function setDial(v) {
      var c = current();
      var specD = dialSpec(c);
      if (!specD) return;
      v = clamp(v, specD.min, specD.max);
      var arr = dialsOf(state.caseIndex);
      if (c.type === "span") arr[0] = v;
      else arr[state.active] = v;
      paint();
    }

    function drawAxis(y, min, max, gates, x0, x1) {
      svg.appendChild(svgEl("rect", {
        x: 16, y: y - 28, width: 358, height: 70, rx: 10, fill: "#f3eadc"
      }));
      svg.appendChild(svgEl("rect", {
        x: x0, y: y, width: x1 - x0, height: 16, rx: 4, fill: "#e7d3b0", stroke: "#6b4423", "stroke-width": 2
      }));
      svg.appendChild(svgText(x0, y + 36, String(min), { "text-anchor": "start", "font-size": "14" }));
      svg.appendChild(svgText(x1, y + 36, String(max), { "text-anchor": "end", "font-size": "14" }));
      (gates || []).forEach(function (g) {
        var x = xOf(g.value, min, max, x0, x1);
        svg.appendChild(svgEl("rect", { x: x - 5, y: y - 36, width: 10, height: 58, fill: "#6b4423" }));
        svg.appendChild(svgEl("rect", { x: x - 16, y: y - 42, width: 32, height: 8, fill: "#c4483a" }));
        svg.appendChild(svgEl("line", {
          x1: x, y1: y - 34, x2: x, y2: y + 16, stroke: "#c4483a", "stroke-width": 3
        }));
        svg.appendChild(svgText(x, y - 48, g.label || String(g.value), {
          "text-anchor": anchor(x), "font-size": "14", fill: "#8d2a22", "font-weight": "700"
        }));
      });
    }
    function drawBand(y, min, max, a, b, fill) {
      var x0 = 36;
      var x1 = 354;
      var xa = xOf(a, min, max, x0, x1);
      var xb = xOf(b, min, max, x0, x1);
      if (xb < xa) { var t = xa; xa = xb; xb = t; }
      var w = Math.max(8, xb - xa);
      svg.appendChild(svgEl("rect", {
        x: xa, y: y + 2, width: w, height: 12, rx: 3, fill: fill, stroke: INK, "stroke-width": 1
      }));
    }
    function drawCrate(y, min, max, v, label, fill) {
      var x = xOf(v, min, max, 36, 354);
      var w = 64;
      var left = clamp(x - w / 2, 20, 370 - w);
      svg.appendChild(svgEl("rect", {
        x: left, y: y - 26, width: w, height: 24, rx: 4, fill: fill, stroke: INK, "stroke-width": 2
      }));
      svg.appendChild(svgText(left + w / 2, y - 9, label, {
        "text-anchor": "middle", "font-size": "13", fill: "#fff", "font-weight": "700"
      }));
    }
    function drawTrack(min, max, value, y) {
      svg.appendChild(svgEl("rect", {
        x: 28, y: y, width: 334, height: 28, rx: 14, fill: "#fff", stroke: "#174f40", "stroke-width": 2, "data-track": "1"
      }));
      var i;
      for (i = min; i <= max; i++) {
        var x = xOf(i, min, max, 40, 350);
        svg.appendChild(svgText(x, y + 19, String(i), {
          "text-anchor": "middle", "font-size": "12", fill: "#3d5348", "data-track": "1"
        }));
      }
      var tx = xOf(value, min, max, 40, 350);
      svg.appendChild(svgEl("circle", {
        cx: tx, cy: y + 14, r: 16, fill: "#174f40", stroke: "#fff", "stroke-width": 3, "data-track": "1"
      }));
    }

    function paint() {
      var c = current();
      var dials = dialsOf(state.caseIndex);
      var talk = "";
      var dial = dialSpec(c);
      clearSvg(svg);
      if (!c) {
        status.textContent = "";
        return;
      }
      if (c.type === "span") {
        var d = dials[0] || 1;
        var low = 100 * d;
        var high = 999 * d;
        talk = spanTalk(d);
        svg.setAttribute("viewBox", "0 0 390 320");
        svg.appendChild(svgEl("rect", { width: 390, height: 320, fill: BG }));
        svg.appendChild(svgText(195, 24, "三位数 × " + d, { "text-anchor": "middle", "font-size": "20", "font-weight": "700" }));
        svg.appendChild(svgText(36, 78, "过不过 1000", { "text-anchor": "start", "font-size": "14", fill: "#3d5348" }));
        drawAxis(108, 0, 2000, [{ value: 1000, label: "1000" }], 36, 354);
        drawCrate(108, 0, 2000, Math.min(low, 2000), String(low), "#3d8eae");
        if (high <= 2000) drawCrate(108, 0, 2000, high, String(high), "#e07a2f");
        else svg.appendChild(svgText(354, 78, high + " 超出上段", { "text-anchor": "end", "font-size": "14", fill: "#8d2a22" }));
        svg.appendChild(svgText(36, 176, "到不了一万", { "text-anchor": "start", "font-size": "14", fill: "#3d5348" }));
        drawAxis(204, 0, 10000, [{ value: 10000, label: "10000" }], 36, 354);
        drawCrate(204, 0, 10000, high, String(high), "#e07a2f");
        drawTrack(1, 9, d, 268);
      } else if (c.type === "blank") {
        svg.setAttribute("viewBox", "0 0 390 300");
        var full = rangeOf(c.digits, c.factor);
        var curN = numberFrom(dials);
        var curP = curN * c.factor;
        talk = blankTalk(c, state.mode, dials);
        svg.appendChild(svgEl("rect", { width: 390, height: 300, fill: BG }));
        svg.appendChild(svgText(195, 26, c.name || (template(c.digits) + "×" + c.factor), {
          "text-anchor": "middle", "font-size": "20", "font-weight": "700"
        }));
        var boxes = c.digits.length;
        var bw = 52;
        var gap = 10;
        var total = boxes * bw + (boxes - 1) * gap;
        var start = (390 - total) / 2;
        c.digits.forEach(function (dig, i) {
          var x = start + i * (bw + gap);
          var on = dig == null && i === state.active;
          var shown = dig == null ? String(dials[i] || 0) : String(dig);
          svg.appendChild(svgEl("rect", {
            x: x, y: 40, width: bw, height: 48, rx: 8,
            fill: on ? "#174f40" : "#fff",
            stroke: dig == null ? "#c4483a" : INK,
            "stroke-width": on ? 3 : 2,
            "stroke-dasharray": dig == null ? "5 3" : "0",
            "data-blank": String(i)
          }));
          svg.appendChild(svgText(x + bw / 2, 72, shown, {
            "text-anchor": "middle", "font-size": "22", "font-weight": "700",
            fill: on ? "#fff" : INK, "data-blank": String(i)
          }));
        });
        var fill = full.maxP < c.gate ? "#3d8eae" : (full.minP > c.gate ? "#e07a2f" : "#c48a45");
        drawAxis(168, c.scaleMin, c.scaleMax, [{ value: c.gate, label: c.gateLabel || String(c.gate) }], 36, 354);
        if (state.mode === "est") drawBand(168, c.scaleMin, c.scaleMax, full.minP, full.maxP, fill);
        drawCrate(168, c.scaleMin, c.scaleMax, curP, String(curP), state.mode === "exact" ? "#174f40" : fill);
        svg.appendChild(svgText(195, 236, state.mode === "est" ? "色条是整段积" : "深色箱是当前准数", {
          "text-anchor": "middle", "font-size": "14", fill: "#3d5348"
        }));
        drawTrack(0, 9, dials[state.active] || 0, 248);
      } else {
        svg.setAttribute("viewBox", "0 0 390 300");
        var show = state.mode === "exact" ? c.exactValue : c.estValue;
        var cap = state.mode === "exact" ? c.exactCaption : c.estCaption;
        talk = state.mode === "exact" ? c.exactTalk : c.estTalk;
        svg.appendChild(svgEl("rect", { width: 390, height: 300, fill: BG }));
        svg.appendChild(svgText(195, 28, c.name || "", { "text-anchor": "middle", "font-size": "20", "font-weight": "700" }));
        svg.appendChild(svgText(195, 78, cap || "", { "text-anchor": "middle", "font-size": "22", "font-weight": "700" }));
        var gates = c.gate == null ? [] : [{ value: c.gate, label: c.gateLabel || String(c.gate) }];
        var fill2 = "#174f40";
        if (c.gate != null) fill2 = show < c.gate ? "#3d8eae" : (show > c.gate ? "#e07a2f" : "#c48a45");
        drawAxis(168, c.scaleMin, c.scaleMax, gates, 36, 354);
        drawCrate(168, c.scaleMin, c.scaleMax, show, String(show), fill2);
        svg.appendChild(svgText(195, 236, state.mode === "est" ? "现在是估算" : "现在是精算", {
          "text-anchor": "middle", "font-size": "14", fill: "#3d5348"
        }));
      }
      status.textContent = talk || "";
      svg.setAttribute("aria-label", talk || "界线门");
      syncControls(dial);
    }

    function template(digits) {
      return digits.map(function (d) { return d == null ? "□" : String(d); }).join("");
    }

    function syncControls(dial) {
      controls.querySelectorAll("[data-case]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(Number(btn.getAttribute("data-case")) === state.caseIndex));
      });
      controls.querySelectorAll("[data-mode]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-mode") === state.mode));
      });
      controls.querySelectorAll("[data-blank-pick]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(Number(btn.getAttribute("data-blank-pick")) === state.active));
      });
      var range = controls.querySelector("[data-range]");
      var c = current();
      var showDial = !!(c && c.type !== "fixed");
      controls.querySelectorAll("[data-dial]").forEach(function (node) {
        node.hidden = !showDial;
      });
      var multi = controls.querySelector("[data-switch]");
      if (multi) multi.hidden = !(c && c.type === "blank" && c.digits.filter(function (d) { return d == null; }).length > 1);
      var modes = controls.querySelector("[data-modes]");
      if (modes) modes.hidden = !!(c && c.type === "span");
      if (range && dial) {
        range.min = String(dial.min);
        range.max = String(dial.max);
        range.value = String(dial.value);
        range.setAttribute("aria-label", dial.label + "，从 " + dial.min + " 到 " + dial.max);
      }
    }

    function buildControls() {
      var html = "";
      if (cases.length > 1) {
        html += '<div class="rowbtns">';
        cases.forEach(function (c, i) {
          html += '<button type="button" data-case="' + i + '">' + (c.name || ("第" + (i + 1) + "张")) + "</button>";
        });
        html += "</div>";
      }
      html += '<div class="rowbtns" data-modes>';
      html += '<button type="button" data-mode="est" aria-pressed="true">估算：看整段</button>';
      html += '<button type="button" data-mode="exact">精算：看准数</button>';
      html += "</div>";
      html += '<div class="rowbtns" data-switch>';
      html += '<button type="button" data-blank-pick="1">拨十位</button>';
      html += '<button type="button" data-blank-pick="2">拨个位</button>';
      html += "</div>";
      html += '<div class="rowbtns" data-dial>';
      html += '<button type="button" data-step="-1">减 1</button>';
      html += '<button type="button" data-step="1">加 1</button>';
      html += "</div>";
      html += '<label class="range-label" data-dial>拖动滑条<input type="range" data-range min="0" max="9" value="0" aria-label="空框"></label>';
      controls.innerHTML = html;
      controls.addEventListener("click", function (ev) {
        var btn = ev.target.closest ? ev.target.closest("button") : null;
        if (!btn || !controls.contains(btn)) return;
        if (btn.hasAttribute("data-case")) {
          state.caseIndex = Number(btn.getAttribute("data-case"));
          state.active = firstBlank(current());
          paint();
        } else if (btn.hasAttribute("data-mode")) {
          state.mode = btn.getAttribute("data-mode");
          paint();
        } else if (btn.hasAttribute("data-blank-pick")) {
          var c = current();
          var idx = Number(btn.getAttribute("data-blank-pick"));
          if (c && c.type === "blank" && c.digits[idx] == null) {
            state.active = idx;
            paint();
          }
        } else if (btn.hasAttribute("data-step")) {
          var cur = dialSpec(current());
          if (cur) setDial(cur.value + Number(btn.getAttribute("data-step")));
        }
      });
      var range = controls.querySelector("[data-range]");
      range.addEventListener("input", function () {
        setDial(Number(range.value));
      });
    }

    svg.addEventListener("pointerdown", function (ev) {
      var blank = blankAt(ev.target);
      if (blank != null && current().type === "blank" && current().digits[blank] == null) {
        state.active = blank;
        paint();
      }
      if (!hitTrack(ev.target)) return;
      try { if (svg.setPointerCapture) svg.setPointerCapture(ev.pointerId); } catch (err) {}
      svg.setAttribute("data-dragging", "1");
      setDial(valueFromEvent(ev));
    });
    svg.addEventListener("pointermove", function (ev) {
      if (svg.getAttribute("data-dragging") !== "1") return;
      setDial(valueFromEvent(ev));
    });
    function stopDrag() { svg.setAttribute("data-dragging", "0"); }
    svg.addEventListener("pointerup", stopDrag);
    svg.addEventListener("pointercancel", stopDrag);

    function blankAt(node) {
      while (node && node !== svg) {
        if (node.getAttribute && node.getAttribute("data-blank") != null) return Number(node.getAttribute("data-blank"));
        node = node.parentNode;
      }
      return null;
    }
    function hitTrack(node) {
      while (node && node !== svg) {
        if (node.getAttribute && node.getAttribute("data-track") != null) return true;
        node = node.parentNode;
      }
      return false;
    }
    function valueFromEvent(ev) {
      var c = current();
      var specD = dialSpec(c);
      if (!specD) return 0;
      var pt = svg.createSVGPoint();
      pt.x = ev.clientX;
      pt.y = ev.clientY;
      var m = svg.getScreenCTM();
      if (!m) return specD.value;
      var p = pt.matrixTransform(m.inverse());
      var minX = 40;
      var maxX = 350;
      var t = (p.x - minX) / (maxX - minX);
      if (t < 0) t = 0;
      if (t > 1) t = 1;
      return Math.round(specD.min + t * (specD.max - specD.min));
    }

    root.addEventListener("keydown", function (ev) {
      var tag = ev.target && ev.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (!dialSpec(current())) return;
      if (ev.key === "ArrowRight" || ev.key === "ArrowUp") {
        ev.preventDefault();
        setDial(dialSpec(current()).value + 1);
      } else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") {
        ev.preventDefault();
        setDial(dialSpec(current()).value - 1);
      }
    });

    state.active = firstBlank(current());
    buildControls();
    paint();
  }

  var presets = {
    jobs: [
      {
        name: "找回几元", type: "fixed", scaleMin: 40, scaleMax: 70, gate: 50, gateLabel: "50元",
        estValue: 60, exactValue: 48, estCaption: "看成 20×3＝60", exactCaption: "16×3＝48",
        estTalk: "每支 16 元看成 20 元，是看大了。60 过了 50，真的数也许还在 50 下面，锁不住「不够」。问找回几元，要写出准数。",
        exactTalk: "16×3＝48。48＜50，找回 50－48＝2 元。找零必须精算。"
      },
      {
        name: "交多少张", type: "fixed", scaleMin: 70, scaleMax: 120, gate: null,
        estValue: 100, exactValue: 90, estCaption: "看成 20×5＝100", exactCaption: "18×5＝90",
        estTalk: "每分钟 18 张看成 20 张，5 分钟估成 100 张。要交的是张数，多报 10 张不行。这件必须精算。",
        exactTalk: "18×5＝90。5 分钟要交 90 张，不是 100 张。"
      },
      {
        name: "录不完吗", type: "fixed", scaleMin: 500, scaleMax: 700, gate: 630, gateLabel: "630字",
        estValue: 560, exactValue: 560, estCaption: "最多 80×7＝560", exactCaption: "80×7＝560",
        estTalk: "每分钟最多 80 个字，7 分钟最多 560 个字。560＜630。已经按最多来算还不够，真的只会更少，一定录不完。这件可以估。",
        exactTalk: "最多就是 80×7＝560，没有更大的数要再算。560＜630，录不完。看大了仍不够，结论锁得住。"
      }
    ],
    blanks: [
      {
        name: "10□×8", type: "blank", factor: 8, digits: [1, 0, null],
        scaleMin: 700, scaleMax: 1100, gate: 1000, gateLabel: "1000"
      },
      {
        name: "3□□×4", type: "blank", factor: 4, digits: [3, null, null],
        scaleMin: 900, scaleMax: 1800, gate: 1000, gateLabel: "1000"
      },
      {
        name: "门线 1500", type: "blank", factor: 4, digits: [3, null, null],
        scaleMin: 1100, scaleMax: 1700, gate: 1500, gateLabel: "1500"
      }
    ],
    span: [
      { name: "位数", type: "span", start: 1 }
    ],
    move: [
      {
        name: "比 1700", type: "fixed", scaleMin: 1450, scaleMax: 1800, gate: 1700, gateLabel: "1700",
        estValue: 1600, exactValue: 1596, estCaption: "看成 400×4＝1600", exactCaption: "399×4＝1596",
        estTalk: "399 看成 400，是看大了。400×4＝1600，1600 已经小于 1700，真的更小，399×4 一定小于 1700。比大小可以这样估。",
        exactTalk: "399×4＝1596，1596＜1700。要报准数就写 1596。写成 1597，多了 1。"
      },
      {
        name: "刚好 360", type: "fixed", scaleMin: 320, scaleMax: 420, gate: 360, gateLabel: "360",
        estValue: 360, exactValue: 368, estCaption: "看成 90×4＝360", exactCaption: "92×4＝368",
        estTalk: "92 看成 90，是看小了。90×4＝360，刚好压在「360」上。看小又压线，分不出是不是刚好装满。",
        exactTalk: "92×4＝368，不是 360。问刚好装满，必须精算。"
      },
      {
        name: "门线 400", type: "fixed", scaleMin: 320, scaleMax: 460, gate: 400, gateLabel: "400",
        estValue: 360, exactValue: 368, estCaption: "看成 90×4＝360", exactCaption: "92×4＝368",
        estTalk: "90×4＝360，这是看小了。360＜400 不能证明真的也不过 400。若看大成 100×4＝400，又压在线上，还是锁不住。",
        exactTalk: "92×4＝368。368＜400，不过这条线。看小的 360 帮不上忙，要精算。"
      }
    ]
  };

  global.GateRangeFig = {
    mount: mount,
    numberFrom: numberFrom,
    rangeOf: rangeOf,
    presets: presets
  };
})(typeof window !== "undefined" ? window : globalThis);
