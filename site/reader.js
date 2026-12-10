/* Gods in Hiding — reader
   Keeps the reader's place in localStorage (this browser, this device; nothing is sent anywhere),
   reveals chapter titles as they are reached, and lets Olympus crack as the story goes on. */
(function () {
  "use strict";

  var KEY = "gih.v1";
  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  var store = load();
  store.settings = store.settings || {};
  store.pos = store.pos || {};
  store.done = store.done || {};
  store.maxCh = store.maxCh || 0;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* private mode: reading still works */ }
  }

  /* ---------------------------------------------------------- settings */
  function applySettings() {
    root.dataset.theme = store.settings.theme || "auto";
    root.dataset.size = store.settings.size || "m";
    document.querySelectorAll(".settings [data-theme]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.theme === root.dataset.theme));
    });
    document.querySelectorAll(".settings [data-size]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.size === root.dataset.size));
    });
  }
  var toggle = document.getElementById("settings-toggle");
  var panel = document.getElementById("settings");
  if (toggle && panel) {
    toggle.addEventListener("click", function () {
      var open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", function (e) {
      if (!panel.hidden && !panel.contains(e.target) && e.target !== toggle) {
        panel.hidden = true; toggle.setAttribute("aria-expanded", "false");
      }
    });
    panel.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.theme) store.settings.theme = b.dataset.theme;
      if (b.dataset.size) {
        var anchor = currentParagraph();
        store.settings.size = b.dataset.size;
        applySettings();
        if (anchor) scrollToParagraph(anchor, false);
      }
      applySettings();
      save();
    });
  }
  applySettings();

  /* ---------------------------------------------------------- the damage */
  if (store.broken) root.classList.add("broken");

  function showCracks() {
    var level = Math.min(store.maxCh || 0, 14);
    var seen = store.seenDamage || 0;
    document.querySelectorAll(".cracks .crack").forEach(function (g) {
      var l = Number(g.dataset.level);
      if (l <= level) {
        g.classList.add("on");
        if (l > seen && !reduceMotion) g.classList.add("fresh");
      }
    });
    if (level > seen) { store.seenDamage = level; save(); }
  }

  /* ---------------------------------------------------------- chapter pages */
  var text = document.getElementById("text");
  var paras = text ? Array.prototype.slice.call(text.querySelectorAll("p[data-p]")) : [];

  function currentParagraph() {
    if (!paras.length) return null;
    var line = window.innerHeight * 0.25;
    var best = paras[0];
    for (var i = 0; i < paras.length; i++) {
      if (paras[i].getBoundingClientRect().top <= line) best = paras[i];
      else break;
    }
    return best;
  }

  function scrollToParagraph(p, smooth) {
    var top = p.getBoundingClientRect().top + window.pageYOffset - window.innerHeight * 0.2;
    window.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduceMotion ? "smooth" : "auto" });
  }

  if (text) {
    var num = Number(text.dataset.chapter);
    var total = 15;
    if (num > store.maxCh) store.maxCh = num;
    store.last = store.last && store.last.ch === num ? store.last : { ch: num, p: store.pos[num] || 0 };
    save();
    showCracks();

    // Return the reader to where they were.
    var savedP = store.pos[num] || 0;
    var note = document.getElementById("resume-note");
    if (savedP > 0 && !location.hash && paras[savedP]) {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      requestAnimationFrame(function () {
        scrollToParagraph(paras[savedP], false);
        paras[savedP].classList.add("resume-mark");
        if (note) {
          note.hidden = false;
          setTimeout(function () { note.style.opacity = "0"; }, 7000);
          setTimeout(function () { note.hidden = true; }, 8000);
        }
      });
    }
    var fromStart = document.getElementById("from-start");
    if (fromStart) fromStart.addEventListener("click", function () {
      store.pos[num] = 0; save();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      note.hidden = true;
    });

    // Keep track while reading.
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      setTimeout(function () {
        ticking = false;
        var p = currentParagraph();
        document.body.classList.toggle("reading", window.pageYOffset > 240);
        if (!p || (window.GIH && window.GIH.listening)) return;
        var idx = Number(p.dataset.p);
        store.pos[num] = idx;
        var atEnd = window.innerHeight + window.pageYOffset >= document.body.scrollHeight - 80;
        if (atEnd) {
          store.done[num] = true;
          store.last = num < total ? { ch: num + 1, p: store.pos[num + 1] || 0 } : { ch: num, p: idx };
        } else {
          store.last = { ch: num, p: idx };
        }
        save();
      }, 300);
    }, { passive: true });

    // Shared with listen.js, so read-aloud moves the same saved place.
    window.GIH = {
      store: store, save: save, paras: paras, chapter: num, total: total,
      scrollToParagraph: scrollToParagraph, currentParagraph: currentParagraph,
      setPlace: function (idx) {
        store.pos[num] = idx;
        store.last = { ch: num, p: idx };
        save();
      },
      finishChapter: function () {
        store.done[num] = true;
        if (num < total) store.last = { ch: num + 1, p: store.pos[num + 1] || 0 };
        save();
      }
    };

    // Chapter 14: the moment the halls fall.
    var breakPoint = text.querySelector(".break-point");
    if (breakPoint && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting || store.broken) return;
          io.disconnect();
          store.broken = true; save();
          if (reduceMotion) { root.classList.add("broken"); return; }
          var fall = document.createElement("div");
          fall.className = "falling";
          fall.setAttribute("aria-hidden", "true");
          document.querySelectorAll(".chapter-head .stone, .chapter-head .frieze").forEach(function (el) {
            fall.appendChild(el.cloneNode(true));
          });
          document.body.appendChild(fall);
          text.classList.add("shake");
          setTimeout(function () {
            fall.classList.add("go");
            root.classList.add("broken");
          }, 700);
          setTimeout(function () { fall.remove(); text.classList.remove("shake"); }, 4500);
        });
      }, { threshold: 1, rootMargin: "0px 0px -35% 0px" });
      io.observe(breakPoint);
    }

    // Chapter 15: the name, then the end.
    var name = text.querySelector(".the-name");
    if (name) {
      var end = text.querySelector(".end-mark");
      var finalNav = document.querySelector(".chapter-nav.final");
      var shown = false;
      var reveal = function () {
        if (shown) return; shown = true;
        name.classList.add("shown");
        store.done[num] = true; store.finished = true; save();
        setTimeout(function () { if (end) end.classList.add("shown"); }, reduceMotion ? 0 : 4500);
        setTimeout(function () { if (finalNav) finalNav.classList.add("shown"); }, reduceMotion ? 0 : 6500);
      };
      if ("IntersectionObserver" in window) {
        var io2 = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { io2.disconnect(); reveal(); }
        }, { threshold: 0.9 });
        io2.observe(name);
      } else { reveal(); }
    }
  }

  /* ---------------------------------------------------------- contents page */
  var chapters = window.GIH_CHAPTERS;
  if (chapters) {
    showCracks();
    var max = store.maxCh || 0;
    var last = store.last;
    document.querySelectorAll(".toc-item").forEach(function (li) {
      var n = Number(li.dataset.num);
      var t = li.querySelector(".t");
      li.classList.remove("locked");
      if (n <= max) {
        li.classList.add("read");
        t.textContent = t.dataset.title;
      } else if (n === max + 1) {
        li.classList.add("next");
      } else {
        li.classList.add("locked");
        li.querySelector("a").setAttribute("tabindex", "-1");
        li.querySelector("a").setAttribute("aria-disabled", "true");
      }
      if (last && n === last.ch && !store.finished) li.classList.add("current");
    });

    var cont = document.getElementById("continue");
    var detail = document.getElementById("continue-detail");
    if (last && cont) {
      var ch = chapters[last.ch - 1];
      if (store.finished) {
        cont.textContent = "Read again";
        cont.href = chapters[0].file;
        detail.textContent = "You have finished Part One.";
        cont.addEventListener("click", function () {
          store.pos = {}; store.done = {}; store.finished = false;
          store.last = { ch: 1, p: 0 }; save();
        });
      } else if (ch) {
        cont.textContent = "Continue";
        cont.href = ch.file;
        detail.textContent = ch.num <= max
          ? ch.label + " · " + ch.title
          : ch.label;
      }
    }
  }

  // ---------------------------------------------------------------- the map
  var world = document.querySelector("svg.world");
  if (world) {
    var reached = store.maxCh || 0;
    world.querySelectorAll("[data-ch], [data-until]").forEach(function (el) {
      var from = parseInt(el.getAttribute("data-ch") || "0", 10);
      var until = el.getAttribute("data-until");
      var on = reached >= from && !(until && reached >= parseInt(until, 10));
      el.classList.toggle("off", !on);
    });
    var note = document.getElementById("map-note");
    if (note && reached >= 15 && store.finished) note.textContent = "Everything he was willing to draw.";
    else if (note && reached === 0) note.textContent = "Begin the story and the map fills in as you read.";
    var sc = document.getElementById("map-scroll");
    if (sc && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) * 0.45;
  }
})();
