/* 777 Property demo: shared behaviour. Front end only, nothing is sent anywhere. */
(function () {
  "use strict";

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var me = document.currentScript && document.currentScript.src;
  var ASSETS = me ? me.replace(/app\.js(\?.*)?$/, "") : "assets/";

  var U = window.U777 = {
    MONTHS: MONTHS, MONTHS_LONG: MONTHS_LONG, DAYS: DAYS,
    asset: function (f) { return ASSETS + f; },
    parse: function (iso) { var p = String(iso).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); },
    iso: function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); },
    fmt: function (d) { return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); },
    fmtDay: function (d) { return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); },
    addDays: function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; },
    today: function () { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); },
    nights: function (a, b) { return Math.round((b - a) / 864e5); },
    money: function (n) { return "$" + n.toLocaleString("en-NZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); },
    esc: function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); },
    isoDate: function (s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || "") ? s : null; },
    store: {
      get: function (k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
      set: function (k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
    },
    /* localStorage, JSON, never throws (private windows and blocked storage just return null) */
    keep: {
      get: function (k) { try { var v = window.localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
      set: function (k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } },
      del: function (k) { try { window.localStorage.removeItem(k); } catch (e) { /* storage blocked */ } }
    },
    /* The demo's "today": the real date, but never before 1 Dec 2026 (when the sample data starts) */
    demoToday: function () { var t = U.today(), a = new Date(2026, 11, 1); return t > a ? t : a; },
    SRC: { airbnb: "Airbnb", direct: "Direct", owner: "Owner stay", maint: "Maintenance" },
    openModal: function (el) { el.classList.add("open"); document.body.classList.add("no-scroll"); var f = el.querySelector("input:not([type=hidden]), button, select, textarea"); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 30); },
    closeModal: function (el) { if (!el) return; el.classList.remove("open"); if (!document.querySelector(".modal.open")) document.body.classList.remove("no-scroll"); },
    validate: function (form) {
      var ok = true, first = null;
      form.querySelectorAll("[required]").forEach(function (f) {
        var bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value.trim()));
        f.classList.toggle("field-error", bad);
        if (bad) { ok = false; if (!first) first = f; }
      });
      if (first) first.focus();
      return ok;
    }
  };

  // ---------- Availability (with linked units: The Bunkers = Bunker 1 + Bunker 2) ----------
  /* Linked units: The Bunkers <-> Bunker 1 and The Bunkers <-> Bunker 2. Bunker 1 and Bunker 2 are separate units and never block each other. */
  U.links = function (id) {
    var L = window.LISTINGS || {}, l = L[id];
    if (!l || !l.group) return [];
    if (id === "the-bunkers") return Object.keys(L).filter(function (k) { return k !== id && L[k].group === l.group; });
    return L["the-bunkers"] ? ["the-bunkers"] : [];
  };
  U.blocked = function (id) {
    var L = window.LISTINGS || {}, l = L[id], own = {}, linked = {};
    if (!l) return { own: own, linked: linked, ranges: [] };
    var ranges = [];
    var mark = function (b, map, name) { for (var d = U.parse(b[0]); d < U.parse(b[1]); d = U.addDays(d, 1)) { var k = U.iso(d); if (!own[k]) map[k] = name; } };
    l.bookings.forEach(function (b) { mark(b, own, l.name); ranges.push(b); });
    U.links(id).forEach(function (k) { L[k].bookings.forEach(function (b) { mark(b, linked, L[k].name); ranges.push(b); }); });
    return { own: own, linked: linked, ranges: ranges };
  };
  U.isFree = function (id, inIso, outIso) {
    var b = U.blocked(id);
    for (var d = U.parse(inIso); d < U.parse(outIso); d = U.addDays(d, 1)) { var k = U.iso(d); if (b.own[k] || b.linked[k]) return false; }
    return true;
  };

  // ---------- Range picker (easepick), styled to the brand ----------
  U.rangePicker = function (o) {
    var EP = window.easepick;
    if (!EP || !o.el) return null;
    var DT = EP.DateTime;
    var today = new DT(U.iso(U.today()), "YYYY-MM-DD");
    var info = { own: {}, linked: {}, ranges: [] };
    var dt = [];
    var load = function () {
      info = typeof o.blocked === "function" ? o.blocked() : (o.blocked || info);
      dt = info.ranges.map(function (r) { return [new DT(r[0], "YYYY-MM-DD"), new DT(r[1], "YYYY-MM-DD")]; });
    };
    load();
    var cal = o.calendars || (window.innerWidth < 760 ? 1 : 2);
    var range = { tooltip: true, tooltipNumber: function (n) { return n - 1; }, locale: { zero: "nights", one: "night", two: "nights", few: "nights", many: "nights", other: "nights" } };
    if (o.elEnd) range.elementEnd = o.elEnd;
    if (o.start && o.end) { range.startDate = o.start; range.endDate = o.end; }
    var picker = new EP.create({
      element: o.el,
      css: ["https://cdn.jsdelivr.net/npm/@easepick/bundle@1.2.1/dist/index.css", U.asset("picker.css")],
      plugins: ["RangePlugin", "LockPlugin"],
      format: "D MMM YYYY", lang: "en-NZ", firstDay: 1,
      calendars: cal, grid: cal, inline: !!o.inline, zIndex: 90, autoApply: true,
      RangePlugin: range,
      LockPlugin: {
        minDate: today, minDays: Math.max(2, o.minNights || 1), inseparable: true,
        filter: function (date, picked) {
          if (picked.length === 1) {
            var incl = date.isBefore(picked[0]) ? "[)" : "(]";
            return !picked[0].isSame(date, "day") && date.inArray(dt, incl);
          }
          return date.inArray(dt, "[)");
        }
      },
      setup: function (p) {
        // While a calendar is open, the floating tour card steps aside so it never covers the dates.
        p.on("show", function () { document.body.classList.add("picker-open"); });
        p.on("hide", function () { document.body.classList.remove("picker-open"); });
        p.on("select", function (e) { if (o.onSelect) o.onSelect(e.detail.start ? e.detail.start.toJSDate() : null, e.detail.end ? e.detail.end.toJSDate() : null); });
        p.on("view", function (e) {
          var d = e.detail;
          if (d.view !== "CalendarDay" || !d.target || !d.date) return;
          var k = d.date.format("YYYY-MM-DD");
          if (d.date.isBefore(today, "day")) d.target.classList.add("is-past");
          if (info.linked[k]) { d.target.classList.add("is-linked"); d.target.title = "Unavailable: booked on " + info.linked[k]; }
          else if (info.own[k]) d.target.title = "Booked";
        });
      }
    });
    picker.refresh777 = function () { load(); picker.renderAll(); };
    return picker;
  };

  // ---------- Mobile nav ----------
  var toggle = document.querySelector(".nav-toggle"), nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); } });
  }

  // ---------- Modals ----------
  document.querySelectorAll(".modal").forEach(function (m) { m.setAttribute("data-lenis-prevent", ""); });
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-close]");
    if (c) { U.closeModal(c.closest(".modal")); return; }
    if (e.target.classList && e.target.classList.contains("modal")) U.closeModal(e.target);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") document.querySelectorAll(".modal.open").forEach(U.closeModal); });

  // ---------- Demo forms ----------
  document.querySelectorAll("form[data-demo]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!U.validate(form)) return;
      var ok = form.parentElement.querySelector("[data-success]");
      form.classList.add("hidden");
      if (ok) { ok.classList.remove("hidden"); ok.scrollIntoView({ behavior: "smooth", block: "center" }); }
    });
    form.addEventListener("input", function (e) { if (e.target.classList) e.target.classList.remove("field-error"); });
  });

  var params = new URLSearchParams(location.search);
  var qIn = U.isoDate(params.get("in")), qOut = U.isoDate(params.get("out")), qGuests = parseInt(params.get("guests"), 10) || 0;

  // ---------- Home: hero search ----------
  var hs = document.getElementById("hero-search");
  if (hs) {
    var stay = document.getElementById("hs-stay"), hin = document.getElementById("hs-in"), hout = document.getElementById("hs-out");
    var sel = { a: null, b: null };
    var hp = U.rangePicker({
      el: hin, elEnd: hout, minNights: 1,
      blocked: function () { return stay.value ? U.blocked(stay.value) : { own: {}, linked: {}, ranges: [] }; },
      onSelect: function (a, b) { sel.a = a; sel.b = b; }
    });
    stay.addEventListener("change", function () { if (hp) { hp.clear(); sel.a = sel.b = null; hp.refresh777(); } });
    hs.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = new URLSearchParams();
      if (sel.a && sel.b) { q.set("in", U.iso(sel.a)); q.set("out", U.iso(sel.b)); }
      q.set("guests", document.getElementById("hs-guests").value);
      location.href = stay.value ? "stay.html?id=" + stay.value + "&" + q.toString() : "stays.html?" + q.toString();
    });
  }

  // ---------- Stays: filters, including dates ----------
  var grid = document.getElementById("stay-grid");
  if (grid) {
    var g = document.getElementById("f-guests"), bd = document.getElementById("f-beds");
    var count = document.getElementById("filter-count"), none = document.getElementById("no-results"), note = document.getElementById("dates-note");
    var range = { a: qIn ? U.parse(qIn) : null, b: qOut ? U.parse(qOut) : null };
    if (qGuests) { var best = "0"; [2, 4, 6, 8].forEach(function (n) { if (qGuests >= n) best = String(n); }); g.value = best; }
    var run = function () {
      var n = 0, hasDates = range.a && range.b && range.b > range.a;
      grid.querySelectorAll(".home-card").forEach(function (c) {
        var show = +c.dataset.sleeps >= Math.max(+g.value, qGuests) && +c.dataset.beds >= +bd.value;
        if (hasDates && !U.isFree(c.dataset.id, U.iso(range.a), U.iso(range.b))) show = false;
        c.style.display = show ? "" : "none";
        var base = "stay.html?id=" + c.dataset.id;
        c.href = hasDates ? base + "&in=" + U.iso(range.a) + "&out=" + U.iso(range.b) + (qGuests ? "&guests=" + qGuests : "") : base;
        if (show) n++;
      });
      count.textContent = n + (n === 1 ? " home" : " homes");
      none.hidden = n > 0;
      if (hasDates) { note.classList.remove("hidden"); note.innerHTML = "Showing homes free from <strong>" + U.fmt(range.a) + "</strong> to <strong>" + U.fmt(range.b) + "</strong>, " + U.nights(range.a, range.b) + " nights."; }
      else note.classList.add("hidden");
    };
    U.rangePicker({
      el: document.getElementById("f-in"), elEnd: document.getElementById("f-out"), minNights: 1,
      start: qIn && qOut ? U.parse(qIn) : null, end: qIn && qOut ? U.parse(qOut) : null,
      blocked: { own: {}, linked: {}, ranges: [] },
      onSelect: function (a, b) { range.a = a; range.b = b; run(); }
    });
    g.addEventListener("change", function () { qGuests = 0; run(); }); bd.addEventListener("change", run);
    run();
  }

  // ---------- Carousel ----------
  var track = document.getElementById("car-track");
  if (track) {
    var step = function () { var c = track.querySelector(".home-card"); return c ? c.getBoundingClientRect().width + 24 : 400; };
    var prev = document.querySelector('[data-car="prev"]'), next = document.querySelector('[data-car="next"]');
    var upd = function () { prev.disabled = track.scrollLeft < 8; next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8; };
    prev.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: "smooth" }); });
    next.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: "smooth" }); });
    track.addEventListener("scroll", upd, { passive: true }); upd();
  }

  // ---------- Home hero: slow crossfade with a gentle zoom (skipped for reduced motion) ----------
  var slides = document.querySelectorAll("#hero-slides .slide");
  if (slides.length > 1 && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    var cur = 0, cap = document.getElementById("hero-cap");
    setInterval(function () {
      if (document.hidden || window.scrollY > window.innerHeight * 1.2) return; // no slideshow work while the hero is off screen
      var old = slides[cur];
      cur = (cur + 1) % slides.length;
      old.classList.add("was"); old.classList.remove("on");
      slides[cur].classList.remove("was"); slides[cur].classList.add("on");
      if (cap) cap.textContent = slides[cur].dataset.cap || "";
      setTimeout(function () { old.classList.remove("was"); }, 2200);
    }, 6500);
  }

  // ---------- Home map: on a phone, start the pannable map centred on Te Awamutu ----------
  var mp = document.getElementById("map-pan");
  if (mp && mp.scrollWidth > mp.clientWidth) mp.scrollLeft = Math.round(mp.scrollWidth * 0.58 - mp.clientWidth / 2);

  // ---------- Promo card ----------
  var promo = document.getElementById("promo");
  if (promo && U.store.get("promo777") !== "closed") {
    var check = function () {
      var past = window.scrollY > window.innerHeight * 2.5;
      var nearEnd = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 420;
      promo.classList.toggle("show", past && !nearEnd && !promo.dataset.closed);
    };
    window.addEventListener("scroll", check, { passive: true });
    promo.querySelector(".x").addEventListener("click", function () { promo.dataset.closed = "1"; promo.classList.remove("show"); U.store.set("promo777", "closed"); });
  }
})();
