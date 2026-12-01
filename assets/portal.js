/* 777 Property demo: portal screens. Sample data only, nothing is saved or sent. */
(function () {
  "use strict";
  var U = window.U777;
  var $ = function (id) { return document.getElementById(id); };
  var IMG = function (id, w) { return "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=" + (w || 500) + "&q=70"; };
  var DEMO_TODAY = new Date(2026, 11, 1);
  var today = U.today() > DEMO_TODAY ? U.today() : DEMO_TODAY;
  var daysUntil = function (d) { return Math.round((d - today) / 864e5); };
  var nowStamp = function () {
    var n = new Date(), h = n.getHours(), m = String(n.getMinutes()).padStart(2, "0");
    return U.fmt(n) + ", " + ((h % 12) || 12) + ":" + m + (h < 12 ? " am" : " pm");
  };

  // Sidebar active state on click
  document.querySelectorAll(".app-side a[href^='#']").forEach(function (a) {
    a.addEventListener("click", function () {
      document.querySelectorAll(".app-side a").forEach(function (x) { x.classList.remove("active"); });
      a.classList.add("active");
    });
  });

  // ---------- Document and report viewer ----------
  var modal = $("doc-modal");
  var paper = function (lines) {
    var h = '<div style="border:1px solid var(--line);background:#fdfcfa;padding:22px;border-radius:4px">';
    lines.forEach(function (w) { h += '<div style="height:9px;background:#ebe7df;border-radius:2px;margin:0 0 10px;width:' + w + '%"></div>'; });
    return h + "</div>";
  };
  var REPORTS = {
    r1: { date: "14 Oct 2026", type: "Routine inspection", who: "Mac", cond: "Good", photos: ["1600210492486-724fe5c67fb0", "1600489000022-c2086d79f9d4", "1595526114035-0d45ed16cfbf"],
      rooms: [["Entrance and hallway", "Good", "Clean, no marks."], ["Lounge", "Good", "Heat pump working. Filter due for a clean."], ["Kitchen", "Good", "Clean. Oven and rangehood fine."], ["Bathroom", "Good", "Extractor fan working, no mould."], ["Bedrooms (3)", "Good", "Tidy, curtains and windows fine."], ["Outside", "Good", "Lawns mowed, gutters clear."]],
      notes: "Tenants keeping the place well. Heat pump filter clean booked with the tenant's okay." },
    r2: { date: "15 Jul 2026", type: "Routine inspection", who: "Jake", cond: "Good", photos: ["1554995207-c18c203602cb", "1556911220-bff31c812dba", "1522771739844-6a9f6d5f14af"],
      rooms: [["Entrance and hallway", "Good", ""], ["Lounge", "Good", ""], ["Kitchen", "Good", ""], ["Bathroom", "Good", "Fan in use, ceiling clean."], ["Bedrooms (3)", "Good", "Some condensation on bedroom 2 window, advised to air daily."], ["Smoke alarms", "Good", "All tested and working."]],
      notes: "No issues. Smoke alarms tested and all working. Gardens tidy." },
    r3: { date: "16 Apr 2026", type: "Routine inspection", who: "Mac", cond: "Fair", photos: ["1584622650111-993a426fbf0a", "1552321554-5fefe8c9ef14", "1600210492486-724fe5c67fb0"],
      rooms: [["Entrance and hallway", "Good", ""], ["Lounge", "Good", ""], ["Kitchen", "Good", ""], ["Bathroom", "Fair", "Mould on ceiling above shower. No extractor fan."], ["Bedrooms (3)", "Good", ""], ["Outside", "Good", ""]],
      notes: "Recommend an extractor fan in the bathroom. Quote sent to owner, approved 20 Apr, installed 28 Apr." },
    r4: { date: "22 Jan 2026", type: "Ingoing inspection", who: "Mac", cond: "Good", photos: ["1570129477492-45c003edd2be", "1600489000022-c2086d79f9d4", "1595526114035-0d45ed16cfbf"],
      rooms: [["Entrance and hallway", "Good", "Freshly painted."], ["Lounge", "Good", ""], ["Kitchen", "Good", "Oven cleaned."], ["Bathroom", "Good", ""], ["Bedrooms (3)", "Good", "Carpets professionally cleaned."], ["Outside", "Good", ""]],
      notes: "Ingoing condition recorded with 41 photos. Signed by Jess and Tom Walker on 22 Jan 2026." },
    r5: { date: "15 Dec 2025", type: "Outgoing inspection", who: "Harry", cond: "Fair", photos: ["1595526114035-0d45ed16cfbf", "1600210492486-724fe5c67fb0", "1556911220-bff31c812dba"],
      rooms: [["Entrance and hallway", "Good", ""], ["Lounge", "Good", ""], ["Kitchen", "Good", ""], ["Bathroom", "Fair", "Light mould on ceiling."], ["Bedroom 2", "Fair", "Carpet stain near window."], ["Outside", "Good", ""]],
      notes: "Carpet clean in bedroom 2 agreed with outgoing tenants, cost taken from bond by agreement." },
    r6: { date: "12 Feb 2024", type: "Ingoing inspection", who: "Mac", cond: "Good", photos: ["1570129477492-45c003edd2be", "1554995207-c18c203602cb", "1522771739844-6a9f6d5f14af"],
      rooms: [["Entrance and hallway", "Good", ""], ["Lounge", "Good", ""], ["Kitchen", "Good", ""], ["Bathroom", "Good", ""], ["Bedrooms (3)", "Good", ""], ["Outside", "Good", ""]],
      notes: "Ingoing condition recorded with 36 photos." }
  };
  var condCls = function (c) { return c === "Good" ? "ok" : c === "Fair" ? "warn" : "bad"; };

  document.addEventListener("click", function (e) {
    var r = e.target.closest("[data-report]");
    if (r && modal) {
      var d = REPORTS[r.dataset.report];
      $("doc-title").textContent = d.type + ", " + d.date;
      var rows = d.rooms.map(function (x) { return '<tr><td data-label="Area">' + x[0] + '</td><td data-label="Condition"><span class="status ' + condCls(x[1]) + '">' + x[1] + '</span></td><td data-label="Notes">' + (x[2] || '<span class="muted">No notes</span>') + "</td></tr>"; }).join("");
      $("doc-body").innerHTML = '<div class="report-sheet">' +
        '<dl class="dl"><dt>Property</dt><dd>12 Sample Street, Te Awamutu 3800</dd><dt>Inspector</dt><dd>' + d.who + '</dd><dt>Overall</dt><dd><span class="status ' + condCls(d.cond) + '">' + d.cond + "</span></dd></dl>" +
        '<h4>Room by room</h4><div class="card" style="margin:0"><table class="table stack"><thead><tr><th>Area</th><th>Condition</th><th>Notes</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
        "<h4>Summary</h4><p>" + d.notes + "</p>" +
        '<h4>Photos</h4><div class="report-photos">' + d.photos.map(function (p) { return '<div class="photo"><img src="' + IMG(p, 400) + '" alt="Inspection photo" width="400" height="300" loading="lazy"></div>'; }).join("") + "</div>" +
        '<div class="btn-row mt-2"><button class="btn btn-sm" type="button" data-pdf>Download PDF</button><button class="btn btn-outline btn-sm" type="button" data-close>Close</button></div>' +
        '<p class="form-note mt-1 mb-0">Sample report. The real report template will match the one 777 uses now.</p></div>';
      U.openModal(modal);
      return;
    }
    var b = e.target.closest("[data-doc]");
    if (b && modal) {
      var kind = b.dataset.doc;
      var title = b.dataset.title || (kind === "statement" ? "Owner statement: November 2026" : "Document");
      $("doc-title").textContent = title;
      var tmp = document.createElement("div"); tmp.innerHTML = title; title = tmp.textContent;
      var intro = kind === "agreement"
        ? '<p class="small"><strong>Residential tenancy agreement.</strong> Signed by the landlord\'s agent (777 Property) and both tenants. ' + (title.indexOf("Walker") > -1 ? "Signed 15 Jan 2026." : "Signed 5 Feb 2024.") + "</p>"
        : kind === "statement" ? '<p class="small">PDF copy of the statement shown on this page.</p>' : "";
      $("doc-body").innerHTML = intro + paper([60, 92, 88, 95, 70, 0, 90, 85, 93, 40, 0, 35, 35]) +
        '<p class="form-note mt-1">Preview only. In the real portal the PDF opens through a private, time-limited link that only you can use.</p>' +
        '<div class="btn-row"><button class="btn btn-sm" type="button" data-pdf>Download</button><button class="btn btn-outline btn-sm" type="button" data-close>Close</button></div>';
      U.openModal(modal);
      return;
    }
    var p = e.target.closest("[data-pdf]");
    if (p) { p.textContent = "Demo: no file to download"; p.disabled = true; }
  });

  // ---------- Owner: earlier statements ----------
  if ($("stmt-month")) {
    $("stmt-month").addEventListener("change", function () {
      var m = this.value; this.value = "November 2026";
      if (m === "November 2026") return;
      $("doc-title").textContent = "Owner statement: " + m;
      $("doc-body").innerHTML = '<p class="small">PDF copy of your ' + m + ' statement.</p>' + paper([55, 90, 86, 94, 72, 0, 88, 84, 40]) +
        '<p class="form-note mt-1">Preview only. Past statements open as PDFs in the real portal.</p><div class="btn-row"><button class="btn btn-outline btn-sm" type="button" data-close>Close</button></div>';
      U.openModal(modal);
    });
  }

  // ---------- Countdown and expiry ----------
  var insp = new Date(2027, 0, 14);
  var setCount = function () {
    var n = daysUntil(insp);
    if ($("insp-days")) $("insp-days").textContent = n;
    if ($("t-insp-days")) $("t-insp-days").textContent = n === 1 ? "tomorrow" : "in " + n + " days";
  };
  setCount();
  document.querySelectorAll("[data-expiry]").forEach(function (el) {
    var n = daysUntil(U.parse(el.dataset.expiry));
    el.textContent += " (in " + n + " days)";
  });

  // ---------- Property File: reschedule ----------
  var tl = document.querySelector(".timeline");
  var addTimeline = function (text) {
    if (!tl) return;
    tl.insertAdjacentHTML("afterbegin", '<li style="background:#f1f5ef"><time>' + U.fmt(U.today()) + "</time><span>" + text + "</span></li>");
  };
  if ($("resched-btn")) {
    $("resched-btn").addEventListener("click", function () { U.openModal($("resched-modal")); });
    $("resched-form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!U.validate(this)) return;
      var d = U.parse($("rs-date").value), time = $("rs-time").value;
      if (d <= today) { $("rs-date").classList.add("field-error"); return; }
      insp = d; setCount();
      $("insp-when").textContent = U.fmtDay(d) + ", " + time;
      var notice = U.addDays(d, -7);
      $("insp-when").nextElementSibling.textContent = "Routine inspection with Mac. Tenant notice goes out " + U.fmt(notice < today ? today : notice) + " (at least 48 hours' notice). New date saved just now.";
      addTimeline("Next inspection moved to " + U.fmt(d) + ", " + time + ". Tenant notified.");
      U.closeModal($("resched-modal"));
    });
  }

  // ---------- Property File: upload ----------
  if ($("upload-btn")) {
    $("upload-btn").addEventListener("click", function () { U.openModal($("upload-modal")); });
    $("upload-form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!U.validate(this)) return;
      var title = U.esc($("up-title-in").value.trim()), cat = $("up-cat").value, vis = $("up-vis").value;
      var f = $("up-file").files[0];
      var row = '<div class="doc-row" style="background:#f1f5ef"><span class="doc-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 13h8M8 17h6"/></svg></span><div><div>' + title + '</div><div class="doc-meta">Uploaded just now by Mac &middot; Visible to: ' + vis + (f ? " &middot; " + U.esc(f.name) : "") + '</div></div><button class="btn-link" type="button" data-doc="file" data-title="' + title + '">View</button></div>';
      var group = null;
      document.querySelectorAll("#doc-list .doc-group").forEach(function (g) { if (g.querySelector("h3").textContent === cat) group = g; });
      if (!group) { $("doc-list").insertAdjacentHTML("afterbegin", '<div class="doc-group"><h3>' + cat + "</h3></div>"); group = $("doc-list").firstElementChild; }
      group.querySelector("h3").insertAdjacentHTML("afterend", row);
      addTimeline("Document added: " + title);
      this.reset();
      U.closeModal($("upload-modal"));
      group.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  // ---------- Owner: block dates ----------
  var BOOKED = [["2026-12-04", "2026-12-07", "Emma R."], ["2026-12-11", "2026-12-13", "Hamish T."], ["2026-12-18", "2026-12-22", "Priya S."], ["2026-12-24", "2026-12-28", "your owner stay"], ["2026-12-29", "2027-01-03", "Daniel K."], ["2027-01-09", "2027-01-11", "Aroha M."]];
  if ($("block-form")) {
    $("block-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = $("block-msg"); msg.style.color = "";
      if (!U.validate(this)) return;
      var a = U.parse($("bl-from").value), b = U.parse($("bl-to").value);
      if (b <= a) { msg.textContent = "The end date needs to be after the start date."; return; }
      if (a < today) { msg.textContent = "Pick dates from today onwards."; return; }
      for (var i = 0; i < BOOKED.length; i++) {
        var s = U.parse(BOOKED[i][0]), t = U.parse(BOOKED[i][1]);
        if (a < t && b > s) { msg.textContent = "Those dates overlap a booking (" + BOOKED[i][2] + ", " + U.fmt(s) + " to " + U.fmt(t) + "). Message us if you need it moved."; return; }
      }
      BOOKED.push([$("bl-from").value, $("bl-to").value, "an owner block"]);
      var tb = document.querySelector("#blocks tbody");
      tb.insertAdjacentHTML("afterbegin", '<tr class="new-row"><td data-label="From">' + U.fmt(a) + '</td><td data-label="To">' + U.fmt(b) + '</td><td data-label="Reason">' + U.esc($("bl-reason").value) + '</td><td data-label="Note">' + (U.esc($("bl-note").value) || "") + '</td><td data-label="Status"><span class="status ok">Blocked on all channels</span></td></tr>');
      msg.style.color = "var(--ok)";
      msg.textContent = "Done. " + U.fmt(a) + " to " + U.fmt(b) + " is blocked on Airbnb and direct booking.";
    });
  }

  // ---------- Owner: message threads (owner and 777 only, never guest chats) ----------
  document.querySelectorAll("[data-thread]").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("[data-thread]").forEach(function (x) {
        var on = x === b;
        x.classList.toggle("btn-outline", !on); x.setAttribute("aria-selected", on ? "true" : "false");
        $(x.dataset.thread).classList.toggle("hidden", !on);
      });
    });
  });

  // ---------- Owner: messages ----------
  if ($("msg-form")) {
    $("msg-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var t = $("msg-text").value.trim(); if (!t) return;
      var th = document.querySelector(".thread:not(.hidden)");
      th.insertAdjacentHTML("beforeend", '<div class="msg"><div class="small">You &middot; ' + nowStamp() + "</div><div>" + U.esc(t) + "</div></div>");
      $("msg-text").value = "";
      setTimeout(function () {
        th.insertAdjacentHTML("beforeend", '<div class="msg staff"><div class="small">777 Property &middot; just now</div><div>Thanks Sarah, got it. One of us will reply shortly. (Demo reply)</div></div>');
      }, 900);
    });
  }

  // ---------- Tenant: maintenance request ----------
  if ($("mr-form")) {
    var prev = $("mr-previews");
    $("mr-photo").addEventListener("change", function () {
      prev.innerHTML = "";
      Array.prototype.slice.call(this.files, 0, 6).forEach(function (f) {
        if (!/^image\//.test(f.type)) return;
        var url = URL.createObjectURL(f);
        prev.insertAdjacentHTML("beforeend", '<div class="photo"><img src="' + url + '" alt="Your photo"></div>');
      });
    });
    var stage = 1, ref = "MR-1047", stages = ["Submitted", "Reviewed by 777", "Tradesperson booked", "Done"];
    var statusText = ["Submitted", "Reviewed", "Tradesperson booked", "Done"];
    var statusCls = ["warn", "info", "info", "ok"];
    $("mr-form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!U.validate(this)) return;
      var urg = document.querySelector('input[name="mr-urg"]:checked').value;
      var title = $("mr-title").value.trim();
      $("mr-ref").textContent = ref;
      $("mr-when").textContent = nowStamp();
      $("mr-summary").textContent = $("mr-cat").value + ": " + title + ". Urgency: " + urg + "." + (urg === "Urgent" ? " We've texted the team so someone looks at it straight away." : " We'll be in touch once we've had a look.");
      $("mr-form-wrap").classList.add("hidden"); $("mr-done").classList.remove("hidden");
      stage = 1;
      paint();
      document.querySelector("#mr-table tbody").insertAdjacentHTML("afterbegin", '<tr class="new-row" id="mr-row"><td data-label="Ref">' + ref + '</td><td data-label="Issue">' + U.esc(title) + '</td><td data-label="Logged">' + U.fmt(new Date()) + '</td><td data-label="Status"><span class="status warn">Submitted</span></td></tr>');
      $("maintenance").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    var paint = function () {
      document.querySelectorAll("#mr-tracker li").forEach(function (li, i) {
        li.classList.toggle("done", i < stage);
        li.classList.toggle("current", i === stage);
      });
      var row = $("mr-row");
      if (row) row.lastElementChild.innerHTML = '<span class="status ' + statusCls[stage - 1] + '">' + statusText[stage - 1] + "</span>";
      $("mr-advance").disabled = stage >= stages.length;
      if (stage >= stages.length) $("mr-advance").textContent = "Job complete";
    };
    $("mr-advance").addEventListener("click", function () {
      if (stage < stages.length) stage++;
      var lis = document.querySelectorAll("#mr-tracker li");
      if (stage === 2) lis[1].querySelector(".tdesc").textContent = "Checked by Harry, " + nowStamp();
      if (stage === 3) lis[2].querySelector(".tdesc").textContent = "Plumber booked for " + U.fmtDay(U.addDays(U.today(), 2)) + ", 9:00 am";
      if (stage === 4) lis[3].querySelector(".tdesc").textContent = "Fixed and signed off. Invoice sent to the owner.";
      paint();
    });
    $("mr-another").addEventListener("click", function () {
      $("mr-form").reset(); prev.innerHTML = "";
      var r = $("mr-row"); if (r) r.removeAttribute("id");
      ref = "MR-" + (parseInt(ref.slice(3), 10) + 1);
      $("mr-advance").textContent = "Demo: move to next stage";
      var lis = document.querySelectorAll("#mr-tracker li");
      lis[1].querySelector(".tdesc").innerHTML = 'Usually within 1 working day <span class="tbc">to confirm</span>';
      lis[2].querySelector(".tdesc").textContent = "We'll tell you the time";
      lis[3].querySelector(".tdesc").textContent = "We'll check it's fixed";
      $("mr-done").classList.add("hidden"); $("mr-form-wrap").classList.remove("hidden");
    });
  }

  // ---------- Property File: an inspection finished on the phone shows up here ----------
  var ins = U.keep.get("777insp");
  var repTable = document.querySelector("#inspections + .card tbody");
  if (ins && repTable) {
    var c = ins.cond === "Good" ? "ok" : "warn";
    repTable.insertAdjacentHTML("afterbegin", '<tr class="new-row"><td data-label="Date" class="nowrap">' + U.esc(ins.date) + '</td><td data-label="Type"><span class="tag">Routine</span></td><td data-label="Inspector">Mac</td><td data-label="Condition"><span class="status ' + c + '">' + U.esc(ins.cond) + '</span></td><td data-label="Summary" class="wide">' + U.esc(ins.summary) + " Done on a phone" + (ins.photos ? ", " + ins.photos + " photos" : "") + '.</td><td data-label=""><span class="status ok">Just added</span></td></tr>');
    addTimeline("Routine inspection done by Mac on a phone. Condition: " + U.esc(ins.cond) + ". Landlord emailed.");
  }

  // ---------- Owner: refer a friend ----------
  if ($("ref-copy")) {
    $("ref-copy").addEventListener("click", function () {
      var b = this, v = "https://" + $("ref-link").value;
      var ok = function () { b.textContent = "Copied"; b.classList.add("btn-brass"); setTimeout(function () { b.textContent = "Copy link"; b.classList.remove("btn-brass"); }, 2200); };
      try {
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v).then(ok, function () { $("ref-link").select(); ok(); });
        else { $("ref-link").select(); document.execCommand("copy"); ok(); }
      } catch (e) { ok(); }
    });
  }
})();
