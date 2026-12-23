/* Fathom Pulse marketing site - small shared script (mobile menu, store links) */

/*
 * App Store link. Leave empty until the iOS listing is live.
 * While empty, every App Store button renders as a disabled "Coming soon" button.
 * At launch, paste the listing URL here, e.g. "https://apps.apple.com/app/id0000000000".
 */
var APP_STORE_URL = "";

(function () {
  "use strict";

  /* ---- App Store buttons ---- */
  if (APP_STORE_URL) {
    var stores = document.querySelectorAll("[data-app-store]");
    for (var i = 0; i < stores.length; i++) {
      var a = stores[i];
      a.setAttribute("href", APP_STORE_URL);
      a.removeAttribute("aria-disabled");
      a.classList.remove("is-soon");
      a.textContent = "Download on the App Store";
    }
  }

  /* ---- Mobile menu ---- */
  var toggle = document.querySelector(".nav-toggle");
  var menu = toggle && document.getElementById(toggle.getAttribute("aria-controls"));
  if (!toggle || !menu) return;

  function isOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }

  function setOpen(open, returnFocus) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
    if (!open && returnFocus) toggle.focus();
  }

  toggle.addEventListener("click", function () {
    setOpen(!isOpen(), false);
  });

  menu.addEventListener("click", function (e) {
    if (e.target.closest("a[href]")) setOpen(false, false);
  });

  document.addEventListener("keydown", function (e) {
    if ((e.key === "Escape" || e.key === "Esc") && isOpen()) {
      setOpen(false, true);
    }
  });

  document.addEventListener("click", function (e) {
    if (isOpen() && !menu.contains(e.target) && !toggle.contains(e.target)) {
      setOpen(false, false);
    }
  });

  var desktop = window.matchMedia("(min-width: 721px)");
  var onChange = function () {
    if (desktop.matches && isOpen()) setOpen(false, false);
  };
  if (desktop.addEventListener) desktop.addEventListener("change", onChange);
  else if (desktop.addListener) desktop.addListener(onChange);
})();

/* ---- Demo video: play only while visible; poster only for reduced motion ---- */
(function () {
  "use strict";
  var v = document.querySelector(".demo-video video");
  if (!v) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    v.removeAttribute("autoplay");
    v.pause();
    return;
  }
  v.removeAttribute("autoplay");
  if (!("IntersectionObserver" in window)) { v.play().catch(function () {}); return; }
  new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { v.play().catch(function () {}); } else { v.pause(); }
    });
  }, { threshold: 0.25 }).observe(v);
})();

/* ---- Download strip: after the first screen; hidden while an in-page store button or the footer is visible ---- */
(function () {
  "use strict";
  var bar = document.getElementById("dlStrip");
  if (!bar) return;
  var targets = [];
  var all = document.querySelectorAll("[data-app-store], a[href*='play.google.com']");
  for (var i = 0; i < all.length; i++) {
    if (!bar.contains(all[i]) && !all[i].closest("header, nav")) targets.push(all[i]);
  }
  var footer = document.querySelector(".site-footer");
  if (footer) targets.push(footer);
  var seen = [];
  var past = false;
  function update() {
    var hit = false;
    for (var k = 0; k < seen.length; k++) if (seen[k]) hit = true;
    bar.classList.toggle("is-visible", past && !hit);
  }
  window.addEventListener("scroll", function () {
    past = window.scrollY > Math.min(400, window.innerHeight * 0.6);
    update();
  }, { passive: true });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[targets.indexOf(e.target)] = e.isIntersecting; });
      update();
    });
    targets.forEach(function (t) { io.observe(t); });
  }
})();

(function () {
  "use strict";
  var vids = document.querySelectorAll("video[data-src]");
  if (!vids.length) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function play(v) {
    if (reduce) return;
    if (!v.getAttribute("src")) v.setAttribute("src", v.getAttribute("data-src"));
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) play(e.target); else e.target.pause();
    });
  }, { threshold: 0.35, rootMargin: "100px 0px" });
  vids.forEach(function (v) { io.observe(v); });
})();
