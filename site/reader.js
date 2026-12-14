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

  /* ---------------------------------------------------------- Advent: the date decides
     One door a night, December 1 to 24, by this device's own clock. ?today=2027-12-05
     pretends it is another day (kept for this tab; ?today= alone goes back to the real date). */
  function today() {
    try {
      var q = location.search.match(/[?&]today=([0-9-]*)/);
      if (q) { if (q[1]) sessionStorage.setItem("gih.today", q[1]); else sessionStorage.removeItem("gih.today"); }
      var t = sessionStorage.getItem("gih.today");
      if (t) { var a = t.split("-"); return new Date(+a[0], +a[1] - 1, +a[2], 20); }
    } catch (e) {}
    return new Date();
  }
  var advent = (function () {
    var t = today(), y = t.getFullYear(), m = t.getMonth(), day = t.getDate();
    var a = { today: t, state: "off", season: m === 0 ? y - 1 : y, opened: 0, lit: 0, christ: false };
    if (m === 11 && day <= 24) { a.state = "advent"; a.opened = day; }
    else if (m === 11 || (m === 0 && day <= 6)) { a.state = "christmas"; a.opened = 24; }
    else if (m === 10 && day >= 20) { a.state = "soon"; }
    if (m === 0 && day > 6) a.season = y;
    if (a.state !== "off") {
      // The four Sundays before Christmas; the fourth is the last Sunday before the 25th.
      var wd = new Date(a.season, 11, 25).getDay();
      var fourth = 25 - (wd === 0 ? 7 : wd);
      [fourth - 21, fourth - 14, fourth - 7, fourth].forEach(function (d) {
        if (new Date(a.season, 11, d) <= t) a.lit++;
      });
    }
    return a;
  })();
  if (!store.advent || store.advent.season !== advent.season) {
    var prevA = store.advent;
    if (prevA && prevA.done) {
      var count = Object.keys(prevA.done).length;
      if (count) { store.adventPast = store.adventPast || {}; store.adventPast[prevA.season] = count; }
    }
    store.advent = { season: advent.season, done: {} };
    save();
  }
  var doorsDone = store.advent.done;
  advent.christ = advent.state === "christmas" || (advent.state === "advent" && advent.opened === 24 && !!doorsDone[24]);
  function lightCandles() {
    document.querySelectorAll("[data-candle]").forEach(function (c) {
      var k = Number(c.dataset.candle);
      c.classList.toggle("lit", k === 5 ? advent.christ : k <= advent.lit);
    });
  }
  // Christmas Day is the first day of Christmas, January 5 (Twelfth Night) the twelfth, January 6 Epiphany.
  var DAYS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];
  function christmasDay() {
    var t = advent.today;
    var k = t.getMonth() === 11 ? t.getDate() - 24 : t.getDate() + 7;
    return k >= 1 && k <= 12 ? k : (k === 13 ? 13 : 0);
  }
  function seasonText() {
    var k = christmasDay();
    if (k === 13) return "Epiphany. The last day of the season: tomorrow the doors rest until Advent.";
    if (k === 1) return "Christmas Day, the first of the twelve days of Christmas. Every door stays open until Epiphany.";
    if (k === 12) return "Twelfth Night, the last of the twelve days of Christmas. Every door stays open until Epiphany.";
    return "The " + DAYS[k - 1] + " day of Christmas. Every door stays open until Epiphany.";
  }
  // The Twelve Nights: night k opens on the k-th day of Christmas (night 13 is Epiphany).
  var MONTHS_NIGHTS = function (k) { return k <= 7 ? "December " + (24 + k) : "January " + (k - 7); };
  function nightOpen(k) { return advent.state === "christmas" && christmasDay() >= k; }
  function nightName(k) { return k === 13 ? "The Epiphany night" : "Night " + k; }
  function nightOpensText(k) {
    if (advent.state === "christmas" && christmasDay() === k - 1) return nightName(k) + " opens tomorrow.";
    return nightName(k) + " opens on " + MONTHS_NIGHTS(k) + ".";
  }
  store.advent.nights = store.advent.nights || {};
  var nightsDone = store.advent.nights;

  function opensText(n) {
    if (advent.state === "advent" && n === advent.opened + 1) return "Door " + n + " opens tomorrow night.";
    return "Door " + n + " opens on December " + n + ".";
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
  var door = text ? Number(text.dataset.door || 0) : 0;
  var night = text ? Number(text.dataset.night || 0) : 0;
  var nameHeld = false;

  // In Advent, door 24 keeps the name until Christmas Eve, even for those who read ahead.
  if (door === 24 && (advent.state === "soon" || (advent.state === "advent" && advent.opened < 24))) {
    var held = text.querySelector(".the-name");
    if (held) {
      nameHeld = true;
      var wait = document.createElement("p");
      wait.className = "name-wait";
      wait.textContent = "The name is given on Christmas Eve.";
      held.parentNode.insertBefore(wait, held);
      text.querySelectorAll(".the-name, .end-mark").forEach(function (el) { el.remove(); });
      var fin = document.querySelector(".chapter-nav.final");
      if (fin) fin.classList.add("shown");
    }
  }
  var paras = text ? Array.prototype.slice.call(text.querySelectorAll("p[data-p]")) : [];
  function paraAt(idx) {
    for (var i = 0; i < paras.length; i++) if (Number(paras[i].dataset.p) === idx) return paras[i];
    return null;
  }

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
    // A night of the Twelve Nights is not a chapter: it keeps its own place and leaves the book's alone.
    var book = !night;
    var num = night ? "n" + night : Number(text.dataset.chapter);
    var total = 15;
    var first = Number(text.dataset.first || 0);
    var last = paras.length ? Number(paras[paras.length - 1].dataset.p) : 0;
    var endsChapter = !door || text.dataset.ends === "1";
    if (book) {
      if (num > store.maxCh) store.maxCh = num;
      store.last = store.last && store.last.ch === num ? store.last : { ch: num, p: store.pos[num] || 0 };
      showCracks();
    } else {
      root.classList.add("broken");  // every night comes after the fall
      if (night === 13) store.epiphany = true;
    }
    save();

    // Return the reader to where they were.
    var savedP = store.pos[num] || 0;
    var savedEl = savedP > first ? paraAt(savedP) : null;
    var note = document.getElementById("resume-note");
    if (savedEl && !location.hash && !/[?&]listen=1/.test(location.search)) {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
      requestAnimationFrame(function () {
        scrollToParagraph(savedEl, false);
        savedEl.classList.add("resume-mark");
        if (note) {
          note.hidden = false;
          setTimeout(function () { note.style.opacity = "0"; }, 7000);
          setTimeout(function () { note.hidden = true; }, 8000);
        }
      });
    }
    var fromStart = document.getElementById("from-start");
    if (fromStart) fromStart.addEventListener("click", function () {
      store.pos[num] = first; save();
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
        if (atEnd) finish(idx);
        else { if (book) store.last = { ch: num, p: idx }; save(); }
      }, 300);
    }, { passive: true });

    // Shared with listen.js, so read-aloud moves the same saved place.
    window.GIH = {
      store: store, save: save, paras: paras, chapter: num, total: total,
      scrollToParagraph: scrollToParagraph, currentParagraph: currentParagraph,
      setPlace: function (idx) {
        store.pos[num] = idx;
        if (book) store.last = { ch: num, p: idx };
        save();
      },
      finishChapter: function () { finish(last); }
    };

    // The end of a chapter, or of an Advent door.
    function finish(idx) {
      if (night) { nightsDone[night] = true; store.pos[num] = 0; save(); return; }
      if (door && !nameHeld) {
        doorsDone[door] = true;
        if (door === 24 && advent.state === "advent" && advent.opened === 24) { advent.christ = true; lightCandles(); }
      }
      if (endsChapter) {
        store.done[num] = true;
        store.last = num < total ? { ch: num + 1, p: store.pos[num + 1] || 0 } : { ch: num, p: idx };
      } else {
        // First half of a chapter: the book picks up where the next door begins.
        store.pos[num] = last + 1;
        store.last = { ch: num, p: last + 1 };
      }
      save();
    }

    // Door pages: is the next door open yet, and is this one?
    if (door) {
      var ahead = document.getElementById("door-ahead");
      if (ahead && door > advent.opened) {
        ahead.textContent = "You are reading ahead. " + opensText(door);
        ahead.hidden = false;
      }
      var nextA = document.querySelector('.door-nav a[rel="next"]');
      if (nextA) {
        var nd = Number(nextA.dataset.door);
        if (nd > advent.opened) {
          var navEl = nextA.parentNode;
          var waitEl = document.createElement("span");
          waitEl.className = "door-wait";
          waitEl.innerHTML = opensText(nd) +
            ' <a href="' + nextA.getAttribute("href") + '">Read ahead</a>';
          navEl.replaceChild(waitEl, nextA);
          navEl.dataset.done = "Door " + door + " closes here. " + opensText(nd);
        }
      }
    }

    // Night pages: the same, by the days of Christmas.
    if (night) {
      var nAhead = document.getElementById("door-ahead");
      if (nAhead && advent.state !== "off" && !nightOpen(night)) {
        nAhead.textContent = "You are reading ahead. " + nightOpensText(night);
        nAhead.hidden = false;
      }
      var nNext = document.querySelector('.door-nav a[rel="next"]');
      if (nNext && advent.state !== "off" && !nightOpen(Number(nNext.dataset.night))) {
        var nn = Number(nNext.dataset.night);
        var nWait = document.createElement("span");
        nWait.className = "door-wait";
        nWait.innerHTML = nightOpensText(nn) + ' <a href="' + nNext.getAttribute("href") + '">Read ahead</a>';
        nNext.parentNode.dataset.done = nightName(night) + " closes here. " + nightOpensText(nn);
        nNext.parentNode.replaceChild(nWait, nNext);
      }
    }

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
        store.done[num] = true; store.finished = true;
        if (door) { doorsDone[door] = true; advent.christ = advent.christ || advent.state === "advent"; lightCandles(); }
        save();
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

  /* ---------------------------------------------------------- Advent: the calendar */
  lightCandles();
  var doorList = window.GIH_DOORS;
  if (doorList) {
    var firstUnread = 0;
    for (var d = 1; d <= advent.opened; d++) if (!doorsDone[d]) { firstUnread = d; break; }
    var lock = document.getElementById("door-lock");
    document.querySelectorAll(".door-tile").forEach(function (a) {
      var n = Number(a.dataset.door), info = doorList[n - 1];
      var what = a.querySelector(".d-what");
      a.classList.remove("future");
      if (doorsDone[n]) {
        a.classList.add("read");
        what.textContent = info.title;
        a.setAttribute("aria-label", "Door " + n + ", read: " + info.title);
      } else if (n <= advent.opened) {
        a.classList.add("open");
        var tonight = advent.state === "advent" && n === advent.opened;
        if (tonight) a.classList.add("tonight");
        what.textContent = tonight ? "Tonight" : "Open";
        a.setAttribute("aria-label", "Door " + n + (tonight ? ", tonight’s door" : ", open"));
      } else {
        a.classList.add("future");
        what.textContent = "Dec " + n;
        a.setAttribute("aria-label", "Door " + n + ", opens December " + n);
        a.addEventListener("click", function (e) {
          e.preventDefault();
          document.getElementById("door-lock-text").textContent = "Not yet. " + opensText(n);
          document.getElementById("door-lock-ahead").href = info.file;
          lock.hidden = false;
          lock.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
        });
      }
    });
    document.querySelectorAll(".night-tile").forEach(function (a) {
      var k = Number(a.dataset.night), what = a.querySelector(".d-what");
      a.classList.remove("future");
      if (nightsDone[k]) {
        a.classList.add("read"); what.textContent = a.dataset.title;
      } else if (nightOpen(k)) {
        var tonightN = christmasDay() === k;
        a.classList.add("open"); if (tonightN) a.classList.add("tonight");
        what.textContent = tonightN ? "Tonight" : "Open";
      } else {
        a.classList.add("future");
        what.textContent = (k <= 7 ? "Dec " + (24 + k) : "Jan " + (k - 7));
        a.addEventListener("click", function (e) {
          e.preventDefault();
          document.getElementById("door-lock-text").textContent = "Not yet. " + nightOpensText(k);
          document.getElementById("door-lock-ahead").href = a.getAttribute("href");
          lock.hidden = false;
          lock.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
        });
      }
    });
    var lockClose = document.getElementById("door-lock-close");
    if (lockClose) lockClose.addEventListener("click", function () { lock.hidden = true; });

    var status = document.getElementById("advent-status");
    var go = document.getElementById("advent-go");
    var behind = firstUnread ? advent.opened - firstUnread : 0;
    function goTo(n, label) { go.href = doorList[n - 1].file; go.textContent = label; go.hidden = false; }
    if (advent.state === "advent") {
      if (firstUnread === advent.opened) {
        status.textContent = advent.opened === 24 ? "Christmas Eve. The last door is open." : "Door " + advent.opened + " is open tonight.";
        goTo(firstUnread, "Open tonight’s door");
      } else if (firstUnread) {
        status.textContent = "Door " + advent.opened + " is open tonight. " +
          (behind === 1 ? "One door before it is waiting for you." : behind + " doors before it are waiting for you.");
        goTo(firstUnread, "Open door " + firstUnread);
      } else {
        status.textContent = advent.opened === 24 ? "Every door is open, and you have read them all." : "You are up to date. " + opensText(advent.opened + 1);
      }
    } else if (advent.state === "christmas") {
      status.textContent = seasonText();
      var ck = christmasDay();
      if (ck && !nightsDone[ck]) {
        go.href = "nights/" + (ck < 10 ? "0" : "") + ck + ".html";
        go.textContent = ck === 13 ? "Open the Epiphany reading" : "Open tonight’s reading";
        go.hidden = false;
      } else if (firstUnread) goTo(firstUnread, "Open door " + firstUnread);
    } else if (advent.state === "soon") {
      var days = Math.ceil((new Date(advent.season, 11, 1) - new Date(advent.today.getFullYear(), advent.today.getMonth(), advent.today.getDate())) / 864e5);
      status.textContent = "The first door opens on the first of December" + (days > 1 ? ", in " + days + " days." : ", tomorrow.");
    } else {
      var past = store.adventPast && store.adventPast[advent.season - 1];
      status.textContent = "The doors open again on the first of December. Until then, the whole book is open." +
        (past ? " Last Advent you read " + past + " of the 24 doors." : "");
    }
  }

  var invite = document.getElementById("advent-invite");
  if (invite && advent.state !== "off") {
    var det = document.getElementById("advent-invite-detail");
    det.textContent = advent.state === "soon" ? "An Advent calendar: the first door opens on December 1"
      : advent.state === "christmas" ? (christmasDay() === 13 ? "Epiphany: the last reading is open"
        : "The " + DAYS[christmasDay() - 1] + " day of Christmas: tonight’s reading is open")
      : "The Advent calendar: door " + advent.opened + " is open tonight";
    invite.hidden = false;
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
    world.querySelectorAll("[data-epiphany]").forEach(function (el) { el.classList.toggle("off", !store.epiphany); });
    var note = document.getElementById("map-note");
    if (note && reached >= 15 && store.finished) note.textContent = "Everything he was willing to draw.";
    else if (note && reached === 0) note.textContent = "Begin the story and the map fills in as you read.";
    var sc = document.getElementById("map-scroll");
    if (sc && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) * 0.45;
  }
})();
