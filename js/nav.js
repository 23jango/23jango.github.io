// mobile nav: toggle the full-screen menu
(function () {
  var nav = document.querySelector(".nav");
  var btn = nav && nav.querySelector(".nav-toggle");
  if (!btn) return;
  function set(open) {
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    document.documentElement.classList.toggle("nav-open", open);
  }
  btn.addEventListener("click", function () { set(!nav.classList.contains("is-open")); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
  window.matchMedia("(min-width: 768px)").addEventListener("change", function () { set(false); });
})();
