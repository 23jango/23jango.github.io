// Smooth scroll (Lenis) + animation (GSAP / ScrollTrigger). Loaded on every page except home,
// which runs its own one-turn-per-scroll wheel. Everything degrades to plain CSS if a CDN is
// blocked or the visitor prefers reduced motion.
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var g = window.gsap, ST = window.ScrollTrigger;
  if (g && ST) g.registerPlugin(ST);

  // ---- Lenis ----
  var lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    if (g && ST) {
      lenis.on("scroll", ST.update);
      g.ticker.add(function (t) { lenis.raf(t * 1000); });
      g.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  window.motion = { lenis: lenis, gsap: g, ScrollTrigger: ST, reduce: reduce };

  if (!g || reduce) return;

  // ---- reveal on scroll: <el data-reveal> fades up once ----
  if (ST) {
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      g.from(el, { y: 24, opacity: 0, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 90%", once: true } });
    });
  }

  // ---- cursor tilt: inside [data-tilt], every [data-r] item rotates +/-2deg around its base angle
  //      following the cursor's horizontal position (alternating direction item to item) ----
  document.querySelectorAll("[data-tilt]").forEach(function (box) {
    var items = Array.prototype.slice.call(box.querySelectorAll("[data-r]"));
    items.forEach(function (el, i) {
      el._base = parseFloat(el.dataset.r) || 0;
      el._dir = i % 2 ? -1 : 1;
      g.set(el, { rotation: el._base });
      el._to = g.quickTo(el, "rotation", { duration: 0.7, ease: "power3.out" });
    });
    box.addEventListener("pointermove", function (e) {
      var r = box.getBoundingClientRect();
      var nx = ((e.clientX - r.left) / r.width - 0.5) * 2; // -1 .. 1
      items.forEach(function (el) { el._to(el._base + el._dir * 2 * nx); });
    });
    box.addEventListener("pointerleave", function () {
      items.forEach(function (el) { el._to(el._base); });
    });
  });
})();
