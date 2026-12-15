// Home wheel. 16 slots, 22.5deg apart. Every scroll gesture turns the plate
// one slot so the next item arrives at the "active" spot (top on desktop, 9 o'clock on mobile).
(function () {
  var SLOTS = 16, STEP = 360 / SLOTS;
  var START = 6; // slot at the top on load: the mangosteen

  // slot index = clockwise position in assets/wheel.svg, counting from its top item.
  // Only some captions come from the design; slots without one show no caption yet.
  var captions = {
    1:  { title: "TJX" },
    2:  { title: "j_squared 01: avocado series" },
    3:  { title: "ZOR!" },
    5:  { title: "Sightline", body: "Citizen science mobile app built for NASA data collection" },
    6:  { title: "what’s this fruit?", narrow: true,
          body: "welcome to my portfolio!\nthis is a mangosteen, my all time favorite fruit. I think it represents my heritage, and me, quite beautifully - playful, passionate, and sophisticated." },
    7:  { title: "Chè Vietnamese Cafe", body: "Brand case study\nBrand and Identity, Northeastern University | Final Project" },
    11: { title: "j_squared" }
  };

  var wheel = document.querySelector(".wheel");
  var plate = document.querySelector(".plate");
  var box = document.querySelector(".caption");
  var titleEl = box.querySelector(".caption-title");
  var bodyEl = box.querySelector(".caption-body");
  if (!wheel) return;

  var n = START;          // unbounded step counter so the plate never spins backwards at the wrap
  var busy = false;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  function activeAngle() {
    return parseFloat(getComputedStyle(plate).getPropertyValue("--active-angle")) || 0;
  }
  function mod(a, m) { return ((a % m) + m) % m; }

  function renderCaption() {
    var c = captions[mod(n, SLOTS)];
    titleEl.textContent = c ? c.title : "";
    bodyEl.textContent = c && c.body ? c.body : "";
    bodyEl.classList.toggle("is-narrow", !!(c && c.narrow));
    box.hidden = !c;
  }

  function apply(animate) {
    if (!animate) wheel.style.transition = "none";
    wheel.style.setProperty("--rot", (activeAngle() - n * STEP) + "deg");
    if (!animate) { void wheel.offsetWidth; wheel.style.transition = ""; }
  }

  function go(dir) {
    if (busy) return;
    busy = true;
    n += dir;
    apply(true);
    box.classList.add("is-hidden");
    setTimeout(function () { renderCaption(); box.classList.remove("is-hidden"); }, reduce.matches ? 0 : 280);
    setTimeout(function () { busy = false; }, reduce.matches ? 50 : 650);
  }

  function navOpen() { return document.documentElement.classList.contains("nav-open"); }

  // wheel / trackpad: one turn per gesture
  var acc = 0, accTimer;
  window.addEventListener("wheel", function (e) {
    if (navOpen()) return;
    e.preventDefault();
    acc += e.deltaY;
    clearTimeout(accTimer);
    accTimer = setTimeout(function () { acc = 0; }, 160);
    if (Math.abs(acc) > 30) { go(acc > 0 ? 1 : -1); acc = 0; }
  }, { passive: false });

  // touch: swipe up = scroll down
  var y0 = null;
  window.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }, { passive: true });
  window.addEventListener("touchend", function (e) {
    if (y0 === null || navOpen()) return;
    var dy = y0 - e.changedTouches[0].clientY; y0 = null;
    if (Math.abs(dy) > 36) go(dy > 0 ? 1 : -1);
  });

  // keyboard
  window.addEventListener("keydown", function (e) {
    if (navOpen()) return;
    var onControl = e.target.closest && e.target.closest("a, button");
    if (e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !onControl)) { e.preventDefault(); go(1); }
    else if (e.key === "ArrowUp" || e.key === "PageUp") { e.preventDefault(); go(-1); }
  });

  window.addEventListener("resize", function () { apply(false); });
  apply(false);
  renderCaption();
})();
