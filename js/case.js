// Case study progress bar. Fixed on screen while the article scrolls.
// Each stop fills once its section has been reached; only the current stop shows its label.
// Section positions are measured once (and on resize), so scrolling does no layout work.
(function () {
  var bar = document.querySelector(".progress");
  if (!bar) return;
  var stops = Array.prototype.slice.call(bar.querySelectorAll("li"));
  var secs = stops.map(function (li) { return document.getElementById(li.dataset.target); });
  var fill = bar.querySelector(".progress-fill");
  var tops = [], endY = 0, vh = window.innerHeight, activeNow = -1, ticking = false;

  function measure() {
    vh = window.innerHeight;
    var y = window.scrollY;
    tops = secs.map(function (s) { return s ? s.getBoundingClientRect().top + y : 0; });
    var last = secs[secs.length - 1];
    endY = last ? last.getBoundingClientRect().bottom + y : 0;
    frame();
  }

  function frame() {
    ticking = false;
    var line = window.scrollY + vh * 0.4; // a section counts as "reached" when its top passes 40% of the screen
    var active = 0;
    for (var i = 0; i < tops.length; i++) if (tops[i] <= line) active = i;
    if (active !== activeNow) {
      activeNow = active;
      stops.forEach(function (li, i) {
        li.classList.toggle("is-reached", i <= active);
        li.classList.toggle("is-active", i === active);
      });
    }
    // line fill: 0..1 across the stops
    var from = tops[active], to = active + 1 < tops.length ? tops[active + 1] : Math.max(from + 1, endY - vh * 0.6);
    var p = active + Math.min(1, Math.max(0, (line - from) / (to - from)));
    fill.style.transform = "scaleY(" + Math.min(1, p / (stops.length - 1)).toFixed(4) + ")";
  }

  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure); // images change section heights
  if (window.ResizeObserver) new ResizeObserver(measure).observe(document.querySelector(".article"));
  measure();
})();
