/* 777 Property demo: inspection on a phone. Room-by-room checklist, notes and photos, then a report. Photos stay on the device. */
(function () {
  "use strict";
  var U = window.U777;
  var $ = function (id) { return document.getElementById(id); };
  var form = $("ins-form");
  if (!form) return;
  var rooms = Array.prototype.slice.call(form.querySelectorAll(".ins-room"));
  var total = form.querySelectorAll(".ins-item").length;
  var asked = false;

  function count() {
    var done = 0;
    rooms.forEach(function (r) {
      var items = r.querySelectorAll(".ins-item"), k = 0, att = 0;
      items.forEach(function (it) { var c = it.querySelector("input:checked"); if (c) { k++; if (c.value === "Needs attention") att++; } });
      done += k;
      var p = r.querySelector("[data-prog]");
      p.textContent = k + " of " + items.length + (att ? ", " + att + " to fix" : "");
      p.classList.toggle("full", k === items.length);
      p.classList.toggle("att", att > 0);
    });
    $("ins-count").textContent = done + " of " + total + " checked";
    $("ins-meter").style.width = (done / total * 100) + "%";
    if (done === total) { $("ins-msg").textContent = ""; asked = false; }
    return done;
  }
  form.addEventListener("change", function (e) {
    if (e.target.type === "radio") {
      count();
      // When a room is complete, open the next one
      var room = e.target.closest(".ins-room"), items = room.querySelectorAll(".ins-item");
      var full = Array.prototype.every.call(items, function (it) { return it.querySelector("input:checked"); });
      if (full && e.target.value !== "Needs attention") {
        var nx = rooms[rooms.indexOf(room) + 1];
        if (nx && !nx.open && !nx.dataset.seen) { nx.open = true; nx.dataset.seen = "1"; }
      }
    }
  });
  form.querySelectorAll(".ins-all").forEach(function (b) {
    b.addEventListener("click", function () {
      b.closest(".ins-room").querySelectorAll('.ins-item input[value="Good"]').forEach(function (i) { var it = i.closest(".ins-item"); if (!it.querySelector("input:checked")) i.checked = true; });
      count();
    });
  });

  // Photos: shown straight away from the device, nothing uploaded
  form.querySelectorAll("[data-photos]").forEach(function (inp) {
    inp.addEventListener("change", function () {
      var box = inp.closest(".ins-photo").querySelector("[data-thumbs]");
      Array.prototype.slice.call(inp.files, 0, 8).forEach(function (f) {
        if (!/^image\//.test(f.type)) return;
        box.insertAdjacentHTML("beforeend", '<div class="photo"><img src="' + URL.createObjectURL(f) + '" alt="Inspection photo: ' + U.esc(f.name) + '" width="120" height="90"></div>');
      });
      inp.value = "";
    });
  });

  $("ins-finish").addEventListener("click", function () {
    var done = count();
    if (done < total && !asked) {
      asked = true;
      $("ins-msg").innerHTML = (total - done) + " items aren't checked yet. Tap <strong>Finish inspection</strong> again to finish anyway, or fill them in first.";
      var first = rooms.filter(function (r) { return Array.prototype.some.call(r.querySelectorAll(".ins-item"), function (it) { return !it.querySelector("input:checked"); }); })[0];
      if (first) first.open = true;
      return;
    }
    report();
  });

  function report() {
    var good = 0, att = 0, na = 0, open = 0, fix = [], photos = 0;
    var sections = rooms.map(function (r, ri) {
      var name = r.dataset.room, rowsH = "";
      r.querySelectorAll(".ins-item").forEach(function (it) {
        var c = it.querySelector("input:checked"), v = c ? c.value : "Not checked";
        if (v === "Good") good++; else if (v === "Needs attention") { att++; fix.push(name + ": " + it.dataset.item); } else if (v === "Not applicable") na++; else open++;
        var cls = v === "Good" ? "ok" : v === "Needs attention" ? "warn" : "";
        rowsH += '<tr><td data-label="Item">' + U.esc(it.dataset.item) + '</td><td data-label="Condition"><span class="status ' + cls + '">' + v + "</span></td></tr>";
      });
      var note = $("note-" + ri).value.trim();
      var ph = r.querySelectorAll("[data-thumbs] img");
      photos += ph.length;
      return '<div class="rep-room"><h4>' + U.esc(name) + '</h4><table class="table stack"><thead><tr><th>Item</th><th>Condition</th></tr></thead><tbody>' + rowsH + "</tbody></table>" +
        (note ? '<p class="small"><strong>Notes:</strong> ' + U.esc(note) + "</p>" : "") +
        (ph.length ? '<div class="report-photos mt-1">' + Array.prototype.map.call(ph, function (i) { return '<div class="photo"><img src="' + i.src + '" alt="' + U.esc(name) + ' photo" width="120" height="90"></div>'; }).join("") + "</div>" : "") + "</div>";
    });
    var cond = att === 0 ? "Good" : att <= 3 ? "Fair" : "Needs work";
    var when = U.fmtDay(U.today());
    var summary = att ? att + " item" + (att > 1 ? "s" : "") + " to follow up: " + fix.slice(0, 3).join(", ") + (fix.length > 3 ? " and more" : "") + "." : "No issues found.";
    U.keep.set("777insp", { date: U.fmt(U.today()), cond: cond, summary: summary, photos: photos, at: Date.now() });
    $("ins-report").innerHTML =
      '<div class="rep-saved"><div class="success-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></div>' +
      "<div><h2>Inspection saved to the Property File</h2><p class=\"mb-0\">The landlords, R &amp; J Thompson, have been emailed a copy. Demo: nothing was sent, and photos stay on this phone.</p></div></div>" +
      '<div class="card"><div class="card-head"><h2>Routine inspection report</h2><span class="status ' + (att ? "warn" : "ok") + '">Overall: ' + cond + "</span></div>" +
      '<div class="card-body"><dl class="dl"><dt>Property</dt><dd>12 Sample Street, Te Awamutu 3800</dd><dt>Date</dt><dd>' + when + "</dd><dt>Inspector</dt><dd>Mac</dd><dt>Tenants</dt><dd>Jess and Tom Walker</dd></dl>" +
      '<div class="rep-counts"><div><b>' + good + "</b><span>Good</span></div><div><b>" + att + "</b><span>Needs attention</span></div><div><b>" + na + "</b><span>Not applicable</span></div><div><b>" + photos + "</b><span>Photos</span></div></div>" +
      (fix.length ? '<div class="notice"><strong>To follow up</strong><ul class="fix-list">' + fix.map(function (x) { return "<li>" + U.esc(x) + "</li>"; }).join("") + "</ul></div>" : '<div class="notice">No issues found. Everything checked is in good order.</div>') +
      (open ? '<p class="small muted mt-1">' + open + " items were not checked.</p>" : "") +
      sections.join("") +
      '<div class="btn-row mt-2"><a class="btn" href="property-file.html#inspections">Open the Property File</a><button class="btn btn-outline" type="button" id="rep-print">Print or save as PDF</button><button class="btn-link" type="button" id="rep-again">Start again</button></div></div></div>';
    $("ins-form-wrap").classList.add("hidden");
    $("ins-report").classList.remove("hidden");
    window.scrollTo(0, 0);
    $("rep-print").addEventListener("click", function () { window.print(); });
    $("rep-again").addEventListener("click", function () { location.reload(); });
  }
  count();
})();
