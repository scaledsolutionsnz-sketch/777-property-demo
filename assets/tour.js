/* 777 Property demo: a short guided tour across pages. Progress is kept in localStorage (if allowed). */
(function () {
  "use strict";
  var me = document.currentScript && document.currentScript.src;
  var ROOT = me ? me.replace(/assets\/tour\.js(\?.*)?$/, "") : "/";
  var KEY = "777tour";
  var STEPS = [
    { url: "stay.html?id=the-bunkers", page: "stay.html", q: "id=the-bunkers", spot: "#availability", t: "Book a stay direct", d: "This is The Bunkers. Striped nights are taken by Bunker 1 or Bunker 2, so the same night can't be sold twice. Pick two free dates, then Request to book to see the checkout." },
    { url: "portal/staff.html", page: "portal/staff.html", spot: "#today-stats", t: "The family's home screen", d: "Today's arrivals and departures, cleans, inspections due, repairs and new enquiries, all on one screen. A booking request you made shows up here." },
    { url: "portal/calendar.html", page: "portal/calendar.html", spot: "#cal-wrap", t: "One calendar for every channel", d: "Airbnb, direct, owner stays and maintenance for all six homes. Tap a bar for the guest, nights and total. A booking on The Bunkers greys out Bunker 1 and Bunker 2, and a booking on either Bunker greys out The Bunkers only." },
    { url: "portal/owner.html", page: "portal/owner.html", spot: "#earnings", t: "The owner login", d: "What an outside owner sees: bookings, earnings and occupancy charts, and a monthly statement that adds up to the cent." },
    { url: "portal/property-file.html", page: "portal/property-file.html", spot: "#inspections", t: "The Property File", d: "Every inspection report, the next inspection date, the signed tenancy agreement and all the documents for a rental, in one place." },
    { url: "portal/inspection.html", page: "portal/inspection.html", spot: ".ins-room", t: "Inspections on a phone", d: "Go room by room: Good, Needs attention or N/A, with notes and photos. Finish, and the report saves to the Property File and the landlord is told." },
    { url: "portal/tenant.html#maintenance", page: "portal/tenant.html", spot: "#maintenance", t: "Tenant repair requests", d: "Tenants log a repair with a photo and how urgent it is, then track it through to done." },
    { url: "long-term.html#calculator", page: "long-term.html", spot: "#calculator", t: "Cash flow calculator", d: "Landlords can test a rental's cash flow with the 6% + GST fee built in. That's the end of the tour." }
  ];
  var get = function () { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  var set = function (v) { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* storage blocked: tour still works on this page */ } };
  var st = get();
  var here = location.pathname.replace(/\/+$/, "/index.html");
  var onStep = function (s) { return here.slice(-s.page.length) === s.page && (!s.q || location.search.indexOf(s.q) > -1); };

  var css = document.createElement("div");
  document.body.appendChild(css);
  var mark = function (on) { document.body.classList.toggle("tour-on", !!on); };

  function launcher() {
    mark(true);
    css.innerHTML = '<div class="tour-launch"><button type="button" class="tl-go"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M10 8.5l5 3.5-5 3.5z" fill="currentColor"/></svg>Take the tour</button><button type="button" class="tl-x" aria-label="Hide the tour button">&times;</button></div>';
    css.querySelector(".tl-go").addEventListener("click", function () { st = { on: true, i: -1 }; set(st); panel(); });
    css.querySelector(".tl-x").addEventListener("click", function () { css.innerHTML = ""; mark(false); });
  }

  function go(i) {
    st = { on: true, i: i }; set(st);
    var s = STEPS[i];
    if (onStep(s)) { panel(); return; }
    location.href = ROOT + s.url;
  }
  function end() { st = {}; set(st); css.innerHTML = ""; document.querySelectorAll(".tour-spot").forEach(function (e) { e.classList.remove("tour-spot"); }); launcher(); }

  function panel() {
    var i = st.i, s = STEPS[i], intro = i < 0, there = !intro && onStep(s);
    var h = '<div class="tour-card" role="dialog" aria-label="Demo tour"><div class="tc-top"><span>' + (intro ? "Demo tour" : "Step " + (i + 1) + " of " + STEPS.length) + '</span><button type="button" class="tc-x" aria-label="End the tour">&times;</button></div>';
    if (intro) h += "<h4>Built for 777 Property</h4><p>Here's what your new system would do, in eight short stops across your website and portals. About two minutes.</p>";
    else h += "<h4>" + s.t + "</h4><p>" + s.d + "</p>";
    h += '<div class="tc-bar"><span style="width:' + (intro ? 4 : (i + 1) / STEPS.length * 100) + '%"></span></div><div class="tc-btns">';
    if (!intro && i > 0) h += '<button type="button" class="tc-back">Back</button>';
    if (intro) h += '<button type="button" class="btn btn-brass btn-sm tc-next">Start</button>';
    else if (!there) h += '<button type="button" class="btn btn-brass btn-sm tc-here">Go to this step</button>';
    else if (i < STEPS.length - 1) h += '<button type="button" class="btn btn-brass btn-sm tc-next">Next</button>';
    else h += '<button type="button" class="btn btn-brass btn-sm tc-end">Finish</button>';
    h += "</div></div>";
    css.innerHTML = h;
    var q = function (c) { return css.querySelector(c); };
    q(".tc-x").addEventListener("click", end);
    if (q(".tc-next")) q(".tc-next").addEventListener("click", function () { go(i + 1); });
    if (q(".tc-back")) q(".tc-back").addEventListener("click", function () { go(i - 1); });
    if (q(".tc-here")) q(".tc-here").addEventListener("click", function () { go(i); });
    if (q(".tc-end")) q(".tc-end").addEventListener("click", function () { st = { finished: true }; set(st); location.href = ROOT + "index.html"; });
    if (there && s.spot) {
      var el = document.querySelector(s.spot);
      if (el) {
        el.classList.add("tour-spot");
        if (!location.hash) setTimeout(function () {
          var y = el.getBoundingClientRect().top + window.scrollY - 90;
          if (window.__lenis) window.__lenis.scrollTo(y); else window.scrollTo({ top: y, behavior: "smooth" });
        }, 700);
        setTimeout(function () { el.classList.remove("tour-spot"); }, 4200);
      }
    }
  }

  var isHome = location.pathname === "/" || location.pathname === "/index.html";
  if (isHome) {
    document.body.classList.add("tour-home");
    // On phones the card would sit on top of the search bar, so it waits until the search bar has scrolled away.
    var sb = document.getElementById("hero-search");
    if (sb && "IntersectionObserver" in window) new IntersectionObserver(function (e) { document.body.classList.toggle("search-in-view", e[0].isIntersecting); }, { threshold: 0.01 }).observe(sb);
  }
  var nav = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0]) || {};
  var fresh = nav.type === "reload" || !document.referrer || document.referrer.indexOf(location.host) < 0;
  // The footer: step the tour card out of the way so it never covers the footer text.
  var ft = document.querySelector(".site-footer");
  if (ft && "IntersectionObserver" in window) new IntersectionObserver(function (e) { document.body.classList.toggle("footer-in-view", e[0].isIntersecting); }, { threshold: 0.01 }).observe(ft);
  // Only an active tour (Start pressed) follows you to other pages; the welcome card itself only opens on the home page.
  if (st.on && st.i >= 0 && !(isHome && fresh)) panel();
  else if (isHome && !st.finished) { st = { on: true, i: -1 }; set(st); panel(); }
  else { if (st.finished && isHome) { st = {}; set(st); } launcher(); }
})();
