(function () {
  "use strict";
  var FONT = "Noto Sans CJK SC, Noto Sans CJK, Microsoft YaHei, sans-serif";
  var INK = "#1c2b28";
  var BG = "#fff6ea";

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }
  function svgEl(name, attrs) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function svgText(x, y, s, extra) {
    var t = svgEl("text", Object.assign({
      x: String(x), y: String(y), "text-anchor": "middle",
      "font-family": FONT, "font-size": "20", fill: INK
    }, extra || {}));
    t.textContent = s;
    return t;
  }
  function clearSvg(svg) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
  }

  function bindSteps(root, max, draw) {
    var step = 0;
    function setStep(n) {
      step = Math.max(0, Math.min(max, n));
      $all("[data-step]", root).forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(Number(btn.getAttribute("data-step")) === step));
      });
      draw(step);
    }
    root.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-step],[data-nav]");
      if (!btn || !root.contains(btn)) return;
      if (btn.hasAttribute("data-step")) setStep(Number(btn.getAttribute("data-step")));
      else if (btn.getAttribute("data-nav") === "next") setStep(step + 1);
      else if (btn.getAttribute("data-nav") === "prev") setStep(step - 1);
    });
    root.setAttribute("tabindex", "0");
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); setStep(step + 1); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); setStep(step - 1); }
    });
    setStep(0);
  }

  function initCombine(root) {
    var svg = $("svg", root);
    var status = $("[data-status]", root);
    var notes = [
      "原单是 (40＋5)×2。先合括号里，再乘 2。",
      "括号里合起来：40＋5＝45。",
      "先估一估：大约 80，再加 10，接近 90。",
      "45×2＝90。两份合好，一共 90 盏。"
    ];
    function draw(step) {
      clearSvg(svg);
      svg.appendChild(svgEl("rect", { width: "390", height: "280", fill: BG }));
      svg.appendChild(svgText(195, 30, "(40＋5)×2", { "font-weight": "bold" }));
      if (step === 0) {
        svg.appendChild(svgEl("rect", { x: "40", y: "70", width: "140", height: "70", rx: "8", fill: "#3d8eae", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(110, 114, "40", { fill: "#fff", "font-size": "24" }));
        svg.appendChild(svgEl("rect", { x: "220", y: "70", width: "80", height: "70", rx: "8", fill: "#e07a2f", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(260, 114, "5", { fill: "#fff", "font-size": "24" }));
        svg.appendChild(svgText(195, 200, "还没合，也还没乘"));
        svg.appendChild(svgText(195, 240, "×2 在外面等着"));
      } else if (step === 1) {
        svg.appendChild(svgEl("rect", { x: "95", y: "80", width: "200", height: "80", rx: "10", fill: "#174f40", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(195, 128, "45", { fill: "#fff", "font-size": "28" }));
        svg.appendChild(svgText(195, 210, "40＋5＝45"));
        svg.appendChild(svgText(195, 248, "括号里先得到一个数"));
      } else if (step === 2) {
        svg.appendChild(svgEl("rect", { x: "40", y: "70", width: "140", height: "60", rx: "8", fill: "#b7e0ec", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(110, 108, "~80", { "font-size": "24" }));
        svg.appendChild(svgEl("rect", { x: "210", y: "70", width: "120", height: "60", rx: "8", fill: "#f8d9c0", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(270, 108, "+10", { "font-size": "24" }));
        svg.appendChild(svgText(195, 180, "大约 90"));
        svg.appendChild(svgText(195, 220, "写积前先估一估"));
        svg.appendChild(svgText(195, 258, "250 离得太远了", { fill: "#713719" }));
      } else {
        svg.appendChild(svgEl("rect", { x: "40", y: "80", width: "140", height: "70", rx: "8", fill: "#174f40", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(110, 124, "45", { fill: "#fff", "font-size": "24" }));
        svg.appendChild(svgEl("rect", { x: "210", y: "80", width: "140", height: "70", rx: "8", fill: "#174f40", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(280, 124, "45", { fill: "#fff", "font-size": "24" }));
        svg.appendChild(svgText(195, 200, "45×2＝90"));
        svg.appendChild(svgText(195, 240, "两份一共 90 盏", { "font-weight": "bold" }));
      }
      status.textContent = notes[step];
    }
    bindSteps(root, 3, draw);
  }

  function initSplit(root) {
    var svg = $("svg", root);
    var status = $("[data-status]", root);
    var notes = [
      "16 可以拆成 10 和 6。两段都要乘 3。",
      "整十：10×3＝30。",
      "个位：6×3＝18。",
      "合起来：30＋18＝48。不是 28。"
    ];
    function drawLanternRow(y, tens, ones, onesFill) {
      if (tens) {
        svg.appendChild(svgEl("rect", { x: "24", y: String(y), width: "100", height: "40", rx: "6", fill: "#3d8eae", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(74, y + 26, "10", { fill: "#fff", "font-size": "18" }));
      }
      var i;
      for (i = 0; i < ones; i++) {
        svg.appendChild(svgEl("rect", {
          x: String(140 + i * 36), y: String(y + 4), width: "28", height: "32", rx: "4",
          fill: onesFill || "#e07a2f", stroke: INK, "stroke-width": "3"
        }));
      }
    }
    function draw(step) {
      clearSvg(svg);
      svg.appendChild(svgEl("rect", { width: "390", height: "280", fill: BG }));
      svg.appendChild(svgText(195, 28, "16×3", { "font-weight": "bold" }));
      if (step === 0) {
        drawLanternRow(70, true, 6);
        svg.appendChild(svgText(195, 150, "16＝10＋6"));
        svg.appendChild(svgText(195, 190, "还要乘 3 串"));
        svg.appendChild(svgText(195, 240, "估一估：大约 45～50"));
      } else if (step === 1) {
        drawLanternRow(60, true, 0);
        drawLanternRow(110, true, 0);
        drawLanternRow(160, true, 0);
        svg.appendChild(svgText(195, 230, "10×3＝30", { "font-weight": "bold" }));
        svg.appendChild(svgText(195, 262, "整十那段先乘好"));
      } else if (step === 2) {
        var r, c;
        for (r = 0; r < 3; r++) {
          for (c = 0; c < 6; c++) {
            svg.appendChild(svgEl("rect", {
              x: String(70 + c * 40), y: String(55 + r * 48), width: "30", height: "36", rx: "4",
              fill: "#e07a2f", stroke: INK, "stroke-width": "3"
            }));
          }
        }
        svg.appendChild(svgText(195, 220, "6×3＝18", { "font-weight": "bold" }));
        svg.appendChild(svgText(195, 255, "个位那段也要乘"));
      } else {
        svg.appendChild(svgEl("rect", { x: "40", y: "70", width: "140", height: "70", rx: "8", fill: "#3d8eae", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(110, 114, "30", { fill: "#fff", "font-size": "26" }));
        svg.appendChild(svgEl("rect", { x: "210", y: "70", width: "140", height: "70", rx: "8", fill: "#e07a2f", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(280, 114, "18", { fill: "#fff", "font-size": "26" }));
        svg.appendChild(svgText(195, 190, "30＋18＝48", { "font-weight": "bold", "font-size": "24" }));
        svg.appendChild(svgText(195, 230, "两段都合上了"));
        svg.appendChild(svgText(195, 262, "不是 28", { fill: "#713719" }));
      }
      status.textContent = notes[step];
    }
    bindSteps(root, 3, draw);
  }

  function initSubMul(root) {
    var svg = $("svg", root);
    var status = $("[data-status]", root);
    var notes = [
      "括号里是 137－122。先得到差，再乘 4。",
      "137－122＝15。剩下 15 个灯钩。",
      "先估：4 个十几，大约 60。",
      "4×15＝60。四组合好了。"
    ];
    function draw(step) {
      clearSvg(svg);
      svg.appendChild(svgEl("rect", { width: "390", height: "280", fill: BG }));
      svg.appendChild(svgText(195, 28, "4×(137－122)", { "font-weight": "bold" }));
      if (step === 0) {
        svg.appendChild(svgEl("rect", { x: "40", y: "70", width: "150", height: "60", rx: "8", fill: "#e6d7c3", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(115, 108, "137", { "font-size": "24" }));
        svg.appendChild(svgEl("rect", { x: "210", y: "70", width: "140", height: "60", rx: "8", fill: "#c9b89a", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(280, 108, "122", { "font-size": "24" }));
        svg.appendChild(svgText(195, 180, "外面还有 ×4"));
        svg.appendChild(svgText(195, 220, "先办括号里的事"));
      } else if (step === 1) {
        svg.appendChild(svgEl("rect", { x: "120", y: "80", width: "150", height: "80", rx: "10", fill: "#174f40", stroke: INK, "stroke-width": "3" }));
        svg.appendChild(svgText(195, 130, "15", { fill: "#fff", "font-size": "32" }));
        svg.appendChild(svgText(195, 210, "137－122＝15"));
        svg.appendChild(svgText(195, 248, "差已经算出来了"));
      } else if (step === 2) {
        svg.appendChild(svgText(195, 100, "15 接近十几", { "font-size": "22" }));
        svg.appendChild(svgText(195, 150, "4 个十几", { "font-size": "22" }));
        svg.appendChild(svgText(195, 200, "大约 60", { "font-weight": "bold", "font-size": "28" }));
        svg.appendChild(svgText(195, 250, "写积前先估一估"));
      } else {
        var i;
        for (i = 0; i < 4; i++) {
          var x = 24 + i * 90;
          svg.appendChild(svgEl("rect", { x: String(x), y: "70", width: "80", height: "90", rx: "8", fill: "#b7e0ec", stroke: INK, "stroke-width": "3" }));
          svg.appendChild(svgText(x + 40, 125, "15", { "font-size": "22" }));
        }
        svg.appendChild(svgText(195, 210, "4×15＝60", { "font-weight": "bold", "font-size": "24" }));
        svg.appendChild(svgText(195, 250, "四组一共 60"));
      }
      status.textContent = notes[step];
    }
    bindSteps(root, 3, draw);
  }

  function init() {
    var a = document.getElementById("try-combine"); if (a) initCombine(a);
    var b = document.getElementById("try-split"); if (b) initSplit(b);
    var c = document.getElementById("try-submul"); if (c) initSubMul(c);
  }

  function boot() {
    init();
    if (window.SiteNav && SiteNav.mount) {
      SiteNav.mount({ title: "纸灯坊的合箱单", pageId: "lantern-slip", reading: true, dir: "../index.html" });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.LanternSlipWidgets = { init: init };
})();
