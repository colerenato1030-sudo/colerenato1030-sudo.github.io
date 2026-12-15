/* Renato Cole portfolio — light motion: scroll reveals, doodles that draw, highlighter swipes,
   moving ribbons and the name sticker. Only opacity/transform animate; every piece runs once
   (ribbons pause off-screen) and nothing runs for people who ask for reduced motion. */
(function () {
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var root = document.documentElement;
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* 1 · Papers land on the desk: groups reveal one after another */
  var groups = [
    ".hero__note, .hero__me .me, .hero__shot, .hero__open, .hero__ribbon",
    ".sec__head .label, .sec__head p",
    ".proj__tab, .proj__media .browser, .proj__note, .proj__media .polaroid, .proj__result",
    ".adset__head, .adset figure",
    ".cards .card",
    ".vid__frame, .vid__list",
    ".af__title, .af__id, .af__note, .af__ribbon, .af__left, .af__clipboard",
    ".contact__label, .envelope, .contact__side .plant, .contact__side .sticky"
  ];
  var items = [];
  groups.forEach(function (sel) { all(sel).forEach(function (el) { if (items.indexOf(el) < 0) items.push(el); }); });
  items.forEach(function (el) { el.classList.add("rv"); });

  /* 2 · Doodles: stroked ones draw, filled ones pop */
  ["d-squig", "d-arrow", "d-circle", "d-star", "d-clip"].forEach(function (id) {
    all("#" + id + " path").forEach(function (p) { p.setAttribute("pathLength", "100"); });
  });
  all(".tagname, .af__tag").forEach(function (el) { el.classList.add("stk"); });
  all(".dk").forEach(function (el) {
    var use = el.querySelector("use"), id = use && (use.getAttribute("href") || "").slice(1);
    el.classList.add(/^d-(squig|arrow|circle|star|clip)$/.test(id) ? "dk-draw" : "dk-pop");
  });

  /* 3 · Highlighter swipes */
  all(".hl, .proj__note .kind, .adset__head .kind, .af__hl").forEach(function (el) { el.classList.add("swipe"); });

  root.classList.add("anim");

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target; io.unobserve(el);
      /* stagger siblings that arrive together */
      var batch = entries.filter(function (x) { return x.isIntersecting; }).indexOf(e);
      var delay = Math.min(batch, 6) * 90;
      if (delay) {
        el.style.transitionDelay = delay + "ms";
        el.addEventListener("transitionend", function clear() { el.style.transitionDelay = ""; el.removeEventListener("transitionend", clear); });
      }
      el.classList.add("in");
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  items.concat(all(".dk, .swipe, .stk")).forEach(function (el) { io.observe(el); });

  /* 5 · Ribbons scroll slowly (only where the words overflow); paused when off-screen */
  function ribbons() { all(".ribbon, .af__ribbon").forEach(function (rib) {
    /* only scroll when the words don't fit; otherwise keep the ribbon still and centred */
    if (rib.scrollWidth <= rib.clientWidth + 1) return;
    var kids = Array.prototype.slice.call(rib.childNodes).filter(function (n) { return n.nodeType === 1; });
    if (!kids.length) return;
    var track = document.createElement("div"); track.className = "rb__track";
    var group = document.createElement("div"); group.className = "rb__group";
    kids.forEach(function (k) { group.appendChild(k); });
    group.appendChild(Object.assign(document.createElement("i"), { textContent: "☆" })).setAttribute("aria-hidden", "true");
    group.style.paddingRight = getComputedStyle(rib).columnGap;
    track.appendChild(group); rib.appendChild(track); rib.classList.add("rb");
    /* repeat until one group is wider than the ribbon, then double it for a seamless loop */
    var base = Array.prototype.slice.call(group.children), guard = 0;
    while (group.scrollWidth < rib.clientWidth && guard++ < 6) base.forEach(function (k) { var c = k.cloneNode(true); c.setAttribute("aria-hidden", "true"); group.appendChild(c); });
    var copy = group.cloneNode(true); copy.setAttribute("aria-hidden", "true"); track.appendChild(copy);
    new IntersectionObserver(function (es) { track.style.animationPlayState = es[0].isIntersecting ? "running" : "paused"; }).observe(rib);
  }); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ribbons); else ribbons();
})();
