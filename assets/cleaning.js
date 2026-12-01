/* 777 Property demo: staff cleaning schedule. A clean is created for every checkout. Sample data only. */
(function () {
  "use strict";
  var U = window.U777, L = window.LISTINGS;
  var $ = function (id) { return document.getElementById(id); };
  if (!$("cl-table") || !L) return;

  var today = U.demoToday();
  var CHECKLIST = [
    "Strip beds and remake with fresh linen",
    "Fresh towels in every bathroom",
    "Bathrooms cleaned top to bottom",
    "Kitchen cleaned, dishwasher emptied, fridge checked",
    "Floors vacuumed and mopped",
    "Restock tea, coffee, toiletries and guest treats",
    "Rubbish and recycling out",
    "Check for damage or anything needing repair",
    "Photos of finished rooms for the Property File",
    "Lock up and reset the key safe"
  ];
  $("cl-standard").innerHTML = CHECKLIST.map(function (c) { return "<li>" + c + "</li>"; }).join("");

  // Build cleans from checkouts
  var cleans = [];
  Object.keys(L).forEach(function (id) {
    var l = L[id];
    var linkedIds = id === "the-bunkers" ? ["the-bunkers", "bunker-1", "bunker-2"] : l.group ? [id, "the-bunkers"] : [id];
    l.bookings.forEach(function (b, i) {
      if (b[2] === "maint") return; // a maintenance block needs no clean
      var out = U.parse(b[1]);
      // next check-in on this home or any linked unit
      var next = null;
      linkedIds.forEach(function (k) {
        L[k].bookings.forEach(function (x) { if (x[2] === "maint") return; var s = U.parse(x[0]); if (s >= out && (!next || s < next.d)) next = { d: s, name: L[k].name }; });
      });
      cleans.push({
        key: id + "-" + i, id: id, home: l.name + (id === "the-bunkers" ? " (Bunker 1 + Bunker 2)" : ""),
        out: out, next: next, beds: l.beds, baths: l.baths,
        done: out < today
      });
    });
  });
  // A few completed cleans from late November (sample history)
  var sh = window.DEMO_SHIFT || 0;
  [["townhouse-a", "2026-11-29", "2026-12-01"], ["townhouse-b", "2026-11-27", "2026-11-30"], ["bunker-1", "2026-11-26", "2026-12-01"], ["panoramic", "2026-11-24", "2026-11-27"]].forEach(function (h, i) {
    var l = L[h[0]];
    cleans.push({ key: "past-" + i, id: h[0], home: l.name, out: U.addDays(U.parse(h[1]), sh), next: { d: U.addDays(U.parse(h[2]), sh), name: l.name }, beds: l.beds, baths: l.baths, done: true });
  });
  cleans.sort(function (a, b) { return a.out - b.out; });
  var lo = U.addDays(today, -10), hi = U.addDays(today, 60);
  cleans = cleans.filter(function (c) { return c.out >= lo && c.out <= hi; });

  var same = function (c) { return c.next && +c.next.d === +c.out; };
  function render() {
    var f = $("cl-filter").value, show = $("cl-show").value;
    var rows = cleans.filter(function (c) {
      if (f && c.id !== f && !(f.indexOf("bunker") === 0 && c.id === "the-bunkers") && !(f === "the-bunkers" && c.id.indexOf("bunker") === 0)) return false;
      return show === "all" || (show === "done" ? c.done : !c.done);
    });
    $("cl-table").querySelector("tbody").innerHTML = rows.length ? rows.map(function (c) {
      var nxt = c.next ? U.fmtDay(c.next.d) + ", 3:00 pm" + (c.next.name.indexOf("Bunker") === 0 && c.next.name !== c.home ? '<div class="small muted">' + U.esc(c.next.name) + "</div>" : "") : '<span class="muted">Nothing booked yet</span>';
      var flag = same(c) ? '<div class="small" style="color:#8a5d16;font-weight:600">Same-day turnaround</div>' : "";
      return '<tr><td data-label="Home">' + U.esc(c.home) + '<div class="small muted">' + c.beds + " bed, " + c.baths + " bath</div></td>" +
        '<td data-label="Checkout" class="nowrap">' + U.fmtDay(c.out) + ", 10:00 am</td>" +
        '<td data-label="Next check-in">' + nxt + flag + "</td>" +
        '<td data-label="Who" class="nowrap">Family</td>' +
        '<td data-label="Status"><span class="status ' + (c.done ? "ok" : "warn") + '">' + (c.done ? "Done" : "To do") + "</span></td>" +
        '<td data-label=""><button class="btn-link" type="button" data-clean="' + c.key + '">' + (c.done ? "View" : "Open checklist") + "</button></td></tr>";
    }).join("") : '<tr><td data-label="" colspan="6" class="muted">No cleans match.</td></tr>';
    stats();
  }
  function stats() {
    var wk = U.addDays(today, 7);
    var todo = cleans.filter(function (c) { return !c.done; });
    var tday = todo.filter(function (c) { return +c.out === +today; }).length;
    var week = todo.filter(function (c) { return c.out <= wk; }).length;
    var sd = todo.filter(same).length;
    var done = cleans.filter(function (c) { return c.done; }).length;
    $("cl-stats").innerHTML =
      '<div class="pstat hl"><div class="k">Today</div><div class="v">' + tday + '</div><div class="d">' + U.fmtDay(today) + "</div></div>" +
      '<div class="pstat"><div class="k">Next 7 days</div><div class="v">' + week + '</div><div class="d">Cleans to do</div></div>' +
      '<div class="pstat"><div class="k">Same-day</div><div class="v">' + sd + '</div><div class="d">Out at 10, in at 3</div></div>' +
      '<div class="pstat"><div class="k">Done</div><div class="v">' + done + '</div><div class="d">Last 10 days</div></div>';
  }

  var modal = $("cl-modal");
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-clean]");
    if (!b) return;
    var c = cleans.filter(function (x) { return x.key === b.dataset.clean; })[0];
    $("cl-title").textContent = c.home;
    $("cl-body").innerHTML = '<dl class="dl mb-2"><dt>Checkout</dt><dd>' + U.fmtDay(c.out) + ", 10:00 am</dd><dt>Next check-in</dt><dd>" + (c.next ? U.fmtDay(c.next.d) + ", 3:00 pm" : "Nothing booked yet") + "</dd><dt>Who</dt><dd>Family</dd></dl>" +
      '<div class="cl-list">' + CHECKLIST.map(function (t, i) { return '<label style="display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid var(--line);font-weight:500"><input type="checkbox"' + (c.done ? " checked" : "") + ' style="margin-top:4px"> ' + t + "</label>"; }).join("") + "</div>" +
      '<div class="btn-row mt-2">' + (c.done ? '<span class="status ok">Done</span>' : '<button class="btn btn-sm" type="button" id="cl-done">Mark as done</button>') + '<button class="btn btn-outline btn-sm" type="button" data-close>Close</button></div>' +
      '<p class="form-note mt-1 mb-0">Demo only. In the real system this also lets the owner know the place is ready.</p>';
    U.openModal(modal);
    var d = $("cl-done");
    if (d) d.addEventListener("click", function () {
      c.done = true;
      modal.querySelectorAll('input[type="checkbox"]').forEach(function (x) { x.checked = true; });
      d.outerHTML = '<span class="status ok">Done, just now</span>';
      render();
    });
  });
  $("cl-filter").addEventListener("change", render);
  $("cl-show").addEventListener("change", render);
  render();
})();
