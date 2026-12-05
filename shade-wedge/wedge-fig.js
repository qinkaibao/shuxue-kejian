(function (global) {
  "use strict";
  var FONT = "Noto Sans CJK SC, Noto Sans CJK, Microsoft YaHei, sans-serif";
  var INK = "#1c2b28";
  var BG = "#fff6ea";
  var GREEN = "#174f40";
  var ACUTE = "#f4e7c2";
  var RIGHT = "#b7e0ec";
  var OBTUSE = "#f8d9c0";
  var HANDLE = "#174f40";

  function svgEl(name, attrs) {
    var e = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs || {}).forEach(function (k) {
      if (attrs[k] != null) e.setAttribute(k, String(attrs[k]));
    });
    return e;
  }
  function svgText(x, y, s, extra) {
    var t = svgEl("text", Object.assign({
      x: x, y: y, "text-anchor": "middle",
      "font-family": FONT, "font-size": "16", fill: INK
    }, extra || {}));
    t.textContent = s;
    return t;
  }
  function clearSvg(svg) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function polar(vx, vy, deg, len) {
    var r = deg * Math.PI / 180;
    return { x: vx + len * Math.cos(r), y: vy - len * Math.sin(r) };
  }
  function sectorPath(vx, vy, d1, d2, r) {
    var a = polar(vx, vy, d1, r);
    var b = polar(vx, vy, d2, r);
    var diff = d2 - d1;
    if (diff < 0) diff += 360;
    var large = diff > 180 ? 1 : 0;
    return "M " + vx + " " + vy + " L " + a.x + " " + a.y +
      " A " + r + " " + r + " 0 " + large + " 0 " + b.x + " " + b.y + " Z";
  }
  function kindOf(deg) {
    var d = Math.round(deg);
    if (Math.abs(d - 90) <= 1) return "right";
    if (d < 90) return "acute";
    return "obtuse";
  }
  function kindWord(k) {
    if (k === "right") return "直角";
    if (k === "obtuse") return "钝角";
    return "锐角";
  }
  function kindFill(k) {
    if (k === "right") return RIGHT;
    if (k === "obtuse") return OBTUSE;
    return ACUTE;
  }
  function svgPoint(svg, ev) {
    var pt = svg.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    var m = svg.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    return pt.matrixTransform(m.inverse());
  }
  function angleFrom(vx, vy, p) {
    var dx = p.x - vx;
    var dy = vy - p.y;
    var deg = Math.atan2(dy, dx) * 180 / Math.PI;
    if (deg < 0) deg += 360;
    return deg;
  }
  function btn(label, pressed) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    if (pressed) b.setAttribute("aria-pressed", "true");
    else b.setAttribute("aria-pressed", "false");
    return b;
  }
  function setPressed(group, active) {
    Array.prototype.forEach.call(group.querySelectorAll("button"), function (b) {
      b.setAttribute("aria-pressed", b === active ? "true" : "false");
    });
  }

  function drawAngle(svg, vx, vy, baseDeg, openDeg, len, fill, markRight) {
    var d1 = baseDeg;
    var d2 = baseDeg + openDeg;
    svg.appendChild(svgEl("path", {
      d: sectorPath(vx, vy, d1, d2, Math.min(64, len * 0.42)),
      fill: fill, "fill-opacity": "0.92"
    }));
    var p1 = polar(vx, vy, d1, len);
    var p2 = polar(vx, vy, d2, len);
    svg.appendChild(svgEl("line", {
      x1: vx, y1: vy, x2: p1.x, y2: p1.y,
      stroke: INK, "stroke-width": "5", "stroke-linecap": "round"
    }));
    svg.appendChild(svgEl("line", {
      x1: vx, y1: vy, x2: p2.x, y2: p2.y,
      stroke: INK, "stroke-width": "5", "stroke-linecap": "round"
    }));
    svg.appendChild(svgEl("circle", { cx: vx, cy: vy, r: "6", fill: INK }));
    if (markRight && Math.abs(openDeg - 90) <= 1) {
      var s = 16;
      var a = polar(vx, vy, d1, s);
      var c = polar(vx, vy, d2, s);
      var mid = polar(vx, vy, d1 + 45, s * Math.SQRT2);
      svg.appendChild(svgEl("path", {
        d: "M " + a.x + " " + a.y + " L " + mid.x + " " + mid.y + " L " + c.x + " " + c.y,
        fill: "none", stroke: INK, "stroke-width": "3"
      }));
    }
    return { p1: p1, p2: p2 };
  }

  // ---------- larger / smaller than a given angle ----------
  function mountCompare(root, opts) {
    opts = opts || {};
    var svg = root.querySelector("svg");
    var controls = root.querySelector("[data-controls]");
    var status = root.querySelector("[data-status]");
    if (!svg || !controls) return;
    controls.innerHTML = "";
    var target = opts.target != null ? opts.target : 90;
    var open = opts.start != null ? opts.start : 55;
    var len = opts.len != null ? opts.len : 130;
    var row = document.createElement("div");
    row.className = "rowbtns";
    var bSmall = btn("开口再小一点");
    var bRight = btn("对齐样角");
    var bBig = btn("开口再大一点");
    var bLen = btn("把边加长");
    row.appendChild(bSmall);
    row.appendChild(bRight);
    row.appendChild(bBig);
    row.appendChild(bLen);
    controls.appendChild(row);
    var longSide = false;

    function talk() {
      var k = kindOf(open);
      var cmp;
      if (Math.abs(open - target) <= 1) cmp = "和样角一样大";
      else if (open > target) cmp = "比样角大";
      else cmp = "比样角小";
      var side = longSide
        ? "边加长了，可角的开口没有变，比较仍看开口。"
        : "边短一点也没关系，比较只看两条边叉开多少。";
      return "绿色开口现在是" + kindWord(k) + "，" + cmp + "。" + side +
        (opts.goal === "larger"
          ? (open > target + 1 ? "已经比样角大了。" : "还要再把开口张大一点。")
          : "");
    }

    function draw() {
      clearSvg(svg);
      svg.appendChild(svgEl("rect", { width: "390", height: "300", fill: BG }));
      svg.appendChild(svgText(195, 28, "灰的是样角，绿的是你画的", { "font-weight": "bold", "font-size": "17" }));
      var L = longSide ? len + 40 : len;
      drawAngle(svg, 95, 210, 0, target, 110, "#d9d3c6", Math.abs(target - 90) <= 1);
      svg.appendChild(svgText(95, 255, "样角", { "font-weight": "bold" }));
      var ends = drawAngle(svg, 250, 210, 0, open, L, kindFill(kindOf(open)), false);
      svg.appendChild(svgText(250, 255, "你画的", { "font-weight": "bold", fill: GREEN }));
      var h = svgEl("circle", {
        cx: ends.p2.x, cy: ends.p2.y, r: "18",
        fill: HANDLE, stroke: "#fff", "stroke-width": "3", "data-handle": "1"
      });
      svg.appendChild(h);
      if (status) status.textContent = talk();
    }

    function nudge(delta) {
      open = clamp(open + delta, 18, 155);
      draw();
    }

    bSmall.addEventListener("click", function () { nudge(-8); });
    bBig.addEventListener("click", function () { nudge(8); });
    bRight.addEventListener("click", function () { open = target; draw(); });
    bLen.addEventListener("click", function () {
      longSide = !longSide;
      bLen.textContent = longSide ? "把边缩短" : "把边加长";
      draw();
    });

    var dragging = false;
    function onMove(ev) {
      if (!dragging) return;
      ev.preventDefault();
      var p = svgPoint(svg, ev.touches ? ev.touches[0] : ev);
      var deg = angleFrom(250, 210, p);
      // keep in upper half from base 0
      if (deg > 180) deg = 360 - deg;
      open = clamp(deg, 18, 155);
      draw();
    }
    function onUp() { dragging = false; }
    svg.addEventListener("pointerdown", function (ev) {
      var t = ev.target;
      if (t && t.getAttribute("data-handle")) {
        dragging = true;
        svg.setPointerCapture(ev.pointerId);
        onMove(ev);
      }
    });
    svg.addEventListener("pointermove", onMove);
    svg.addEventListener("pointerup", onUp);
    svg.addEventListener("pointercancel", onUp);

    root.tabIndex = 0;
    root.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") {
        ev.preventDefault(); nudge(-5);
      } else if (ev.key === "ArrowRight" || ev.key === "ArrowUp") {
        ev.preventDefault(); nudge(5);
      } else if (ev.key === "Home") {
        ev.preventDefault(); open = target; draw();
      }
    });

    draw();
    return {
      getOpen: function () { return open; },
      setOpen: function (v) { open = clamp(v, 18, 155); draw(); }
    };
  }

  // ---------- triangle angle explorer ----------
  var TRI_PRESETS = {
    acute: {
      name: "三只都是锐角",
      pts: [{ x: 195, y: 48 }, { x: 70, y: 230 }, { x: 320, y: 230 }],
      angles: [70, 55, 55]
    },
    right: {
      name: "有一只直角",
      pts: [{ x: 80, y: 230 }, { x: 80, y: 70 }, { x: 300, y: 230 }],
      angles: [90, 50, 40]
    },
    obtuse: {
      name: "有一只钝角",
      // Apex sits low so the top angle is clearly obtuse (>90°).
      pts: [{ x: 55, y: 70 }, { x: 195, y: 200 }, { x: 335, y: 70 }],
      angles: [30, 120, 30]
    }
  };

  function angleAt(a, b, c) {
    var abx = a.x - b.x, aby = a.y - b.y;
    var cbx = c.x - b.x, cby = c.y - b.y;
    var dot = abx * cbx + aby * cby;
    var nab = Math.sqrt(abx * abx + aby * aby);
    var ncb = Math.sqrt(cbx * cbx + cby * cby);
    var cos = clamp(dot / (nab * ncb), -1, 1);
    return Math.acos(cos) * 180 / Math.PI;
  }

  function mountTriangles(root) {
    var svg = root.querySelector("svg");
    var controls = root.querySelector("[data-controls]");
    var status = root.querySelector("[data-status]");
    if (!svg || !controls) return;
    controls.innerHTML = "";
    var mode = "right";
    var row = document.createElement("div");
    row.className = "rowbtns";
    var buttons = [
      { key: "acute", label: "锐角三角形" },
      { key: "right", label: "直角三角形" },
      { key: "obtuse", label: "钝角三角形" }
    ];
    buttons.forEach(function (item) {
      var b = btn(item.label, item.key === mode);
      b.addEventListener("click", function () {
        mode = item.key;
        setPressed(row, b);
        draw();
      });
      row.appendChild(b);
    });
    controls.appendChild(row);

    function draw() {
      clearSvg(svg);
      svg.appendChild(svgEl("rect", { width: "390", height: "300", fill: BG }));
      var tri = TRI_PRESETS[mode];
      var pts = tri.pts;
      var angs = [
        angleAt(pts[2], pts[0], pts[1]),
        angleAt(pts[0], pts[1], pts[2]),
        angleAt(pts[1], pts[2], pts[0])
      ];
      svg.appendChild(svgEl("polygon", {
        points: pts.map(function (p) { return p.x + "," + p.y; }).join(" "),
        fill: "#fffdf8", stroke: INK, "stroke-width": "4"
      }));
      var counts = { acute: 0, right: 0, obtuse: 0 };
      pts.forEach(function (p, i) {
        var deg = angs[i];
        var k = kindOf(deg);
        counts[k]++;
        var a = pts[(i + 2) % 3];
        var c = pts[(i + 1) % 3];
        var d1 = angleFrom(p.x, p.y, a);
        var d2 = angleFrom(p.x, p.y, c);
        var open = ((d2 - d1) + 360) % 360;
        if (open > 180) {
          var tmp = d1; d1 = d2; d2 = tmp;
          open = ((d2 - d1) + 360) % 360;
        }
        svg.appendChild(svgEl("path", {
          d: sectorPath(p.x, p.y, d1, d1 + open, 34),
          fill: kindFill(k), "fill-opacity": "0.95"
        }));
        if (k === "right") {
          var s = 14;
          var pa = polar(p.x, p.y, d1, s);
          var pc = polar(p.x, p.y, d1 + open, s);
          var mid = polar(p.x, p.y, d1 + open / 2, s * Math.SQRT2);
          svg.appendChild(svgEl("path", {
            d: "M " + pa.x + " " + pa.y + " L " + mid.x + " " + mid.y + " L " + pc.x + " " + pc.y,
            fill: "none", stroke: INK, "stroke-width": "2.5"
          }));
        }
        var label = polar(p.x, p.y, d1 + open / 2, 58);
        svg.appendChild(svgText(label.x, label.y + 5, kindWord(k), {
          "font-size": "15", "font-weight": "bold", fill: GREEN
        }));
        svg.appendChild(svgEl("circle", { cx: p.x, cy: p.y, r: "6", fill: INK }));
      });
      svg.appendChild(svgText(195, 28, tri.name, { "font-weight": "bold", "font-size": "17" }));
      var msg = "锐角 " + counts.acute + " 个，直角 " + counts.right + " 个，钝角 " + counts.obtuse + " 个。";
      msg += "三个角里至少有两个锐角。直角和钝角最多只能有一个。";
      if (status) status.textContent = msg;
    }
    draw();
  }

  // ---------- try two big angles ----------
  function mountRule(root) {
    var svg = root.querySelector("svg");
    var controls = root.querySelector("[data-controls]");
    var status = root.querySelector("[data-status]");
    if (!svg || !controls) return;
    controls.innerHTML = "";
    var a = 90;
    var b = 40;
    var row = document.createElement("div");
    row.className = "rowbtns";
    var ba = btn("甲角加大");
    var bb = btn("乙角加大");
    var bReset = btn("收回来");
    row.appendChild(ba);
    row.appendChild(bb);
    row.appendChild(bReset);
    controls.appendChild(row);

    function third() { return 180 - a - b; }

    function draw() {
      clearSvg(svg);
      svg.appendChild(svgEl("rect", { width: "390", height: "300", fill: BG }));
      var c = third();
      var ok = c > 0.5;
      svg.appendChild(svgText(195, 28, ok ? "还能合上三角片" : "合不上了", {
        "font-weight": "bold", "font-size": "17",
        fill: ok ? INK : "#8d2a22"
      }));

      // bar chart of three angles summing to 180
      function bar(x, deg, label) {
        var h = Math.max(8, deg * 1.1);
        var k = deg > 0.5 ? kindOf(deg) : "acute";
        svg.appendChild(svgEl("rect", {
          x: x, y: 230 - h, width: 70, height: h,
          fill: deg > 0.5 ? kindFill(k) : "#e8c4c0",
          stroke: INK, "stroke-width": "3"
        }));
        svg.appendChild(svgText(x + 35, 252, label, { "font-weight": "bold" }));
        svg.appendChild(svgText(x + 35, 230 - h - 10, deg > 0.5 ? Math.round(deg) + "°" : "负的？", {
          "font-size": "15", fill: deg > 0.5 ? GREEN : "#8d2a22", "font-weight": "bold"
        }));
      }
      bar(50, a, "甲");
      bar(160, b, "乙");
      bar(270, Math.max(c, 0), "丙");
      svg.appendChild(svgText(195, 280, "甲＋乙＋丙＝180°", { "font-size": "15", fill: "#3d5348" }));

      if (status) {
        if (!ok) {
          status.textContent = "甲和乙已经太大，加起来超过 180°，第三只角合不上。三角形不能有两个直角，也不能有两个钝角。";
        } else {
          var big = (kindOf(a) !== "acute" ? 1 : 0) + (kindOf(b) !== "acute" ? 1 : 0) + (kindOf(c) !== "acute" ? 1 : 0);
          status.textContent = "甲是" + kindWord(kindOf(a)) + "，乙是" + kindWord(kindOf(b)) +
            "，丙是" + kindWord(kindOf(c)) + "。比直角大的角一共 " + big +
            " 个。再加大甲或乙，看丙会不会合不上。";
        }
      }
    }

    ba.addEventListener("click", function () {
      a = clamp(a + 10, 20, 170);
      draw();
    });
    bb.addEventListener("click", function () {
      b = clamp(b + 10, 20, 170);
      draw();
    });
    bReset.addEventListener("click", function () { a = 90; b = 40; draw(); });

    // also allow growing via keys when focused
    root.tabIndex = 0;
    root.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowRight" || ev.key === "ArrowUp") {
        ev.preventDefault();
        a = clamp(a + 5, 20, 170);
        draw();
      } else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") {
        ev.preventDefault();
        b = clamp(b + 5, 20, 170);
        draw();
      }
    });

    // pointer: click left half grows A, right grows B
    svg.addEventListener("click", function (ev) {
      var p = svgPoint(svg, ev);
      if (p.x < 195) {
        a = clamp(a + 8, 20, 170);
      } else {
        b = clamp(b + 8, 20, 170);
      }
      draw();
    });

    draw();
  }

  // ---------- intersecting line and ray ----------
  function mountCross(root) {
    var svg = root.querySelector("svg");
    var controls = root.querySelector("[data-controls]");
    var status = root.querySelector("[data-status]");
    if (!svg || !controls) return;
    controls.innerHTML = "";
    var open = 55; // acute between horizontal right and ray
    var row = document.createElement("div");
    row.className = "rowbtns";
    var bSmall = btn("锐角再尖一点");
    var bBig = btn("锐角再张一点");
    var bReset = btn("回到这一幅");
    row.appendChild(bSmall);
    row.appendChild(bBig);
    row.appendChild(bReset);
    controls.appendChild(row);

    function draw() {
      clearSvg(svg);
      svg.appendChild(svgEl("rect", { width: "390", height: "300", fill: BG }));
      svg.appendChild(svgText(195, 28, "直线被射线截开，出现四个角", {
        "font-weight": "bold", "font-size": "17"
      }));
      var cx = 195, cy = 175;
      // horizontal line
      svg.appendChild(svgEl("line", {
        x1: 30, y1: cy, x2: 360, y2: cy,
        stroke: INK, "stroke-width": "5", "stroke-linecap": "round"
      }));
      // ray from center
      var tip = polar(cx, cy, open, 150);
      svg.appendChild(svgEl("line", {
        x1: cx, y1: cy, x2: tip.x, y2: tip.y,
        stroke: "#3d8eae", "stroke-width": "5", "stroke-linecap": "round"
      }));
      // arrow tip on ray
      var ah1 = polar(tip.x, tip.y, open + 150, 14);
      var ah2 = polar(tip.x, tip.y, open - 150, 14);
      svg.appendChild(svgEl("path", {
        d: "M " + tip.x + " " + tip.y + " L " + ah1.x + " " + ah1.y +
          " M " + tip.x + " " + tip.y + " L " + ah2.x + " " + ah2.y,
        fill: "none", stroke: "#3d8eae", "stroke-width": "4", "stroke-linecap": "round"
      }));

      var acute = open;
      var obtuse = 180 - open;
      // four sectors: NE acute, NW obtuse, SW acute, SE obtuse (depending on open)
      // From +x (0°) counterclockwise: [0, open] acute; [open, 180] obtuse;
      // [180, 180+open] acute; [180+open, 360] obtuse
      var sectors = [
        { d1: 0, d2: open, k: "acute", label: "锐" },
        { d1: open, d2: 180, k: "obtuse", label: "钝" },
        { d1: 180, d2: 180 + open, k: "acute", label: "锐" },
        { d1: 180 + open, d2: 360, k: "obtuse", label: "钝" }
      ];
      sectors.forEach(function (s) {
        svg.appendChild(svgEl("path", {
          d: sectorPath(cx, cy, s.d1, s.d2, 52),
          fill: kindFill(s.k), "fill-opacity": "0.9"
        }));
        var mid = polar(cx, cy, (s.d1 + s.d2) / 2, 72);
        svg.appendChild(svgText(mid.x, mid.y + 5, s.label, {
          "font-size": "15", "font-weight": "bold", fill: GREEN
        }));
      });
      svg.appendChild(svgEl("circle", { cx: cx, cy: cy, r: "7", fill: INK }));
      var h = svgEl("circle", {
        cx: tip.x, cy: tip.y, r: "18",
        fill: HANDLE, stroke: "#fff", "stroke-width": "3", "data-handle": "1"
      });
      svg.appendChild(h);
      svg.appendChild(svgText(195, 280,
        "锐角约 " + Math.round(acute) + "°，钝角约 " + Math.round(obtuse) + "°",
        { "font-size": "15", fill: "#3d5348" }
      ));
      if (status) {
        status.textContent = "四个角里有两个锐角、两个钝角。对着的两个一样大。拖绿色圆点，或点按钮、用方向键，看锐角和钝角怎样一起变。";
      }
    }

    function nudge(d) {
      open = clamp(open + d, 25, 80);
      draw();
    }
    bSmall.addEventListener("click", function () { nudge(-6); });
    bBig.addEventListener("click", function () { nudge(6); });
    bReset.addEventListener("click", function () { open = 55; draw(); });

    var dragging = false;
    function onMove(ev) {
      if (!dragging) return;
      ev.preventDefault();
      var p = svgPoint(svg, ev.touches ? ev.touches[0] : ev);
      var deg = angleFrom(195, 160, p);
      // keep ray in upper half
      if (deg > 180) deg = 360 - deg;
      open = clamp(deg, 25, 80);
      draw();
    }
    function onUp() { dragging = false; }
    svg.addEventListener("pointerdown", function (ev) {
      if (ev.target && ev.target.getAttribute("data-handle")) {
        dragging = true;
        svg.setPointerCapture(ev.pointerId);
        onMove(ev);
      }
    });
    svg.addEventListener("pointermove", onMove);
    svg.addEventListener("pointerup", onUp);
    svg.addEventListener("pointercancel", onUp);

    root.tabIndex = 0;
    root.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") {
        ev.preventDefault(); nudge(-4);
      } else if (ev.key === "ArrowRight" || ev.key === "ArrowUp") {
        ev.preventDefault(); nudge(4);
      }
    });

    draw();
  }

  var presets = {
    compare: { mount: function (root) { return mountCompare(root, { target: 90, start: 55, goal: "larger" }); } },
    compareSmall: { mount: function (root) { return mountCompare(root, { target: 70, start: 110, goal: "smaller" }); } },
    triangles: { mount: mountTriangles },
    rule: { mount: mountRule },
    cross: { mount: mountCross }
  };

  function mount(root, key) {
    if (!root || !presets[key]) return null;
    return presets[key].mount(root);
  }

  global.ShadeWedgeFig = {
    mount: mount,
    presets: presets,
    kindOf: kindOf,
    kindWord: kindWord
  };
})(typeof window !== "undefined" ? window : this);
