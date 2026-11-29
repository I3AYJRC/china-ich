/* =========================================================
   非遗志 · 交互脚本
   无依赖，原生 JS；所有内容来自 assets/js/data.js
   ========================================================= */
(function () {
  "use strict";

  var DATA = window.ICH || { categories: [], items: [], timeline: [], site: {} };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var catMap = {};
  DATA.categories.forEach(function (c) { catMap[c.id] = c; });

  /* ---------- 1. 门类卡片 ---------- */
  function renderCategories() {
    var grid = $("#catGrid");
    if (!grid) return;
    var counts = {};
    DATA.items.forEach(function (it) { counts[it.cat] = (counts[it.cat] || 0) + 1; });

    DATA.categories.forEach(function (c) {
      var el = document.createElement("button");
      el.type = "button";
      el.className = "cat reveal";
      el.dataset.cat = c.id;
      el.setAttribute("role", "listitem");
      el.innerHTML =
        '<span class="cat__no">' + c.no + "</span>" +
        '<span class="cat__name">' + c.name + "</span>" +
        '<span class="cat__desc">' + c.desc + "</span>" +
        '<span class="cat__count">' + (counts[c.id] || 0) + " 项精选</span>";
      el.addEventListener("click", function () {
        setFilter(c.id);
        var target = $("#items");
        if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
      grid.appendChild(el);
    });
  }

  /* ---------- 2. 筛选与搜索 ---------- */
  var state = { cat: "all", q: "" };

  function renderFilters() {
    var box = $("#filters");
    if (!box) return;
    var chips = [{ id: "all", name: "全部" }].concat(DATA.categories);
    chips.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (c.id === "all" ? " is-on" : "");
      b.dataset.cat = c.id;
      b.textContent = c.name;
      b.addEventListener("click", function () { setFilter(c.id); });
      box.appendChild(b);
    });
  }

  function setFilter(id) {
    state.cat = id;
    $(".filters") && Array.prototype.forEach.call($$(".chip"), function (b) {
      b.classList.toggle("is-on", b.dataset.cat === id);
    });
    Array.prototype.forEach.call($$(".cat"), function (b) {
      b.classList.toggle("is-on", b.dataset.cat === id);
    });
    renderItems();
  }

  function $$(sel) { return document.querySelectorAll(sel); }

  function matches(item) {
    if (state.cat !== "all" && item.cat !== state.cat) return false;
    if (!state.q) return true;
    var q = state.q.toLowerCase();
    var hay = [item.name, item.en, item.region, item.summary, item.levelText]
      .concat(item.tags || [])
      .join(" ")
      .toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  /* ---------- 3. 项目卡片 ---------- */
  function renderItems() {
    var grid = $("#cardGrid");
    if (!grid) return;
    var list = DATA.items.filter(matches);

    grid.innerHTML = "";
    list.forEach(function (item) {
      var cat = catMap[item.cat] || { name: "", tint: "#a8322d" };
      var card = document.createElement("button");
      card.type = "button";
      card.className = "card";
      card.setAttribute("aria-label", "查看「" + item.name + "」详情");
      card.innerHTML =
        '<div class="card__art" style="--tint:' + cat.tint + ";--tint-soft:" + hexA(cat.tint, 0.24) + '">' +
          '<span class="card__badge' + (item.level === "unesco" ? " card__badge--unesco" : "") + '">' +
            (item.level === "unesco" ? "UNESCO " + item.year : "国家级 · " + item.year) +
          "</span>" +
          '<span class="card__glyph">' + item.glyph + "</span>" +
        "</div>" +
        '<div class="card__body">' +
          '<p class="card__meta">' + cat.name + " · " + item.region + "</p>" +
          '<h3 class="card__title">' + item.name + "</h3>" +
          '<p class="card__en">' + item.en + "</p>" +
          '<p class="card__sum">' + item.summary + "</p>" +
          '<p class="card__more">展开细读</p>' +
        "</div>";
      card.addEventListener("click", function () { openDetail(item); });
      grid.appendChild(card);
    });

    var line = $("#resultLine");
    if (line) {
      line.textContent = state.q
        ? "「" + state.q + "」共 " + list.length + " 个结果"
        : (state.cat === "all" ? "共 " + list.length + " 个精选项目" : (catMap[state.cat] ? catMap[state.cat].name : "") + " · " + list.length + " 个项目");
    }
    var empty = $("#emptyState");
    if (empty) empty.hidden = list.length !== 0;
  }

  /* 把 #rrggbb 转成 rgba，用于渐变 */
  function hexA(hex, a) {
    var h = (hex || "#a8322d").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16),
        g = parseInt(h.slice(2, 4), 16),
        b = parseInt(h.slice(4, 6), 16);
    return "rgba(" + r + "," + g + "," + b + "," + a + ")";
  }

  /* ---------- 4. 详情弹窗 ---------- */
  var dialog = $("#detailDialog");

  function openDetail(item) {
    if (!dialog) return;
    var cat = catMap[item.cat] || { name: "", tint: "#a8322d", no: "" };
    var body = $("#dialogBody");
    body.innerHTML =
      '<div class="dialog__art" style="--tint:' + cat.tint + ";--tint-soft:" + hexA(cat.tint, 0.22) + '">' +
        "<span>" + item.glyph + "</span>" +
      "</div>" +
      '<div class="dialog__content">' +
        '<p class="dialog__cat">' + cat.no + " · " + cat.name + "</p>" +
        '<h2 class="dialog__title" id="dialogTitle">' + item.name + "</h2>" +
        '<p class="dialog__en">' + item.en + "</p>" +
        '<dl class="dialog__facts">' +
          "<div><dt>地区</dt><dd>" + item.region + "</dd></div>" +
          "<div><dt>入选年份</dt><dd>" + item.year + " 年</dd></div>" +
          "<div><dt>名录层级</dt><dd>" + item.levelText + "</dd></div>" +
        "</dl>" +
        item.text.map(function (p) { return '<p class="dialog__text">' + p + "</p>"; }).join("") +
        '<div class="dialog__tags">' +
          (item.tags || []).map(function (t) { return '<span class="tag">' + t + "</span>"; }).join("") +
        "</div>" +
      "</div>";
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    document.body.style.overflow = "hidden";
  }

  function closeDetail() {
    if (!dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
    document.body.style.overflow = "";
  }

  if (dialog) {
    $("#dialogClose").addEventListener("click", closeDetail);
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) closeDetail();
    });
    dialog.addEventListener("close", function () {
      document.body.style.overflow = "";
    });
  }

  /* ---------- 5. 名录时间线 ---------- */
  function renderTimeline() {
    var ol = $("#timelineList");
    if (!ol) return;
    DATA.timeline.forEach(function (t) {
      var li = document.createElement("li");
      li.className = "tl-item reveal" + (t.key ? " is-key" : "");
      li.innerHTML =
        '<p class="tl-year">' + t.year + "</p>" +
        '<h3 class="tl-title">' + t.title + "</h3>" +
        '<p class="tl-text">' + t.text + "</p>";
      ol.appendChild(li);
    });
  }

  /* ---------- 6. 头部滚动与移动导航 ---------- */
  function initHeader() {
    var header = $("#siteHeader");
    var toggle = $("#navToggle");
    var nav = $("#siteNav");

    function onScroll() {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
      });
      nav.addEventListener("click", function (e) {
        if (e.target.tagName === "A") {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        }
      });
    }

    /* 当前小节高亮 */
    var links = $$('.site-nav a[href^="#"]');
    var sections = Array.prototype.map.call(links, function (a) {
      return document.getElementById(a.getAttribute("href").slice(1));
    });
    if ("IntersectionObserver" in window && sections.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var id = en.target.id;
          links.forEach(function (a) {
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
          });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      sections.forEach(function (s) { if (s) io.observe(s); });
    }
  }

  /* ---------- 7. 入场动画 ---------- */
  function initReveal() {
    var els = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });

    /* 兜底：3 秒后仍未入场的元素直接显示，避免内容被"藏住" */
    setTimeout(function () {
      $$(".reveal:not(.is-in)").forEach(function (el) { el.classList.add("is-in"); });
    }, 3000);
  }

  /* ---------- 8. 数字增长 ---------- */
  function initCounters() {
    var nums = $$(".stat__num");
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var target = parseInt(el.dataset.count, 10) || 0;
        var start = performance.now();
        var dur = 1100;
        function tick(now) {
          var p = Math.min(1, (now - start) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        io.unobserve(el);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* ---------- 9. 站点信息 ---------- */
  function initSite() {
    var repo = $("#repoLink");
    if (repo && DATA.site && DATA.site.repo) {
      repo.href = DATA.site.repo;
      repo.target = "_blank";
    }
    var y = $("#year");
    if (y) y.textContent = String(new Date().getFullYear());
    var search = $("#searchInput");
    if (search) {
      var timer = null;
      search.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          state.q = search.value.trim();
          renderItems();
        }, 160);
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement !== search && search) {
        e.preventDefault();
        search.focus();
      }
    });

    /* 深链接：#item=kunqu 直接打开该项目的详情 */
    var m = /^#item=([\w-]+)$/.exec(window.location.hash);
    if (m) {
      var target = DATA.items.filter(function (it) { return it.id === m[1]; })[0];
      if (target) setTimeout(function () { openDetail(target); }, 260);
    }
  }

  /* ---------- 启动 ---------- */
  function boot() {
    renderCategories();
    renderFilters();
    renderTimeline();
    renderItems();
    initHeader();
    initSite();
    initReveal();
    initCounters();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
