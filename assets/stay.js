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
    var lk = function (k) { return '<a href="stay.html?id=' + k + '">' + U.esc(L[k].name) + "</a>"; };
    var other = l.id === "bunker-1" ? "bunker-2" : "bunker-1";
    var why = l.id === "the-bunkers"
      ? "The Bunkers is " + lk("bunker-1") + " and " + lk("bunker-2") + " booked together. A booking on The Bunkers blocks both units, and a booking on either unit blocks The Bunkers."
      : U.esc(l.name) + " is also part of " + lk("the-bunkers") + " (Bunker 1 and Bunker 2 booked together). A booking here blocks The Bunkers, and a booking on The Bunkers blocks " + U.esc(l.name) + ". " + lk(other) + " is a separate unit, so its bookings don't affect " + U.esc(l.name) + ".";
    $("stay-linked").innerHTML = '<div class="linked-note"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/></svg><div><strong>Shared calendar.</strong> ' + why + " The same night can't be booked twice.</div></div>";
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
  var AIRBNB_FEE = 0.14; // Airbnb guest service fee, an estimate
  function nights() { return ci && co ? U.nights(ci, co) : 0; }
  function price() {
    var n = nights(), sub = n * l.price, total = sub + l.cleaning;
    return { n: n, sub: sub, total: total, gst: Math.round(total * 3 / 23 * 100) / 100, save: Math.round(total * AIRBNB_FEE) };
  }
  function rows(withGst) {
    var p = price();
    return "<tr><td>" + U.money(l.price) + " x " + plural(p.n, "night") + "</td><td>" + U.money(p.sub) + "</td></tr>" +
      "<tr><td>Cleaning fee</td><td>" + U.money(l.cleaning) + "</td></tr>" +
      "<tr><td>Booking fee</td><td>None</td></tr>" +
      '<tr class="total"><td>Total (NZD, incl. GST)</td><td>' + U.money(p.total) + "</td></tr>" +
      (withGst !== false ? '<tr class="sub"><td>Includes GST of</td><td>' + U.money(p.gst) + "</td></tr>" : "");
  }
  function saveHtml() {
    var p = price();
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg><div><strong>You save about ' + U.money(p.save).replace(".00", "") + " compared with booking on Airbnb</strong><span>Estimate, based on Airbnb's guest service fee of about 14%.</span></div>";
  }
  document.body.classList.add("has-mobile-book");
  $("mb-btn").addEventListener("click", function (e) { if (ci && co) { e.preventDefault(); $("req-btn").click(); } });
  function summary() {
    $("v-in").textContent = ci ? U.fmt(ci) : "Add date";
    $("v-out").textContent = co ? U.fmt(co) : "Add date";
    var bd = $("breakdown"), btn = $("req-btn"), note = $("req-note"), sv = $("save-line");
    if (ci && co) {
      bd.innerHTML = rows(); bd.classList.remove("hidden"); btn.disabled = false;
      sv.innerHTML = saveHtml(); sv.classList.remove("hidden");
      note.textContent = "Sample rates. Final pricing to confirm.";
      $("mb-price").innerHTML = "<strong>" + U.money(price().total) + "</strong> total<br>" + plural(nights(), "night") + ", incl. cleaning";
      $("mb-btn").textContent = "Request to book";
    } else {
      bd.classList.add("hidden"); sv.classList.add("hidden"); btn.disabled = true;
      note.textContent = "Choose your dates on the calendar to see the total.";
      $("mb-price").innerHTML = "<strong>$" + l.price + "</strong> per night<br>Sample rate";
      $("mb-btn").textContent = "Check dates";
    }
  }

  // ---------- Checkout: trip, details, payment (demo), done ----------
  var modal = $("book-modal"), step = 1, ref = "";
  var cg = $("co-guests");
  for (var j = 1; j <= l.sleeps; j++) cg.insertAdjacentHTML("beforeend", "<option>" + j + "</option>");
  function go(n) {
    step = n;
    for (var k = 1; k <= 4; k++) $("co-" + k).classList.toggle("hidden", k !== n);
    document.querySelectorAll("#co-steps li").forEach(function (li, k) { li.classList.toggle("on", k === n - 1); li.classList.toggle("done", k < n - 1); });
    $("book-title").textContent = n === 4 ? "Request received" : n === 3 ? "Payment" : "Request to book";
    modal.querySelector(".modal-card").classList.toggle("is-pay", n === 3);
    modal.scrollTop = 0;
    var f = $("co-" + n).querySelector("input:not([type=checkbox]), select, button");
    if (f && n > 1) setTimeout(function () { f.focus({ preventScroll: true }); }, 40);
  }
  function paintTrip() {
    var p = price();
    $("co-home").textContent = l.name;
    $("co-dates").textContent = U.fmtDay(ci) + " to " + U.fmtDay(co) + ", " + plural(p.n, "night");
    $("co-break").innerHTML = rows();
    $("co-save").innerHTML = saveHtml();
    $("st-amt").textContent = "NZ" + U.money(p.total);
    $("st-item").textContent = l.name + ", " + U.fmt(ci) + " to " + U.fmt(co) + ", " + plural(+cg.value, "guest");
    $("st-pay").querySelector(".st-pay-t").textContent = "Authorise NZ" + U.money(p.total);
  }
  $("req-btn").addEventListener("click", function () {
    if (!ci || !co) return;
    cg.value = gs.value;
    var ph = l.photos[0];
    $("co-thumb").innerHTML = '<img src="' + ph.src + '" alt="" width="' + ph.w + '" height="' + ph.h + '">';
    paintTrip(); go(1);
    U.openModal(modal);
  });
  cg.addEventListener("change", function () { gs.value = cg.value; paintTrip(); });
  $("co-next-1").addEventListener("click", function () { go(2); });
  document.querySelectorAll("[data-co-back]").forEach(function (b) { b.addEventListener("click", function () { go(+b.dataset.coBack); }); });
  $("book-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var t = $("b-terms");
    if (!U.validate(this)) return;
    if (!t.checked) { t.closest("label").classList.add("field-error-text"); t.focus(); return; }
    $("st-email").value = $("b-email").value.trim();
    $("st-name").value = ($("b-name").value.trim() + " " + $("b-last").value.trim()).trim();
    paintTrip(); go(3);
  });
  $("book-form").addEventListener("change", function (e) { if (e.target.id === "b-terms") e.target.closest("label").classList.remove("field-error-text"); });

  // Card fields, formatted like Stripe's
  $("st-num").addEventListener("input", function () {
    var d = this.value.replace(/\D/g, "").slice(0, 19);
    this.value = d.replace(/(\d{4})(?=\d)/g, "$1 ");
  });
  $("st-exp").addEventListener("input", function (e) {
    var d = this.value.replace(/\D/g, "").slice(0, 4);
    if (d.length === 1 && +d > 1) d = "0" + d;
    this.value = d.length > 2 ? d.slice(0, 2) + " / " + d.slice(2) : (d.length === 2 && e.inputType !== "deleteContentBackward" ? d + " / " : d);
  });
  $("st-cvc").addEventListener("input", function () { this.value = this.value.replace(/\D/g, "").slice(0, 4); });
  $("pay-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("st-err"), num = $("st-num").value.replace(/\D/g, ""), exp = $("st-exp").value.replace(/\D/g, ""), cvc = $("st-cvc").value;
    err.textContent = "";
    ["st-email", "st-num", "st-exp", "st-cvc", "st-name"].forEach(function (id) { $(id).classList.remove("field-error"); });
    var bad = null;
    if (!/^\S+@\S+\.\S+$/.test($("st-email").value.trim())) bad = ["st-email", "Enter your email address."];
    else if (num.length < 12) bad = ["st-num", "Your card number is incomplete."];
    else if (exp.length !== 4 || +exp.slice(0, 2) < 1 || +exp.slice(0, 2) > 12) bad = ["st-exp", "Your card's expiry date is incomplete."];
    else if (cvc.length < 3) bad = ["st-cvc", "Your card's security code is incomplete."];
    else if (!$("st-name").value.trim()) bad = ["st-name", "Enter the name on your card."];
    if (bad) { $(bad[0]).classList.add("field-error"); err.textContent = bad[1]; $(bad[0]).focus(); return; }
    var btn = $("st-pay");
    btn.classList.add("busy"); btn.disabled = true;
    setTimeout(function () {
      btn.classList.remove("busy"); btn.disabled = false;
      done(num.slice(-4));
    }, 1400);
  });
  function done(last4) {
    var p = price(), first = $("b-name").value.trim();
    ref = "777-" + String(Date.now()).slice(-6);
    $("c-name").textContent = first;
    $("c-ref").textContent = ref;
    $("c-table").innerHTML = "<tr><td>Stay</td><td>" + U.esc(l.name) + "</td></tr><tr><td>Dates</td><td>" + U.fmt(ci) + " to " + U.fmt(co) + "</td></tr><tr><td>Guests</td><td>" + cg.value + "</td></tr>" + rows(false) +
      '<tr class="sub"><td>Card</td><td>Ending ' + U.esc(last4) + ", not charged yet</td></tr>";
    U.keep.set("777req", { ref: ref, id: l.id, home: l.name, inIso: U.iso(ci), outIso: U.iso(co), nights: p.n, guests: +cg.value, name: first + " " + $("b-last").value.trim(), total: p.total, at: Date.now() });
    go(4);
  }

  // Add to calendar (.ics file, made on the device)
  $("c-ics").addEventListener("click", function () {
    var d = function (x) { return U.iso(x).replace(/-/g, ""); };
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//777 Property//Demo//EN", "BEGIN:VEVENT",
      "UID:" + ref + "@777property.demo", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
      "DTSTART;VALUE=DATE:" + d(ci), "DTEND;VALUE=DATE:" + d(co),
      "SUMMARY:Stay at " + l.name + " (requested)", "LOCATION:Te Awamutu\\, Waikato\\, New Zealand",
      "DESCRIPTION:777 Property booking request " + ref + ". Check-in from 3:00 pm\\, check-out by 10:00 am (times to confirm).",
      "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    var a = document.createElement("a"); a.href = url; a.download = "777-property-" + ref + ".ics";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    this.textContent = "Added: check your downloads";
  });

  summary();
})();
