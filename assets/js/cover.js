/* =========================================================
   非遗志 · 开场封面
   锁屏 → 墨点 / 视差 → 点击进入 → 淡出并解锁正文
   ========================================================= */
(function () {
  "use strict";

  var cover = document.getElementById("cover");
  var btn = document.getElementById("enterBtn");
  if (!cover || !btn) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var leaving = false;

  /* ---------- 1. 锁住正文 ---------- */
  document.body.classList.add("is-locked");

  var hiddenRegions = [];
  ["siteHeader", "main", "siteFooter"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.setAttribute("aria-hidden", "true");
      hiddenRegions.push(el);
    }
  });

  /* ---------- 2. 漂浮墨点 ---------- */
  function spawnSparks() {
    if (reduce) return;
    var n = window.innerWidth < 700 ? 9 : 16;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var s = document.createElement("span");
      s.className = "spark";
      s.style.left = (Math.random() * 100).toFixed(2) + "%";
      s.style.top = (Math.random() * 100).toFixed(2) + "%";
      s.style.setProperty("--sz", (2 + Math.random() * 4.5).toFixed(1) + "px");
      s.style.setProperty("--dur", (11 + Math.random() * 11).toFixed(1) + "s");
      s.style.setProperty("--delay", (-Math.random() * 18).toFixed(1) + "s");
      s.style.setProperty("--dx", ((Math.random() - 0.5) * 46).toFixed(0) + "px");
      frag.appendChild(s);
    }
    cover.appendChild(frag);
  }

  /* ---------- 3. 鼠标视差 ---------- */
  function initParallax() {
    if (reduce || !canHover) return;
    var arts = Array.prototype.slice.call(cover.querySelectorAll(".cover__art"));
    var mx = 0, my = 0, raf = null;

    function apply() {
      raf = null;
      arts.forEach(function (art) {
        var depth = parseFloat(art.dataset.depth || "12");
        art.style.transform = "translate3d(" + (mx * depth).toFixed(2) + "px," +
                              (my * depth).toFixed(2) + "px,0)";
      });
    }

    cover.addEventListener("mousemove", function (e) {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(apply);
    });

    cover.addEventListener("mouseleave", function () {
      mx = 0; my = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    });
  }

  /* ---------- 4. 进入 ---------- */
  function enter() {
    if (leaving) return;
    leaving = true;

    cover.classList.add("is-leaving");
    document.body.classList.add("is-entered");
    btn.setAttribute("aria-disabled", "true");
    btn.blur();

    var done = function () {
      cover.setAttribute("hidden", "");
      cover.style.display = "none";
      document.body.classList.remove("is-locked");
      hiddenRegions.forEach(function (el) { el.removeAttribute("aria-hidden"); });

      var main = document.getElementById("main");
      if (main) {
        main.setAttribute("tabindex", "-1");
        main.focus({ preventScroll: true });
      }
      document.dispatchEvent(new CustomEvent("cover:entered"));
    };

    if (reduce) {
      done();
    } else {
      setTimeout(done, 950);
    }
  }

  btn.addEventListener("click", enter);

  document.addEventListener("keydown", function (e) {
    if (leaving) return;
    if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
      if (document.activeElement === btn) return; /* 交给按钮自身的默认行为 */
      e.preventDefault();
      enter();
    }
  });

  /* ---------- 5. 重看开场 ---------- */
  var replay = document.getElementById("replayCover");
  if (replay) {
    replay.addEventListener("click", function (e) {
      e.preventDefault();
      var url = window.location.pathname + window.location.search;
      window.location.replace(url);
    });
  }

  /* ---------- 6. 扇面排版 ---------- */
  /* 把两行标题按两条同心弧排成扇面，每字沿半径旋转；圆心与折扇线稿对齐 */
  function layoutFan() {
    var fan = document.getElementById("fanText");
    if (!fan) return;
    var chars = fan.querySelectorAll(".fan__char");
    if (!chars.length) return;

    var cs = window.getComputedStyle(fan);
    var r1 = parseFloat(cs.getPropertyValue("--r1")) || 306;
    var r2 = parseFloat(cs.getPropertyValue("--r2")) || 424;
    var sp = parseFloat(cs.getPropertyValue("--sp")) || 88;
    var radius = { "1": r1, "2": r2 };

    var groups = {};
    Array.prototype.forEach.call(chars, function (el) {
      var line = el.getAttribute("data-line") || "2";
      (groups[line] = groups[line] || []).push(el);
    });

    Object.keys(groups).forEach(function (line) {
      var arr = groups[line];
      var R = radius[line] || r2;
      var n = arr.length;
      var step = sp / R; /* 弧度：相邻字的圆心角 */

      arr.forEach(function (el, i) {
        var th = (i - (n - 1) / 2) * step;
        var dx = R * Math.sin(th);
        var dy = -R * Math.cos(th);
        el.style.transform =
          "translate(-50%,-50%) translate(" + dx.toFixed(2) + "px," + dy.toFixed(2) + "px)" +
          " rotate(" + (th * 180 / Math.PI).toFixed(3) + "deg)";
      });
    });
  }

  var fanTimer = null;
  function scheduleFan() {
    clearTimeout(fanTimer);
    fanTimer = setTimeout(layoutFan, 120);
  }
  window.addEventListener("resize", scheduleFan);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(layoutFan);
  }

  /* ---------- 7. 初始化 ---------- */
  spawnSparks();
  initParallax();
  layoutFan();

  /* 动画结束后把焦点交给"进入"按钮，方便键盘用户 */
  setTimeout(function () {
    if (!leaving) btn.focus({ preventScroll: true });
  }, reduce ? 0 : 1900);
})();
