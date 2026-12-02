(function(){
  const FONT = "Noto Sans CJK SC, Noto Sans CJK, Microsoft YaHei, sans-serif";
  const INK = "#1c2b28";
  const BG = "#fff6ea";
  const PAGE_ID = "sill-bloom-lianxi-offline";

  function $(sel, root){ return (root||document).querySelector(sel); }
  function $all(sel, root){ return Array.from((root||document).querySelectorAll(sel)); }
  function svgEl(name, attrs){
    const e = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs||{}).forEach(function(k){ e.setAttribute(k, attrs[k]); });
    return e;
  }
  function svgText(x, y, s, extra){
    const t = svgEl("text", Object.assign({
      x:String(x), y:String(y), "text-anchor":"middle",
      "font-family":FONT, "font-size":"20", fill:INK
    }, extra||{}));
    t.textContent = s;
    return t;
  }
  function svgPoint(svg, ev){
    const pt = svg.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    const m = svg.getScreenCTM();
    if(!m) return {x:0,y:0};
    return pt.matrixTransform(m.inverse());
  }
  function clearSvg(svg){
    while(svg.firstChild) svg.removeChild(svg.firstChild);
  }
  function polar(vx, vy, deg, len){
    const r = deg * Math.PI / 180;
    return {x: vx + len * Math.cos(r), y: vy - len * Math.sin(r)};
  }
  function sectorPath(vx, vy, d1, d2, r){
    const a = polar(vx, vy, d1, r);
    const b = polar(vx, vy, d2, r);
    let diff = d2 - d1;
    if(diff < 0) diff += 360;
    const large = diff > 180 ? 1 : 0;
    // sweep 0 = clockwise in SVG, but our degrees increase counterclockwise (up from +x)
    // from d1 to d2 (d2>d1 means more CCW, which is SVG sweep=0 if y-down? 
    // SVG: positive y down; sweep=0 is CCW in SVG coords = clockwise on screen? 
    // Standard SVG: sweep-flag 0 = counterclockwise in the SVG coordinate system (y down),
    // which looks clockwise on screen.
    // Our polar: increasing deg goes up from +x, i.e. counterclockwise on screen.
    // On-screen CCW = clockwise in SVG y-down coords = sweep 0? 
    // Example: from 0° (right) to 90° (up): on screen CCW. In SVG coords, that's clockwise (right to up is... from (r,0) relative to origin going to (0,-r), which is counterclockwise if y is up, clockwise if y is down?).
    // Point A: (vx+r, vy), Point B: (vx, vy-r). From A to B with a quarter circle through the upper-right.
    // In SVG y-down: starting at 3 o'clock going to 12 o'clock is counterclockwise in standard math / clockwise in y-down? 
    // In y-down, angles clockwise are positive typically. From 3 o'clock to 12 o'clock is counterclockwise on screen = opposite of clockwise = SVG sweep-flag 1? Let me think carefully.
    // SVG arc: sweep 1 means "positive angle" in the y-down system, i.e. clockwise on the screen.
    // From 3 o'clock to 12 o'clock the short arc is counterclockwise on screen, so sweep=0.
    // Yes: d2>d1 (on-screen CCW) uses sweep=0.
    return "M "+vx+" "+vy+" L "+a.x+" "+a.y+" A "+r+" "+r+" 0 "+large+" 0 "+b.x+" "+b.y+" Z";
  }

  // ---------- Widget 1: what is an angle ----------
  function initIsAngle(root){
    const svg = $("svg", root);
    const status = $("[data-status]", root);
    let mode = "straight";
    let openDeg = 52;
    function draw(){
      clearSvg(svg);
      svg.appendChild(svgEl("rect", {width:"390", height:"280", fill:BG}));
      if(mode==="straight"){
        const vx=170, vy=200, L=150;
        const p2 = polar(vx, vy, openDeg, L);
        const p1 = polar(vx, vy, 0, L);
        svg.appendChild(svgEl("path", {d:sectorPath(vx,vy,0,openDeg,72), fill:"#f4e7c2", "fill-opacity":"0.95"}));
        svg.appendChild(svgEl("line", {x1:vx,y1:vy,x2:p1.x,y2:p1.y,stroke:INK,"stroke-width":"5","stroke-linecap":"round"}));
        svg.appendChild(svgEl("line", {x1:vx,y1:vy,x2:p2.x,y2:p2.y,stroke:INK,"stroke-width":"5","stroke-linecap":"round"}));
        svg.appendChild(svgEl("circle", {cx:vx,cy:vy,r:"6",fill:INK}));
        const h = svgEl("circle", {cx:p2.x,cy:p2.y,r:"20",fill:"#174f40",stroke:"#fff","stroke-width":"3","data-handle":"1"});
        svg.appendChild(h);
        svg.appendChild(svgText(195, 32, "两条直边，这是角", {"font-weight":"bold"}));
        status.textContent = "这是角。两条边都是直的，从一个点分开。可以拖动圆点，它仍然是角。";
      } else if(mode==="semi"){
        const x1=95, y=175, x2=295, r=100;
        svg.appendChild(svgEl("path", {d:"M "+x1+" "+y+" A "+r+" "+r+" 0 0 1 "+x2+" "+y+" Z", fill:"#cfe8f2", stroke:INK, "stroke-width":"4"}));
        svg.appendChild(svgEl("line", {x1:x1,y1:y,x2:x2,y2:y,stroke:INK,"stroke-width":"4"}));
        svg.appendChild(svgEl("circle", {cx:x1,cy:y,r:"6",fill:"#e15b4a"}));
        svg.appendChild(svgEl("circle", {cx:x2,cy:y,r:"6",fill:"#e15b4a"}));
        svg.appendChild(svgText(195, 32, "半圆加一条直边", {"font-weight":"bold"}));
        svg.appendChild(svgText(195, 250, "接头有一条边是弯的"));
        status.textContent = "这不是角。半圆的边是弯的，弯边和直边接在一起，也不能变成角。";
      } else {
        svg.appendChild(svgEl("path", {d:"M 70 210 L 70 130 Q 70 80 120 80 L 300 80 L 300 210 Z", fill:"#f8d9c0", stroke:INK, "stroke-width":"4"}));
        svg.appendChild(svgText(195, 32, "圆圆的转角", {"font-weight":"bold"}));
        svg.appendChild(svgText(195, 250, "没有两条直边在一个点相交"));
        status.textContent = "这不是角。转角是圆的，没有两条直边在一个点上相交。";
      }
      root.dataset.mode = mode;
      root.dataset.isAngle = mode==="straight" ? "yes" : "no";
    }
    draw();
    root.addEventListener("click", function(e){
      const b = e.target.closest("[data-mode]");
      if(!b || !root.contains(b)) return;
      mode = b.getAttribute("data-mode");
      $all("[data-mode]", root).forEach(function(x){ x.setAttribute("aria-pressed", x===b ? "true" : "false"); });
      draw();
    });
    let dragging = false;
    svg.addEventListener("pointerdown", function(ev){
      if(mode!=="straight") return;
      if(ev.target && ev.target.getAttribute && ev.target.getAttribute("data-handle")==="1"){
        dragging = true;
        try{ svg.setPointerCapture(ev.pointerId); }catch(err){}
        ev.preventDefault();
      }
    });
    svg.addEventListener("pointermove", function(ev){
      if(!dragging || mode!=="straight") return;
      const p = svgPoint(svg, ev);
      let deg = Math.atan2(200 - p.y, p.x - 170) * 180 / Math.PI;
      if(deg < 18) deg = 18;
      if(deg > 150) deg = 150;
      openDeg = deg;
      draw();
    });
    function stop(){ dragging=false; }
    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointercancel", stop);
    root._setMode = function(m){ mode=m; $all("[data-mode]", root).forEach(function(x){ x.setAttribute("aria-pressed", x.getAttribute("data-mode")===m?"true":"false"); }); draw(); };
  }

  // ---------- Widget 2: drag opening ----------
  function classify(a){
    if(Math.abs(a-90) < 0.51) return "直角";
    return a < 90 ? "锐角" : "钝角";
  }
  function initOpening(root){
    const svg = $("svg", root);
    const status = $("[data-status]", root);
    let angle = 48;
    let lenKey = "mid";
    const LENS = {short:95, mid:130, long:168};
    const VX=195, VY=235;
    function snap(a){
      if(Math.abs(a-90) <= 7) return 90;
      return a;
    }
    function draw(){
      clearSvg(svg);
      svg.appendChild(svgEl("rect", {width:"390", height:"300", fill:BG}));
      const L = LENS[lenKey];
      const kind = classify(angle);
      const fill = kind==="锐角" ? "#f4e7c2" : kind==="直角" ? "#b7e0ec" : "#f8d9c0";
      // dashed right-angle guide
      svg.appendChild(svgEl("line", {x1:VX,y1:VY,x2:VX+86,y2:VY,stroke:"#8aa39a","stroke-width":"2","stroke-dasharray":"6 5"}));
      svg.appendChild(svgEl("line", {x1:VX,y1:VY,x2:VX,y2:VY-86,stroke:"#8aa39a","stroke-width":"2","stroke-dasharray":"6 5"}));
      svg.appendChild(svgEl("path", {d:sectorPath(VX,VY,0,angle,70), fill:fill, "fill-opacity":"0.95"}));
      const p1 = polar(VX,VY,0,L);
      const p2 = polar(VX,VY,angle,L);
      svg.appendChild(svgEl("line", {x1:VX,y1:VY,x2:p1.x,y2:p1.y,stroke:INK,"stroke-width":"5","stroke-linecap":"round"}));
      svg.appendChild(svgEl("line", {x1:VX,y1:VY,x2:p2.x,y2:p2.y,stroke:INK,"stroke-width":"5","stroke-linecap":"round"}));
      if(kind==="直角"){
        svg.appendChild(svgEl("path", {d:"M "+(VX+18)+" "+VY+" L "+(VX+18)+" "+(VY-18)+" L "+VX+" "+(VY-18), fill:"none", stroke:INK, "stroke-width":"3"}));
      }
      svg.appendChild(svgEl("circle", {cx:VX,cy:VY,r:"6",fill:INK}));
      svg.appendChild(svgEl("circle", {cx:p2.x,cy:p2.y,r:"20",fill:"#174f40",stroke:"#fff","stroke-width":"3","data-handle":"1"}));
      svg.appendChild(svgText(195, 32, "现在是" + kind, {"font-weight":"bold"}));
      let msg = "";
      if(kind==="锐角") msg = "现在是锐角。开口比直角小。";
      else if(kind==="直角") msg = "现在是直角。开口和三角尺上最大的那个角一样大。";
      else msg = "现在是钝角。开口比直角大。";
      if(lenKey==="long") msg += "边加长了，开口没变，所以还是" + kind + "。";
      if(lenKey==="short") msg += "边缩短了，开口没变，所以还是" + kind + "。";
      status.textContent = msg;
      root.dataset.kind = kind;
      root.dataset.len = lenKey;
      root.dataset.angle = String(Math.round(angle));
    }
    draw();
    let dragging=false;
    svg.addEventListener("pointerdown", function(ev){
      if(ev.target && ev.target.getAttribute && ev.target.getAttribute("data-handle")==="1"){
        dragging=true;
        try{ svg.setPointerCapture(ev.pointerId); }catch(err){}
        ev.preventDefault();
      }
    });
    svg.addEventListener("pointermove", function(ev){
      if(!dragging) return;
      const p = svgPoint(svg, ev);
      let deg = Math.atan2(VY - p.y, p.x - VX) * 180 / Math.PI;
      if(deg < 20) deg = 20;
      if(deg > 160) deg = 160;
      angle = snap(deg);
      draw();
    });
    function stop(){ dragging=false; }
    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointercancel", stop);
    root.addEventListener("click", function(e){
      const b = e.target.closest("[data-open],[data-len]");
      if(!b || !root.contains(b)) return;
      if(b.hasAttribute("data-open")){
        const cmd = b.getAttribute("data-open");
        if(cmd==="right") angle = 90;
        else if(cmd==="smaller"){
          let a = angle - 12;
          if(angle===90) a = 90-12;
          if(a<20) a=20;
          angle = snap(a)===90 && a<90 ? a : (Math.abs(a-90)<=7 && a!==90 && cmd!=="jump" ? (a<90?82:98) : snap(a));
          // Avoid getting stuck on 90 when trying to leave: if coming from 90, skip snap
          if(root.dataset.kind==="直角" && cmd==="smaller") angle = 78;
        } else if(cmd==="bigger"){
          if(root.dataset.kind==="直角") angle = 102;
          else {
            let a = angle + 12;
            if(a>160) a=160;
            angle = (Math.abs(a-90)<=7) ? 90 : a;
          }
        }
      }
      if(b.hasAttribute("data-len")){
        lenKey = b.getAttribute("data-len");
        $all("[data-len]", root).forEach(function(x){ x.setAttribute("aria-pressed", x===b?"true":"false"); });
      }
      draw();
    });
    root._setAngle = function(a){ angle = snap(a); draw(); };
    root._setLen = function(k){ lenKey=k; $all("[data-len]", root).forEach(function(x){ x.setAttribute("aria-pressed", x.getAttribute("data-len")===k?"true":"false"); }); draw(); };
  }

  // ---------- Widget 3: count combined angles ----------
  const RAY3 = [150, 90, 30];
  const RAY4 = [155, 110, 70, 30];
  const LAB3 = ["甲","乙","丙"];
  const LAB4 = ["甲","乙","丙","丁"];
  const STEP3 = [
    {a:0,b:1,name:"角甲乙",kind:"挨着的小开口"},
    {a:1,b:2,name:"角乙丙",kind:"挨着的小开口"},
    {a:0,b:2,name:"角甲丙",kind:"合在一起的开口"}
  ];
  const STEP4 = [
    {a:0,b:1,name:"角甲乙",kind:"挨着的小开口"},
    {a:1,b:2,name:"角乙丙",kind:"挨着的小开口"},
    {a:2,b:3,name:"角丙丁",kind:"挨着的小开口"},
    {a:0,b:2,name:"角甲丙",kind:"合在一起的开口"},
    {a:1,b:3,name:"角乙丁",kind:"合在一起的开口"},
    {a:0,b:3,name:"角甲丁",kind:"合在一起的开口"}
  ];
  const COLORS = ["#e15b4a","#e07a2f","#2f7d57","#3d8eae","#8a5a9c","#c48a45"];

  function initCount(root){
    const svg = $("svg", root);
    const status = $("[data-status]", root);
    let nRays = 4;
    let step = -1; // -1 none, 0..len-1 one angle, -2 all names
    function rays(){ return nRays===3 ? RAY3 : RAY4; }
    function labs(){ return nRays===3 ? LAB3 : LAB4; }
    function steps(){ return nRays===3 ? STEP3 : STEP4; }
    function draw(){
      clearSvg(svg);
      svg.appendChild(svgEl("rect", {width:"390", height:"330", fill:BG}));
      const vx=195, vy=225, L=135, list=rays(), names=labs(), st=steps();
      function drawRays(){
        list.forEach(function(deg, i){
          const p = polar(vx,vy,deg,L);
          svg.appendChild(svgEl("line", {x1:vx,y1:vy,x2:p.x,y2:p.y,stroke:INK,"stroke-width":"5","stroke-linecap":"round"}));
          const lp = polar(vx,vy,deg, L+28);
          let anchor = "middle";
          if(lp.x < vx-20) anchor="end";
          if(lp.x > vx+20) anchor="start";
          svg.appendChild(svgText(lp.x, lp.y+8, names[i], {"text-anchor":anchor, "font-weight":"bold"}));
        });
        svg.appendChild(svgEl("circle", {cx:vx,cy:vy,r:"6",fill:INK}));
      }
      function paint(pair, color){
        const d1 = list[pair.a], d2 = list[pair.b];
        const lo = Math.min(d1,d2), hi=Math.max(d1,d2);
        svg.appendChild(svgEl("path", {d:sectorPath(vx,vy,lo,hi,78), fill:color, "fill-opacity":"0.55"}));
      }
      if(step===-2){
        // only paint adjacent small openings, so the picture stays clear;
        // combined angles are listed in the status, and can be seen one by one.
        st.forEach(function(p,i){
          if(p.b === p.a+1) paint(p, COLORS[i%COLORS.length]);
        });
        drawRays();
        status.textContent = nRays===3
          ? "三条纸条一共 3 个角：角甲乙、角乙丙（挨着的），还有合在一起的角甲丙。"
          : "四条纸条一共 6 个角：角甲乙、角乙丙、角丙丁（挨着的），还有合在一起的角甲丙、角乙丁、角甲丁。";
      } else if(step>=0){
        const p = st[step];
        paint(p, COLORS[step%COLORS.length]);
        drawRays();
        const kindLine = p.kind;
        status.textContent = "第 " + (step+1) + " 个是" + p.name + "，是" + kindLine + "。已经看到 " + (step+1) + " 个角。";
        if(step===st.length-1){
          status.textContent = (nRays===3
            ? "三条纸条一共 3 个角："
            : "四条纸条一共 6 个角：") + "最后一个是" + p.name + "，是" + kindLine + "。不要漏掉合在一起的开口。";
        }
      } else {
        drawRays();
        status.textContent = (nRays===3 ? "现在是三条纸条。" : "现在是四条纸条。") + "还没有开始数。点「看下一个角」，一个一个看。";
      }
      root.dataset.rays = String(nRays);
      root.dataset.step = String(step);
      root.dataset.total = String(steps().length);
    }
    draw();
    root.addEventListener("click", function(e){
      const b = e.target.closest("[data-count]");
      if(!b || !root.contains(b)) return;
      const cmd = b.getAttribute("data-count");
      if(cmd==="3" || cmd==="4"){
        nRays = Number(cmd);
        step = -1;
        $all("[data-count='3'],[data-count='4']", root).forEach(function(x){ x.setAttribute("aria-pressed", x.getAttribute("data-count")===cmd?"true":"false"); });
      } else if(cmd==="next"){
        const max = steps().length-1;
        if(step===-2) step = max;
        else if(step < max) step += 1;
      } else if(cmd==="reset"){
        step = -1;
      } else if(cmd==="all"){
        step = -2;
      }
      draw();
    });
    root._setRays = function(n){
      nRays=n; step=-1;
      $all("[data-count='3'],[data-count='4']", root).forEach(function(x){
        x.setAttribute("aria-pressed", x.getAttribute("data-count")===String(n)?"true":"false");
      });
      draw();
    };
    root._next = function(){ const max=steps().length-1; if(step<max) step+=1; draw(); };
    root._all = function(){ step=-2; draw(); };
  }

  // ---------- Drag labels (widget 4 and q2) ----------
  function initDragAssign(root, opts){
    const immediate = !!opts.immediate;
    const correct = opts.correct;
    const status = $("[data-status]", root);
    function chips(){ return $all("[data-chip]", root); }
    function slots(){ return $all("[data-slot]", root); }
    function placeChip(chip, slot){
      const old = slot.querySelector("[data-chip]");
      if(old && old!==chip){
        const tray = $("[data-tray]", root);
        if(tray) tray.appendChild(old);
      }
      slot.appendChild(chip);
      chip.style.position = "";
      chip.style.left = "";
      chip.style.top = "";
      chip.style.width = "";
      chip.classList.remove("dragging");
    }
    function returnChip(chip){
      const tray = $("[data-tray]", root);
      if(tray) tray.appendChild(chip);
      chip.style.position = "";
      chip.style.left = "";
      chip.style.top = "";
      chip.style.width = "";
      chip.classList.remove("dragging");
    }
    function currentMap(){
      const m = {};
      slots().forEach(function(s){
        const c = s.querySelector("[data-chip]");
        m[s.getAttribute("data-slot")] = c ? c.getAttribute("data-chip") : "";
      });
      return m;
    }
    function allFilled(){
      return slots().every(function(s){ return s.querySelector("[data-chip]"); });
    }
    function allCorrect(){
      const m = currentMap();
      return Object.keys(correct).every(function(k){ return m[k]===correct[k]; });
    }
    function afterPlace(chip, slot){
      if(!immediate){
        if(status) status.textContent = allFilled() ? "三个名字都放好了。可以再改，或去下面做练习。" : "继续把名字拖到空位上。";
        return;
      }
      const key = slot.getAttribute("data-slot");
      const val = chip.getAttribute("data-chip");
      if(val !== correct[key]){
        returnChip(chip);
        if(status) status.textContent = "这个名字和这边不配，再试试。";
        return;
      }
      if(status){
        status.textContent = allCorrect()
          ? "都放对了。三角尺只有直角和锐角，没有钝角；圆角卡片是 0 个角、4 条线段；V 形口是一个角。"
          : "放对了。再放剩下的。";
      }
    }
    chips().forEach(function(chip){
      chip.addEventListener("pointerdown", function(ev){
        if(ev.button!=null && ev.button!==0) return;
        const rect = chip.getBoundingClientRect();
        const ox = ev.clientX - rect.left, oy = ev.clientY - rect.top;
        const w = rect.width;
        chip.classList.add("dragging");
        chip.style.position = "fixed";
        chip.style.left = rect.left+"px";
        chip.style.top = rect.top+"px";
        chip.style.width = w+"px";
        chip.style.zIndex = "30";
        document.body.appendChild(chip);
        try{ chip.setPointerCapture(ev.pointerId); }catch(err){}
        ev.preventDefault();
        function move(e){
          chip.style.left = (e.clientX - ox)+"px";
          chip.style.top = (e.clientY - oy)+"px";
          const cx = e.clientX, cy = e.clientY;
          slots().forEach(function(s){
            const r = s.getBoundingClientRect();
            const hit = cx>=r.left && cx<=r.right && cy>=r.top && cy<=r.bottom;
            s.classList.toggle("over", hit);
          });
        }
        function up(e){
          slots().forEach(function(s){ s.classList.remove("over"); });
          let dropped=null;
          slots().forEach(function(s){
            const r = s.getBoundingClientRect();
            if(e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom) dropped=s;
          });
          chip.style.zIndex = "";
          if(dropped){
            placeChip(chip, dropped);
            afterPlace(chip, dropped);
          } else {
            returnChip(chip);
          }
          chip.removeEventListener("pointermove", move);
          chip.removeEventListener("pointerup", up);
          chip.removeEventListener("pointercancel", up);
        }
        chip.addEventListener("pointermove", move);
        chip.addEventListener("pointerup", up);
        chip.addEventListener("pointercancel", up);
      });
    });
    function resetAssign(){
      const allowed = Object.keys(correct).length ? Object.values(correct) : [];
      const tray = $("[data-tray]", root);
      $all("[data-chip]").forEach(function(c){
        const k = c.getAttribute("data-chip");
        if(allowed.indexOf(k)<0) return;
        if(tray) tray.appendChild(c);
        c.style.position = "";
        c.style.left = "";
        c.style.top = "";
        c.style.width = "";
        c.style.zIndex = "";
        c.classList.remove("dragging");
      });
      if(status) status.textContent = opts.resetText || "把名字拖到对的东西上。";
    }
    const rst = $("[data-assign-reset]", root);
    if(rst){ rst.addEventListener("click", resetAssign); }
    root._currentMap = currentMap;
    root._allFilled = allFilled;
    root._allCorrect = allCorrect;
    root._place = function(slotKey, chipKey){
      const slot = $('[data-slot="'+slotKey+'"]', root);
      const chip = $('[data-chip="'+chipKey+'"]', root) || $all('[data-chip="'+chipKey+'"]').filter(function(c){ return root.contains(c) || true; })[0];
      if(slot && chip){ placeChip(chip, slot); if(immediate) afterPlace(chip, slot); }
    };
    root._reset = resetAssign;
  }


  // ---------- Official practice (KejianReport) ----------
  var pageId = "sill-bloom-lianxi";
  var questions = (typeof SillBloomQuestions !== "undefined") ? SillBloomQuestions : [];
  var byId = {};
  questions.forEach(function (q) { byId[q.id] = q; });

  function report() { return window.KejianReport; }
  var solved = {};
  var misses = {};

  function fb(id, text, ok) {
    var el = document.getElementById("fb-" + id);
    if (!el) return;
    el.textContent = text || "";
    el.className = "feedback fb" + (ok ? " ok" : "");
  }
  function showExplain(id, on) {
    var box = document.getElementById("ans-" + id);
    if (!box) return;
    box.hidden = !on;
    if (on) box.open = true;
    else box.open = false;
  }
  function progress() {
    var n = questions.filter(function (q) { return solved[q.id]; }).length;
    var t = "已做对 " + n + " / " + questions.length + " 题";
    ["prog", "snProg", "progress"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.textContent = t;
    });
    return t;
  }

  function q1Selected() {
    var sec = document.getElementById("box-q1") || document.getElementById("q1");
    if (!sec) return [];
    return $all("button[data-val][aria-pressed='true']", sec).map(function (b) { return b.getAttribute("data-val"); }).sort();
  }
  function q2Map() {
    var box = document.getElementById("box-q2") || document.getElementById("q2");
    if (box && box._currentMap) return box._currentMap();
    return { jia: "", yi: "", bing: "" };
  }
  function q3Val(which) {
    var sec = document.getElementById("box-q3") || document.getElementById("q3");
    return sec ? (sec.dataset["ang" + which] || "") : "";
  }
  function q4Found() {
    var sec = document.getElementById("box-q4") || document.getElementById("q4");
    var raw = (sec && sec.dataset.found) ? sec.dataset.found : "";
    return raw ? raw.split(",").filter(Boolean) : [];
  }
  function q5Vals() {
    var a = document.querySelector("input[name=q5a]:checked");
    var b = document.querySelector("input[name=q5b]:checked");
    return { a: a ? a.value : "", b: b ? b.value : "" };
  }

  function readState(id) {
    if (id === "q1") return q1Selected().join(",");
    if (id === "q2") {
      var m = q2Map();
      return [m.jia, m.yi, m.bing].join(",");
    }
    if (id === "q3") return [q3Val("a"), q3Val("b"), q3Val("c")].join(",");
    if (id === "q4") return q4Found().slice().sort().join(",");
    if (id === "q5") {
      var v = q5Vals();
      return v.a + "," + v.b;
    }
    return "";
  }
  function isIncomplete(id) {
    if (id === "q1") {
      var on = q1Selected();
      if (on.length === 0) return true;
      var correct = ["1", "3"];
      var extra = on.some(function (v) { return correct.indexOf(v) < 0; });
      var missing = correct.some(function (v) { return on.indexOf(v) < 0; });
      return !extra && missing;
    }
    if (id === "q2") {
      var m = q2Map();
      return !(m.jia && m.yi && m.bing);
    }
    if (id === "q3") return !(q3Val("a") && q3Val("b") && q3Val("c"));
    if (id === "q4") return q4Found().length === 0;
    if (id === "q5") {
      var v = q5Vals();
      return !(v.a && v.b);
    }
    return false;
  }
  function isCorrect(id) {
    var q = byId[id];
    if (!q) return false;
    if (id === "q4") return readState(id) === q.answer.split(",").slice().sort().join(",");
    return readState(id) === q.answer;
  }

  function extrasObject() {
    return {
      q1: q1Selected(),
      q2: q2Map(),
      q3: { a: q3Val("a"), b: q3Val("b"), c: q3Val("c") },
      q4: { found: q4Found().join(",") },
      q5: q5Vals()
    };
  }
  function recordExtras() {
    var r = report();
    if (r && r.updatePageExtras) r.updatePageExtras({ values: extrasObject() });
  }

  function mark(q) {
    solved[q.id] = true;
    var box = document.getElementById("box-" + q.id);
    if (box) box.classList.add("done");
    var el = document.getElementById("fb-" + q.id);
    if (!(el && el.textContent)) fb(q.id, "核对相符。", true);
    progress();
  }
  function paint() { progress(); }

  function markMiss(id, record) {
    misses[id] = (misses[id] || 0) + 1;
    var r = report();
    if (r && r.miss) r.miss(id, record);
    if (misses[id] >= 2) {
      fb(id, "再看一看讲解。");
      showExplain(id, true);
    } else {
      fb(id, (byId[id] && byId[id].hint) || "再看一看。");
      showExplain(id, false);
    }
    recordExtras();
  }
  function markPass(id, record) {
    solved[id] = true;
    fb(id, "核对相符。", true);
    showExplain(id, false);
    var box = document.getElementById("box-" + id);
    if (box) box.classList.add("done");
    var r = report();
    if (r && r.pass) r.pass(id, record);
    progress();
    recordExtras();
  }

  function check(id) {
    if (solved[id]) return;
    if (isIncomplete(id)) {
      fb(id, "先把这一题选完再核对。现在不算错。");
      showExplain(id, false);
      return;
    }
    var rec = readState(id);
    if (isCorrect(id)) markPass(id, rec);
    else markMiss(id, rec);
  }

  function resetQ(id) {
    solved[id] = false;
    misses[id] = 0;
    fb(id, "");
    showExplain(id, false);
    var box = document.getElementById("box-" + id);
    if (box) box.classList.remove("done");
    var sec = box || document.getElementById(id);
    if (!sec) { recordExtras(); progress(); return; }
    $all("button[aria-pressed='true']", sec).forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    $all("input[type=radio]", sec).forEach(function (i) { i.checked = false; });
    $all("[data-pick].picked", sec).forEach(function (g) { g.classList.remove("picked"); g.setAttribute("aria-pressed", "false"); });
    if (id === "q2" && sec._reset) sec._reset();
    if (id === "q3") {
      sec.dataset.anga = ""; sec.dataset.angb = ""; sec.dataset.angc = "";
      $all("[data-ang-lab]", sec).forEach(function (t) { t.textContent = "？"; });
      var who = $("[data-q3who]", sec);
      if (who) who.textContent = "请先点图上的 A、B 或 C。";
    }
    if (id === "q4") {
      sec.dataset.found = "";
      sec.dataset.sel = "";
      sec.dataset.hi = "";
      renderQ4(sec);
    }
    if (id === "q5") {
      sec.dataset.corners = "";
      sec.dataset.sides = "";
      var st = $("[data-q5live]", sec);
      if (st) st.textContent = "先点四个圆圆的转角，再点四条直边。";
      $all("[data-hit].on", sec).forEach(function (x) { x.classList.remove("on"); });
    }
    recordExtras();
    progress();
  }

  function applyExtras(values) {
    if (!values) return;
    var v1 = values.q1;
    if (v1 && v1.length) {
      var sec = document.getElementById("box-q1");
      v1.forEach(function (val) {
        var btn = sec && sec.querySelector("button[data-val='" + val + "']");
        if (btn) {
          btn.setAttribute("aria-pressed", "true");
          var g = sec.querySelector("[data-pick='" + val + "']");
          if (g) { g.classList.add("picked"); g.setAttribute("aria-pressed", "true"); }
        }
      });
    }
    var v2 = values.q2;
    var q2 = document.getElementById("box-q2");
    if (v2 && q2 && q2._place) {
      if (v2.jia) q2._place("jia", v2.jia);
      if (v2.yi) q2._place("yi", v2.yi);
      if (v2.bing) q2._place("bing", v2.bing);
    }
    var v3 = values.q3;
    var q3 = document.getElementById("box-q3");
    if (v3 && q3) {
      q3.dataset.anga = v3.a || "";
      q3.dataset.angb = v3.b || "";
      q3.dataset.angc = v3.c || "";
      $all("[data-ang-lab]", q3).forEach(function (t) {
        var k = t.getAttribute("data-ang-lab");
        t.textContent = q3.dataset["ang" + k] || "？";
      });
    }
    var v4 = values.q4;
    var q4 = document.getElementById("box-q4");
    if (v4 && q4) {
      q4.dataset.found = v4.found || "";
      renderQ4(q4);
    }
    var v5 = values.q5;
    if (v5) {
      if (v5.a) {
        var ia = document.querySelector("input[name=q5a][value='" + v5.a + "']");
        if (ia) ia.checked = true;
      }
      if (v5.b) {
        var ib = document.querySelector("input[name=q5b][value='" + v5.b + "']");
        if (ib) ib.checked = true;
      }
    }
  }

  function restore() {
    var r = report();
    if (r && r.restorePractice) {
      r.restorePractice({ pageId: pageId, questions: questions, solved: solved, misses: misses, mark: mark, paint: paint });
    }
    questions.forEach(function (q) {
      if (Number(misses[q.id] || 0) >= 2) showExplain(q.id, true);
    });
    try {
      var saved = JSON.parse(window.localStorage.getItem("kejian-report-v1:" + pageId));
      applyExtras(saved && saved.pageExtras && saved.pageExtras.values);
    } catch (e) {}
    progress();
  }

  // reuse widget inits for practice interactions
  function initQ1(sec) {
    $all("[data-pick]", sec).forEach(function (g) {
      g.addEventListener("click", function () {
        if (solved.q1) return;
        var on = g.classList.toggle("picked");
        g.setAttribute("aria-pressed", on ? "true" : "false");
        var v = g.getAttribute("data-pick");
        var btn = $("button[data-val='" + v + "']", sec);
        if (btn) btn.setAttribute("aria-pressed", on ? "true" : "false");
        recordExtras();
      });
    });
  }
  function initQ3(sec) {
    var current = "a";
    function refresh() {
      $all("[data-ang-lab]", sec).forEach(function (t) {
        var k = t.getAttribute("data-ang-lab");
        t.textContent = sec.dataset["ang" + k] || "？";
      });
      var who = $("[data-q3who]", sec);
      var name = { a: "A", b: "B", c: "C" }[current];
      if (who) who.textContent = "刚才点的是 " + name + "。它是什么角？";
    }
    $all("[data-vertex]", sec).forEach(function (g) {
      g.addEventListener("click", function () {
        if (solved.q3) return;
        current = g.getAttribute("data-vertex");
        refresh();
      });
    });
    $all("[data-q3set]", sec).forEach(function (b) {
      b.addEventListener("click", function () {
        if (solved.q3) return;
        sec.dataset["ang" + current] = b.getAttribute("data-q3set");
        refresh();
        recordExtras();
      });
    });
    refresh();
  }
  var Q4PAIRS = {
    "OA,OB": "AOB", "OB,OA": "AOB",
    "OB,OC": "BOC", "OC,OB": "BOC",
    "OA,OC": "AOC", "OC,OA": "AOC"
  };
  var Q4RAYS = { OA: 140, OB: 80, OC: 30 };
  function renderQ4(sec) {
    var svg = $("svg", sec);
    if (!svg) return;
    clearSvg(svg);
    svg.appendChild(svgEl("rect", { width: "390", height: "310", fill: BG }));
    var vx = 195, vy = 220, L = 125;
    var found = (sec.dataset.found || "").split(",").filter(Boolean);
    var sel = (sec.dataset.sel || "").split(",").filter(Boolean);
    var highlight = sec.dataset.hi;
    var pair = null;
    if (highlight && highlight.indexOf(",") >= 0) pair = highlight.split(",");
    else if (sel.length === 2 && Q4PAIRS[sel.join(",")]) pair = sel;
    if (pair) {
      var d1 = Q4RAYS[pair[0]], d2 = Q4RAYS[pair[1]];
      var lo = Math.min(d1, d2), hi = Math.max(d1, d2);
      var name = Q4PAIRS[pair.join(",")];
      var col = name === "AOC" ? "#3d8eae" : name === "AOB" ? "#e07a2f" : "#2f7d57";
      svg.appendChild(svgEl("path", { d: sectorPath(vx, vy, lo, hi, 80), fill: col, "fill-opacity": "0.55" }));
    }
    ["OA", "OB", "OC"].forEach(function (name) {
      var p = polar(vx, vy, Q4RAYS[name], L);
      var on = sel.indexOf(name) >= 0;
      svg.appendChild(svgEl("line", { x1: vx, y1: vy, x2: p.x, y2: p.y, stroke: on ? "#174f40" : INK, "stroke-width": on ? "7" : "5", "stroke-linecap": "round" }));
      var lp = polar(vx, vy, Q4RAYS[name], L + 24);
      var g = svgEl("g", { "data-ray": name, style: "cursor:pointer" });
      g.appendChild(svgEl("circle", { cx: lp.x, cy: lp.y, r: "22", fill: on ? "#174f40" : "#fff", stroke: "#174f40", "stroke-width": "3" }));
      g.appendChild(svgText(lp.x, lp.y + 7, name.replace("O", ""), { fill: on ? "#fff" : "#174f40", "font-weight": "bold" }));
      svg.appendChild(g);
    });
    svg.appendChild(svgEl("circle", { cx: vx, cy: vy, r: "6", fill: INK }));
    var list = $("[data-q4list]", sec);
    if (list) {
      list.textContent = found.length ? ("已经记下：" + found.map(function (n) { return "角" + n; }).join("、")) : "还没有记下角。";
    }
  }
  function initQ4(sec) {
    renderQ4(sec);
    var svg = $("svg", sec);
    svg.addEventListener("click", function (ev) {
      if (solved.q4) return;
      var g = ev.target.closest("[data-ray]");
      if (!g) return;
      var name = g.getAttribute("data-ray");
      var sel = (sec.dataset.sel || "").split(",").filter(Boolean);
      var i = sel.indexOf(name);
      if (i >= 0) sel.splice(i, 1);
      else {
        if (sel.length >= 2) sel = [];
        sel.push(name);
      }
      sec.dataset.sel = sel.join(",");
      if (sel.length === 2 && Q4PAIRS[sel.join(",")]) sec.dataset.hi = sel.join(",");
      renderQ4(sec);
    });
    var save = $("[data-q4save]", sec);
    if (save) save.addEventListener("click", function () {
      if (solved.q4) return;
      var sel = (sec.dataset.sel || "").split(",").filter(Boolean);
      var live = $("[data-q4list]", sec);
      if (sel.length !== 2 || !Q4PAIRS[sel.join(",")]) {
        if (live) live.textContent = (q4Found().length ? ("已经记下：" + q4Found().map(function (n) { return "角" + n; }).join("、") + "。") : "") + "请先点两根不同的纸条，再记下。";
        return;
      }
      var name = Q4PAIRS[sel.join(",")];
      var found = q4Found();
      if (found.indexOf(name) < 0) found.push(name);
      sec.dataset.found = found.join(",");
      sec.dataset.sel = "";
      renderQ4(sec);
      recordExtras();
    });
    $all("[data-q4show]", sec).forEach(function (b) {
      b.addEventListener("click", function () {
        var pair = b.getAttribute("data-q4show");
        if (pair === "none") { sec.dataset.hi = ""; sec.dataset.sel = ""; }
        else { sec.dataset.hi = pair; sec.dataset.sel = ""; }
        renderQ4(sec);
      });
    });
  }
  function initQ5(sec) {
    var live = $("[data-q5live]", sec);
    function refresh() {
      var c = (sec.dataset.corners || "").split(",").filter(Boolean);
      var s = (sec.dataset.sides || "").split(",").filter(Boolean);
      if (live) live.textContent = "已点转角 " + c.length + " 个（都不是角），已点边 " + s.length + " 条（都是线段）。";
    }
    $all("[data-hit]", sec).forEach(function (g) {
      g.addEventListener("click", function () {
        var kind = g.getAttribute("data-hit");
        var id = g.getAttribute("data-id");
        g.classList.add("on");
        if (kind === "corner") {
          var arr = (sec.dataset.corners || "").split(",").filter(Boolean);
          if (arr.indexOf(id) < 0) arr.push(id);
          sec.dataset.corners = arr.join(",");
        } else {
          var arr = (sec.dataset.sides || "").split(",").filter(Boolean);
          if (arr.indexOf(id) < 0) arr.push(id);
          sec.dataset.sides = arr.join(",");
        }
        refresh();
      });
    });
    $all("input[type=radio]", sec).forEach(function (el) {
      el.addEventListener("change", function () { if (!solved.q5) recordExtras(); });
    });
  }

  function boot() {
    var q1 = document.getElementById("box-q1"); if (q1) initQ1(q1);
    var q2 = document.getElementById("box-q2");
    if (q2) {
      initDragAssign(q2, { immediate: false, correct: { jia: "钝角", yi: "直角", bing: "锐角" }, resetText: "把「锐角」「直角」「钝角」拖到甲、乙、丙下面。" });
    }
    var q3 = document.getElementById("box-q3"); if (q3) initQ3(q3);
    var q4 = document.getElementById("box-q4"); if (q4) initQ4(q4);
    var q5 = document.getElementById("box-q5"); if (q5) initQ5(q5);

    document.addEventListener("click", function (e) {
      var tgl = e.target.closest("#box-q1 button[data-val]");
      if (tgl) {
        if (solved.q1) return;
        var on = tgl.getAttribute("aria-pressed") === "true";
        tgl.setAttribute("aria-pressed", on ? "false" : "true");
        var v = tgl.getAttribute("data-val");
        var g = document.querySelector("#box-q1 [data-pick='" + v + "']");
        if (g) {
          g.classList.toggle("picked", !on);
          g.setAttribute("aria-pressed", !on ? "true" : "false");
        }
        recordExtras();
        return;
      }
      var chk = e.target.closest("[data-check]");
      if (chk) { check(chk.getAttribute("data-check")); progress(); return; }
      var rst = e.target.closest("[data-reset]");
      if (rst) { resetQ(rst.getAttribute("data-reset")); return; }
    });
    var sub = document.getElementById("submit-work");
    if (sub) sub.onclick = function () {
      if (report() && report().submit) report().submit();
    };

    if (window.SiteNav && SiteNav.mount) {
      window.SiteNav.mount({
        title: "窗台上的纸花练习",
        pageId: pageId,
        reportId: pageId,
        report: true,
        total: questions.length,
        progress: progress,
        dir: "../index.html"
      });
    }
    window.addEventListener("kejian-progress-synced", function (e) {
      if (e.detail && e.detail.pageId === pageId) restore();
    });
    var KR = report();
    var mounted = KR && KR.mount ? KR.mount({ id: pageId, name: "窗台上的纸花配套练习", questions: questions, noButton: true }) : null;
    if (mounted && typeof mounted.then === "function") mounted.then(restore);
    else restore();
    paint();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.SillBloomPractice = {
    pageId: pageId,
    total: questions.length,
    reportId: pageId,
    check: check,
    resetQ: resetQ,
    isIncomplete: isIncomplete,
    isCorrect: isCorrect,
    readState: readState,
    _state: function () { return { solved: solved, misses: misses, values: extrasObject() }; }
  };
})();
