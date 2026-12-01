/* ============ EDIT YOUR TEXT HERE ============ */
const CONFIG = {
  name: "Navya Sri",
  nickname: "Chinu",
  notification: "Someone made this just for you…",
  title: "To my Chinu, my Navya Sri 💖",
  message:
    "You are the one person who can turn my worst day into a laugh in seconds.\n\n" +
    "Thank you for every fight we forgot in five minutes, every secret you kept, and every time you stood by me without being asked.\n\n" +
    "May life be as kind to you as you have been to everyone around you. Whatever you dream of, I'll be right behind you, cheering the loudest.\n\n" +
    "I love you, always.",
  sign: "— Your brother/sister, forever",
  memories: [
    { icon: "😂", title: "Our endless laughs", text: "The jokes only we understand and the giggles we could never stop." },
    { icon: "🤝", title: "Always on your side", text: "Through every up and down, you never walked alone." },
    { icon: "🌟", title: "Your bright future", text: "You are meant for big things, and I can't wait to watch them happen." }
  ],
  surpriseTitle: "One last thing…",
  surpriseText: "Close your eyes, think of your biggest dream, and tap the button.",
  finalText: "May every wish you made come true 🌈"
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
    if (i < CONFIG.message.length) setTimeout(step, 32);
  })();
}

/* ---------- Unlock ---------- */
function unlock() {
  $("#lock").classList.add("gone");
  $("#app").classList.remove("hidden");
  burst(innerWidth / 2, innerHeight * 0.6, 50);
  setTimeout(typeWish, 600);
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
  $("#surTitle").textContent = "Happy always, " + CONFIG.nickname + " 💫";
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
