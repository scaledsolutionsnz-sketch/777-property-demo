/* 777 Property demo: staff "Today" screen. Built from the sample calendar, so it always matches the bookings calendar. */
(function () {
  "use strict";
  var U = window.U777, L = window.LISTINGS;
  var $ = function (id) { return document.getElementById(id); };
  if (!$("today-stats") || !L) return;

  var today = U.demoToday(), tIso = U.iso(today), tomorrow = U.addDays(today, 1), tmIso = U.iso(tomorrow);
  var day = function (n) { return U.addDays(today, n); };
  var LONG_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  $("today-date").textContent = LONG_DAYS[today.getDay()] + " " + today.getDate() + " " + U.MONTHS_LONG[today.getMonth()] + " " + today.getFullYear();
  var tag = function (src) { return '<span class="src src-' + src + '">' + U.SRC[src] + "</span>"; };
  var rowLink = function (inner, href) { return '<a class="trow" href="' + href + '">' + inner + "</a>"; };

  // ---------- Arrivals, departures, cleans: from the calendar ----------
  var arr = [], dep = [], inHouse = 0, cleans = [];
  Object.keys(L).forEach(function (id) {
    var l = L[id];
    l.bookings.forEach(function (b) {
      if (b[2] === "maint") return;
      if (b[0] === tIso) arr.push({ l: l, b: b });
      if (b[1] === tIso) dep.push({ l: l, b: b });
      if (b[0] <= tIso && b[1] > tIso) inHouse++;
      if (b[1] === tIso || b[1] === tmIso) {
        var next = null;
        var ids = id === "the-bunkers" ? ["the-bunkers", "bunker-1", "bunker-2"] : l.group ? [id, "the-bunkers"] : [id];
        ids.forEach(function (k) { L[k].bookings.forEach(function (x) { if (x[2] !== "maint" && x[0] >= b[1] && (!next || x[0] < next[0])) next = x; }); });
        cleans.push({ l: l, out: b[1], next: next });
      }
    });
  });
  var nights = function (b) { return U.nights(U.parse(b[0]), U.parse(b[1])); };
  var moves = arr.map(function (x) { return { k: "Arriving", t: "From 3:00 pm", x: x }; }).concat(dep.map(function (x) { return { k: "Leaving", t: "By 10:00 am", x: x }; }));
  moves.sort(function (a, b) { return a.k === b.k ? 0 : a.k === "Leaving" ? -1 : 1; });
  $("moves-body").innerHTML = moves.length ? moves.map(function (m) {
    var b = m.x.b;
    return rowLink('<span class="tk ' + (m.k === "Arriving" ? "in" : "out") + '">' + m.k + "</span>" +
      '<span class="tmain"><strong>' + U.esc(m.x.l.name) + "</strong><span>" + U.esc(b[3]) + ", " + b[4] + (b[4] === 1 ? " guest, " : " guests, ") + nights(b) + " nights</span></span>" +
      '<span class="tside">' + tag(b[2]) + "<span>" + m.t + "</span></span>", "calendar.html");
  }).join("") : '<p class="empty">No arrivals or departures today.</p>';

  // Request made on a stay page in this browser shows up here
  var req = U.keep.get("777req");

  cleans.sort(function (a, b) { return a.out < b.out ? -1 : 1; });
  $("cleans-body").innerHTML = cleans.length ? cleans.map(function (c) {
    var same = c.next && c.next[0] === c.out;
    var when = c.out === tIso ? "Today" : "Tomorrow";
    return rowLink('<span class="tk ' + (same ? "urg" : "") + '">' + when + "</span>" +
      '<span class="tmain"><strong>' + U.esc(c.l.name) + (c.l.id === "the-bunkers" ? " (both units)" : "") + "</strong><span>" +
      (c.next ? "Next guests " + U.fmt(U.parse(c.next[0])) + ", 3:00 pm" : "Nothing booked after") + "</span></span>" +
      '<span class="tside">' + (same ? '<span class="status bad">Same-day turnaround</span>' : '<span class="status">10:00 am to 3:00 pm</span>') + "</span>", "cleaning.html");
  }).join("") : '<p class="empty">No cleans due today or tomorrow.</p>';

  // ---------- Open maintenance (sample) ----------
  var URG = { Urgent: "bad", Soon: "warn", "Not urgent": "" };
  var jobs = [
    ["MR-1048", "No hot water", "3 Sample Lane, Pirongia", "Urgent", "Logged by tenant 7:12 am today. Plumber on the way, arriving 10:30 am."],
    ["MR-1046", "Dripping kitchen tap", "12 Sample Street, Te Awamutu", "Soon", "Plumber booked " + U.fmtDay(day(2)) + ", 9:00 am."],
    ["JOB-0311", "Heat pump service", "Bunker 1", "Soon", "Calendar blocked for the service. Bunker 1 and The Bunkers closed those nights."],
    ["MR-1044", "Ranch slider sticking", "8 Sample Avenue, Te Awamutu", "Not urgent", "Waiting on a quote. Owner approval needed over $300."]
  ];
  $("jobs-body").innerHTML = jobs.map(function (j) {
    return '<div class="trow"><span class="tk ' + (j[3] === "Urgent" ? "urg" : "") + '">' + j[0] + '</span><span class="tmain"><strong>' + j[1] + "</strong><span>" + j[2] + ". " + j[4] + '</span></span><span class="tside"><span class="status ' + URG[j[3]] + '">' + j[3] + "</span></span></div>";
  }).join("");

  // ---------- Enquiries ----------
  var enq = [];
  if (req) enq.push({ k: "Guest", cls: "guest", title: "Booking request: " + req.home, who: req.name, line: U.fmt(U.parse(req.inIso)) + " to " + U.fmt(U.parse(req.outIso)) + ", " + req.guests + " guests, " + U.money(req.total) + ". Ref " + req.ref + ", sent from this device.", act: "confirm", total: req.total, isNew: true });
  enq.push({ k: "Guest", cls: "guest", title: "Booking request: The Barn & Bivvy", who: "Nikau P.", line: U.fmt(day(45)) + " to " + U.fmt(day(47)) + ", 7 guests, " + U.money(2 * 495 + 160) + ". Card authorised, not charged.", act: "confirm", total: 2 * 495 + 160 });
  enq.push({ k: "Owner, 25%", cls: "owner", title: "Holiday home management", who: "Karen D.", line: "Four-bedroom bach at Lake Arapuni, already on Airbnb. Wants a call this week.", act: "contact" });
  enq.push({ k: "Landlord, 6%", cls: "landlord", title: "Free rental appraisal", who: "Steve M.", line: "Three-bedroom house in Kihikihi. Current tenant leaves in February.", act: "contact" });
  $("enq-count").textContent = enq.length + " new";
  $("enq-body").innerHTML = enq.map(function (e, i) {
    return '<div class="enq' + (e.isNew ? " is-new" : "") + '"><div class="enq-top"><span class="src src-' + e.cls + '">' + e.k + "</span>" + (e.isNew ? '<span class="status ok">Just now</span>' : "") + "</div>" +
      "<strong>" + U.esc(e.title) + "</strong><div class=\"small\">" + U.esc(e.who) + "</div><p class=\"small muted\">" + U.esc(e.line) + "</p>" +
      '<div class="btn-row"><button class="btn btn-sm" type="button" data-enq="' + i + '">' + (e.act === "confirm" ? "Confirm booking" : "Mark as called") + "</button>" +
      (e.act === "confirm" ? '<button class="btn btn-outline btn-sm" type="button" data-decline="' + i + '">Decline</button>' : "") + "</div></div>";
  }).join("");
  $("enq-body").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-enq], [data-decline]");
    if (!b) return;
    var e = enq[+(b.dataset.enq || b.dataset.decline)], box = b.closest(".enq");
    var msg;
    if (b.dataset.decline) msg = '<span class="status">Declined. The card hold is released and the guest is emailed.</span>';
    else if (e.act === "confirm") msg = '<span class="status ok">Confirmed. Card charged ' + U.money(e.total) + ". Guest emailed and texted. Dates blocked on Airbnb.</span>";
    else msg = '<span class="status ok">Marked as called by Mac. Moved to Contacted.</span>';
    box.querySelector(".btn-row").innerHTML = msg;
    box.classList.add("done");
  });

  // ---------- Messages ----------
  var msgs = [
    ["Sarah Mitchell", "Owner, Pirongia View Cottage", "Hi team, can I block 23 to 26 Jan for us? Thanks!", "8:41 am"],
    ["Jess Walker", "Tenant, 12 Sample Street", "Thanks Mac, that time works for the plumber.", "7:55 am"],
    ["Tama R.", "Direct guest, The Barn & Bivvy", "Hi, is it ok if we arrive around 6? Can't wait.", "Yesterday"]
  ];
  $("msg-count").textContent = msgs.length + " unread";
  $("msg-body").innerHTML = msgs.map(function (m) {
    return '<div class="trow msg-row"><span class="person-ico" aria-hidden="true"><svg viewBox="0 0 100 92" fill="currentColor"><circle cx="50" cy="30" r="21"/><path d="M8 92c0-25 19-41 42-41s42 16 42 41z"/></svg></span><span class="tmain"><strong>' + U.esc(m[0]) + "</strong><span>" + U.esc(m[1]) + '</span><span class="msg-text">' + U.esc(m[2]) + '</span></span><span class="tside"><span class="small muted">' + m[3] + '</span><span class="dot-unread" aria-label="Unread"></span></span></div>';
  }).join("");

  // ---------- Inspections due this month ----------
  var insp = [
    [-2, "27 Sample Road, Kihikihi", "Routine", "Harry"],
    [2, "8 Sample Avenue, Te Awamutu", "Routine", "Jake"],
    [8, "Pirongia View Cottage", "Pre-season check", "Mac"],
    [16, "3 Sample Lane, Pirongia", "Ingoing", "Mac"]
  ];
  $("insp-body").innerHTML = insp.map(function (i) {
    var d = day(i[0]), od = i[0] < 0;
    return '<div class="trow"><span class="tk ' + (od ? "urg" : "") + '">' + d.getDate() + " " + U.MONTHS[d.getMonth()] + '</span><span class="tmain"><strong>' + i[1] + "</strong><span>" + i[2] + " with " + i[3] + '</span></span><span class="tside">' +
      (od ? '<span class="status bad">Overdue ' + (-i[0]) + " days</span>" : '<span class="status">In ' + i[0] + " days</span>") + '<a class="btn-link" href="inspection.html">Start</a></span></div>';
  }).join("");

  // ---------- Top stats ----------
  var stat = function (k, v, d, href, hl) { return '<a class="pstat' + (hl ? " hl" : "") + '" href="' + href + '"><div class="k">' + k + '</div><div class="v">' + v + '</div><div class="d">' + d + "</div></a>"; };
  $("today-stats").innerHTML =
    stat("Arriving today", arr.length, inHouse + " homes with guests in", "#moves") +
    stat("Leaving today", dep.length, "Check-out by 10:00 am", "#moves") +
    stat("Cleans due", cleans.length, "Today and tomorrow", "#cleans") +
    stat("Open jobs", jobs.length, "1 urgent", "#jobs", true) +
    stat("New enquiries", enq.length, "Owner, landlord and guest", "#enquiries") +
    stat("Unread messages", msgs.length, "Owners, tenants, direct guests", "#inbox");
})();
