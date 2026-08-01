/* =========================================================
   A Luxury Digital Love Letter — script.js
   No frameworks. Pure JS.
   ========================================================= */
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const intro       = $("screenIntro");
  const letterScr   = $("screenLetter");
  const envelope    = $("envelope");
  const openBtn     = $("openBtn");
  const surpriseBtn = $("surpriseBtn");
  const finale      = $("finale");
  const finaleFx    = $("finaleFx");
  const closeFinale = $("closeFinale");
  const musicBtn    = $("musicBtn");
  const petalLayer  = $("petalLayer");
  const heartLayer  = $("heartLayer");
  const flyLayer    = $("butterflyLayer");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  /* =======================================================
     1. GLOWING PARTICLE CANVAS (always on, subtle)
     ======================================================= */
  const canvas = $("particles");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dots = [];

  function sizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function buildDots() {
    const count = Math.round(Math.min(90, Math.max(38, W * H / 14000)));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: rand(0.6, 2.6),
      vx: rand(-0.12, 0.12),
      vy: rand(-0.45, -0.08),
      a: rand(0.25, 0.9),
      tw: rand(0.005, 0.02),
      t: Math.random() * Math.PI * 2,
      hue: pick([345, 340, 30, 285, 0])
    }));
  }

  function drawDots() {
    ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      d.x += d.vx; d.y += d.vy; d.t += d.tw;
      if (d.y < -10) { d.y = H + 10; d.x = Math.random() * W; }
      if (d.x < -10) d.x = W + 10;
      if (d.x > W + 10) d.x = -10;
      const alpha = d.a * (0.55 + 0.45 * Math.sin(d.t));
      const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 6);
      g.addColorStop(0, `hsla(${d.hue},100%,88%,${alpha})`);
      g.addColorStop(1, `hsla(${d.hue},100%,80%,0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 6, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(drawDots);
  }

  sizeCanvas(); buildDots();
  if (!reduced) requestAnimationFrame(drawDots); else drawDotsOnce();
  function drawDotsOnce() { ctx.clearRect(0, 0, W, H); }
  window.addEventListener("resize", () => { sizeCanvas(); buildDots(); });

  /* =======================================================
     2. AMBIENT EMOJI FX : petals, hearts, butterflies
     ======================================================= */
  const PETALS  = ["🌸", "🌺", "🌷", "🌹", "❀", "❁", "🏵️"];
  const HEARTS  = ["❤️", "💗", "💖", "💕", "💞", "🩷", "💓"];
  const FLYERS  = ["🦋", "🦋", "✨"];

  function spawnPetal(layer = petalLayer, opts = {}) {
    const el = document.createElement("span");
    el.className = "petal";
    el.textContent = opts.char || pick(PETALS);
    const dur = opts.dur || rand(7, 14);
    el.style.left = (opts.left ?? rand(-5, 100)) + "vw";
    el.style.fontSize = (opts.size || rand(12, 28)) + "px";
    el.style.opacity = rand(.6, 1);
    el.style.setProperty("--dx", rand(-90, 90) + "px");
    el.style.setProperty("--rot", rand(-720, 720) + "deg");
    el.style.animationDuration = dur + "s";
    el.style.animationDelay = (opts.delay || 0) + "s";
    el.style.filter = "drop-shadow(0 3px 6px rgba(0,0,0,.35))";
    layer.appendChild(el);
    setTimeout(() => el.remove(), (dur + (opts.delay || 0)) * 1000 + 400);
  }

  function spawnHeart(layer = heartLayer, opts = {}) {
    const el = document.createElement("span");
    el.className = "heart-fx";
    el.textContent = opts.char || pick(HEARTS);
    const dur = opts.dur || rand(7, 13);
    el.style.left = (opts.left ?? rand(0, 98)) + "vw";
    el.style.fontSize = (opts.size || rand(12, 30)) + "px";
    el.style.setProperty("--dx", rand(-70, 70) + "px");
    el.style.animationDuration = dur + "s";
    el.style.animationDelay = (opts.delay || 0) + "s";
    el.style.filter = "drop-shadow(0 0 10px rgba(255,120,170,.7))";
    layer.appendChild(el);
    setTimeout(() => el.remove(), (dur + (opts.delay || 0)) * 1000 + 400);
  }

  function spawnButterfly() {
    const el = document.createElement("span");
    el.className = "butterfly";
    el.textContent = pick(FLYERS);
    const dur = rand(12, 20);
    el.style.fontSize = rand(16, 26) + "px";
    el.style.animationDuration = dur + "s";
    flyLayer.appendChild(el);
    setTimeout(() => el.remove(), dur * 1000 + 400);
  }

  let ambient = null;
  function startAmbient() {
    if (reduced || ambient) return;
    // initial burst of petals
    for (let i = 0; i < 26; i++) spawnPetal(petalLayer, { delay: i * 0.16 });
    for (let i = 0; i < 10; i++) spawnHeart(heartLayer, { delay: i * 0.5 });
    spawnButterfly();
    ambient = setInterval(() => {
      spawnPetal();
      if (Math.random() < 0.65) spawnHeart();
      if (Math.random() < 0.08) spawnButterfly();
    }, 750);
  }

  /* =======================================================
     3. SPARKLES around important text
     ======================================================= */
  function sparkleAt(x, y, host = document.body) {
    const s = document.createElement("span");
    s.className = "spark";
    s.style.left = x + "px";
    s.style.top = y + "px";
    s.style.width = s.style.height = rand(4, 10) + "px";
    host.appendChild(s);
    setTimeout(() => s.remove(), 1600);
  }

  function sparkleHosts() {
    if (reduced) return;
    document.querySelectorAll(".sparkle-host").forEach((host) => {
      host.style.position = host.style.position || "relative";
    });
    setInterval(() => {
      const hosts = [...document.querySelectorAll(".sparkle-host")].filter(h => h.offsetParent);
      if (!hosts.length) return;
      const h = pick(hosts);
      const r = h.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const wrap = document.createElement("div");
      wrap.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;z-index:40";
      document.body.appendChild(wrap);
      sparkleAt(r.left + rand(0, r.width), r.top + rand(0, r.height), wrap);
      setTimeout(() => wrap.remove(), 1700);
    }, 420);
  }

  /* =======================================================
     4. GENTLE ROMANTIC MUSIC (WebAudio — no files needed)
     ======================================================= */
  const Music = (() => {
    let actx = null, master = null, timer = null, playing = false, step = 0;

    // A soft arpeggio progression in A major-ish (dreamy)
    const chords = [
      [220.00, 277.18, 329.63, 440.00], // A  major
      [196.00, 246.94, 293.66, 392.00], // G  major
      [174.61, 220.00, 261.63, 349.23], // F  major
      [164.81, 207.65, 246.94, 329.63]  // E  major
    ];

    function tone(freq, time, dur, gain = 0.09, type = "sine") {
      const o = actx.createOscillator();
      const g = actx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(gain, time + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      o.connect(g); g.connect(master);
      o.start(time); o.stop(time + dur + 0.05);
    }

    function schedule() {
      const t = actx.currentTime + 0.05;
      const chord = chords[Math.floor(step / 4) % chords.length];
      const note = chord[step % 4];
      tone(note, t, 2.4, 0.075, "sine");                    // melody bell
      tone(note * 2, t + 0.02, 1.6, 0.025, "triangle");     // shimmer
      if (step % 4 === 0) tone(chord[0] / 2, t, 3.2, 0.05, "sine"); // soft bass pad
      step++;
    }

    function ensure() {
      if (actx) return;
      actx = new (window.AudioContext || window.webkitAudioContext)();
      master = actx.createGain();
      master.gain.value = 0.0;
      const rev = actx.createBiquadFilter();
      rev.type = "lowpass"; rev.frequency.value = 2200;
      master.connect(rev); rev.connect(actx.destination);
    }

    function play() {
      ensure();
      if (actx.state === "suspended") actx.resume();
      master.gain.cancelScheduledValues(actx.currentTime);
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), actx.currentTime);
      master.gain.linearRampToValueAtTime(0.55, actx.currentTime + 1.2);
      schedule();
      timer = setInterval(schedule, 700);
      playing = true;
    }

    function pause() {
      if (!actx) return;
      master.gain.cancelScheduledValues(actx.currentTime);
      master.gain.setValueAtTime(master.gain.value, actx.currentTime);
      master.gain.linearRampToValueAtTime(0.0001, actx.currentTime + 0.7);
      clearInterval(timer); timer = null;
      playing = false;
    }

    return {
      toggle() { playing ? pause() : play(); return playing; },
      get playing() { return playing; }
    };
  })();

  musicBtn.addEventListener("click", () => {
    const on = Music.toggle();
    musicBtn.classList.toggle("playing", on);
    musicBtn.querySelector(".music-icon").textContent = on ? "❚❚" : "♪";
    musicBtn.setAttribute("aria-label", on ? "Pause music" : "Play music");
  });

  /* =======================================================
     5. LIVE CLOCK
     ======================================================= */
  const clockEl = $("clock");
  const dateEl  = $("clockDate");
  function tick() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    clockEl.textContent = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    dateEl.textContent = d.toLocaleDateString(undefined, {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
  }
  tick(); setInterval(tick, 1000);

  /* =======================================================
     6. OPENING THE ENVELOPE
     ======================================================= */
  let opened = false;
  function openLetter() {
    if (opened) return;
    opened = true;

    envelope.classList.add("opening");
    openBtn.style.pointerEvents = "none";
    openBtn.style.transition = "opacity .5s ease, transform .5s ease";
    openBtn.style.opacity = "0";
    openBtn.style.transform = "translateY(14px) scale(.9)";

    // small burst of petals right at the envelope
    for (let i = 0; i < 18; i++) {
      setTimeout(() => spawnPetal(petalLayer, { size: rand(14, 26), dur: rand(5, 9) }), i * 60);
    }

    setTimeout(() => envelope.classList.add("fly"), 1500);

    setTimeout(() => {
      intro.classList.add("gone");
      letterScr.classList.add("show");
      musicBtn.hidden = false;
      startAmbient();
      sparkleHosts();
      window.scrollTo({ top: 0, behavior: "auto" });
      requestAnimationFrame(revealScan);
    }, 2100);

    setTimeout(() => { intro.style.display = "none"; }, 3400);
  }

  openBtn.addEventListener("click", openLetter);
  envelope.addEventListener("click", openLetter);

  /* =======================================================
     7. SCROLL REVEALS
     ======================================================= */
  const revealEls = () => [...document.querySelectorAll(".reveal")];
  let io = null;
  function revealScan() {
    if ("IntersectionObserver" in window) {
      if (!io) {
        io = new IntersectionObserver((entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
          });
        }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
      }
      revealEls().forEach((el, i) => {
        el.style.transitionDelay = Math.min(i * 90, 500) + "ms";
        io.observe(el);
      });
    } else {
      revealEls().forEach((el) => el.classList.add("in"));
    }
  }

  /* =======================================================
     8. FINAL SURPRISE
     ======================================================= */
  let finaleBursting = false;
  surpriseBtn.addEventListener("click", () => {
    finale.classList.add("show");
    document.body.style.overflow = "hidden";
    burstFinale();
  });

  function burstFinale() {
    if (reduced) return;
    finaleFx.innerHTML = "";
    // hundreds of hearts + petals
    const total = 220;
    for (let i = 0; i < total; i++) {
      const delay = Math.random() * 6;
      if (i % 2 === 0) {
        spawnHeart(finaleFx, { delay, size: rand(14, 40), dur: rand(5, 11) });
      } else {
        spawnPetal(finaleFx, { delay, size: rand(14, 34), dur: rand(5, 11) });
      }
    }
    // keep it alive while open
    if (finaleBursting) return;
    finaleBursting = true;
    setInterval(() => {
      if (!finale.classList.contains("show")) return;
      for (let i = 0; i < 4; i++) {
        Math.random() < .5
          ? spawnHeart(finaleFx, { size: rand(14, 36), dur: rand(5, 10) })
          : spawnPetal(finaleFx, { size: rand(14, 30), dur: rand(5, 10) });
      }
    }, 400);
    // sparkles
    setInterval(() => {
      if (!finale.classList.contains("show")) return;
      sparkleAt(rand(0, window.innerWidth), rand(0, window.innerHeight), finaleFx);
    }, 180);
  }

  closeFinale.addEventListener("click", () => {
    finale.classList.remove("show");
    document.body.style.overflow = "";
    setTimeout(() => { finaleFx.innerHTML = ""; }, 900);
  });

  /* =======================================================
     9. TOUCH SPARKLE — magic follows her finger
     ======================================================= */
  let lastSpark = 0;
  function touchSparkle(e) {
    const now = Date.now();
    if (now - lastSpark < 55) return;
    lastSpark = now;
    const p = e.touches ? e.touches[0] : e;
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;z-index:90";
    document.body.appendChild(wrap);
    sparkleAt(p.clientX + rand(-8, 8), p.clientY + rand(-8, 8), wrap);
    setTimeout(() => wrap.remove(), 1700);
  }
  if (!reduced) {
    document.addEventListener("pointermove", touchSparkle, { passive: true });
    document.addEventListener("pointerdown", touchSparkle, { passive: true });
  }

})();
