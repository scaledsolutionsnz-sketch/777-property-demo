/* 777 Property demo: single stay page, availability calendar and request-to-book flow */
(function () {
  "use strict";
  var U = window.U777, L = window.LISTINGS;
  var params = new URLSearchParams(location.search);
  var l = L[params.get("id")] || L["panoramic"];
  var IMG = function (id, w) { return "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + w + "&q=72"; };
  var $ = function (id) { return document.getElementById(id); };

  document.title = l.name + " | 777 Property";
  document.querySelectorAll('[data-f="name"]').forEach(function (el) { el.textContent = l.name; });

  var rating = l.rating ? (l.rating + " on Airbnb" + (l.reviews ? " from " + l.reviews + " reviews" : "")) : l.ratingNote;
  if (l.rating && l.ratingNote) rating += ". " + l.ratingNote;
  $("stay-sub").textContent = l.area + "  |  " + rating;

  // Gallery
  var gal = $("gallery");
  gal.innerHTML = l.photos.map(function (p, i) {
    return '<div class="photo" data-src="' + IMG(p, 1600) + '"><img src="' + IMG(p, i === 0 ? 1200 : 700) + '" alt="' + U.esc(l.name) + ' photo ' + (i + 1) + '"' + (i ? ' loading="lazy"' : "") + '><span class="photo-tag">Sample photo</span></div>';
  }).join("");
  gal.addEventListener("click", function (e) {
    var ph = e.target.closest(".photo"); if (!ph) return;
    $("lightbox-img").src = ph.dataset.src; U.openModal($("lightbox"));
  });

  // Facts + about
  var s = function (n, w) { return n + " " + w + (n > 1 ? "s" : ""); };
  $("stay-facts").innerHTML = "<span><b>Sleeps " + l.sleeps + "</b></span><span>" + s(l.beds, "bedroom") + "</span><span>" + s(l.baths, "bathroom") + "</span><span>Hosted by our family</span>";
  $("stay-about").innerHTML = "<h2 style=\"font-size:1.45rem\">About this home</h2>" + l.about.map(function (p) { return "<p>" + U.esc(p) + "</p>"; }).join("") +
    '<p class="small muted">On Airbnb as: ' + U.esc(l.airbnbTitle) + (l.workingName ? '. "' + U.esc(l.name) + '" is a working name, <span class="tbc">to confirm</span>' : "") + "</p>";
  $("airbnb-link").href = l.airbnb;
  $("rate").textContent = "$" + l.price;
  $("min-nights").textContent = l.minNights;
  var gs = $("guests");
  for (var i = 1; i <= l.sleeps; i++) gs.insertAdjacentHTML("beforeend", "<option" + (i === Math.min(2, l.sleeps) ? " selected" : "") + ">" + i + "</option>");

  // Blocked nights: own bookings, plus bookings on linked units (The Bunkers rule)
  var own = {}, linked = {};
  var nightsOf = function (b, fn) { for (var d = U.parse(b[0]); d < U.parse(b[1]); d = U.addDays(d, 1)) fn(U.iso(d)); };
  l.bookings.forEach(function (b) { nightsOf(b, function (k) { own[k] = l.name; }); });
  if (l.group) {
    var others = Object.keys(L).filter(function (k) { return L[k].group === l.group && k !== l.id; }).map(function (k) { return L[k]; });
    others.forEach(function (o) { o.bookings.forEach(function (b) { nightsOf(b, function (k) { if (!own[k]) linked[k] = o.name; }); }); });
    var group = Object.keys(L).filter(function (k) { return L[k].group === l.group; }).map(function (k) { return L[k]; });
    var why = l.id === "the-bunkers"
      ? "The Bunkers is Bunker 1 and Bunker 2 booked together."
      : l.name + " is also part of The Bunkers (Bunker 1 and Bunker 2 booked together).";
    $("stay-linked").innerHTML = '<div class="listing-note linked-note"><strong>One calendar for three listings.</strong> ' + why +
      " A booking on any of " + group.map(function (g) { return g.id === l.id ? "<strong>" + U.esc(g.name) + "</strong>" : '<a href="stay.html?id=' + g.id + '">' + U.esc(g.name) + "</a>"; }).join(", ").replace(/, ([^,]*)$/, " or $1") +
      " blocks the same nights on all three, so the units can never be double-booked.</div>";
  }
  var isBlocked = function (k) { return !!(own[k] || linked[k]); };

  // Calendar
  var FIRST = new Date(2026, 11, 1), LAST = new Date(2027, 3, 1);
  var t = U.today();
  var view = new Date(Math.max(FIRST, new Date(t.getFullYear(), t.getMonth(), 1)));
  if (view > LAST) view = new Date(LAST);
  var ci = null, co = null;
  var msg = $("cal-msg");

  function month(d) {
    var y = d.getFullYear(), m = d.getMonth();
    var first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
    var lead = (first.getDay() + 6) % 7; // Monday first
    var h = '<div class="cal-month"><h4>' + U.MONTHS_LONG[m] + " " + y + '</h4><div class="cal-grid">';
    ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].forEach(function (x) { h += '<div class="cal-dow">' + x + "</div>"; });
    for (var i = 0; i < lead; i++) h += '<div class="cal-day empty"></div>';
    for (var day = 1; day <= days; day++) {
      var dt = new Date(y, m, day), k = U.iso(dt), cls = "cal-day", title = "";
      if (dt < t) cls += " past";
      else if (own[k]) { cls += " booked"; title = "Booked"; }
      else if (linked[k]) { cls += " linked"; title = "Unavailable: booked on " + linked[k]; }
      if (ci && +dt === +ci) cls += " sel";
      if (co && +dt === +co) cls += " sel";
      if (ci && co && dt > ci && dt < co) cls += " in-range";
      h += '<button type="button" class="' + cls + '" data-d="' + k + '"' + (title ? ' title="' + U.esc(title) + '"' : "") + (dt < t ? " disabled" : "") + ' aria-label="' + U.fmtDay(dt) + (title ? ", " + U.esc(title) : "") + '">' + day + "</button>";
    }
    return h + "</div></div>";
  }
  function render() {
    var next = new Date(view.getFullYear(), view.getMonth() + 1, 1);
    $("cal").innerHTML = month(view) + month(next);
    $("cal-prev").disabled = view <= FIRST || view <= new Date(t.getFullYear(), t.getMonth(), 1);
    $("cal-next").disabled = view >= LAST;
    $("cal-range").textContent = "Showing " + U.MONTHS_LONG[view.getMonth()] + " " + view.getFullYear();
    summary();
  }
  $("cal-prev").addEventListener("click", function () { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); render(); });
  $("cal-next").addEventListener("click", function () { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); render(); });

  var legend = '<span><i class="l-free"></i>Available</span><span><i class="l-booked"></i>Booked</span>';
  if (l.group) legend += '<span><i class="l-linked"></i>Booked on a linked unit</span>';
  legend += '<span><i class="l-sel"></i>Your dates</span>';
  $("cal-legend").innerHTML = legend;

  $("cal").addEventListener("click", function (e) {
    var b = e.target.closest(".cal-day"); if (!b || b.disabled || !b.dataset.d) return;
    var d = U.parse(b.dataset.d), k = b.dataset.d;
    msg.textContent = "";
    if (!ci || co || d <= ci) {
      if (isBlocked(k)) { msg.textContent = linked[k] ? "That night is booked on " + linked[k] + ", which shares this calendar." : "That night is already booked."; return; }
      ci = d; co = null;
    } else {
      for (var x = new Date(ci); x < d; x = U.addDays(x, 1)) {
        if (isBlocked(U.iso(x))) { msg.textContent = "Those dates include a booked night. Try a shorter stay."; return; }
      }
      var n = Math.round((d - ci) / 864e5);
      if (n < l.minNights) { msg.textContent = "Minimum stay is " + l.minNights + " nights."; return; }
      co = d;
    }
    render();
  });

  function nights() { return ci && co ? Math.round((co - ci) / 864e5) : 0; }
  function rows() {
    var n = nights(), sub = n * l.price, total = sub + l.cleaning;
    return '<tr><td>' + U.money(l.price) + " x " + n + " nights</td><td>" + U.money(sub) + "</td></tr>" +
      "<tr><td>Cleaning fee</td><td>" + U.money(l.cleaning) + "</td></tr>" +
      '<tr class="total"><td>Total (incl. GST)</td><td>' + U.money(total) + "</td></tr>";
  }
  document.body.classList.add("has-mobile-book");
  $("mb-btn").addEventListener("click", function (e) {
    if (ci && co) { e.preventDefault(); $("req-btn").click(); }
  });
  function summary() {
    if (ci && co) {
      $("mb-price").innerHTML = "<strong>" + U.money(nights() * l.price + l.cleaning) + "</strong> total<br>" + nights() + " nights, incl. cleaning";
      $("mb-btn").textContent = "Request to book";
    } else {
      $("mb-price").innerHTML = "<strong>$" + l.price + "</strong> per night<br>" + (ci ? "Now pick check-out" : "Sample rate");
      $("mb-btn").textContent = "Check dates";
    }
    $("v-in").textContent = ci ? U.fmt(ci) : "Add date";
    $("v-out").textContent = co ? U.fmt(co) : "Add date";
    var bd = $("breakdown"), btn = $("req-btn"), note = $("req-note");
    if (ci && co) {
      bd.innerHTML = rows(); bd.classList.remove("hidden"); btn.disabled = false;
      note.textContent = "Sample rates. Final pricing to confirm.";
    } else {
      bd.classList.add("hidden"); btn.disabled = true;
      note.textContent = ci ? "Now pick your check-out date." : "Choose your dates on the calendar to see the total.";
    }
  }

  // Request to book
  var modal = $("book-modal");
  $("req-btn").addEventListener("click", function () {
    $("book-step-1").classList.remove("hidden"); $("book-step-2").classList.add("hidden");
    $("book-summary").innerHTML = "<strong>" + U.esc(l.name) + "</strong><br>" + U.fmtDay(ci) + " to " + U.fmtDay(co) + ", " + nights() + " nights, " + gs.value + " guest" + (gs.value > 1 ? "s" : "");
    U.openModal(modal);
  });
  $("book-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!U.validate(this)) return;
    $("c-name").textContent = $("b-name").value.trim().split(" ")[0];
    $("c-table").innerHTML = "<tr><td>Stay</td><td>" + U.esc(l.name) + "</td></tr><tr><td>Dates</td><td>" + U.fmt(ci) + " to " + U.fmt(co) + "</td></tr><tr><td>Guests</td><td>" + gs.value + "</td></tr>" + rows();
    $("c-ref").textContent = "777-" + String(Date.now()).slice(-6);
    $("book-step-1").classList.add("hidden"); $("book-step-2").classList.remove("hidden");
  });

  render();
})();
