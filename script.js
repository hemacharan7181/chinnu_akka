/* ============ EDIT YOUR TEXT HERE ============ */
const CONFIG = {
  name: "Navya Sri",
  nickname: "Chinnu",
  notification: "Your Thammudu made this just for you…",
  title: "Happiest Birthday Akkaaaiii! 💐",
  message:
    "Happiest Birthday Akkaaaiii... 🥹🫂\n" +
    "Sorry for the late wishes 🥺 but my love for you is never late.\n\n" +
    "May this birthday bring you endless laughter, the best version of you, the happiest life and a well-settled future. I know you will get there, Akka.\n\n" +
    "Thank you for being there for this Thammudu all the time, in every way, with so much support. You turn my worst day into a laugh in seconds. I'm so lucky to have an Akka like you.\n\n" +
    "And this Thammudu will always be there for you, no matter what the time is. Thank you once again, Akka. ❤️‍🔥\n\n" +
    "HAPPIEST BIRTHDAY AKKAAAA! 🤗🐷😹",
  sign: "— Your Thammudu, always ❤️",
  memories: [
    { icon: "😂", title: "Our endless laughs", text: "The jokes only we understand and the giggles we could never stop." },
    { icon: "🤝", title: "Always my support", text: "In every way, every time, you stood by this Thammudu." },
    { icon: "🌟", title: "Your bright future", text: "Happy, settled and the best version of you. I know you will get there, Akka." }
  ],
  surpriseTitle: "One last thing…",
  surpriseText: "Close your eyes, think of your biggest dream, and tap the button.",
  finalText: "Sorry for the late wishes, but every wish is true. Love you, Akka! 🌈",
  songFile: "" // optional: upload your own mp3 to the repo root, e.g. "song.mp3". Leave empty to use the built-in music box tune.
};
/* =============================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Fill text ---------- */
$("#title").textContent = CONFIG.title;
$("#sign").textContent = CONFIG.sign;
$("#notifText").textContent = CONFIG.notification;
$("#surTitle").textContent = CONFIG.surpriseTitle;
$("#surText").textContent = CONFIG.surpriseText;
CONFIG.memories.forEach(m => {
  const d = document.createElement("article");
  d.className = "glass mem tilt";
  d.innerHTML = '<div class="ic"></div><div><b></b><p></p></div>';
  $(".ic", d).textContent = m.icon; $("b", d).textContent = m.title; $("p", d).textContent = m.text;
  d.addEventListener("click", () => burst(innerWidth / 2, innerHeight / 2, 40));
  $("#memList").appendChild(d);
});

/* ---------- Lock screen clock ---------- */
function tick() {
  const n = new Date();
  $("#clock").textContent = (n.getHours() % 12 || 12) + ":" + String(n.getMinutes()).padStart(2, "0");
  $("#date").textContent = n.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}
tick(); setInterval(tick, 10000);

/* ---------- Typewriter ---------- */
let typedOnce = false;
function typeWish() {
  if (typedOnce) return; typedOnce = true;
  const el = $("#typed"); let i = 0;
  if (reduce) { el.textContent = CONFIG.message; return; }
  (function step() {
    el.textContent = CONFIG.message.slice(0, ++i);
    if (i < CONFIG.message.length) setTimeout(step, 22);
  })();
}


/* ---------- Music: built-in music box (Happy Birthday tune) or your own mp3 ---------- */
const NOTE = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, Bb4: 466.16, C5: 523.25 };
const SONG = [
  ["C4",.75],["C4",.25],["D4",1],["C4",1],["F4",1],["E4",2],
  ["C4",.75],["C4",.25],["D4",1],["C4",1],["G4",1],["F4",2],
  ["C4",.75],["C4",.25],["C5",1],["A4",1],["F4",1],["E4",1],["D4",1],
  ["Bb4",.75],["Bb4",.25],["A4",1],["F4",1],["G4",1],["F4",2]
];
let actx = null, master = null, musicOn = false, audioEl = null, timer = null, idx = 0;
function bell(freq, t) {
  [[1, .5], [2, .18], [3, .08]].forEach(([m, g]) => {
    const o = actx.createOscillator(), v = actx.createGain();
    o.type = "sine"; o.frequency.value = freq * m;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .01);
    v.gain.exponentialRampToValueAtTime(.001, t + 1.6);
    o.connect(v); v.connect(master); o.start(t); o.stop(t + 1.7);
  });
}
function playNext() {
  if (!musicOn) return;
  const [n, b] = SONG[idx % SONG.length];
  bell(NOTE[n], actx.currentTime + .02);
  const wait = b * 560 + (idx % SONG.length === SONG.length - 1 ? 1200 : 0);
  idx++;
  timer = setTimeout(playNext, wait);
}
function startMusic() {
  if (musicOn) return;
  try {
    if (CONFIG.songFile) {
      audioEl = audioEl || Object.assign(new Audio(CONFIG.songFile), { loop: true, volume: .6 });
      audioEl.play().catch(() => {});
    } else {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) {
        actx = new AC(); master = actx.createGain(); master.gain.value = .5;
        const d = actx.createDelay(); d.delayTime.value = .32;
        const fb = actx.createGain(); fb.gain.value = .35;
        master.connect(actx.destination); master.connect(d); d.connect(fb); fb.connect(d); d.connect(actx.destination);
      }
      if (actx.state === "suspended") actx.resume();
    }
    musicOn = true;
    if (!CONFIG.songFile) playNext();
    $("#music").textContent = "🔊";
  } catch (e) { /* audio blocked: ignore */ }
}
function stopMusic() {
  musicOn = false; clearTimeout(timer);
  if (audioEl) audioEl.pause();
  $("#music").textContent = "🔇";
}
$("#music").addEventListener("click", () => (musicOn ? stopMusic() : startMusic()));

/* ---------- Unlock ---------- */
function unlock() {
  $("#lock").classList.add("gone");
  $("#app").classList.remove("hidden");
  burst(innerWidth / 2, innerHeight * 0.6, 50);
  setTimeout(typeWish, 600);
  startMusic();
}
$("#unlock").addEventListener("click", unlock);
$("#lock").addEventListener("click", unlock);
let sy = null;
addEventListener("touchstart", e => { sy = e.touches[0].clientY; }, { passive: true });
addEventListener("touchend", e => {
  if (sy !== null && sy - e.changedTouches[0].clientY > 60 && !$("#lock").classList.contains("gone")) unlock();
  sy = null;
}, { passive: true });

/* ---------- Dock navigation ---------- */
$$("#dock button").forEach(b => b.addEventListener("click", () => {
  $$("#dock button").forEach(x => x.classList.toggle("on", x === b));
  $$(".panel").forEach(p => p.classList.toggle("active", p.id === b.dataset.go));
  if (b.dataset.go === "p-wish") typeWish();
}));

/* ---------- Surprise ---------- */
$("#burst").addEventListener("click", () => {
  burst(innerWidth / 2, innerHeight / 2, 120);
  $("#surTitle").textContent = "Love you, " + CONFIG.nickname + " Akka 💫";
  $("#surText").textContent = CONFIG.finalText;
});

/* ---------- 3D tilt + liquid light on glass ---------- */
let tiltX = 0, tiltY = 0; // global parallax for particles
function bindTilt(el) {
  el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--ry", ((px - .5) * 14).toFixed(2) + "deg");
    el.style.setProperty("--rx", ((.5 - py) * 14).toFixed(2) + "deg");
    el.style.setProperty("--mx", (px * 100) + "%");
    el.style.setProperty("--my", (py * 100) + "%");
  });
  el.addEventListener("pointerleave", () => {
    el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
  });
}
$$(".tilt").forEach(bindTilt);
addEventListener("pointermove", e => {
  tiltX = (e.clientX / innerWidth - .5); tiltY = (e.clientY / innerHeight - .5);
});
addEventListener("deviceorientation", e => {
  if (e.gamma == null) return;
  tiltX = Math.max(-1, Math.min(1, e.gamma / 40)) * .5;
  tiltY = Math.max(-1, Math.min(1, (e.beta - 40) / 40)) * .5;
});

/* ---------- 3D floating hearts (canvas, perspective projection) ---------- */
const cv = $("#bg"), ctx = cv.getContext("2d");
let W, H, DPR;
function resize() {
  DPR = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
addEventListener("resize", resize); resize();

const COLORS = ["#ff7eb6", "#ffd1e8", "#ffffff", "#ffc46b", "#b9a8ff"];
const FOCAL = 600, DEPTH = 1400;
const parts = [];
function spawn(o = {}) {
  return Object.assign({
    x: (Math.random() - .5) * W * 2, y: (Math.random() - .5) * H * 2,
    z: Math.random() * DEPTH, vx: 0, vy: -(.2 + Math.random() * .6), vz: 0,
    s: 8 + Math.random() * 16, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .02,
    c: COLORS[(Math.random() * COLORS.length) | 0], life: Infinity,
    shape: Math.random() < .7 ? "heart" : "star"
  }, o);
}
const count = reduce ? 20 : (W < 600 ? 45 : 80);
for (let i = 0; i < count; i++) parts.push(spawn());

function burst(sx, sy, n) {
  if (reduce) n = Math.min(n, 15);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, sp = 3 + Math.random() * 9;
    // spawn at screen point (z=0 plane): invert projection
    parts.push(spawn({
      x: (sx - W / 2), y: (sy - H / 2), z: 0,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3, vz: (Math.random() - .3) * 8,
      s: 10 + Math.random() * 18, life: 140 + Math.random() * 80, burst: true
    }));
  }
}

function heart(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot * .3); ctx.scale(s / 16, s / 16);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-18, -6, -8, -18, 0, -8);
  ctx.bezierCurveTo(8, -18, 18, -6, 0, 6);
  ctx.fill(); ctx.restore();
}
function star(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? s * .25 : s * .7, a = i * Math.PI / 4;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fill(); ctx.restore();
}

let camX = 0, camY = 0;
function frame() {
  ctx.clearRect(0, 0, W, H);
  camX += (tiltX * 260 - camX) * .05; camY += (tiltY * 200 - camY) * .05;
  parts.sort((a, b) => b.z - a.z); // far first
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.x += p.vx; p.y += p.vy; p.z += p.vz; p.rot += p.vr;
    if (p.burst) { p.vx *= .985; p.vy += .12; p.vy *= .99; p.life--; if (p.life <= 0) { parts.splice(i, 1); continue; } }
    else {
      if (p.y < -H) p.y = H; // wrap ambient
      if (p.z < 0) p.z += DEPTH; if (p.z > DEPTH) p.z -= DEPTH;
    }
    const k = FOCAL / (FOCAL + p.z);
    if (k <= 0) continue;
    const sx = W / 2 + (p.x - camX) * k, sy = H / 2 + (p.y - camY) * k, sz = p.s * k * 1.6;
    ctx.globalAlpha = Math.max(0, Math.min(1, k * 1.1)) * (p.burst ? Math.min(1, p.life / 40) : .85);
    ctx.fillStyle = p.c; ctx.shadowColor = p.c; ctx.shadowBlur = 12 * k;
    (p.shape === "heart" ? heart : star)(sx, sy, sz, p.rot);
  }
  ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  requestAnimationFrame(frame);
}
frame();
