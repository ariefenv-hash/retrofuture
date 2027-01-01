/* GENERATED — 由 scripts/port-engine.mjs 从 legacy/js/core/interaction.js 机械转换。
 * 函数体逐字保留（几何 / 时间轴 / 动画取值零改写）；仅 IIFE 包装换成 ESM install(RF)。
 * 不要手改本文件，改 legacy 后重跑生成器。 */
// @ts-nocheck
/* ============================================================
   interaction.js — 视角互换、命中、档案、标签飞行、自动巡航
   ============================================================ */
export function install(RF: any) {
  'use strict';
  var C = RF.C, S = RF.S;
  var el = {};
  var state = {
    tFrom: 0, tTo: 0, tStart: -1, tDur: 1.55,
    shiftLocked: true, selected: null, hover: null,
    lastInput: 0, cruiseTimer: null, cruiseOn: true,
    dragging: false, moved: false, px: 0, py: 0
  };
  RF.selected = null; RF.hover = null;
  RF.faceTexts = [];

  function $(id) { return document.getElementById(id); }
  function smooth(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }
  function pad(n) { return String(n).padStart(2, '0'); }

  function markInput() {
    state.lastInput = performance.now();
    if (state.cruiseTimer) { clearTimeout(state.cruiseTimer); state.cruiseTimer = null; }
  }

  // —— 视角互换（投影参数连续插值，非滤镜） ——
  function shift(force) {
    if (state.shiftLocked && force === undefined) return;
    markInput();
    var to = force !== undefined ? force : (state.tTo > 0.5 ? 0 : 1);
    state.tFrom = S.t; state.tTo = to; state.tStart = performance.now() / 1000;
    $('wipe').classList.remove('go');
    void $('wipe').offsetWidth;
    $('wipe').classList.add('go');
    RF.audio.shift(to === 1);
    $('btn-shift').classList.toggle('active', to === 1);
    $('btn-shift').innerHTML = to === 1
      ? '<svg class="ico"><use href="#i-flat"/></svg> ПЛОСКОСТЬ <small>回到平面</small>'
      : '<svg class="ico"><use href="#i-volume"/></svg> ОБЪЁМ <small>进入体积</small>';
    $('status-mode').textContent = to === 1 ? 'ПЕРСПЕКТИВА / 体积' : 'ОРТОГОНАЛЬ / 平面';
  }

  function updateT(timer) {
    if (state.tStart >= 0) {
      var k = smooth((timer - state.tStart) / state.tDur);
      S.t = state.tFrom + (state.tTo - state.tFrom) * k;
      if (k >= 1) state.tStart = -1;
    }
  }

  // —— 标签层：从平面排版锚点飞向三维挂点 ——
  function buildLabels() {
    var wrap = $('labels'); wrap.innerHTML = '';
    RF.ITEMS.forEach(function (it) {
      var d = document.createElement('div');
      d.className = 'lbl';
      d.dataset.id = it.id;
      d.innerHTML = '<svg class="ico pin"><use href="#i-pin"/></svg><b>' + pad(it.index) + '</b><span>' + it.id + '</span>';
      d.addEventListener('mouseenter', function () { RF.hover = it.id; });
      d.addEventListener('mouseleave', function () { RF.hover = null; });
      d.addEventListener('click', function (e) { e.stopPropagation(); markInput(); select(it.id); });
      wrap.appendChild(d);
    });
  }
  function updateLabels() {
    var t = S.t;
    var nodes = $('labels').children;
    for (var i = 0; i < nodes.length; i++) {
      var d = nodes[i], it = RF.ITEMS[i];
      var rev = RF.BUILD.state.itemReveal[it.id] || 0;
      var a = RF.project(it.x - it.w / 2, 0, it.z - it.d / 2);
      var b = RF.project(it.x, it.h * 0.62, it.z);
      var x = a.x - 16 + (b.x - (a.x - 16)) * t;
      var y = a.y - 11 + (b.y - 10 - (a.y - 11)) * t;
      d.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      d.classList.toggle('show', rev > 0.55);
      d.classList.toggle('on', RF.selected === it.id || RF.hover === it.id);
      d.classList.toggle('vol', t > 0.5);
    }
  }

  // —— 档案卡 ——
  function select(id) {
    RF.selected = id;
    var it = RF.byId(id);
    var card = $('dossier');
    if (!it) { card.classList.remove('open'); return; }
    RF.audio.click();
    var cat = RF.CATS[it.cat];
    $('dossier').innerHTML =
      '<div class="d-top"><span class="d-num">№ ' + pad(it.index) + '</span>' +
      '<span class="d-cat">' + cat.ru + ' / ' + cat.zh + '</span>' +
      '<button id="d-close" aria-label="关闭"><svg class="ico"><use href="#i-close"/></svg></button></div>' +
      '<h2 class="d-ru">' + it.ru + '</h2>' +
      '<div class="d-zh">' + it.zh + '</div>' +
      '<div class="d-rule"></div>' +
      '<div class="d-spec"><span>ШИФР</span>' + it.id +
      '<span>ГАБАРИТ</span>' + it.spec +
      '<span>КООРД.</span>X ' + it.x + ' · Z ' + it.z + '</div>' +
      '<div class="d-desc">' + it.desc + '</div>' +
      '<div class="d-foot"><button id="d-view">ПЛОСКИЙ ЗНАК <svg class="ico"><use href="#i-arrow"/></svg> ОБЪЁМ <span>在体积中查看</span></button>' +
      '<span class="d-mark">' + cat.mark + '</span></div>';
    card.classList.add('open');
    $('d-close').onclick = function () { select(null); };
    $('d-view').onclick = function () {
      markInput();
      if (state.tTo < 0.5) {
        // 每件物品带出一个专属观察方位；yaw 随 t 生效，故切换过程连续
        S.yaw = Math.atan2(it.z, it.x) * 0.45 - 0.55;
        S.pitch3 = RF.SCENES[RF.SCENE].view.pitch;
        shift(1);
      }
    };
    $('index').querySelectorAll('.ix').forEach(function (n) {
      n.classList.toggle('on', n.dataset.id === id);
    });
  }

  // —— 索引 ——
  function buildIndex() {
    var box = $('index'), html = '';
    Object.keys(RF.CATS).forEach(function (k) {
      var cat = RF.CATS[k];
      html += '<div class="ix-gr"><div class="ix-gt">' + cat.mark + ' / ' + cat.ru + '</div>';
      RF.ITEMS.filter(function (i) { return i.cat === k; }).forEach(function (it) {
        html += '<div class="ix" data-id="' + it.id + '"><b>' + pad(it.index) + '</b>' +
                '<span>' + it.zh + '</span><em>' + it.id + '</em>' +
                '<svg class="ico ix-arr"><use href="#i-chev"/></svg></div>';
      });
      html += '</div>';
    });
    box.innerHTML = html;
    box.querySelectorAll('.ix').forEach(function (n) {
      n.addEventListener('click', function () { markInput(); select(n.dataset.id); });
      n.addEventListener('mouseenter', function () { RF.hover = n.dataset.id; });
      n.addEventListener('mouseleave', function () { RF.hover = null; });
    });
  }

  // —— 命中检测 ——
  function hit(mx, my) {
    var best = null, bestD = 1e9, t = S.t;
    RF.ITEMS.forEach(function (it) {
      var p;
      if (t < 0.15) {
        p = RF.project(it.x, 0, it.z);
        var r = Math.max(it.w, it.d) / 2 * S.unit * 1.1;
        if (Math.abs(mx - p.x) < r && Math.abs(my - p.y) < r) {
          var d = (mx - p.x) * (mx - p.x) + (my - p.y) * (my - p.y);
          if (d < bestD) { bestD = d; best = it; }
        }
      } else {
        var pts = RF.corners(it, 0).concat(RF.corners(it, it.h));
        var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        pts.forEach(function (q) { var s = RF.project(q[0], q[1], q[2]); x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y); });
        if (mx >= x0 && mx <= x1 && my >= y0 && my <= y1) {
          var dep = RF.project(it.x, 0, it.z).depth;
          if (dep < bestD) { bestD = dep; best = it; }
        }
      }
    });
    return best ? best.id : null;
  }

  // —— 自动巡航：无人操作时自己演示一次互换 ——
  function scheduleCruise() {
    if (!state.cruiseOn || !RF.BUILD.state.done) return;
    var idle = performance.now() - state.lastInput;
    if (idle > 15000 && state.cruiseTimer === null) {
      state.cruiseTimer = setTimeout(function () {
        state.cruiseTimer = null;
        if (performance.now() - state.lastInput < 14000) return;
        shift(1);
        state.cruiseTimer = setTimeout(function () {
          state.cruiseTimer = null;
          shift(0);
          state.lastInput = performance.now();
        }, 9000);
      }, 60);
    }
  }

  // —— 状态栏 ——
  function updateHUD() {
    var b = RF.BUILD.state;
    $('status-phase').textContent = b.phaseName;
    $('status-sub').textContent = b.phaseZh + ' · ' + (b.done ? 'ГОТОВ' : 'СТРОИТЕЛЬСТВО');
    $('status-progress').textContent = pad(b.progress);
    $('status-bar').style.width = b.progress + '%';
    $('lock-note').textContent = b.done
      ? 'ГЕНПЛАН ГОТОВ · 视角互换已解锁'
      : 'ЗАМОК · 平面构建动画完成后解锁视角';
    document.body.classList.toggle('ready', b.done);
  }

  // —— 场景切换：回到平面、锁定互换、重建全部索引与标签 ——
  function setScene(id) {
    if (!RF.SCENES[id] || id === RF.SCENE) return;
    markInput();
    $('wipe').classList.remove('go');
    void $('wipe').offsetWidth;
    $('wipe').classList.add('go');
    RF.audio.shift(false);
    var sc = RF.activateScene(id);
    S.t = 0; state.tFrom = 0; state.tTo = 0; state.tStart = -1;
    state.shiftLocked = true;
    $('btn-shift').disabled = true;
    $('btn-shift').classList.remove('unlocked', 'active');
    $('btn-shift').innerHTML = '<svg class="ico"><use href="#i-volume"/></svg> ОБЪЁМ <small>进入体积</small>';
    $('status-mode').textContent = 'ОРТОГОНАЛЬ / 平面';
    RF.applyHUDText(sc);
    buildLabels(); buildIndex(); updateHUD();
    $('dossier').classList.remove('open');
    $('layer').value = 100;
  }

  function otherScene() { return RF.SCENE === 'orbita' ? 'slovo' : 'orbita'; }

  function init() {
    el.canvas = $('stage');
    buildLabels(); buildIndex(); updateHUD();
    document.querySelectorAll('.scene-sw button').forEach(function (b) {
      b.addEventListener('click', function () { setScene(b.dataset.scene); });
    });
    RF.BUILD.state.onDone = function () {
      state.shiftLocked = false;
      state.lastInput = performance.now();
      $('btn-shift').disabled = false;
      $('btn-shift').classList.add('unlocked');
      RF.audio.done();
      $('status-sub').textContent = 'ПЛАН УТВЕРЖДЁН · 已批准';
    };
    $('btn-shift').disabled = true;

    $('btn-shift').addEventListener('click', function () { shift(); });
    $('btn-replay').addEventListener('click', function () {
      markInput(); shift(0); state.shiftLocked = true; $('btn-shift').disabled = true;
      $('btn-shift').classList.remove('unlocked', 'active');
      $('btn-shift').innerHTML = '<svg class="ico"><use href="#i-volume"/></svg> ОБЪЁМ <small>进入体积</small>';
      $('status-mode').textContent = 'ОРТОГОНАЛЬ / 平面';
      RF.BUILD.replay(); RF.audio.click();
    });
    $('btn-sound').addEventListener('click', function () {
      $('btn-sound').classList.toggle('off', !RF.audio.toggle());
    });
    $('btn-cruise').addEventListener('click', function () {
      state.cruiseOn = !state.cruiseOn;
      $('btn-cruise').classList.toggle('off', !state.cruiseOn);
      markInput();
    });
    $('layer').addEventListener('input', function (e) {
      markInput(); if (S.t > 0.02) shift(0);
      RF.BUILD.seek(parseFloat(e.target.value) / 100);
      if (!RF.BUILD.state.done) {
        state.shiftLocked = true;
        $('btn-shift').disabled = true;
        $('btn-shift').classList.remove('unlocked', 'active');
      }
    });
    $('layer').addEventListener('change', function () {
      $('layer').value = 100;
      RF.BUILD.state.playing = true;   // 从所选施工层继续建造至解锁
    });

    // 指针：拖拽机位 / 点击命中
    var cv = el.canvas;
    cv.addEventListener('pointerdown', function (e) {
      state.dragging = true; state.moved = false;
      state.px = e.clientX; state.py = e.clientY;
      cv.setPointerCapture(e.pointerId); markInput();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!state.dragging) return;
      var dx = e.clientX - state.px, dy = e.clientY - state.py;
      state.px = e.clientX; state.py = e.clientY;
      if (Math.abs(dx) + Math.abs(dy) > 2) state.moved = true;
      if (S.t > 0.1) {
        S.yaw += dx * 0.006;
        S.pitch3 = Math.max(0.32, Math.min(1.48, S.pitch3 - dy * 0.004));
      } else {
        S.panX = Math.max(-90, Math.min(90, S.panX + dx * 0.55));
        S.panY = Math.max(-90, Math.min(90, S.panY + dy * 0.55));
      }
    });
    cv.addEventListener('pointerup', function (e) {
      if (!state.dragging) return;
      state.dragging = false;
      if (!state.moved) select(hit(e.clientX, e.clientY));
    });
    cv.addEventListener('wheel', function (e) {
      e.preventDefault(); markInput();
      S.zoom = Math.max(0.62, Math.min(1.9, S.zoom * (e.deltaY > 0 ? 0.93 : 1.07)));
      RF.resizeProjection(S.W, S.H, 1);
    }, { passive: false });

    document.addEventListener('keydown', function (e) {
      markInput();
      if (e.code === 'Space') { e.preventDefault(); shift(); }
      else if (e.code === 'Tab') { e.preventDefault(); setScene(otherScene()); }
      else if (e.key === 's' || e.key === 'S') setScene(otherScene());
      else if (e.key === 'r' || e.key === 'R') $('btn-replay').click();
      else if (e.key === 'Escape') select(null);
      else if (e.key === '1') { S.yaw = RF.SCENES[RF.SCENE].view.yaw; S.pitch3 = RF.SCENES[RF.SCENE].view.pitch; }
      else if (e.key === '2') { S.yaw = 0.72; S.pitch3 = 0.68; }
      else if (e.key === '3') { S.yaw = -1.15; S.pitch3 = 0.42; }
      else if (e.key === '+' || e.key === '=') { S.zoom = Math.min(1.9, S.zoom * 1.1); RF.resizeProjection(S.W, S.H, 1); }
      else if (e.key === '-') { S.zoom = Math.max(0.62, S.zoom / 1.1); RF.resizeProjection(S.W, S.H, 1); }
    });
  }

  function update(dt, timer) {
    updateT(timer);
    updateLabels();
    updateHUD();
    scheduleCruise();
  }

  RF.interaction = { init: init, update: update, shift: shift, select: select,
                     setScene: setScene, state: state };
}
