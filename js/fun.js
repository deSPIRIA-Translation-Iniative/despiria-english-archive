/*
   Listen here you little shit, this project took months of my life, a dedicated team, and isn't vibe coded. Do you have fun tearing down other people's passion projects for fun? What have you contributed?
*/

/* fun.js: the toys. Everything here uses art and music ripped off the disc
   (assets/rip/, see tools/rip_assets.py).

   - Click a monster (homepage stage, or a wandering one on any page) to fight it.
   - Clicking anywhere throws a spell spark.
   - Page links Dive into the next page.
   - Sidebar: Allure reacts, your battle record, and a jukebox of the game's own music.
   - Up Up Down Down Left Right Left Right B A.
   Motion toys switch off under prefers-reduced-motion. */
(function () {
  "use strict";

  var R = "assets/rip/";
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FOES = ["smiley", "pumpkin", "crawler", "hound", "puppeteer", "machine", "faces", "spider",
    "capsule", "ribcage", "stilts", "goat", "mantis", "walker", "serpent", "flayed", "veiled",
    "red-giant", "biker", "android", "nun", "violet-ghost"];
  var DROPS = ["orb-amber", "orb-skull", "orb-face", "orb-storm", "orb-ice", "crystal-red",
    "crystal-green", "crystal-violet", "cube-blue", "cube-pink", "rosary", "talisman", "amulet",
    "ring", "vial-blue", "vial-green", "snowman", "tome"];
  var FACES = "abcdefghi".split("");
  var TRACKS = [
    ["div-03", "Dive (DIV_03)"], ["btl-08", "Battle (BTL_08)"], ["btl-09", "Battle (BTL_09)"],
    ["bgm-89", "Field (BGM_89)"], ["bgm-88", "Field (BGM_88)"], ["end-01", "Ending (END_01)"]
  ];

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function load(k, d) { try { var v = localStorage.getItem("despiria." + k); return v === null ? d : v; } catch (e) { return d; } }
  function store(k, v) { try { localStorage.setItem("despiria." + k, v); } catch (e) { /* private mode */ } }
  function el(tag, cls, parent) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (parent) { parent.appendChild(n); } return n; }
  function foeName(img) { var m = /foes\/([a-z-]+?)(-act)?\.(?:gif|png)/.exec(img.getAttribute("src") || ""); return m ? m[1] : null; }
  function setIdle(img, name) {
    img.src = R + "foes/" + name + (calm ? ".png" : ".gif");
    img.setAttribute("aria-label", "Fight " + name.replace(/-/g, " "));
  }

  /* ---------- spell sparks ---------- */

  function spark(x, y, kind) {
    if (calm) { return; }
    var s = el("span", "fx fx-" + kind, document.body);
    s.style.left = x + "px";
    s.style.top = y + "px";
    s.addEventListener("animationend", function () { s.remove(); });
  }

  document.addEventListener("click", function (e) {
    // e.detail 0 = a keyboard or scripted click, which has no real pointer position
    if (e.detail === 0 || e.target.closest("a, button, select, input, label, summary, .foe, .lb, .shot")) { return; }
    spark(e.clientX, e.clientY, "gold");
  });

  /* ---------- battles ---------- */

  var record = parseInt(load("defeated", "0"), 10) || 0;
  var recordEl = null;
  var stageRecord = document.querySelector(".stage-record");
  if (stageRecord) {
    stageRecord.querySelector("b").textContent = record;
    stageRecord.hidden = false;
  }

  function damage(x, y, n, crit) {
    var d = el("span", "dmg" + (crit ? " crit" : ""), document.body);
    d.textContent = n;
    d.style.left = x + "px";
    d.style.top = y + "px";
    d.addEventListener("animationend", function () { d.remove(); });
  }

  function drop(x, y) {
    var item = pick(DROPS);
    var d = el("span", "drop", document.body);
    d.style.left = x + "px";
    d.style.top = y + "px";
    var i = el("img", "", d);
    i.src = R + "icons/" + item + ".png";
    i.alt = "";
    var t = el("b", "", d);
    t.textContent = "Item get!";
    setTimeout(function () { d.remove(); }, 2200);
  }

  function makeFoe(img) {
    img.classList.add("foe");
    img.dataset.hp = String(3 + Math.floor(Math.random() * 3));
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    setIdle(img, foeName(img));
    img.addEventListener("click", hit);
    img.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hit.call(img, e); }
    });
  }

  function hit(e) {
    var img = this;
    if (img.classList.contains("dying")) { return; }
    var r = img.getBoundingClientRect();
    var x = e.clientX || (r.left + r.width / 2);
    var y = e.clientY || (r.top + r.height / 2);
    var crit = Math.random() < 0.18;
    spark(x, y, crit ? "gold" : "red");
    damage(x, y - 20, Math.floor(40 + Math.random() * 160) * (crit ? 3 : 1), crit);
    img.classList.remove("hit");
    void img.offsetWidth;
    img.classList.add("hit");
    var hp = parseInt(img.dataset.hp, 10) - (crit ? 2 : 1);
    img.dataset.hp = String(hp);
    var name = foeName(img);
    if (name && !calm && !img.dataset.busy) {
      img.dataset.busy = "1";
      img.src = R + "foes/" + name + "-act.gif?" + Date.now();
      setTimeout(function () {
        delete img.dataset.busy;
        if (!img.classList.contains("dying")) { setIdle(img, name); }
      }, 1300);
    }
    if (hp <= 0) { defeat(img, r); }
  }

  function defeat(img, r) {
    img.classList.add("dying");
    record += 1;
    store("defeated", String(record));
    if (recordEl) { recordEl.textContent = record; }
    if (stageRecord) { stageRecord.querySelector("b").textContent = record; }
    allureReact();
    setTimeout(function () { drop(r.left + r.width / 2, r.top + r.height * 0.4); }, 350);
    setTimeout(function () {
      var walker = img.closest(".wanderer");
      if (walker) { walker.remove(); wanderSoon(); return; }
      // the stage refills with a fresh monster
      setIdle(img, pick(FOES));
      img.classList.remove("dying", "hit");
      img.dataset.hp = String(3 + Math.floor(Math.random() * 3));
    }, calm ? 350 : 1400);
  }

  document.querySelectorAll(".stage-front img").forEach(makeFoe);

  // the homepage sky changes per visit, like the Nerve Tower's random background
  var stage = document.querySelector(".stage");
  if (stage) {
    var sky = pick(["midian-moon", "midian-alley", "eden-b", "tunnel-b", "church-bridge-b", "amagasaki-a"]);
    stage.style.backgroundImage = "url(" + R + "places/" + sky + ".jpg)";
  }

  /* ---------- wandering encounters ---------- */

  var wanderTimer = null;

  function wanderSoon() {
    if (calm) { return; }
    clearTimeout(wanderTimer);
    wanderTimer = setTimeout(wander, 18000 + Math.random() * 30000);
  }

  function toast(text) {
    var t = el("div", "toast", document.body);
    t.textContent = text;
    setTimeout(function () { t.remove(); }, 2600);
  }

  function wander() {
    if (document.hidden || document.querySelector(".wanderer")) { wanderSoon(); return; }
    // the wrapper walks; the sprite inside takes the hits, so a shake never stops the walk
    var w = el("span", "wanderer " + (Math.random() < 0.5 ? "ltr" : "rtl"), document.body);
    var img = el("img", "", w);
    img.src = R + "foes/" + pick(FOES) + ".gif";
    img.alt = "";
    makeFoe(img);
    toast("A monster appeared!");
    w.addEventListener("animationend", function (e) {
      if (e.target === w) { w.remove(); wanderSoon(); }
    });
  }

  wanderSoon();
  window.despiriaEncounter = wander; // summon one from the console

  /* ---------- Dive between pages ---------- */

  if (!calm) {
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
      if (a.target || a.hasAttribute("download") || a.closest(".shot")) { return; }
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$/.test(url.pathname) || url.pathname === location.pathname) { return; }
      e.preventDefault();
      var o = el("div", "dive", document.body);
      el("span", "", o).textContent = "DIVE";
      setTimeout(function () { location.href = url.href; }, 520);
    });
    window.addEventListener("pageshow", function () {
      document.querySelectorAll(".dive").forEach(function (o) { o.remove(); });
    });
  }

  /* ---------- sidebar: Allure, record, jukebox ---------- */

  var side = document.querySelector(".sidebar");
  var face = null;

  function allureReact() {
    if (!face) { return; }
    face.src = R + "faces/allure-" + pick(FACES) + ".png";
    face.classList.remove("pop");
    void face.offsetWidth;
    face.classList.add("pop");
  }

  if (side) {
    var box = el("div", "side-box allure-box", side);
    el("h3", "", box).textContent = "Allure";
    face = el("img", "allure-face", box);
    face.src = R + "faces/allure-a.png";
    face.alt = "Allure, changing expression";
    face.title = "Poke";
    face.addEventListener("click", allureReact);
    setInterval(function () { if (!document.hidden && Math.random() < 0.5) { allureReact(); } }, 5000);
    var p = el("p", "record", box);
    p.appendChild(document.createTextNode("Monsters defeated: "));
    recordEl = el("b", "", p);
    recordEl.textContent = record;

    var jb = el("div", "side-box jukebox", side);
    el("h3", "", jb).textContent = "Jukebox";
    var sel = el("select", "", jb);
    sel.setAttribute("aria-label", "Track");
    TRACKS.forEach(function (t) { var o = el("option", "", sel); o.value = t[0]; o.textContent = t[1]; });
    sel.value = load("track", "div-03");
    var btn = el("button", "", jb);
    btn.type = "button";
    var note = el("p", "small", jb);
    note.textContent = "Straight off the disc, looping.";
    var audio = new Audio();
    audio.loop = true;
    audio.volume = 0.5;
    var waiting = false;
    var setBtn = function () {
      btn.textContent = waiting ? "▶ Resume" : (audio.paused ? "▶ Play" : "■ Stop");
      btn.classList.toggle("waiting", waiting);
    };
    var play = function (at) {
      var src = R + "music/" + sel.value + ".wav";
      if (audio.getAttribute("src") !== src) { audio.src = src; }
      if (at) {
        var seek = function () { try { audio.currentTime = at % (audio.duration || at + 1); } catch (e) { /* not seekable yet */ } };
        if (audio.readyState >= 1) { seek(); } else { audio.addEventListener("loadedmetadata", seek, { once: true }); }
      }
      return audio.play().then(function () { waiting = false; store("music", "on"); setBtn(); },
        function () { setBtn(); throw new Error("blocked"); });
    };
    btn.addEventListener("click", function () {
      if (audio.paused) { waiting = false; play().catch(setBtn); } else { audio.pause(); store("music", "off"); setBtn(); }
    });
    sel.addEventListener("change", function () { store("track", sel.value); if (!audio.paused) { play().catch(setBtn); } });

    // carry the music across page changes: remember where it was, pick up from there
    window.addEventListener("pagehide", function () {
      if (!audio.paused) { try { sessionStorage.setItem("despiria.musicAt", String(audio.currentTime)); } catch (e) { /* ok */ } }
    });
    setBtn();
    if (load("music", "off") === "on") {
      var at = 0;
      try { at = parseFloat(sessionStorage.getItem("despiria.musicAt")) || 0; } catch (e) { /* ok */ }
      play(at).catch(function () {
        // the browser wants a click first: resume on the first touch anywhere on the page
        waiting = true;
        setBtn();
        var resume = function (e) {
          if (e.target.closest && e.target.closest(".jukebox")) { return; } // its own button handles that click
          document.removeEventListener("pointerdown", resume, true);
          document.removeEventListener("keydown", resume, true);
          if (waiting) { play(at).catch(setBtn); }
        };
        document.addEventListener("pointerdown", resume, true);
        document.addEventListener("keydown", resume, true);
      });
    }
  }

  /* ---------- the secret ---------- */

  var code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  var at = 0;
  document.addEventListener("keydown", function (e) {
    at = (e.key === code[at] || e.key.toLowerCase() === code[at]) ? at + 1 : (e.key === code[0] ? 1 : 0);
    if (at < code.length) { return; }
    at = 0;
    if (document.querySelector(".seth")) { return; }
    var s = el("div", "seth", document.body);
    var i = el("img", "", s);
    i.src = R + "cast/mutated-seth.png";
    i.alt = "Mutated Seth";
    setTimeout(function () { s.classList.add("gone"); }, 2600);
    setTimeout(function () { s.remove(); }, 3400);
  });
})();

/* a visit counter, per browser, like every shrine had */
(function () {
  var fine = document.querySelector(".fine .wrap");
  if (!fine) { return; }
  var n = 1;
  try {
    if (!sessionStorage.getItem("despiria.counted")) {
      n = (parseInt(localStorage.getItem("despiria.visits"), 10) || 0) + 1;
      localStorage.setItem("despiria.visits", String(n));
      sessionStorage.setItem("despiria.counted", "1");
    } else {
      n = parseInt(localStorage.getItem("despiria.visits"), 10) || 1;
    }
  } catch (e) { /* storage blocked: count this one */ }
  var s = document.createElement("span");
  s.className = "visits";
  s.innerHTML = "You have Dived into this archive <b>" + n + "</b> time" + (n === 1 ? "" : "s") + ".";
  fine.insertBefore(s, fine.children[1] || null);
})();
