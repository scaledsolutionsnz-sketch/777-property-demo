/* 777 Property: real map of the Waikato around Te Awamutu (Leaflet + OpenStreetMap). Places are approximate. */
(function () {
  "use strict";
  var box = document.getElementById("area-map");
  if (!box) return;
  var tries = 0, started = false;
  function boot() {
    if (started) return;
    if (window.L) { started = true; return start(); }
    if (++tries > 80) return; // Leaflet never loaded (offline): the list beside the map still works
    setTimeout(boot, 100);
  }
  // Only build the map once it is about to scroll into view, so it costs nothing while scrolling the rest of the page.
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); boot(); } }, { rootMargin: "500px 0px" });
    io.observe(box);
  } else boot();

  function start() {
    var HOME = [-38.0100, 175.3240];
    var P = {
      ngaroto:   { n: "Lake Ngaroto", t: "5 min", ll: [-37.9930, 175.3480], g: "ngaroto" },
      mystery:   { n: "Mystery Creek (Fieldays)", t: "20 min", ll: [-37.9365, 175.3362], g: "mystery hamair" },
      hamair:    { n: "Hamilton Airport", t: "20 min", ll: [-37.8667, 175.3322], g: "mystery hamair" },
      cambridge: { n: "Cambridge", t: "25 min", ll: [-37.8897, 175.4686], g: "cambridge karapiro hamilton" },
      karapiro:  { n: "Lake Karapiro", t: "25 min", ll: [-37.9250, 175.5450], g: "cambridge karapiro hamilton" },
      hamilton:  { n: "Hamilton", t: "25 min", ll: [-37.7870, 175.2793], g: "cambridge karapiro hamilton" },
      maunga:    { n: "Maungatautari Sanctuary Mountain", t: "30 min", ll: [-38.0100, 175.5500], g: "maunga" },
      hobbiton:  { n: "Hobbiton", t: "Under 1 hour", ll: [-37.8722, 175.6811], g: "hobbiton waitomo raglan kawhia arapuni" },
      waitomo:   { n: "Waitomo Caves", t: "Under 1 hour", ll: [-38.2606, 175.1033], g: "hobbiton waitomo raglan kawhia arapuni" },
      raglan:    { n: "Raglan", t: "Under 1 hour", ll: [-37.8008, 174.8708], g: "hobbiton waitomo raglan kawhia arapuni" },
      kawhia:    { n: "Kāwhia", t: "Under 1 hour", ll: [-38.0667, 174.8167], g: "hobbiton waitomo raglan kawhia arapuni" },
      arapuni:   { n: "Lake Arapuni", t: "Under 1 hour", ll: [-38.0700, 175.6400], g: "hobbiton waitomo raglan kawhia arapuni" }
    };
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var map = L.map(box, { scrollWheelZoom: false, zoomSnap: 0.25, zoomControl: true, attributionControl: true, worldCopyJump: false });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 17,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    }).addTo(map);

    var dot = L.divIcon({ className: "pt-pin", html: "<span></span>", iconSize: [18, 18], iconAnchor: [9, 9] });
    var home = L.divIcon({
      className: "pt-home",
      html: '<span class="halo"></span><span class="core"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/></svg></span><span class="lbl">Te Awamutu<small>Our homes</small></span>',
      iconSize: [40, 40], iconAnchor: [20, 20]
    });
    L.marker(HOME, { icon: home, keyboard: true, title: "Te Awamutu, our homes", zIndexOffset: 1000 }).addTo(map);

    var markers = {};
    Object.keys(P).forEach(function (k) {
      var p = P[k];
      var m = L.marker(p.ll, { icon: dot, keyboard: true, title: p.n + ", " + p.t });
      m.bindTooltip("<b>" + p.n + "</b><br>" + p.t + " drive", { direction: "top", offset: [0, -8], className: "pt-tip" });
      m.addTo(map);
      markers[k] = m;
    });

    var all = [HOME].concat(Object.keys(P).map(function (k) { return P[k].ll; }));
    var allBounds = L.latLngBounds(all).pad(0.08);
    map.fitBounds(allBounds);

    function show(g) {
      var pts = [HOME];
      Object.keys(P).forEach(function (k) {
        var on = P[k].g === g || g === "all";
        markers[k].getElement() && markers[k].getElement().classList.toggle("on", on && g !== "all");
        if (on && g !== "all") pts.push(P[k].ll);
      });
      var b = pts.length > 1 ? L.latLngBounds(pts).pad(0.35) : allBounds;
      map.flyToBounds(b, { duration: reduce ? 0 : 0.8, maxZoom: 12 });
    }
    var items = document.querySelectorAll(".drive li[data-pins]");
    var current = null;
    function pick(li) {
      var g = li.getAttribute("data-pins");
      items.forEach(function (x) { x.classList.remove("is-on"); });
      if (g === "far") { current = null; map.flyToBounds(allBounds, { duration: reduce ? 0 : 0.8 }); show("all"); return; }
      if (current === li) { current = null; show("all"); return; }
      current = li; li.classList.add("is-on"); show(g);
    }
    items.forEach(function (li) {
      li.addEventListener("click", function () { pick(li); });
      li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(li); } });
    });
    // Scroll wheel only zooms once the map has been clicked, so the page never gets stuck on it.
    map.on("focus click", function () { map.scrollWheelZoom.enable(); });
    map.on("blur", function () { map.scrollWheelZoom.disable(); });
    // The map sits in a revealed block; fix its size once it is on screen.
    setTimeout(function () { map.invalidateSize(); map.fitBounds(allBounds); }, 400);
    window.addEventListener("resize", function () { map.invalidateSize(); });
  }
})();
