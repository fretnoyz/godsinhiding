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
  listenBtn.setAttribute("aria-label", "Read this chapter aloud");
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
      '<button class="lb-close" type="button" aria-label="Stop reading aloud">✕</button>' +
    "</div>" +
    '<div class="lb-next" hidden></div>';
  document.body.appendChild(bar);
  var playBtn = bar.querySelector(".lb-play");
  var status = bar.querySelector(".lb-status");
  var nextBox = bar.querySelector(".lb-next");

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
    keepInView(p);
    G.setPlace(i);
    status.textContent = "Reading aloud";
    var pieces = chunks(spoken(p.textContent));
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
        if (special) { mark(-1); G.scrollToParagraph(nxt, true); }
        timer = setTimeout(function () { if (my === token) speakFrom(i + 1); },
          !nxt ? 400 : special ? pauseBefore(nxt, i + 1) : pauseBefore(nxt, i + 1) / rate);
        return;
      }
      utter = new SpeechSynthesisUtterance(pieces[k++]);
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
    var nextLink = document.querySelector('.chapter-nav a[rel="next"]');
    status.textContent = "";
    if (nextLink) {
      nextBox.innerHTML = 'End of the chapter. <a href="' + nextLink.getAttribute("href") +
        '?listen=1">Keep listening: next chapter →</a>';
    } else {
      nextBox.textContent = "End of Part One.";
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
    var i = p ? Number(p.dataset.p) : 0;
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
    if (p) start(Number(p.dataset.p));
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
