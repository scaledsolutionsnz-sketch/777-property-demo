/* 777 Property demo: single stay page. Gallery (PhotoSwipe), availability (easepick) and request to book. */
(function () {
  "use strict";
  var U = window.U777, L = window.LISTINGS;
  var params = new URLSearchParams(location.search);
  var l = L[params.get("id")] || L["panoramic"];
  var $ = function (id) { return document.getElementById(id); };
  var plural = function (n, w) { return n + " " + w + (n === 1 ? "" : "s"); };
  var STAR = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>';

  document.title = l.name + " | 777 Property";
  document.querySelectorAll('[data-f="name"]').forEach(function (el) { el.textContent = l.name; });

  var rating = l.rating ? STAR + " " + l.rating + " on Airbnb" + (l.reviews ? " (" + l.reviews + " reviews)" : "") : U.esc(l.ratingNote);
  $("stay-sub").innerHTML = "<span>" + U.esc(l.area) + "</span><span>" + rating + "</span>" + (l.rating && l.ratingNote ? "<span>" + U.esc(l.ratingNote) + "</span>" : "") + "<span>Hosted by our family</span>";

  // ---------- Gallery (PhotoSwipe opens it full screen) ----------
  var gal = $("gallery");
  gal.innerHTML = l.photos.map(function (p, i) {
    return '<a href="' + p.src + '" data-pswp-width="' + p.w + '" data-pswp-height="' + p.h + '"' + (i > 4 ? ' class="hidden"' : "") + ' aria-label="Open photo ' + (i + 1) + ' of ' + l.photos.length + '">' +
      '<img src="' + p.src + '" alt="' + U.esc(l.name) + ", photo " + (i + 1) + '" width="' + p.w + '" height="' + p.h + '"' + (i ? ' loading="lazy" decoding="async"' : "") + ">" +
      (i === 4 ? '<span class="all">Show all ' + l.photos.length + " photos</span>" : "") + "</a>";
  }).join("");

  // ---------- Facts, about ----------
  $("stay-facts").innerHTML = "<div><b>" + l.sleeps + "</b><span>Guests</span></div><div><b>" + l.beds + "</b><span>" + (l.beds === 1 ? "Bedroom" : "Bedrooms") + "</span></div><div><b>" + l.baths + "</b><span>" + (l.baths === 1 ? "Bathroom" : "Bathrooms") + "</span></div><div><b>" + (l.rating || "New") + "</b><span>" + (l.rating ? "Airbnb rating" : "On our site") + "</span></div>";
  $("stay-about").innerHTML = "<h2>About this home</h2>" + l.about.map(function (p) { return "<p>" + U.esc(p) + "</p>"; }).join("") +
    '<p class="small muted">On Airbnb as: ' + U.esc(l.airbnbTitle) + (l.workingName ? '. "' + U.esc(l.name) + '" is a working name, <span class="tbc">to confirm</span>' : "") + "</p>";
  $("airbnb-link").href = l.airbnb;
  $("rate").textContent = "$" + l.price;
  $("min-nights").textContent = l.minNights;
  var gs = $("guests"), qg = parseInt(params.get("guests"), 10) || 2;
  for (var i = 1; i <= l.sleeps; i++) gs.insertAdjacentHTML("beforeend", "<option" + (i === Math.min(qg, l.sleeps) ? " selected" : "") + ">" + i + "</option>");

  // ---------- Highlights ----------
  if (l.highlights && l.highlights.length) {
    $("stay-highlights").innerHTML = '<ul class="highlights">' + l.highlights.map(function (h) { return "<li><strong>" + U.esc(h[0]) + "</strong><span>" + U.esc(h[1]) + "</span></li>"; }).join("") + "</ul>";
  }

  // ---------- Amenities (real list from the listing) ----------
  var am = l.amenities;
  $("amen-top").innerHTML = am.top.map(function (a) { return "<li>" + U.esc(a) + "</li>"; }).join("");
  $("amen-all").innerHTML = am.groups.map(function (g) { return '<div class="amen-group"><h4>' + U.esc(g[0]) + "</h4><ul>" + g[1].map(function (a) { return "<li>" + U.esc(a) + "</li>"; }).join("") + "</ul></div>"; }).join("");
  var at = $("amen-toggle");
  at.textContent = "Show all " + am.count + " amenities";
  at.addEventListener("click", function () {
    var open = $("amen-all").classList.toggle("hidden") === false;
    $("amen-top").classList.toggle("hidden", open);
    at.textContent = open ? "Show fewer amenities" : "Show all " + am.count + " amenities";
    at.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open) $("amenities").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // ---------- Nearby ----------
  $("drive").innerHTML = l.nearby.map(function (n) { return '<li><span class="t">' + U.esc(n[0]) + '</span><span class="p">' + U.esc(n[1]) + "</span></li>"; }).join("");

  // ---------- Reviews (real, copied from Airbnb) ----------
  var rd = l.reviewData;
  if (rd) {
    var h = '<p class="muted">' + U.esc(rd.overall) + " on Airbnb.</p>";
    if (rd.categories) h += '<dl class="ratings">' + rd.categories.map(function (c) { return "<div><dt>" + U.esc(c[0]) + "</dt><dd>" + U.esc(c[1]) + "</dd></div>"; }).join("") + "</dl>";
    if (rd.mention) h += '<p class="mention"><span class="muted small">Guests mention</span> ' + rd.mention.map(function (m) { return '<span class="tag">' + U.esc(m) + "</span>"; }).join(" ") + "</p>";
    h += '<div class="review-grid one">' + rd.reviews.map(function (r) {
      return '<figure class="review"><blockquote>&ldquo;' + U.esc(r.text) + '&rdquo;</blockquote><figcaption><strong>' + U.esc(r.name) + "</strong>, " + U.esc(r.when) + "<span>Airbnb guest</span></figcaption></figure>";
    }).join("") + "</div>";
    $("reviews-body").innerHTML = h;
    $("reviews").classList.remove("hidden");
  }

  // ---------- Linked units (The Bunkers rule) ----------
  var info = U.blocked(l.id);
  if (l.group) {
    var group = Object.keys(L).filter(function (k) { return L[k].group === l.group; }).map(function (k) { return L[k]; });
    var names = group.map(function (g) { return g.id === l.id ? "<strong>" + U.esc(g.name) + "</strong>" : '<a href="stay.html?id=' + g.id + '">' + U.esc(g.name) + "</a>"; });
    var why = l.id === "the-bunkers" ? "The Bunkers is Bunker 1 and Bunker 2 booked together." : U.esc(l.name) + " is also part of The Bunkers (Bunker 1 and Bunker 2 booked together).";
    $("stay-linked").innerHTML = '<div class="linked-note"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/></svg><div><strong>Shared calendar.</strong> ' + why +
      " A booking on " + names.slice(0, -1).join(", ") + " or " + names[names.length - 1] + " blocks the same nights on all three, so the same night can't be booked twice.</div></div>";
  }
  var legend = '<span><i class="l-free"></i>Available</span><span><i class="l-booked"></i>Booked</span>';
  if (l.group) legend += '<span><i class="l-linked"></i>Booked on a linked unit</span>';
  legend += '<span><i class="l-sel"></i>Your dates</span>';
  $("cal-legend").innerHTML = legend;

  // ---------- Availability calendar ----------
  var ci = null, co = null;
  var qi = U.isoDate(params.get("in")), qo = U.isoDate(params.get("out"));
  var startOk = qi && qo && U.parse(qo) > U.parse(qi) && U.parse(qi) >= U.today() && U.isFree(l.id, qi, qo) && U.nights(U.parse(qi), U.parse(qo)) >= l.minNights;
  if (startOk) { ci = U.parse(qi); co = U.parse(qo); }
  else if (qi && qo) $("cal-msg").textContent = "Those dates aren't available here. Pick new dates below.";
  var picker = U.rangePicker({
    el: $("avail-input"), inline: true, minNights: l.minNights, blocked: info,
    start: ci, end: co,
    onSelect: function (a, b) {
      if (a && b && U.nights(a, b) < l.minNights) {
        $("cal-msg").textContent = "The minimum stay here is " + l.minNights + " nights. Pick a later check-out date.";
        if (picker) picker.clear();
        ci = co = null; summary(); return;
      }
      ci = a; co = b; $("cal-msg").textContent = ""; summary();
    }
  });
  $("cal-clear").addEventListener("click", function () { if (picker) picker.clear(); ci = co = null; summary(); });
  document.querySelectorAll("[data-goto-cal]").forEach(function (b) {
    b.addEventListener("click", function () { $("availability").scrollIntoView({ behavior: "smooth", block: "start" }); });
  });

  // ---------- Price box ----------
  function nights() { return ci && co ? U.nights(ci, co) : 0; }
  function rows() {
    var n = nights(), sub = n * l.price, total = sub + l.cleaning;
    return "<tr><td>" + U.money(l.price) + " x " + n + " nights</td><td>" + U.money(sub) + "</td></tr>" +
      "<tr><td>Cleaning fee</td><td>" + U.money(l.cleaning) + "</td></tr>" +
      '<tr class="total"><td>Total (incl. GST)</td><td>' + U.money(total) + "</td></tr>";
  }
  document.body.classList.add("has-mobile-book");
  $("mb-btn").addEventListener("click", function (e) { if (ci && co) { e.preventDefault(); $("req-btn").click(); } });
  function summary() {
    $("v-in").textContent = ci ? U.fmt(ci) : "Add date";
    $("v-out").textContent = co ? U.fmt(co) : "Add date";
    var bd = $("breakdown"), btn = $("req-btn"), note = $("req-note");
    if (ci && co) {
      bd.innerHTML = rows(); bd.classList.remove("hidden"); btn.disabled = false;
      note.textContent = "Sample rates. Final pricing to confirm.";
      $("mb-price").innerHTML = "<strong>" + U.money(nights() * l.price + l.cleaning) + "</strong> total<br>" + nights() + " nights, incl. cleaning";
      $("mb-btn").textContent = "Request to book";
    } else {
      bd.classList.add("hidden"); btn.disabled = true;
      note.textContent = "Choose your dates on the calendar to see the total.";
      $("mb-price").innerHTML = "<strong>$" + l.price + "</strong> per night<br>Sample rate";
      $("mb-btn").textContent = "Check dates";
    }
  }

  // ---------- Request to book ----------
  var modal = $("book-modal");
  $("req-btn").addEventListener("click", function () {
    $("book-step-1").classList.remove("hidden"); $("book-step-2").classList.add("hidden");
    $("book-summary").innerHTML = "<strong>" + U.esc(l.name) + "</strong><br>" + U.fmtDay(ci) + " to " + U.fmtDay(co) + ", " + plural(nights(), "night") + ", " + plural(+gs.value, "guest");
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

  summary();
})();
