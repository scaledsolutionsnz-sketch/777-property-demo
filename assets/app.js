/* 777 Property demo: shared behaviour. Front end only, nothing is sent anywhere. */
(function () {
  "use strict";

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  var U = window.U777 = {
    MONTHS: MONTHS,
    MONTHS_LONG: MONTHS_LONG,
    DAYS: DAYS,
    parse: function (iso) { var p = iso.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); },
    iso: function (d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); },
    fmt: function (d) { return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); },
    fmtDay: function (d) { return DAYS[d.getDay()] + " " + d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); },
    addDays: function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; },
    today: function () { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); },
    money: function (n) { return "$" + n.toLocaleString("en-NZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); },
    esc: function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); },
    openModal: function (el) { el.classList.add("open"); document.body.classList.add("no-scroll"); var f = el.querySelector("input, button, select, textarea"); if (f) setTimeout(function () { f.focus(); }, 30); },
    closeModal: function (el) { el.classList.remove("open"); if (!document.querySelector(".modal.open")) document.body.classList.remove("no-scroll"); },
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

  // Mobile nav
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  // Modals: close buttons, backdrop click, Escape
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-close]");
    if (c) { U.closeModal(c.closest(".modal")); return; }
    if (e.target.classList && e.target.classList.contains("modal")) U.closeModal(e.target);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") document.querySelectorAll(".modal.open").forEach(U.closeModal);
  });

  // Demo forms: validate, then swap for the success panel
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

  // Stays filter
  var grid = document.getElementById("stay-grid");
  if (grid) {
    var g = document.getElementById("f-guests"), b = document.getElementById("f-beds");
    var count = document.getElementById("filter-count"), none = document.getElementById("no-results");
    var run = function () {
      var n = 0;
      grid.querySelectorAll(".listing-card").forEach(function (c) {
        var show = +c.dataset.sleeps >= +g.value && +c.dataset.beds >= +b.value;
        c.style.display = show ? "" : "none";
        if (show) n++;
      });
      count.textContent = n + (n === 1 ? " stay" : " stays");
      none.hidden = n > 0;
    };
    g.addEventListener("change", run); b.addEventListener("change", run);
  }
})();
