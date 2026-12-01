/* 777 Property: restrained motion. Lenis smooth scroll, GSAP line reveals, hero slow zoom, section fade-ups.
   Skipped entirely when the visitor prefers reduced motion. */
(function () {
  "use strict";
  var root = document.documentElement;
  var done = function () { root.classList.add("motion-ready"); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) { done(); return; }

  var gsap = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
  gsap.registerPlugin(ST);
  if (Split) gsap.registerPlugin(Split);
  var ease = "power3.out";

  // Smooth scrolling
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, smoothWheel: true, anchors: { offset: -96 } });
    lenis.on("scroll", ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
    new MutationObserver(function () {
      if (document.body.classList.contains("no-scroll")) lenis.stop(); else lenis.start();
    }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  }

  var inHero = function (el) { return !!el.closest(".hero, .page-hero, .stay-head"); };

  // Hero and image slow zoom
  document.querySelectorAll("[data-zoom] img").forEach(function (img) {
    var host = img.closest("[data-zoom]");
    if (inHero(host)) {
      gsap.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 2.6, ease: "power2.out" });
      gsap.to(img, { yPercent: 8, ease: "none", scrollTrigger: { trigger: host.parentElement, start: "top top", end: "bottom top", scrub: true } });
    } else {
      gsap.fromTo(img, { scale: 1.14 }, { scale: 1, ease: "none", scrollTrigger: { trigger: host.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    }
  });

  // Home hero slideshow: parallax on the frame (the slides zoom themselves in CSS)
  var hsl = document.getElementById("hero-slides");
  if (hsl) gsap.to(hsl, { yPercent: 8, ease: "none", scrollTrigger: { trigger: hsl.parentElement, start: "top top", end: "bottom top", scrub: true } });

  // Headline line reveals
  var splitAll = function () {
    document.querySelectorAll("[data-split]").forEach(function (el) {
      if (!Split) return;
      var hero = inHero(el);
      Split.create(el, {
        type: "lines", mask: "lines", linesClass: "split-line", autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.lines, {
            yPercent: 110, duration: 1.1, ease: ease, stagger: 0.09, delay: hero ? 0.15 : 0,
            scrollTrigger: hero ? null : { trigger: el, start: "top 88%", once: true }
          });
        }
      });
    });
    done();
  };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(splitAll, splitAll);

  // Hero supporting content
  var heroBits = document.querySelectorAll(".hero .lede, .hero .search-bar, .hero .hero-foot, .page-hero .lede, .page-hero .btn-row, .hero .eyebrow, .page-hero .eyebrow, .page-hero .crumbs");
  if (heroBits.length) gsap.from(heroBits, { y: 24, opacity: 0, duration: 1, ease: ease, stagger: 0.08, delay: 0.35, clearProps: "transform,opacity" });

  // Section fade-ups
  document.querySelectorAll("[data-reveal]").forEach(function (el) {
    gsap.from(el, { y: 44, opacity: 0, duration: 1.1, ease: ease, clearProps: "transform,opacity", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
  document.querySelectorAll("[data-reveal-group]").forEach(function (g) {
    gsap.from(g.children, { y: 32, opacity: 0, duration: 0.9, ease: ease, stagger: 0.08, clearProps: "transform,opacity", scrollTrigger: { trigger: g, start: "top 88%", once: true } });
  });
  document.querySelectorAll(".section .eyebrow, .head-row .link-arrow").forEach(function (el) {
    if (inHero(el)) return;
    gsap.from(el, { opacity: 0, x: -12, duration: 0.8, ease: ease, clearProps: "transform,opacity", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
  });

  // Stats count-up for plain numbers
  document.querySelectorAll(".stats .n").forEach(function (n) {
    var m = n.textContent.match(/^(\d+(?:\.\d)?)$/);
    if (!m) return;
    var target = parseFloat(m[1]), dp = m[1].indexOf(".") > -1 ? 1 : 0, o = { v: 0 };
    gsap.to(o, { v: target, duration: 1.6, ease: "power2.out", scrollTrigger: { trigger: n, start: "top 90%", once: true },
      onUpdate: function () { n.textContent = o.v.toFixed(dp); } });
  });

  window.addEventListener("load", function () { ST.refresh(); });
})();
