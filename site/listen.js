/* Gods in Hiding — read aloud
   Uses the voice built into the reader's own browser (nothing is sent anywhere).
   Reads one paragraph at a time, highlights it, keeps it on screen, and moves
   the saved place along, so a listener can pick the text up later where the
   voice left off. */
(function () {
  "use strict";

  var G = window.GIH;
  var synth = window.speechSynthesis;
  if (!G || !synth || !window.SpeechSynthesisUtterance || !G.paras.length) return;

  var store = G.store;
  var paras = G.paras;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------- how to say the names
     Sound-alike spellings for words browser voices tend to get wrong. Add to this
     list freely: the key is the word in the text, the value is how to spell it
     so a voice says it right. */
  var SAY = {
    "Gnaeus": "Nay-us",
    "Zelophehad": "Zeh-low-feh-had",
    "Boedromion": "Bo-ay-dromion",
    "Panathenaia": "Pan-athen-eye-ah",
    "Nereis": "Neer-ay-iss",
    "Theudas": "Thoo-das",
    "Hephaestus": "Heff-ess-tus",
    "Cyrene": "Sy-reeny",
    "Philon": "Fy-lon",
    "Eleazar": "Ella-ay-zar",
    "Plotius": "Plo-shus",
    "Vettius": "Vet-ee-us",
    "Kallias": "Kal-ee-as",
    "Noa": "No-ah",
    "amphorae": "am-for-ee",
    "Leontopolis": "Lay-on-top-olis"
  };
  var sayRe = new RegExp("\\b(" + Object.keys(SAY).join("|") + ")\\b", "g");
  function spoken(s) {
    return s.replace(sayRe, function (m) { return SAY[m]; })
            .replace(/\s*—\s*/g, ", ")
            .replace(/\s+/g, " ").trim();
  }

  // Long utterances get cut off in some browsers, so speak a sentence or two at a time.
  function chunks(s) {
    var parts = s.match(/[^.!?…]+[.!?…]+[”’"')]*\s*|[^.!?…]+$/g) || [s];
    var out = [], cur = "";
    parts.forEach(function (p) {
      if ((cur + p).length > 220 && cur) { out.push(cur.trim()); cur = ""; }
      cur += p;
    });
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  /* ---------------------------------------------------------- voices */
  var voices = [];
  var PREFER = [/premium/i, /enhanced/i, /natural/i, /^Daniel/, /^Samantha/, /^Moira/, /^Karen/,
                /Google UK English Male/, /Google UK English Female/, /Google US English/];
  // Novelty and robotic voices some systems ship with; never offer them for a book.
  var SILLY = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Junior|Ralph|Fred|Kathy|Grandma|Grandpa|Rocko|Shelley|Sandy|Flo|Eddy|Reed|Deranged|Hysterical|Pipe Organ)\b/;
  function loadVoices() {
    voices = synth.getVoices().filter(function (v) { return /^en(-|_|$)/i.test(v.lang) && !SILLY.test(v.name); });
    buildVoicePicker();
  }
  function pickVoice() {
    var want = store.settings.voice;
    var v = voices.filter(function (x) { return x.voiceURI === want; })[0];
    if (v) return v;
    for (var i = 0; i < PREFER.length; i++) {
      v = voices.filter(function (x) { return PREFER[i].test(x.name); })[0];
      if (v) return v;
    }
    return voices.filter(function (x) { return x.default; })[0] || voices[0] || null;
  }

  /* ---------------------------------------------------------- controls */
  var controls = document.querySelector(".controls");
  var aa = document.getElementById("settings-toggle");
  var listenBtn = document.createElement("button");
  listenBtn.className = "ctl listen-ctl";
  listenBtn.type = "button";
  listenBtn.textContent = "Listen";
  listenBtn.setAttribute("aria-label", document.body.classList.contains("door") ? "Read this door aloud" : "Read this chapter aloud");
  if (controls && aa) controls.insertBefore(listenBtn, aa);

  var RATES = [0.85, 1, 1.15, 1.3];
  var ICON_PLAY = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 2.5 L13 8 L4 13.5 Z" fill="currentColor"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx=".6" fill="currentColor"/><rect x="9.5" y="2.5" width="3" height="11" rx=".6" fill="currentColor"/></svg>';
  var bar = document.createElement("div");
  bar.className = "listen-bar";
  bar.hidden = true;
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "Read aloud");
  bar.innerHTML =
    '<div class="lb-main">' +
      '<button class="lb-play" type="button" aria-label="Pause"></button>' +
      '<span class="lb-status" aria-live="polite"></span>' +
      '<span class="lb-rates">' + RATES.map(function (r) {
        return '<button type="button" data-rate="' + r + '">' + (r === 1 ? "1×" : r + "×") + "</button>";
      }).join("") + "</span>" +
      '<button class="lb-follow" type="button" hidden>Follow the voice</button>' +
      '<button class="lb-close" type="button" aria-label="Stop reading aloud">✕</button>' +
    "</div>" +
    '<div class="lb-next" hidden></div>';
  document.body.appendChild(bar);
  var playBtn = bar.querySelector(".lb-play");
  var status = bar.querySelector(".lb-status");
  var nextBox = bar.querySelector(".lb-next");
  var followBtn = bar.querySelector(".lb-follow");
  followBtn.addEventListener("click", function () { setFollowing(true); });

  function showRates() {
    var r = store.settings.rate || 1;
    bar.querySelectorAll("[data-rate]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(Number(b.dataset.rate) === r));
    });
  }
  showRates();

  var picker;
  function buildVoicePicker() {
    var panel = document.getElementById("settings");
    if (!panel || !voices.length) return;
    if (!picker) {
      var row = document.createElement("div");
      row.className = "row voice-row";
      row.innerHTML = "<span>Voice</span>";
      picker = document.createElement("select");
      picker.setAttribute("aria-label", "Reading voice");
      row.appendChild(picker);
      panel.appendChild(row);
      picker.addEventListener("change", function () {
        store.settings.voice = picker.value; G.save();
        if (playing) { var i = current; stopSpeech(); speakFrom(i); }
      });
    }
    var chosen = pickVoice();
    picker.innerHTML = voices.map(function (v) {
      return '<option value="' + v.voiceURI.replace(/"/g, "&quot;") + '"' +
        (chosen && v.voiceURI === chosen.voiceURI ? " selected" : "") + ">" +
        v.name.replace(/</g, "") + " (" + v.lang + ")</option>";
    }).join("");
  }
  loadVoices();
  if ("onvoiceschanged" in synth) synth.addEventListener("voiceschanged", loadVoices);

  /* ---------------------------------------------------------- reading */
  var playing = false, current = -1, queue = [], timer = null, utter = null, token = 0, wake = null;

  function stopSpeech() {
    token++;
    clearTimeout(timer);
    synth.cancel();
    queue = [];
  }

  function mark(i) {
    paras.forEach(function (p) { p.classList.remove("speaking"); });
    if (i >= 0 && paras[i]) paras[i].classList.add("speaking");
  }

  function keepInView(p) {
    var r = p.getBoundingClientRect();
    var bottomLimit = window.innerHeight - (bar.offsetHeight + 40);
    if (r.top < 60 || r.bottom > bottomLimit) G.scrollToParagraph(p, true);
  }

  /* ---------------------------------------------------------- read-along scrolling
     The page glides so the line being spoken stays at a steady height, like a
     teleprompter. Browsers that report each word as it is spoken let us follow
     exactly; otherwise we estimate from the reading speed. If the reader scrolls
     away, we stop following until they tap "Follow the voice" or scroll back. */
  var LINE = 0.38;            // where the spoken line sits, as a share of the screen height
  var follow = { p: null, total: 1, base: 0, len: 0, at: 0, bAt: 0, bChar: 0, anchor: null };
  var following = true, glideY = null, ownScrollAt = 0, raf = null;

  function textPoint(p, frac) {
    var want = Math.max(0, Math.min(1, frac)) * p.textContent.length;
    var walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null);
    var n, seen = 0, last = null;
    while ((n = walker.nextNode())) {
      last = n;
      if (seen + n.length >= want) {
        var r = document.createRange();
        var o = Math.min(n.length - 1, Math.max(0, Math.floor(want - seen)));
        if (o < 0) break;
        r.setStart(n, o); r.setEnd(n, Math.min(n.length, o + 1));
        var rect = r.getClientRects()[0] || r.getBoundingClientRect();
        if (rect && rect.height) return rect.top + rect.height / 2;
        break;
      }
      seen += n.length;
    }
    var pr = p.getBoundingClientRect();
    return pr.top + pr.height * frac;
  }

  function targetY() {
    var vh = window.innerHeight;
    if (follow.anchor) {
      var ar = follow.anchor.getBoundingClientRect();
      return window.pageYOffset + ar.top + ar.height / 2 - vh * 0.45;
    }
    if (!follow.p) return null;
    var pos;
    var rate = store.settings.rate || 1;
    if (follow.bAt >= follow.at && follow.bAt) {
      pos = follow.base + follow.bChar;
    } else {
      var secs = (performance.now() - follow.at) / 1000;
      pos = follow.base + Math.min(follow.len, secs * 14.5 * rate);
    }
    return window.pageYOffset + textPoint(follow.p, pos / follow.total) - vh * LINE;
  }

  function glide() {
    raf = null;
    if (!playing && !follow.anchor) return;
    var t = targetY();
    if (t !== null) {
      t = Math.max(0, Math.min(t, document.documentElement.scrollHeight - window.innerHeight));
      var y = window.pageYOffset;
      if (!following) {
        // The reader scrolled back to where the voice is: pick it up again.
        if (Math.abs(t - y) < window.innerHeight * 0.12) setFollowing(true);
      } else {
        if (glideY === null || Math.abs(glideY - y) > 2) glideY = y;
        var d = t - glideY;
        if (Math.abs(d) > 0.5) {
          glideY += d * (Math.abs(d) > window.innerHeight ? 0.25 : 0.06);
          ownScrollAt = performance.now();
          window.scrollTo(0, glideY);
        }
      }
    }
    raf = requestAnimationFrame(glide);
  }
  function startGlide() { if (!raf && !reduceMotion) raf = requestAnimationFrame(glide); }

  function setFollowing(on) {
    following = on;
    glideY = null;
    followBtn.hidden = on || !playing;
    if (on && playing) status.textContent = "Reading aloud";
  }

  function tookOver() {
    if (playing && following && !reduceMotion) setFollowing(false);
  }
  window.addEventListener("wheel", tookOver, { passive: true });
  window.addEventListener("touchmove", tookOver, { passive: true });
  window.addEventListener("keydown", function (e) {
    if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key) && e.target === document.body) tookOver();
  });

  function pauseBefore(p, i) {
    if (p.classList.contains("the-name")) return 3600;
    if (p.classList.contains("end-mark")) return 4600;
    var sec = p.closest(".section");
    if (sec && sec.querySelector("p[data-p]") === p && i > 0) return 1300;
    return 280;
  }

  function speakFrom(i) {
    if (i >= paras.length) { return chapterEnd(); }
    var my = ++token;
    current = i;
    var p = paras[i];
    mark(i);
    if (reduceMotion) keepInView(p);
    G.setPlace(Number(p.dataset.p));
    status.textContent = "Reading aloud";
    var pieces = chunks(spoken(p.textContent));
    follow.p = p; follow.anchor = null;
    follow.total = pieces.join(" ").length || 1;
    var base = 0;
    var hermes = !!p.closest(".voice-hermes");
    var voice = pickVoice();
    var rate = store.settings.rate || 1;
    var k = 0;
    function next() {
      if (my !== token) return;
      if (k >= pieces.length) {
        var nxt = paras[i + 1];
        var special = nxt && (nxt.classList.contains("the-name") || nxt.classList.contains("end-mark"));
        // Bring the name (and the end) on screen first, so it appears, then is spoken.
        if (special) { mark(-1); follow.anchor = nxt; follow.p = null; setFollowing(true); if (reduceMotion) G.scrollToParagraph(nxt, false); }
        timer = setTimeout(function () { if (my === token) speakFrom(i + 1); },
          !nxt ? 400 : special ? pauseBefore(nxt, i + 1) : pauseBefore(nxt, i + 1) / rate);
        return;
      }
      var piece = pieces[k++];
      follow.base = base; follow.len = piece.length; follow.at = performance.now(); follow.bAt = 0;
      base += piece.length + 1;
      utter = new SpeechSynthesisUtterance(piece);
      utter.onboundary = function (e) {
        if (my !== token) return;
        follow.bChar = e.charIndex; follow.bAt = performance.now();
      };
      if (voice) { utter.voice = voice; utter.lang = voice.lang; }
      utter.rate = rate * (p.classList.contains("the-name") ? 0.8 : 1);
      utter.pitch = hermes ? 0.9 : 1;
      utter.onend = next;
      utter.onerror = function (e) {
        if (my !== token || e.error === "interrupted" || e.error === "canceled") return;
        stop();
        status.textContent = "This browser could not read aloud.";
      };
      synth.speak(utter);
    }
    next();
  }

  function chapterEnd() {
    playing = false;
    setPlayState();
    mark(-1);
    G.finishChapter();
    var nav = document.querySelector(".chapter-nav");
    var words = (nav && nav.dataset) || {};
    var nextLink = document.querySelector('.chapter-nav a[rel="next"]');
    status.textContent = "";
    if (nextLink) {
      nextBox.innerHTML = (words.end || "End of the chapter.") + ' <a href="' + nextLink.getAttribute("href") +
        '?listen=1">' + (words.nextLabel || "Keep listening: next chapter →") + "</a>";
    } else {
      nextBox.textContent = words.done || "End of Part One.";
    }
    nextBox.hidden = false;
    releaseWake();
  }

  function setPlayState() {
    listenBtn.textContent = playing ? "Pause" : "Listen";
    listenBtn.setAttribute("aria-pressed", String(playing));
    playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    document.body.classList.toggle("listening", playing);
    G.listening = playing;
    if (playing) startGlide();
    followBtn.hidden = following || !playing;
  }

  function holdWake() {
    if (navigator.wakeLock && !wake) {
      navigator.wakeLock.request("screen").then(function (w) { wake = w; w.addEventListener("release", function () { wake = null; }); })
        .catch(function () {});
    }
  }
  function releaseWake() { if (wake) { wake.release(); wake = null; } }

  function start(i) {
    var note = document.getElementById("resume-note");
    if (note) note.hidden = true;
    nextBox.hidden = true;
    bar.hidden = false;
    playing = true;
    setPlayState();
    holdWake();
    stopSpeech();
    // Some browsers keep a stuck queue after a page change; a resume clears it.
    try { synth.resume(); } catch (e) {}
    setFollowing(true);
    speakFrom(i);
  }

  function pause() {
    playing = false;
    stopSpeech();
    setPlayState();
    status.textContent = "Paused";
    releaseWake();
  }

  function stop() {
    pause();
    mark(-1);
    bar.hidden = true;
    current = -1;
  }

  function startingPoint() {
    if (current >= 0) return current;
    var p = G.currentParagraph();
    var i = p ? paras.indexOf(p) : 0;
    // At the very top of the page, start at the beginning.
    if (window.pageYOffset < 200) i = 0;
    return i;
  }

  listenBtn.addEventListener("click", function () {
    if (playing) pause(); else start(startingPoint());
  });
  playBtn.addEventListener("click", function () {
    if (playing) pause(); else start(startingPoint());
  });
  bar.querySelector(".lb-close").addEventListener("click", stop);
  bar.querySelector(".lb-rates").addEventListener("click", function (e) {
    var b = e.target.closest("[data-rate]");
    if (!b) return;
    store.settings.rate = Number(b.dataset.rate); G.save();
    showRates();
    if (playing) { var i = current; stopSpeech(); speakFrom(i); }
  });

  // While listening, tap a paragraph to jump to it.
  document.getElementById("text").addEventListener("click", function (e) {
    if (!playing) return;
    var sel = window.getSelection && String(window.getSelection());
    if (sel) return;
    var p = e.target.closest("p[data-p]");
    if (p) start(paras.indexOf(p));
  });

  window.addEventListener("pagehide", function () { stopSpeech(); });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && playing && wake === null) holdWake();
  });

  // Arrived from "Keep listening": browsers need one tap before they will speak.
  if (/[?&]listen=1/.test(location.search)) {
    history.replaceState(null, "", location.pathname + location.hash);
    bar.hidden = false;
    playing = false;
    setPlayState();
    current = 0;
    status.textContent = "Tap play to keep listening";
    window.scrollTo(0, 0);
    var note = document.getElementById("resume-note");
    if (note) note.hidden = true;
  }
})();
