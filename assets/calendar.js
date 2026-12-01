/* 777 Property demo: all-channel bookings calendar, one row per home, with the Bunkers linked-unit rule. Sample data. */
(function () {
  "use strict";
  var U = window.U777, L = window.LISTINGS;
  var $ = function (id) { return document.getElementById(id); };
  if (!$("tl") || !L) return;

  var ORDER = ["panoramic", "townhouse-a", "townhouse-b", "the-bunkers", "bunker-1", "bunker-2"];
  var SHORT = { "panoramic": "Barn &amp; Bivvy", "townhouse-a": "Town-house A", "townhouse-b": "Town-house B", "the-bunkers": "The Bunkers", "bunker-1": "Bunker 1", "bunker-2": "Bunker 2" };
  var LINK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/></svg>';
  var today = U.demoToday();
  var month = new Date(today.getFullYear(), today.getMonth(), 1);
  var minM = new Date(month), maxM = new Date(month.getFullYear(), month.getMonth() + 3, 1);
  var flash = null;
  var tl = $("tl"), scroller = $("tl-scroll");

  var plural = function (n, w) { return n + " " + w + (n === 1 ? "" : "s"); };
  var nightsOf = function (b) { return U.nights(U.parse(b[0]), U.parse(b[1])); };
  var totalOf = function (l, b) { return nightsOf(b) * l.price + l.cleaning; };
  var groupOf = function (id) { return [id].concat(U.links(id)); }; // the home plus the units it is linked to

  // Nights on this row that are taken by a linked unit (merged so overlapping blocks read as one bar)
  function linkedRanges(id) {
    var out = [];
    groupOf(id).forEach(function (k) {
      if (k === id) return;
      L[k].bookings.forEach(function (b) { out.push({ a: b[0], z: b[1], who: [L[k].name], src: [k, b] }); });
    });
    out.sort(function (x, y) { return x.a < y.a ? -1 : 1; });
    var m = [];
    out.forEach(function (r) {
      var last = m[m.length - 1];
      if (last && r.a < last.z) { if (r.z > last.z) last.z = r.z; if (last.who.indexOf(r.who[0]) < 0) last.who.push(r.who[0]); last.more.push(r.src); }
      else m.push({ a: r.a, z: r.z, who: r.who.slice(), more: [r.src] });
    });
    return m;
  }

  function dayWidth(n) {
    var nameW = window.innerWidth < 640 ? 108 : 150;
    var avail = scroller.clientWidth - nameW;
    return { nw: nameW, dw: Math.max(window.innerWidth < 640 ? 36 : 24, Math.floor(avail / n)) };
  }

  function render() {
    var y = month.getFullYear(), mo = month.getMonth();
    var n = new Date(y, mo + 1, 0).getDate();
    var m0 = month, mEnd = new Date(y, mo + 1, 1);
    var w = dayWidth(n);
    $("cal-month").textContent = U.MONTHS_LONG[mo] + " " + y;
    $("cal-prev").disabled = month <= minM; $("cal-next").disabled = month >= maxM;
    tl.style.setProperty("--nw", w.nw + "px"); tl.style.setProperty("--dw", w.dw + "px"); tl.style.setProperty("--n", n);

    var head = '<div class="tl-corner">Home</div>';
    for (var d = 1; d <= n; d++) {
      var dt = new Date(y, mo, d), wk = dt.getDay() === 0 || dt.getDay() === 6, isT = +dt === +today;
      head += '<div class="tl-day' + (wk ? " wk" : "") + (isT ? " today" : "") + '"><span>' + U.DAYS[dt.getDay()].charAt(0) + "</span><b>" + d + "</b></div>";
    }
    var cells = "";
    for (d = 1; d <= n; d++) { var dd = new Date(y, mo, d).getDay(); cells += '<i class="' + (dd === 0 || dd === 6 ? "wk" : "") + '"></i>'; }

    var pos = function (a, z) {
      var s = U.nights(m0, U.parse(a)) + 0.5, e = U.nights(m0, U.parse(z)) + 0.5;
      if (e <= 0 || s >= n) return null;
      var cl = s < 0, cr = e > n;
      s = Math.max(s, 0); e = Math.min(e, n);
      return { style: "left:" + (s / n * 100).toFixed(3) + "%;width:" + ((e - s) / n * 100).toFixed(3) + "%", cls: (cl ? " cl" : "") + (cr ? " cr" : "") };
    };

    var rows = "";
    ORDER.forEach(function (id) {
      var l = L[id], grp = l.group ? (id === "the-bunkers" ? " grp grp-top" : " grp grp-sub") : "";
      var sub = id === "the-bunkers" ? '<span class="tl-sub">' + LINK + "Bunker 1 + Bunker 2</span>" : l.group ? '<span class="tl-sub">' + LINK + "Linked to The Bunkers</span>" : '<span class="tl-sub">Sleeps ' + l.sleeps + "</span>";
      var bars = "";
      linkedRanges(id).forEach(function (r, i) {
        var p = pos(r.a, r.z); if (!p) return;
        bars += '<button type="button" class="bk linked' + p.cls + '" style="' + p.style + '" data-linked="' + id + "|" + i + '"><span>' + U.esc(r.who.join(", ")) + "</span></button>";
      });
      l.bookings.forEach(function (b, i) {
        var p = pos(b[0], b[1]); if (!p) return;
        var isNew = flash && flash[0] === id && flash[1] === i;
        bars += '<button type="button" class="bk src-' + b[2] + p.cls + (isNew ? " new" : "") + '" style="' + p.style + '" data-bk="' + id + "|" + i + '" aria-label="' + U.esc(l.name + ": " + U.SRC[b[2]] + ", " + b[3] + ", " + U.fmt(U.parse(b[0])) + " to " + U.fmt(U.parse(b[1]))) + '"><span>' + U.esc(b[3]) + "</span></button>";
      });
      rows += '<div class="tl-name' + grp + '"><strong>' + SHORT[id] + "</strong>" + sub + '</div><div class="tl-lane' + grp + '">' + cells + bars + "</div>";
    });
    var tIdx = U.nights(m0, today);
    var todayLine = tIdx >= 0 && tIdx < n ? '<div class="tl-now" style="left:calc(var(--nw) + ' + tIdx + ' * var(--dw))" aria-hidden="true"></div>' : "";
    tl.innerHTML = head + rows + todayLine;
    flash = null;

    // Month figures
    var nightsBooked = 0, arrivals = 0, direct = 0, guestN = 0, value = 0;
    Object.keys(L).forEach(function (id) {
      var l = L[id];
      l.bookings.forEach(function (b) {
        if (b[2] !== "airbnb" && b[2] !== "direct") return;
        var a = U.parse(b[0]), z = U.parse(b[1]);
        var s = a < m0 ? m0 : a, e = z > mEnd ? mEnd : z;
        var k = Math.max(0, U.nights(s, e));
        guestN += k; if (b[2] === "direct") direct += k;
        if (a >= m0 && a < mEnd) { arrivals++; value += totalOf(l, b); }
      });
    });
    // Occupancy counts the five lettable units (The Bunkers is Bunker 1 + Bunker 2)
    var unitNights = 0;
    ["panoramic", "townhouse-a", "townhouse-b", "bunker-1", "bunker-2"].forEach(function (id) {
      var taken = {};
      groupOf(id).forEach(function (k) {
        if (k !== id && k !== "the-bunkers") return;
        L[k].bookings.forEach(function (b) {
          if (b[2] === "maint") return;
          for (var dt2 = U.parse(b[0]); dt2 < U.parse(b[1]); dt2 = U.addDays(dt2, 1)) if (dt2 >= m0 && dt2 < mEnd) taken[U.iso(dt2)] = 1;
        });
      });
      unitNights += Object.keys(taken).length;
    });
    var occ = Math.round(unitNights / (5 * n) * 100);
    $("cal-stats").innerHTML =
      "<div><b>" + occ + "%</b><span>Occupancy, 5 units</span></div>" +
      "<div><b>" + guestN + "</b><span>Guest nights booked</span></div>" +
      "<div><b>" + arrivals + "</b><span>Arrivals this month</span></div>" +
      "<div><b>" + (guestN ? Math.round(direct / guestN * 100) : 0) + "%</b><span>Booked direct</span></div>" +
      "<div><b>" + U.money(value).replace(/\.\d\d$/, "") + "</b><span>Bookings starting this month</span></div>";

    if (tIdx >= 0 && tIdx < n && window.innerWidth < 900) scroller.scrollLeft = Math.max(0, (tIdx - 1) * w.dw);
    else scroller.scrollLeft = 0;
  }

  // ---------- Details ----------
  var modal = $("bk-modal");
  function row(k, v) { return "<tr><td>" + k + "</td><td>" + v + "</td></tr>"; }
  function detail(id, b, viaLinked) {
    var l = L[id], n = nightsOf(b), a = U.parse(b[0]), z = U.parse(b[1]);
    var others = groupOf(id).filter(function (k) { return k !== id; }).map(function (k) { return L[k].name; });
    var h = '<div class="bk-pill src-' + b[2] + '">' + U.SRC[b[2]] + "</div>";
    if (viaLinked) h += '<div class="notice mb-2 small"><strong>' + U.esc(viaLinked) + "</strong> can't be booked on these nights because of this booking on " + U.esc(l.name) + ". That's the Bunkers rule.</div>";
    h += '<table class="breakdown">' + row("Home", U.esc(l.name)) +
      row(b[2] === "maint" ? "Reason" : b[2] === "owner" ? "Who" : "Guest", U.esc(b[3])) +
      row("Dates", U.fmtDay(a) + " to " + U.fmtDay(z)) + row("Nights", n);
    if (b[2] === "airbnb" || b[2] === "direct") {
      h += row("Guests", b[4]) + row(U.money(l.price) + " x " + plural(n, "night"), U.money(n * l.price)) + (l.cleaning ? row("Cleaning fee", U.money(l.cleaning)) : "") +
        '<tr class="total"><td>Booking total, before GST</td><td>' + U.money(totalOf(l, b)) + "</td></tr>";
      h += "</table><p class=\"small muted\">" + (b[2] === "airbnb" ? "Booked on Airbnb, synced through the Airbnb calendar feed. Guest messages stay in the Airbnb app." : "Booked direct on the 777 website. Paid by card through Stripe, no Airbnb fees.") + "</p>";
    } else h += "</table>";
    if (others.length) h += '<p class="small">' + LINK + " Also blocks " + others.join(" and ") + " on these nights.</p>";
    h += '<div class="btn-row mt-1">' + (b[2] === "direct" ? '<button class="btn btn-sm" type="button" data-demo-msg>Message guest</button>' : "") + '<button class="btn btn-outline btn-sm" type="button" data-close>Close</button></div>';
    $("bk-title").textContent = b[2] === "maint" ? "Blocked dates" : b[2] === "owner" ? "Owner stay" : "Booking";
    $("bk-body").innerHTML = h;
    U.openModal(modal);
  }
  tl.addEventListener("click", function (e) {
    var bk = e.target.closest("[data-bk]"), lk = e.target.closest("[data-linked]");
    if (bk) { var p = bk.dataset.bk.split("|"); detail(p[0], L[p[0]].bookings[+p[1]]); }
    else if (lk) {
      var q = lk.dataset.linked.split("|"), r = linkedRanges(q[0])[+q[1]];
      detail(r.more[0][0], r.more[0][1], L[q[0]].name);
    }
  });
  $("bk-body").addEventListener("click", function (e) {
    var m = e.target.closest("[data-demo-msg]");
    if (m) { m.outerHTML = '<span class="status ok">Demo: message window would open here</span>'; }
  });

  // ---------- Month navigation ----------
  $("cal-prev").addEventListener("click", function () { if (month > minM) { month = new Date(month.getFullYear(), month.getMonth() - 1, 1); render(); } });
  $("cal-next").addEventListener("click", function () { if (month < maxM) { month = new Date(month.getFullYear(), month.getMonth() + 1, 1); render(); } });
  $("cal-today").addEventListener("click", function () { month = new Date(today.getFullYear(), today.getMonth(), 1); render(); });
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(render, 150); });

  // ---------- Block dates (shows the linked-unit rule working) ----------
  var f = $("cb-from"), t = $("cb-to");
  f.value = U.iso(U.addDays(today, 9)); t.value = U.iso(U.addDays(today, 11));
  f.min = t.min = U.iso(today);
  $("cb-home").value = "bunker-1";
  $("cb-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var msg = $("cb-msg"); msg.style.color = "";
    if (!U.validate(this)) return;
    var id = $("cb-home").value, a = f.value, z = t.value;
    if (z <= a) { msg.textContent = "The end date needs to be after the start date."; return; }
    if (U.parse(a) < today) { msg.textContent = "Pick dates from today onwards."; return; }
    var clash = null;
    groupOf(id).forEach(function (k) { L[k].bookings.forEach(function (b) { if (!clash && a < b[1] && z > b[0]) clash = [k, b]; }); });
    if (clash) {
      var same = clash[0] === id;
      msg.innerHTML = "Can't block those dates: " + (same ? "" : "<strong>" + U.esc(L[clash[0]].name) + "</strong> is booked (") + U.esc(clash[1][3]) + ", " + U.fmt(U.parse(clash[1][0])) + " to " + U.fmt(U.parse(clash[1][1])) + (same ? "" : "). That's the Bunkers rule.") ;
      return;
    }
    var why = $("cb-why").value;
    L[id].bookings.push([a, z, why, why === "maint" ? "Blocked by Mac" : "Family using it", 0]);
    flash = [id, L[id].bookings.length - 1];
    month = new Date(U.parse(a).getFullYear(), U.parse(a).getMonth(), 1);
    if (month > maxM) month = maxM;
    render();
    var others = groupOf(id).filter(function (k) { return k !== id; }).map(function (k) { return L[k].name; });
    msg.style.color = "var(--ok)";
    msg.textContent = "Blocked " + U.fmt(U.parse(a)) + " to " + U.fmt(U.parse(z)) + " on " + L[id].name + ". Airbnb and the website update straight away." + (others.length ? " " + others.join(" and ") + (others.length > 1 ? " are" : " is") + " blocked on those nights too." + (id.indexOf("bunker-") === 0 ? " " + (id === "bunker-1" ? "Bunker 2" : "Bunker 1") + " stays available." : "") : "");
    $("cal-wrap").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  render();
})();
