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

(function () {
  "use strict";
  var grid = document.querySelector("#use-cases .uc-grid");
  if (!grid) return;
  var section = document.getElementById("use-cases");
  var cards = [].slice.call(grid.querySelectorAll(".uc"));
  var dots = [].slice.call(section.querySelectorAll(".uc-dot"));
  var conn = navigator.connection || {};
  var noAuto = !!(conn.saveData) || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var mobile = window.matchMedia("(max-width: 899px)");
  var active = -1, auto = !noAuto, visible = false, userPaused = false;

  function vid(i) { return cards[i] && cards[i].querySelector("video"); }
  function load(i) {
    var v = vid(i);
    if (v && !v.getAttribute("src")) { v.preload = "metadata"; v.setAttribute("src", v.getAttribute("data-src")); }
    return v;
  }
  function mark(i, playing) {
    cards.forEach(function (c, k) {
      c.classList.toggle("is-active", k === i);
      c.classList.toggle("is-playing", k === i && playing);
      c.classList.toggle("is-manual", noAuto);
    });
    dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); });
    var t = cards[i] && cards[i].querySelector(".uc-toggle");
    if (t) t.setAttribute("aria-label", (playing ? "Pause " : "Play ") + vid(i).getAttribute("aria-label"));
  }
  function stopOthers(i) {
    cards.forEach(function (c, k) {
      var v = vid(k);
      if (k !== i && v && !v.paused) { v.pause(); }
    });
  }
  function play(i) {
    var v = load(i);
    if (!v) return;
    stopOthers(i);
    v.loop = !auto;
    userPaused = false;
    var p = v.play();
    if (p && p.catch) p.catch(function () { mark(i, false); });
    mark(i, true);
    if (i + 1 < cards.length && auto) load(i + 1);
  }
  function show(i, doPlay) {
    active = i;
    if (doPlay && visible && !noAuto || doPlay === "force") play(i);
    else { stopOthers(i); mark(i, false); }
  }
  function stopAuto() {
    if (!auto && noAuto) return;
    auto = false;
    var v = vid(active); if (v) v.loop = true;
  }
  function scrollTo(i) {
    if (!mobile.matches) return;
    var c = cards[i];
    grid.scrollTo({ left: c.offsetLeft - parseFloat(getComputedStyle(grid).paddingLeft), behavior: "smooth" });
  }
  function advance() {
    if (!auto) return;
    var n = active + 1;
    if (n >= cards.length) { if (mobile.matches) { auto = false; return; } n = 0; }
    show(n, true);
    scrollTo(n);
  }
  cards.forEach(function (c, i) {
    var v = vid(i);
    v.addEventListener("ended", function () { if (i === active) advance(); });
    c.querySelector(".uc-toggle").addEventListener("click", function (e) {
      e.stopPropagation(); stopAuto();
      if (v.paused) { active = i; play(i); } else { v.pause(); userPaused = true; mark(i, false); }
    });
    c.addEventListener("click", function () {
      if (mobile.matches) return;
      stopAuto(); active = i; play(i);
    });
    if (window.matchMedia("(hover: hover)").matches) {
      c.addEventListener("mouseenter", function () {
        if (mobile.matches || i === active && !vid(i).paused) return;
        stopAuto(); active = i; play(i);
      });
    }
    v.addEventListener("pause", function () { if (i === active) c.classList.remove("is-playing"); });
    v.addEventListener("play", function () { if (i === active) c.classList.add("is-playing"); });
  });
  dots.forEach(function (d, i) {
    d.addEventListener("click", function () { stopAuto(); show(i, "force"); scrollTo(i); });
  });
  ["touchstart", "pointerdown", "wheel", "keydown"].forEach(function (ev) {
    grid.addEventListener(ev, stopAuto, { passive: true });
  });

  if (!("IntersectionObserver" in window)) { mark(0, false); return; }
  /* section visibility: play only while on screen */
  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (!visible) { var v = vid(active); if (v) v.pause(); }
    else if (active < 0) show(0, true);
    else if (!noAuto && !userPaused) play(active);
  }, { threshold: 0.25 }).observe(section);
  /* mobile: the most centered card is the one that plays */
  var io = new IntersectionObserver(function (entries) {
    if (!mobile.matches) return;
    entries.forEach(function (e) {
      if (!e.isIntersecting || e.intersectionRatio < 0.55) return;
      var i = cards.indexOf(e.target);
      if (i !== active) show(i, true);
    });
  }, { root: grid, threshold: 0.6 });
  cards.forEach(function (c) { io.observe(c); });
  mark(0, false);
  if (noAuto) { cards.forEach(function (c) { c.classList.add("is-manual"); }); }
})();
