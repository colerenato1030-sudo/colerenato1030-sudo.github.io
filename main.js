/* Renato Cole portfolio — video player, screenshot zoom, résumé button. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var all = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function thumb(id, w) { return "https://drive.google.com/thumbnail?id=" + encodeURIComponent(id) + "&sz=w" + (w || 1280); }

  /* ── Video player: Google Drive files, must stay shared as "Anyone with the link" ── */
  var stage = $("[data-stage]"), list = $("[data-list]");
  if (stage && list) {
    var play = $("[data-play]", stage), items = all("button[data-drive]", list), current = null;
    function select(btn, autoplay) {
      current = btn;
      items.forEach(function (b) { b.setAttribute("aria-current", String(b === btn)); });
      var old = $("iframe", stage); if (old) stage.removeChild(old);
      play.hidden = false;
      $("[data-stage-title]", stage).textContent = btn.getAttribute("data-title");
      $("[data-stage-sub]", stage).textContent = btn.getAttribute("data-sub");
      var cap = $("[data-cap]"); if (cap) cap.textContent = "now playing — " + btn.getAttribute("data-title");
      stage.style.backgroundImage = "";
      if (near) showThumb(btn);
      if (autoplay) start();
    }
    /* Drive thumbnails are slow, so fetch one only once the player is close to the screen */
    var near = !("IntersectionObserver" in window);
    function showThumb(btn) {
      var img = new Image(); img.referrerPolicy = "no-referrer";
      img.onload = function () { if (current === btn) stage.style.backgroundImage = "url('" + img.src + "')"; };
      img.src = thumb(btn.getAttribute("data-drive"), 960);
    }
    if (!near) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { near = true; io.disconnect(); if (current) showThumb(current); }
      }, { rootMargin: "600px 0px" });
      io.observe(stage);
    }
    function start() {
      if (!current) return;
      var f = document.createElement("iframe");
      f.src = "https://drive.google.com/file/d/" + encodeURIComponent(current.getAttribute("data-drive")) + "/preview";
      f.allow = "autoplay; fullscreen; picture-in-picture";
      f.allowFullscreen = true;
      f.title = current.getAttribute("data-title");
      stage.appendChild(f);
      play.hidden = true;
    }
    items.forEach(function (b) { b.addEventListener("click", function () { select(b, true); }); });
    play.addEventListener("click", start);
    if (items.length) select(items[0], false);
  }

  /* ── Click a screenshot to see it large ── */
  var box = $("[data-lightbox]");
  if (box && box.showModal) {
    var big = $("img", box);
    document.addEventListener("click", function (e) {
      var img = e.target.closest && e.target.closest("img[data-zoom]");
      if (!img) return;
      big.src = img.currentSrc || img.src; big.alt = img.alt;
      box.showModal();
    });
    box.addEventListener("click", function (e) { if (e.target === box || e.target.hasAttribute("data-close")) box.close(); });
  }

  /* ── Résumé buttons stay hidden until assets/resume.pdf exists ── */
  var cvs = all("[data-resume]");
  function hideCv() { cvs.forEach(function (a) { a.hidden = true; }); }
  if (cvs.length) {
    if (location.protocol === "file:") hideCv();
    else fetch(cvs[0].getAttribute("href"), { method: "HEAD" }).then(function (r) { if (!r.ok) hideCv(); }, hideCv);
  }
})();
