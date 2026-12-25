/* ============================================================
   НОВОГОДНЯЯ ОТКРЫТКА — AWWWARDS HERO EDITION
   + «Снеговик на чилле» (перегрев → холодный напиток → chill)
   ============================================================ */

'use strict';

function pad(n) { return String(n).padStart(2, '0'); }
function rand(min, max) { return Math.random() * (max - min) + min; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

/* ============================================================
   1. ТАЙМЕР ДО НОВОГО 2027 ГОДА
   ============================================================ */
const NEW_YEAR = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();

const elDays    = document.getElementById('days');
const elHours   = document.getElementById('hours');
const elMinutes = document.getElementById('minutes');
const elSeconds = document.getElementById('seconds');

const lastValues = { days: '', hours: '', minutes: '', seconds: '' };

function flipNum(el, newValue) {
  const oldValue = el.textContent;
  if (oldValue === newValue) return;

  el.classList.remove('flip-out', 'flip-in');
  void el.offsetWidth;
  el.classList.add('flip-out');

  setTimeout(() => {
    el.textContent = newValue;
    el.classList.remove('flip-out');
    el.classList.add('flip-in');
  }, 180);

  setTimeout(() => {
    el.classList.remove('flip-in');
  }, 700);
}

function setUnit(el, key, value) {
  if (lastValues[key] !== value) {
    lastValues[key] = value;
    flipNum(el, value);
  }
}

const ringSeconds = document.querySelector('.ring-progress[data-ring="seconds"]');
const ringMinutes = document.querySelector('.ring-progress[data-ring="minutes"]');
const ringHours   = document.querySelector('.ring-progress[data-ring="hours"]');
const ringDays    = document.querySelector('.ring-progress[data-ring="days"]');

const CIRCUMFERENCE = 2 * Math.PI * 52;

function setRing(circle, fraction) {
  if (!circle) return;
  const offset = CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, fraction)));
  circle.style.strokeDashoffset = offset;
}

function updateRings(days, hours, minutes, seconds) {
  setRing(ringSeconds, seconds / 60);
  setRing(ringMinutes, minutes / 60);
  setRing(ringHours, hours / 24);
  setRing(ringDays, (days % 31) / 31);
}

function updateTimer() {
  const now = Date.now();
  let diff = NEW_YEAR - now;

  if (diff <= 0) {
    setUnit(elDays, 'days', '00');
    setUnit(elHours, 'hours', '00');
    setUnit(elMinutes, 'minutes', '00');
    setUnit(elSeconds, 'seconds', '00');
    updateRings(0, 0, 0, 0);
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  diff -= days * 1000 * 60 * 60 * 24;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  diff -= hours * 1000 * 60 * 60;
  const minutes = Math.floor(diff / (1000 * 60));
  diff -= minutes * 1000 * 60;
  const seconds = Math.floor(diff / 1000);

  setUnit(elDays, 'days', pad(days));
  setUnit(elHours, 'hours', pad(hours));
  setUnit(elMinutes, 'minutes', pad(minutes));
  setUnit(elSeconds, 'seconds', pad(seconds));

  updateRings(days, hours, minutes, seconds);
}

updateTimer();
setInterval(updateTimer, 1000);

/* ============================================================
   2. ГИРЛЯНДА
   ============================================================ */
const garlandEl = document.getElementById('garland');
const garlandAutoBtn = document.getElementById('garlandAutoBtn');
const garlandAutoLabel = document.getElementById('garlandAutoLabel');
const GARLAND_COUNT = 22;

let garlandAuto = false;
let garlandAutoTimer = null;
let garlandWaveIndex = 0;
const bulbs = [];

function createGarland() {
  const path = document.querySelector('.garland-wire path');
  if (!path) return;
  const totalLength = path.getTotalLength();

  for (let i = 0; i < GARLAND_COUNT; i++) {
    const t = GARLAND_COUNT === 1 ? 0.5 : i / (GARLAND_COUNT - 1);
    const point = path.getPointAtLength(totalLength * t);

    const bulb = document.createElement('div');
    bulb.className = 'bulb' + (i % 2 === 0 ? '' : ' off');

    const xPct = (point.x / 1440) * 100;
    const yPct = (point.y / 160) * 100;
    bulb.style.left = `calc(${xPct}% - 9px)`;
    bulb.style.top  = `calc(${yPct}% - 4px)`;
    bulb.style.animationDelay = (i * 0.08) + 's';

    bulb.addEventListener('click', () => {
      if (garlandAuto) stopGarlandAuto();
      bulb.classList.toggle('off');
    });

    garlandEl.appendChild(bulb);
    bulbs.push(bulb);
  }
}
createGarland();

function garlandWave() {
  bulbs.forEach((b, i) => {
    const isOff = ((i + garlandWaveIndex) % 3 === 0) ? false : true;
    b.classList.toggle('off', isOff);
  });
  garlandWaveIndex = (garlandWaveIndex + 1) % 3;
}

function startGarlandAuto() {
  garlandAuto = true;
  garlandAutoLabel.textContent = 'Авто-режим: вкл';
  garlandAutoBtn.style.boxShadow = '0 0 18px 4px var(--accent-2)';
  garlandAutoTimer = setInterval(garlandWave, 260);
}

function stopGarlandAuto() {
  garlandAuto = false;
  garlandAutoLabel.textContent = 'Авто-режим: выкл';
  garlandAutoBtn.style.boxShadow = '';
  clearInterval(garlandAutoTimer);
  garlandAutoTimer = null;
}

garlandAutoBtn.addEventListener('click', () => {
  if (garlandAuto) stopGarlandAuto();
  else startGarlandAuto();
});

/* ============================================================
   3. ФОНОВЫЕ ЗВЁЗДЫ
   ============================================================ */
(function createStars() {
  function spawn(containerId, count, sizeMin, sizeMax, opacity) {
    const container = document.getElementById(containerId);
    if (!container) return;
    for (let i = 0; i < count; i++) {
      const star = document.createElement('div');
      star.className = 'star';
      star.style.left = rand(0, 100) + '%';
      star.style.top  = rand(0, 100) + '%';
      star.style.animationDelay = rand(0, 3) + 's';
      star.style.animationDuration = rand(2, 5) + 's';
      const s = rand(sizeMin, sizeMax);
      star.style.width = s + 'px';
      star.style.height = s + 'px';
      star.style.opacity = opacity;
      container.appendChild(star);
    }
  }
  spawn('starsBg',    120, 1, 2, 0.7);
  spawn('starsBgMid',  50, 2, 3, 0.85);
  spawn('starsBgBig',  18, 3, 4.5, 1);
})();

/* ============================================================
   4. КОМЕТЫ
   ============================================================ */
(function createComets() {
  const container = document.getElementById('comets');
  if (!container) return;

  function spawnComet() {
    const comet = document.createElement('div');
    comet.className = 'comet';
    comet.style.left = rand(50, 100) + 'vw';
    comet.style.top  = rand(0, 50) + 'vh';
    const duration = rand(3, 5);
    comet.style.animationDuration = duration + 's';
    container.appendChild(comet);
    setTimeout(() => comet.remove(), duration * 1000 + 200);
  }

  function loop() {
    spawnComet();
    setTimeout(loop, rand(2500, 6000));
  }
  loop();
})();

/* ============================================================
   5. 3D-ПАРАЛЛАКС HERO
   ============================================================ */
(function setupHeroParallax() {
  const hero = document.getElementById('hero');
  const depth = document.getElementById('heroDepth');
  if (!hero || !depth) return;

  let targetX = 0, targetY = 0;
  let curX = 0, curY = 0;

  function onMove(e) {
    const rect = hero.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    targetX = (px - 0.5) * 24;
    targetY = (py - 0.5) * 18;
  }
  function onLeave() { targetX = 0; targetY = 0; }
  function loop() {
    curX += (targetX - curX) * 0.08;
    curY += (targetY - curY) * 0.08;
    depth.style.transform = `rotateX(${(-curY * 0.15).toFixed(2)}deg) rotateY(${(curX * 0.15).toFixed(2)}deg) translate3d(${(curX * 0.4).toFixed(2)}px, ${(curY * 0.4).toFixed(2)}px, 0)`;
    requestAnimationFrame(loop);
  }
  if (window.matchMedia('(hover: hover)').matches) {
    hero.addEventListener('mousemove', onMove);
    hero.addEventListener('mouseleave', onLeave);
  }
  loop();
})();

/* ============================================================
   6. 3D-TILT ТАЙМЕР-КАРТОЧЕК
   ============================================================ */
(function setupTimerTilt() {
  const cards = document.querySelectorAll('.timer-card');
  if (!cards.length) return;
  if (!window.matchMedia('(hover: hover)').matches) return;

  cards.forEach(card => {
    let targetRotX = 0, targetRotY = 0;
    let curRotX = 0, curRotY = 0;
    let lightX = 50, lightY = 50;

    function onMove(e) {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      targetRotY = (px - 0.5) * 24;
      targetRotX = -(py - 0.5) * 24;
      lightX = px * 100;
      lightY = py * 100;
    }
    function onLeave() {
      targetRotX = 0; targetRotY = 0; lightX = 50; lightY = 50;
    }
    function loop() {
      curRotX += (targetRotX - curRotX) * 0.15;
      curRotY += (targetRotY - curRotY) * 0.15;
      card.style.transform = `perspective(700px) rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg) translateZ(0)`;
      card.style.backgroundImage = `
        radial-gradient(circle at ${lightX}% ${lightY}%, rgba(255,255,255,0.28), transparent 55%),
        linear-gradient(145deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))
      `;
      requestAnimationFrame(loop);
    }
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);
    loop();
  });
})();

/* ============================================================
   7. ИСКРЫ ВОКРУГ 2027
   ============================================================ */
(function setupTitleSparks() {
  const container = document.getElementById('titleSparks');
  if (!container) return;
  const COUNT = 14;

  for (let i = 0; i < COUNT; i++) {
    const spark = document.createElement('span');
    spark.className = 'spark';
    spark.style.left = rand(10, 90) + '%';
    spark.style.top  = rand(20, 80) + '%';
    spark.style.animationDuration = rand(2.5, 5) + 's';
    spark.style.animationDelay = rand(0, 3) + 's';
    spark.style.setProperty('--dx', rand(-60, 60) + 'px');
    const size = rand(4, 9);
    spark.style.width = size + 'px';
    spark.style.height = size + 'px';
    container.appendChild(spark);
  }
})();

/* ============================================================
   8. СНЕГОПАД + SLOW-MOTION
   ============================================================ */
const snowCanvas = document.getElementById('snow');
const sctx = snowCanvas.getContext('2d');
let snowflakes = [];
let snowW, snowH;
let mouseX = -9999, mouseY = -9999;

let snowTimeScale = 1;
let snowTimeScaleTarget = 1;
let snowGolden = 0;
let snowGoldenTarget = 0;

function resizeSnow() {
  snowW = snowCanvas.width = window.innerWidth;
  snowH = snowCanvas.height = window.innerHeight;
}
resizeSnow();
window.addEventListener('resize', resizeSnow);

function createSnow() {
  const count = Math.floor((snowW * snowH) / 14000);
  snowflakes = [];
  for (let i = 0; i < count; i++) {
    snowflakes.push({
      x: Math.random() * snowW,
      y: Math.random() * snowH,
      r: Math.random() * 2.6 + 0.8,
      speedY: Math.random() * 1.4 + 0.5,
      speedX: Math.random() * 0.8 - 0.4,
      alpha: Math.random() * 0.6 + 0.35,
      swing: Math.random() * Math.PI * 2
    });
  }
}
createSnow();
window.addEventListener('resize', createSnow);

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

function drawSnow() {
  sctx.clearRect(0, 0, snowW, snowH);

  snowTimeScale += (snowTimeScaleTarget - snowTimeScale) * 0.06;
  snowGolden += (snowGoldenTarget - snowGolden) * 0.06;

  const goldenR = 255;
  const goldenG = Math.round(255 - 30 * snowGolden);
  const goldenB = Math.round(255 - 130 * snowGolden);

  for (const f of snowflakes) {
    f.swing += 0.01 * snowTimeScale;
    f.x += (f.speedX + Math.sin(f.swing) * 0.3) * snowTimeScale;
    f.y += f.speedY * snowTimeScale * 0.9;

    const dx = f.x - mouseX;
    const dy = f.y - mouseY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 90 && snowTimeScale > 0.5) {
      const force = (90 - dist) / 90;
      f.x += (dx / dist) * force * 2.2;
      f.y += (dy / dist) * force * 1.4;
    }
    if (f.y > snowH + 5) { f.y = -5; f.x = Math.random() * snowW; }
    if (f.x > snowW + 5) f.x = -5;
    if (f.x < -5) f.x = snowW + 5;

    sctx.beginPath();
    sctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    sctx.fillStyle = `rgba(${goldenR},${goldenG},${goldenB},${f.alpha})`;
    sctx.shadowBlur = 8 + snowGolden * 12;
    sctx.shadowColor = snowGolden > 0.1
      ? `rgba(255,215,120,${0.8 + 0.2 * snowGolden})`
      : 'rgba(255,255,255,0.8)';
    sctx.fill();
    sctx.shadowBlur = 0;
  }

  requestAnimationFrame(drawSnow);
}
drawSnow();

/* ============================================================
   9. МАГИЧЕСКИЙ СЛЕД
   ============================================================ */
const trailCanvas = document.getElementById('trail');
const tctx = trailCanvas.getContext('2d');
let trailW, trailH;
let trailParticles = [];

function resizeTrail() {
  trailW = trailCanvas.width = window.innerWidth;
  trailH = trailCanvas.height = window.innerHeight;
}
resizeTrail();
window.addEventListener('resize', resizeTrail);

function spawnTrailParticle(x, y) {
  const isStar = Math.random() > 0.5;
  trailParticles.push({
    x, y,
    vx: (Math.random() - 0.5) * 1.2,
    vy: (Math.random() - 0.5) * 1.2 + 0.4,
    life: 1,
    decay: Math.random() * 0.02 + 0.015,
    size: Math.random() * 3 + 1.5,
    color: isStar
      ? pick(['#ffd93d', '#fff6b0', '#ff8c42'])
      : pick(['#ffffff', '#bde7ff', '#e0f2ff']),
    type: isStar ? 'star' : 'snow',
    angle: Math.random() * Math.PI * 2
  });
}

let lastTrailSpawn = 0;
window.addEventListener('mousemove', (e) => {
  const now = performance.now();
  if (now - lastTrailSpawn < 22) return;
  lastTrailSpawn = now;
  spawnTrailParticle(e.clientX, e.clientY);
});

function drawStar(ctx, cx, cy, size, color, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const outer = size;
    const inner = size * 0.45;
    const a1 = (i * 72 - 90) * Math.PI / 180;
    const a2 = a1 + 36 * Math.PI / 180;
    ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
    ctx.lineTo(Math.cos(a2) * inner, Math.sin(a2) * inner);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.shadowBlur = 12;
  ctx.shadowColor = color;
  ctx.fill();
  ctx.restore();
}

function drawTrail() {
  tctx.clearRect(0, 0, trailW, trailH);
  for (let i = trailParticles.length - 1; i >= 0; i--) {
    const p = trailParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.angle += 0.05;
    p.life -= p.decay;
    if (p.life <= 0) { trailParticles.splice(i, 1); continue; }
    tctx.globalAlpha = p.life;
    if (p.type === 'star') {
      drawStar(tctx, p.x, p.y, p.size * p.life, p.color, p.angle);
    } else {
      tctx.beginPath();
      tctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      tctx.fillStyle = p.color;
      tctx.shadowBlur = 10;
      tctx.shadowColor = p.color;
      tctx.fill();
    }
  }
  tctx.globalAlpha = 1;
  tctx.shadowBlur = 0;
  requestAnimationFrame(drawTrail);
}
drawTrail();

/* ============================================================
   10. САЛЮТ + КОНФЕТТИ + КОМЕТЫ
   ============================================================ */
const fwCanvas = document.getElementById('fireworks');
const fctx = fwCanvas.getContext('2d');
let fwW, fwH;
let fwParticles = [];
let magicComets = [];

function resizeFw() {
  fwW = fwCanvas.width = window.innerWidth;
  fwH = fwCanvas.height = window.innerHeight;
}
resizeFw();
window.addEventListener('resize', resizeFw);

function launchFireworkBurst(x, y, count = 50) {
  const colors = ['#ff6b9d', '#ffd93d', '#4ecdc4', '#a78bfa', '#ff8c42', '#5eead4', '#ffffff'];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 6 + 2;
    fwParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: Math.random() * 0.012 + 0.008,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 2.4 + 1.2,
      isConfetti: false
    });
  }
}

function spawnMagicComet() {
  const startX = rand(-200, fwW * 0.9);
  const startY = rand(-200, -40);
  const angle = rand(Math.PI * 0.28, Math.PI * 0.72);
  const speed = rand(14, 26);
  const colorSet = ['#ffd93d', '#fff6b0', '#ffb347', '#ffffff', '#ffec8b'];
  magicComets.push({
    x: startX, y: startY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 1,
    decay: rand(0.004, 0.008),
    size: rand(3, 6),
    color: pick(colorSet),
    trail: []
  });
}

function drawFireworks() {
  fctx.clearRect(0, 0, fwW, fwH);

  for (let i = fwParticles.length - 1; i >= 0; i--) {
    const p = fwParticles[i];
    if (p.isConfetti) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.vx *= 0.99;
      p.rot += p.vr; p.life -= p.decay;
      if (p.life <= 0) { fwParticles.splice(i, 1); continue; }
      fctx.save();
      fctx.translate(p.x, p.y);
      fctx.rotate(p.rot);
      fctx.globalAlpha = p.life;
      fctx.fillStyle = p.color;
      fctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
      fctx.restore();
    } else {
      p.x += p.vx; p.y += p.vy; p.vy += 0.06;
      p.vx *= 0.985; p.vy *= 0.985;
      p.life -= p.decay;
      if (p.life <= 0) { fwParticles.splice(i, 1); continue; }
      fctx.beginPath();
      fctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      fctx.fillStyle = p.color;
      fctx.globalAlpha = p.life;
      fctx.shadowBlur = 14;
      fctx.shadowColor = p.color;
      fctx.fill();
    }
  }

  for (let i = magicComets.length - 1; i >= 0; i--) {
    const c = magicComets[i];
    c.trail.unshift({ x: c.x, y: c.y });
    if (c.trail.length > 26) c.trail.pop();

    c.x += c.vx;
    c.y += c.vy;
    c.life -= c.decay;

    if (c.life <= 0 || c.y > fwH + 100 || c.x < -150) {
      magicComets.splice(i, 1);
      continue;
    }

    for (let t = c.trail.length - 1; t >= 0; t--) {
      const pt = c.trail[t];
      const frac = 1 - t / c.trail.length;
      const radius = c.size * frac * c.life;
      const alpha = frac * 0.9 * c.life;
      if (radius < 0.3) continue;
      fctx.beginPath();
      fctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      fctx.fillStyle = c.color;
      fctx.globalAlpha = alpha;
      fctx.shadowBlur = 18;
      fctx.shadowColor = c.color;
      fctx.fill();
    }

    fctx.globalAlpha = c.life;
    fctx.beginPath();
    fctx.arc(c.x, c.y, c.size * c.life, 0, Math.PI * 2);
    fctx.fillStyle = '#ffffff';
    fctx.shadowBlur = 26;
    fctx.shadowColor = c.color;
    fctx.fill();

    fctx.strokeStyle = c.color;
    fctx.lineWidth = 1.4;
    fctx.globalAlpha = c.life * 0.85;
    const s = c.size * 2.2;
    fctx.beginPath();
    fctx.moveTo(c.x - s, c.y); fctx.lineTo(c.x + s, c.y);
    fctx.moveTo(c.x, c.y - s); fctx.lineTo(c.x, c.y + s);
    fctx.stroke();
  }

  fctx.globalAlpha = 1;
  fctx.shadowBlur = 0;
  requestAnimationFrame(drawFireworks);
}
drawFireworks();

document.getElementById('fireworkBtn').addEventListener('click', () => {
  const x = Math.random() * fwW * 0.6 + fwW * 0.2;
  const y = Math.random() * fwH * 0.4 + fwH * 0.1;
  launchFireworkBurst(x, y, 70);
});

/* ============================================================
   11. СКРЕТЧ-БИЛЕТЫ
   ============================================================ */
const SCRATCH_COVER_COLORS = [
  ['#f6d365', '#fda085'],
  ['#c0c0c8', '#8e9aa8'],
  ['#f6d365', '#fda085'],
  ['#c0c0c8', '#8e9aa8']
];
const REVEAL_THRESHOLD = 0.55;

function setupScratchCard(card, index) {
  const canvas = card.querySelector('.scratch-canvas');
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0;
  let isDrawing = false;
  let lastX = 0, lastY = 0;
  let cleared = false;
  let checkScheduled = false;
  const colors = SCRATCH_COVER_COLORS[index % SCRATCH_COVER_COLORS.length];

  function drawSnowflake(c, x, y, size) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = '#ffffff';
    c.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, size);
      c.stroke();
      c.beginPath();
      c.moveTo(0, size * 0.55);
      c.lineTo(size * 0.3, size * 0.75);
      c.moveTo(0, size * 0.55);
      c.lineTo(-size * 0.3, size * 0.75);
      c.stroke();
    }
    c.restore();
  }
  function drawSparkle(c, x, y, size) {
    c.save();
    c.translate(x, y);
    c.beginPath();
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.moveTo(0, 0);
      c.lineTo(size * 0.2, size * 0.2);
      c.lineTo(0, size);
      c.lineTo(-size * 0.2, size * 0.2);
    }
    c.closePath();
    c.fillStyle = '#ffffff';
    c.fill();
    c.restore();
  }
  function roundRect(c, x, y, rw, rh, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + rw, y, x + rw, y + rh, r);
    c.arcTo(x + rw, y + rh, x, y + rh, r);
    c.arcTo(x, y + rh, x, y, r);
    c.arcTo(x, y, x + rw, y, r);
    c.closePath();
  }

  function paintCover() {
    const rect = card.getBoundingClientRect();
    w = rect.width; h = rect.height;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(0.5, colors[1]);
    grad.addColorStop(1, colors[0]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const shine = ctx.createLinearGradient(0, 0, w, h * 0.6);
    shine.addColorStop(0, 'rgba(255,255,255,0.55)');
    shine.addColorStop(0.4, 'rgba(255,255,255,0.05)');
    shine.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shine;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffffff';
    const patternCount = Math.max(10, Math.floor((w * h) / 2200));
    for (let i = 0; i < patternCount; i++) {
      const px = Math.random() * w;
      const py = Math.random() * h;
      const size = Math.random() * 6 + 2;
      if (Math.random() > 0.5) drawSnowflake(ctx, px, py, size);
      else drawSparkle(ctx, px, py, size);
    }
    ctx.restore();

    const text = 'Сотри меня';
    const fontSize = Math.max(12, Math.min(18, w * 0.11));
    ctx.font = `700 ${fontSize}px Comfortaa, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(30,20,10,0.65)';
    ctx.shadowColor = 'rgba(255,255,255,0.9)';
    ctx.shadowBlur = 8;

    const textWidth = ctx.measureText(text).width;
    const sparkleSize = fontSize * 0.9;
    const gap = fontSize * 0.35;
    const totalWidth = textWidth + gap + sparkleSize;
    const startX = (w - totalWidth) / 2;
    const centerY = h / 2;

    ctx.fillText(text, startX, centerY);

    const sparkCx = startX + textWidth + gap + sparkleSize / 2;
    const sparkCy = centerY;
    const R = sparkleSize * 0.7;
    const r = R * 0.18;
    ctx.save();
    ctx.translate(sparkCx, sparkCy);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? R : r;
      const x = Math.cos(ang - Math.PI / 2) * rad;
      const y = Math.sin(ang - Math.PI / 2) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 240, 180, 0.95)';
    ctx.shadowColor = 'rgba(255, 220, 120, 0.95)';
    ctx.shadowBlur = 10;
    ctx.fill();
    ctx.restore();

    ctx.shadowBlur = 0;

    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    roundRect(ctx, 1, 1, w - 2, h - 2, 18);
    ctx.stroke();
  }

  requestAnimationFrame(paintCover);

  let resizeTimeout = null;
  window.addEventListener('resize', () => {
    if (cleared) return;
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(paintCover, 200);
  });

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function scratchAt(x, y) {
    if (cleared) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.lineWidth = 48;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    lastX = x; lastY = y;
    scheduleCheck();
  }

  function scheduleCheck() {
    if (checkScheduled || cleared) return;
    checkScheduled = true;
    requestAnimationFrame(() => {
      checkScheduled = false;
      checkProgress();
    });
  }

  function checkProgress() {
    if (cleared) return;
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let total = 0, transparent = 0;
    for (let i = 3; i < img.length; i += 64) {
      total++;
      if (img[i] < 128) transparent++;
    }
    if (transparent / total >= REVEAL_THRESHOLD) revealCard();
  }

  function revealCard() {
    if (cleared) return;
    cleared = true;
    card.classList.add('cleared');
    card.style.pointerEvents = 'none';
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    launchFireworkBurst(cx, cy, 55);
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        const r2 = card.getBoundingClientRect();
        const x = r2.left + Math.random() * r2.width;
        const y = r2.top + Math.random() * r2.height;
        launchFireworkBurst(x, y, 26);
      }, 200 + i * 180);
    }
  }

  canvas.addEventListener('mousedown', (e) => {
    if (cleared) return;
    e.preventDefault();
    isDrawing = true;
    const p = getPos(e);
    lastX = p.x; lastY = p.y;
    scratchAt(p.x, p.y);
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDrawing || cleared) return;
    const p = getPos(e);
    if (p.x < 0 || p.y < 0 || p.x > w || p.y > h) return;
    scratchAt(p.x, p.y);
  });
  window.addEventListener('mouseup', () => { isDrawing = false; });
  canvas.addEventListener('touchstart', (e) => {
    if (cleared) return;
    e.preventDefault();
    isDrawing = true;
    const p = getPos(e);
    lastX = p.x; lastY = p.y;
    scratchAt(p.x, p.y);
  }, { passive: false });
  canvas.addEventListener('touchmove', (e) => {
    if (!isDrawing || cleared) return;
    e.preventDefault();
    const p = getPos(e);
    if (p.x < 0 || p.y < 0 || p.x > w || p.y > h) return;
    scratchAt(p.x, p.y);
  }, { passive: false });
  canvas.addEventListener('touchend', () => { isDrawing = false; });
  canvas.addEventListener('touchcancel', () => { isDrawing = false; });
}

document.querySelectorAll('.scratch-card').forEach((card, i) => {
  setupScratchCard(card, i);
});

/* ============================================================
   12. СНЕГОВИК НА ЧИЛЛЕ
   ============================================================ */
(function setupSnowman() {
  const stage       = document.getElementById('snowmanStage');
  const svg         = document.getElementById('snowmanSvg');
  const nose        = document.getElementById('snowmanNose');
  const hat         = document.getElementById('snowmanHat');
  const scarf       = document.getElementById('snowmanScarf');
  const coldDrinkBtn = document.getElementById('coldDrinkBtn');
  const hint        = document.getElementById('snowmanHint');
  const hintText    = document.getElementById('snowmanHintText');
  if (!stage || !svg) return;

  let isChill = false;
  let sneezeCooldown = false;

  /* --- Реакция на клик по носу: взрыв снежинок --- */
  function spawnSneezeCloud() {
    const svgRect = svg.getBoundingClientRect();
    const noseX = svgRect.left + svgRect.width * (214 / 360);
    const noseY = svgRect.top  + svgRect.height * (166 / 440);

    for (let i = 0; i < 24; i++) {
      const flake = document.createElement('div');
      flake.className = 'sneeze-flake';
      const size = rand(3, 9);
      flake.style.width = size + 'px';
      flake.style.height = size + 'px';
      flake.style.left = (noseX - stage.getBoundingClientRect().left) + 'px';
      flake.style.top  = (noseY - stage.getBoundingClientRect().top) + 'px';
      flake.style.setProperty('--dx', rand(40, 180) + 'px');
      flake.style.setProperty('--dy', rand(-70, 20) + 'px');
      flake.style.animationDelay = rand(0, 0.15) + 's';
      stage.appendChild(flake);
      setTimeout(() => flake.remove(), 1400);
    }
  }

  if (nose) {
    nose.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isChill || sneezeCooldown) return;
      sneezeCooldown = true;

      svg.classList.add('sneezing');
      spawnSneezeCloud();

      const svgRect = svg.getBoundingClientRect();
      const cx = svgRect.left + svgRect.width * 0.6;
      const cy = svgRect.top  + svgRect.height * 0.35;
      launchFireworkBurst(cx, cy, 45);
      setTimeout(() => launchFireworkBurst(cx - 40, cy + 20, 22), 150);
      setTimeout(() => launchFireworkBurst(cx + 40, cy + 10, 22), 260);

      setTimeout(() => svg.classList.remove('sneezing'), 720);
      setTimeout(() => { sneezeCooldown = false; }, 1200);
    });
  }

  /* --- Клик по шапке / шарфу: смена цвета + довольное покачивание --- */
  const scarfStates = ['', 'scarf-teal', 'scarf-purple', 'scarf-gold'];
  let scarfIndex = 0;

  function changeScarf() {
    if (isChill) return;
    svg.classList.remove('scarf-teal', 'scarf-purple', 'scarf-gold');
    scarfIndex = (scarfIndex + 1) % scarfStates.length;
    if (scarfStates[scarfIndex]) svg.classList.add(scarfStates[scarfIndex]);

    svg.classList.remove('swaying');
    void svg.offsetWidth;
    svg.classList.add('swaying');
    setTimeout(() => svg.classList.remove('swaying'), 950);
  }

  if (hat)   hat.addEventListener('click', (e) => { e.stopPropagation(); changeScarf(); });
  if (scarf) scarf.addEventListener('click', (e) => { e.stopPropagation(); changeScarf(); });

  /* --- Ледяные искры при chill --- */
  function spawnIceSparks() {
    const svgRect = svg.getBoundingClientRect();
    const cx = svgRect.left + svgRect.width / 2;
    const cy = svgRect.top  + svgRect.height / 2;

    for (let i = 0; i < 30; i++) {
      const spark = document.createElement('div');
      spark.className = 'ice-spark';
      const size = rand(4, 9);
      spark.style.width = size + 'px';
      spark.style.height = size + 'px';
      const angle = rand(0, Math.PI * 2);
      const dist = rand(60, 140);
      spark.style.left = (cx - stage.getBoundingClientRect().left) + 'px';
      spark.style.top  = (cy - stage.getBoundingClientRect().top) + 'px';
      spark.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      spark.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
      spark.style.animationDelay = rand(0, 0.4) + 's';
      stage.appendChild(spark);
      setTimeout(() => spark.remove(), 1800);
    }
  }

  /* --- Кнопка «Угостить холодным пенным» --- */
  function chillSnowman() {
    if (isChill) return;
    isChill = true;
    coldDrinkBtn.disabled = true;
    coldDrinkBtn.classList.add('drinking');

    // Переход в состояние chill: очки, улыбка, танец, кружка в руке
    svg.classList.remove('sneezing', 'swaying');
    svg.classList.add('chill');

    hint.classList.add('chill');
    hintText.textContent = 'Красота! Снеговик остыл и готов зажигать!';

    // Ледяные искры вокруг
    spawnIceSparks();
    setTimeout(spawnIceSparks, 600);
    setTimeout(spawnIceSparks, 1200);

    // Праздничный салют
    const svgRect = svg.getBoundingClientRect();
    const cx = svgRect.left + svgRect.width / 2;
    const cy = svgRect.top  + svgRect.height / 2;
    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        const angle = (i / 6) * Math.PI * 2;
        const rad = svgRect.width * 0.55;
        launchFireworkBurst(
          cx + Math.cos(angle) * rad,
          cy + Math.sin(angle) * rad,
          55
        );
      }, i * 160);
    }

    // Через 7 секунд — плавный возврат
    setTimeout(() => {
      svg.classList.remove('chill');
      hint.classList.remove('chill');
      hintText.textContent = 'Предновогодняя суета доконала... Дай ему холодненького!';
      coldDrinkBtn.disabled = false;
      coldDrinkBtn.classList.remove('drinking');
      isChill = false;
    }, 7000);
  }

  if (coldDrinkBtn) {
    coldDrinkBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      chillSnowman();
    });
  }
})();

/* ============================================================
   13. ШАР СУДЬБЫ
   ============================================================ */
const orbStage      = document.getElementById('orbStage');
const orb           = document.getElementById('orb');
const orbCanvas     = document.getElementById('orbCanvas');
const orbCtx        = orbCanvas.getContext('2d');
const orbPrediction = document.getElementById('orbPrediction');
const orbHint       = document.getElementById('orbHint');
const orbGlow       = document.getElementById('orbGlow');

const PREDICTIONS = [
  'В 2027 году тебя ждёт головокружительный успех — возможно, буквально: карусель на ярмарке.',
  'Вселенная готовит тебе большой подарок. Курьер уже в пути, просто ещё не знает, что это.',
  'Твой вайб в новом году будет настолько сильным, что даже снег растает от зависти.',
  'Одна случайная встреча изменит всё. Совет: не отказывайся от приглашений.',
  'Финансовый прогноз: кошелёк будет толще, а морщин — меньше. Проверено звёздами.',
  'В 2027 тебе покорится то, что раньше казалось невозможным. Начни с малого — например, с уборки.',
  'Главный тренд года — ты. Остальным придётся подстраиваться.',
  'Тебя ждёт путешествие. Даже если это поход к холодильнику за тортом — оно будет эпичным.',
  'Звёзды говорят: хватит откладывать мечту на потом. Оно уже наступило.',
  'В новом году твоя лень получит повышение до осознанного отдыха. Поздравляем!',
  'Тебя окружают люди, которые тебя любят. Не веришь? Просто оглянись.',
  'В 2027 году ты наконец-то выспишься. Возможно, целых два раза.',
  'Твоя идея, которую ты считал глупой, принесёт тебе удачу. Доставай её с полки.',
  'Год принесёт много поводов для смеха. Главное — не принимать всерьёз серьёзных людей.',
  'Судьба шепчет: дерзай. А если не слышишь — это просто шум праздничных салютов.'
];

let orbParticles = [];
let orbW = 0, orbH = 0;
let orbBusy = false;

function initOrbParticles() {
  orbParticles = [];
  const count = 46;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * (orbW * 0.38);
    orbParticles.push({
      x: orbW / 2 + Math.cos(angle) * radius,
      y: orbH / 2 + Math.sin(angle) * radius,
      baseX: orbW / 2 + Math.cos(angle) * radius,
      baseY: orbH / 2 + Math.sin(angle) * radius,
      r: Math.random() * 2 + 0.8,
      speed: Math.random() * 0.6 + 0.2,
      orbit: Math.random() * Math.PI * 2,
      orbitSpeed: (Math.random() * 0.4 + 0.2) * (Math.random() > 0.5 ? 1 : -1),
      alpha: Math.random() * 0.6 + 0.4,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.05 + 0.02,
      hue: Math.random() * 60 + (Math.random() > 0.5 ? 0 : 180)
    });
  }
}

function resizeOrb() {
  const rect = orb.getBoundingClientRect();
  orbW = orbCanvas.width = rect.width;
  orbH = orbCanvas.height = rect.height;
  initOrbParticles();
}
resizeOrb();
window.addEventListener('resize', resizeOrb);

function drawOrbScene() {
  orbCtx.clearRect(0, 0, orbW, orbH);
  const grad = orbCtx.createRadialGradient(
    orbW * 0.5, orbH * 0.5, 0,
    orbW * 0.5, orbH * 0.5, orbW * 0.5
  );
  grad.addColorStop(0, 'rgba(255,255,255,0.10)');
  grad.addColorStop(0.5, 'rgba(150,190,255,0.06)');
  grad.addColorStop(1, 'rgba(20,30,80,0.0)');
  orbCtx.fillStyle = grad;
  orbCtx.fillRect(0, 0, orbW, orbH);

  for (const p of orbParticles) {
    p.orbit += p.orbitSpeed * 0.01;
    p.twinkle += p.twinkleSpeed;
    const wobbleX = Math.cos(p.orbit) * (6 + p.speed * 6);
    const wobbleY = Math.sin(p.orbit) * (6 + p.speed * 6);
    p.x = p.baseX + wobbleX;
    p.y = p.baseY + wobbleY;
    const cx = orbW / 2, cy = orbH / 2;
    const dx = p.x - cx, dy = p.y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxR = orbW * 0.44;
    if (dist > maxR) {
      const k = maxR / dist;
      p.x = cx + dx * k;
      p.y = cy + dy * k;
    }
    const twinkleAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.twinkle));
    orbCtx.beginPath();
    orbCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    orbCtx.fillStyle = `hsla(${p.hue}, 100%, 85%, ${twinkleAlpha})`;
    orbCtx.shadowBlur = 12;
    orbCtx.shadowColor = `hsla(${p.hue}, 100%, 70%, 0.9)`;
    orbCtx.fill();
    orbCtx.shadowBlur = 0;
  }
  requestAnimationFrame(drawOrbScene);
}
drawOrbScene();

function showPrediction() {
  if (orbBusy) return;
  orbBusy = true;

  orb.classList.remove('vibrating');
  void orb.offsetWidth;
  orb.classList.add('vibrating');

  orb.classList.remove('flashing');
  void orb.offsetWidth;
  orb.classList.add('flashing');

  orbGlow.style.opacity = '1';
  orbGlow.style.transform = 'scale(1.15)';

  const rect = orb.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const R = rect.width / 2;
  const colors = ['#ff6b9d', '#ffd93d', '#4ecdc4', '#a78bfa', '#ff8c42', '#5eead4', '#fff'];
  const sparkCount = 90;
  for (let i = 0; i < sparkCount; i++) {
    const angle = (i / sparkCount) * Math.PI * 2 + Math.random() * 0.2;
    const speed = Math.random() * 6 + 2.5;
    fwParticles.push({
      x: cx + Math.cos(angle) * R * 0.85,
      y: cy + Math.sin(angle) * R * 0.85,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: Math.random() * 0.012 + 0.008,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 2.6 + 1.2,
      isConfetti: false
    });
  }

  orb.classList.remove('revealed');
  orbPrediction.textContent = '';
  setTimeout(() => {
    orbPrediction.textContent = pick(PREDICTIONS);
    orb.classList.add('revealed');
    orbHint.firstChild.textContent = 'Нажми ещё раз — судьба любит повторять ';
  }, 450);

  setTimeout(() => {
    orb.classList.remove('flashing');
    orbGlow.style.opacity = '';
    orbGlow.style.transform = '';
    orbBusy = false;
  }, 2600);
}
orb.addEventListener('click', showPrediction);
orbStage.addEventListener('click', (e) => {
  if (e.target === orbStage) showPrediction();
});

/* ============================================================
   14. 4 ТЕМЫ
   ============================================================ */
const themeBtn = document.getElementById('themeBtn');
const themeLabel = document.getElementById('themeLabel');
const themes = [
  { id: 'midnight', name: 'Полночь' },
  { id: 'morning',  name: 'Зимнее утро' },
  { id: 'aurora',   name: 'Северное сияние' },
  { id: 'cyber',    name: 'Кибер-Новый год' }
];
let themeIndex = 0;

themeBtn.addEventListener('click', () => {
  themeIndex = (themeIndex + 1) % themes.length;
  const t = themes[themeIndex];
  document.body.setAttribute('data-theme', t.id);
  themeBtn.setAttribute('data-theme-state', t.id);
  themeLabel.textContent = `Тема: ${t.name}`;
});

/* ============================================================
   15. «МАГИЯ КУРАНТОВ» — SLOW-MOTION 5 СЕКУНД
   ============================================================ */
(function setupClockMagic() {
  const clockMagicBtn   = document.getElementById('clockMagicBtn');
  const clockMagicLabel = document.getElementById('clockMagicLabel');
  const clockFlash      = document.getElementById('clockFlash');
  if (!clockMagicBtn) return;

  let magicActive = false;
  let magicEndTimer = null;
  let cometSpawnTimer = null;

  function startClockMagic() {
    if (magicActive) return;
    magicActive = true;

    clockMagicBtn.disabled = true;
    clockMagicBtn.classList.add('active');
    if (clockMagicLabel) clockMagicLabel.textContent = 'Магия... 5с';

    snowTimeScaleTarget = 0.08;
    snowGoldenTarget = 1;

    document.body.classList.add('clock-magic');
    clockFlash.classList.add('active');

    for (let i = 0; i < 4; i++) {
      setTimeout(spawnMagicComet, i * 120);
    }
    let cometCount = 0;
    const COMET_INTERVAL = 140;
    const MAX_COMETS = 42;
    cometSpawnTimer = setInterval(() => {
      if (cometCount >= MAX_COMETS) {
        clearInterval(cometSpawnTimer);
        cometSpawnTimer = null;
        return;
      }
      spawnMagicComet();
      if (cometCount % 5 === 0) spawnMagicComet();
      cometCount++;
    }, COMET_INTERVAL);

    magicEndTimer = setTimeout(() => {
      snowTimeScaleTarget = 1;
      snowGoldenTarget = 0;
      document.body.classList.remove('clock-magic');
      clockFlash.classList.remove('active');

      setTimeout(() => {
        magicActive = false;
        clockMagicBtn.disabled = false;
        clockMagicBtn.classList.remove('active');
        if (clockMagicLabel) clockMagicLabel.textContent = 'Магия курантов';
        if (cometSpawnTimer) {
          clearInterval(cometSpawnTimer);
          cometSpawnTimer = null;
        }
      }, 800);
    }, 5000);
  }

  clockMagicBtn.addEventListener('click', startClockMagic);
  window.startClockMagic = startClockMagic;
})();

/* ============================================================
   16. МУЗЫКА — ВОЛШЕБНАЯ ШКАТУЛКА (Web Audio API)
   ============================================================ */
let audioCtx = null;
let masterGain = null;
let musicPlaying = false;
let musicTimer = null;

const musicBtn = document.getElementById('musicBtn');
const musicLabel = document.getElementById('musicLabel');
const musicIcon = musicBtn.querySelector('.music-icon');

const NOTE_OFFSET = {
  'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5,
  'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11
};

function noteFreq(note) {
  const m = /^([A-G]#?)(-?\d+)$/.exec(note);
  if (!m) return 440;
  const semitone = NOTE_OFFSET[m[1]];
  const octave = parseInt(m[2], 10);
  const midi = (octave + 1) * 12 + semitone;
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const BPM = 96;
const BEAT = 60 / BPM;

const MELODY = [
  ['G5', 1],   ['F#5', 0.5], ['G5', 0.5],  ['E5', 1],
  ['G5', 0.5], ['F#5', 0.5], ['G5', 0.5], ['E5', 0.5],
  ['G5', 0.5], ['F#5', 0.5], ['G5', 0.5], ['E5', 0.5],
  ['B4', 1],   ['A4', 0.5],  ['B4', 0.5],  ['G4', 1],

  ['G5', 1],   ['F#5', 0.5], ['G5', 0.5],  ['E5', 1],
  ['G5', 0.5], ['F#5', 0.5], ['G5', 0.5], ['E5', 0.5],
  ['G5', 0.5], ['F#5', 0.5], ['G5', 0.5], ['E5', 0.5],
  ['C5', 1],   ['B4', 0.5],  ['C5', 0.5],  ['A4', 1],

  ['D5', 1],   ['C#5', 0.5], ['D5', 0.5],  ['B4', 1],
  ['D5', 0.5], ['C#5', 0.5], ['D5', 0.5], ['B4', 0.5],
  ['D5', 0.5], ['C#5', 0.5], ['D5', 0.5], ['B4', 0.5],
  ['A5', 1],   ['G5', 0.5],  ['A5', 0.5],  ['F#5', 1],

  ['G5', 1],   ['F#5', 0.5], ['G5', 0.5],  ['E5', 1],
  ['G5', 0.5], ['F#5', 0.5], ['G5', 0.5], ['E5', 0.5],
  ['G5', 0.5], ['F#5', 0.5], ['G5', 0.5], ['E5', 0.5],
  ['G4', 2]
];

const BASS = [
  [['E3', 'B3', 'E4'], 4],
  [['E3', 'B3', 'E4'], 4],
  [['B2', 'F#3', 'B3'], 4],
  [['B2', 'F#3', 'B3'], 4],

  [['E3', 'B3', 'E4'], 4],
  [['E3', 'B3', 'E4'], 4],
  [['C3', 'G3', 'C4'], 4],
  [['C3', 'G3', 'C4'], 4],

  [['D3', 'A3', 'D4'], 4],
  [['D3', 'A3', 'D4'], 4],
  [['A2', 'E3', 'A3'], 4],
  [['A2', 'E3', 'A3'], 4],

  [['E3', 'B3', 'E4'], 4],
  [['E3', 'B3', 'E4'], 4],
  [['E3', 'B3', 'E4'], 4],
  [['E3', 'B3', 'E4'], 4]
];

let delay1 = null;
let delay2 = null;
let delayFeedback1 = null;
let delayFeedback2 = null;
let wetGain1 = null;
let wetGain2 = null;

function buildAudioGraph() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.7;
  masterGain.connect(audioCtx.destination);

  const warmFilter = audioCtx.createBiquadFilter();
  warmFilter.type = 'lowpass';
  warmFilter.frequency.value = 3600;
  warmFilter.Q.value = 0.5;
  warmFilter.connect(masterGain);

  delay1 = audioCtx.createDelay(1.0);
  delay1.delayTime.value = 0.28;
  delayFeedback1 = audioCtx.createGain();
  delayFeedback1.gain.value = 0.36;
  wetGain1 = audioCtx.createGain();
  wetGain1.gain.value = 0.42;

  delay2 = audioCtx.createDelay(1.5);
  delay2.delayTime.value = 0.56;
  delayFeedback2 = audioCtx.createGain();
  delayFeedback2.gain.value = 0.28;
  wetGain2 = audioCtx.createGain();
  wetGain2.gain.value = 0.28;

  warmFilter.connect(masterGain);

  warmFilter.connect(delay1);
  delay1.connect(delayFeedback1);
  delayFeedback1.connect(delay1);

  delay1.connect(wetGain1);
  wetGain1.connect(masterGain);

  delay1.connect(delay2);
  delay2.connect(delayFeedback2);
  delayFeedback2.connect(delay2);

  delay2.connect(wetGain2);
  wetGain2.connect(masterGain);

  audioCtx._warmFilter = warmFilter;
}

function playBell(freq, startTime, duration, gainPeak = 0.18) {
  if (!audioCtx) return;

  const osc1 = audioCtx.createOscillator();
  osc1.type = 'sine';
  osc1.frequency.value = freq;

  const osc2 = audioCtx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.value = freq * 2;

  const osc3 = audioCtx.createOscillator();
  osc3.type = 'sine';
  osc3.frequency.value = freq * 3;

  const g1 = audioCtx.createGain(); g1.gain.value = 1.0;
  const g2 = audioCtx.createGain(); g2.gain.value = 0.32;
  const g3 = audioCtx.createGain(); g3.gain.value = 0.14;

  const env = audioCtx.createGain();
  const attack = 0.012;
  const release = Math.min(duration * 1.4, 1.6);
  const endTime = startTime + duration;

  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.exponentialRampToValueAtTime(gainPeak, startTime + attack);
  env.gain.exponentialRampToValueAtTime(gainPeak * 0.6, startTime + Math.min(0.25, duration * 0.5));
  env.gain.exponentialRampToValueAtTime(0.0001, endTime + release);

  osc1.connect(g1).connect(env);
  osc2.connect(g2).connect(env);
  osc3.connect(g3).connect(env);

  env.connect(audioCtx._warmFilter);

  const stopTime = endTime + release + 0.05;
  osc1.start(startTime); osc1.stop(stopTime);
  osc2.start(startTime); osc2.stop(stopTime);
  osc3.start(startTime); osc3.stop(stopTime);
}

function playBass(freq, startTime, duration, gainPeak = 0.11) {
  if (!audioCtx) return;

  const osc = audioCtx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.value = freq;

  const sub = audioCtx.createOscillator();
  sub.type = 'sine';
  sub.frequency.value = freq / 2;

  const gSub = audioCtx.createGain();
  gSub.gain.value = 0.35;

  const env = audioCtx.createGain();
  const attack = 0.06;
  const release = 0.5;

  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.exponentialRampToValueAtTime(gainPeak, startTime + attack);
  env.gain.setValueAtTime(gainPeak, startTime + duration * 0.55);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + release);

  osc.connect(env);
  sub.connect(gSub).connect(env);
  env.connect(audioCtx._warmFilter);

  const stopTime = startTime + duration + release + 0.05;
  osc.start(startTime); osc.stop(stopTime);
  sub.start(startTime); sub.stop(stopTime);
}

function scheduleSong(startTime) {
  let t = startTime;
  for (const [note, durBeats] of MELODY) {
    const dur = durBeats * BEAT;
    if (note !== null) playBell(noteFreq(note), t, dur);
    t += dur;
  }

  let bt = startTime;
  for (const [chordNotes, durBeats] of BASS) {
    const dur = durBeats * BEAT;
    chordNotes.forEach((note, idx) => {
      const offset = idx * 0.04;
      playBass(noteFreq(note), bt + offset, dur * 0.95);
    });
    bt += dur;
  }

  return t - startTime;
}

let songDuration = 0;

function startMusic() {
  if (!audioCtx) buildAudioGraph();
  if (audioCtx.state === 'suspended') audioCtx.resume();

  musicPlaying = true;
  musicLabel.textContent = 'Остановить музыку';
  musicIcon.classList.add('playing');

  const startAt = audioCtx.currentTime + 0.08;
  songDuration = scheduleSong(startAt);

  const loop = () => {
    if (!musicPlaying) return;
    const now = audioCtx.currentTime;
    const nextStart = now + 0.08;
    songDuration = scheduleSong(nextStart);
    musicTimer = setTimeout(loop, songDuration * 1000 - 250);
  };
  musicTimer = setTimeout(loop, songDuration * 1000 - 250);
}

function stopMusic() {
  musicPlaying = false;
  clearTimeout(musicTimer);
  musicLabel.textContent = 'Включить музыку';
  musicIcon.classList.remove('playing');

  if (audioCtx && masterGain) {
    const now = audioCtx.currentTime;
    const current = masterGain.gain.value;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(current, now);
    masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.4);
    setTimeout(() => {
      if (masterGain && !musicPlaying) {
        masterGain.gain.setValueAtTime(0.7, audioCtx.currentTime);
      }
    }, 600);
  }
}

musicBtn.addEventListener('click', () => {
  if (musicPlaying) stopMusic();
  else startMusic();
});

/* ============================================================
   17. АДВЕНТ-КАЛЕНДАРЬ
   ============================================================ */
const adventTasks = [
  'Напиши список желаний на 2027',
  'Позвони старому другу',
  'Купи мандарины',
  'Посмотри любимый новогодний фильм',
  'Сделай фото у ёлки',
  'Приготовь какао с маршмеллоу',
  'Подари кому-то комплимент',
  'Устрой вечер без телефона',
  'Слепи снеговика (или нарисуй)',
  'Спой новогоднюю песню',
  'Напиши письмо себе в будущее',
  'Погуляй по заснеженному городу',
  'Испеки печенье',
  'Помоги незнакомцу',
  'Сделай гирлянду своими руками',
  'Позвони родителям',
  'Загадай желание у окна',
  'Устрой фотосессию с друзьями',
  'Попробуй новый рецепт',
  'Послушай зимний плейлист',
  'Обними кого-то родного',
  'Напиши открытку от руки',
  'Сделай доброе дело',
  'Встреть Новый год с улыбкой!'
];

const advent = document.getElementById('advent');
const adventCounter = document.getElementById('adventCounter');
const progressFill = document.getElementById('progressFill');
const openedDays = new Set();

const SPARKLE_SVG = `
<svg class="advent-sparkle" viewBox="0 0 24 24" fill="none"
     stroke="currentColor" stroke-width="1.75"
     stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M12 2 C12.6 7 17 11.4 22 12 C17 12.6 12.6 17 12 22 C11.4 17 7 12.6 2 12 C7 11.4 11.4 7 12 2 Z"/>
</svg>`;

adventTasks.forEach((task, i) => {
  const day = document.createElement('div');
  day.className = 'advent-day';
  day.dataset.day = i + 1;
  day.innerHTML = `
    <div class="front">${i + 1}</div>
    <div class="back">${SPARKLE_SVG}<span>${task}</span></div>
  `;
  day.addEventListener('click', () => {
    const wasOpen = day.classList.contains('open');
    day.classList.toggle('open');
    if (!wasOpen) openedDays.add(i + 1);
    else openedDays.delete(i + 1);
    updateAdventProgress();
  });
  advent.appendChild(day);
});

function updateAdventProgress() {
  const count = openedDays.size;
  adventCounter.textContent = `Открыто: ${count} / 24`;
  progressFill.style.width = `${(count / 24) * 100}%`;
  if (count === 24) triggerFinalCelebration();
}

let finalTriggered = false;
function triggerFinalCelebration() {
  if (finalTriggered) return;
  finalTriggered = true;
  for (let i = 0; i < 8; i++) {
    setTimeout(() => {
      const x = Math.random() * fwW * 0.8 + fwW * 0.1;
      const y = Math.random() * fwH * 0.6 + fwH * 0.05;
      launchFireworkBurst(x, y, 80);
    }, i * 200);
  }
  setTimeout(() => {
    const modal = document.getElementById('finalModal');
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
  }, 1400);
}

document.getElementById('modalCloseBtn').addEventListener('click', () => {
  const modal = document.getElementById('finalModal');
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
});
document.querySelector('.modal-backdrop').addEventListener('click', () => {
  const modal = document.getElementById('finalModal');
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden', 'true');
});

/* ============================================================
   18. 3D-TILT АДВЕНТ-КАРТОЧЕК
   ============================================================ */
function attachTilt(el, maxAngle = 16) {
  if (!window.matchMedia('(hover: hover)').matches) return;
  let targetRotX = 0, targetRotY = 0;
  let curRotX = 0, curRotY = 0;
  function onMove(e) {
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    targetRotY = (px - 0.5) * maxAngle * 2;
    targetRotX = -(py - 0.5) * maxAngle * 2;
  }
  function onLeave() { targetRotX = 0; targetRotY = 0; }
  function loop() {
    curRotX += (targetRotX - curRotX) * 0.15;
    curRotY += (targetRotY - curRotY) * 0.15;
    el.style.transform = `perspective(700px) rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
    requestAnimationFrame(loop);
  }
  el.addEventListener('mousemove', onMove);
  el.addEventListener('mouseleave', onLeave);
  loop();
}
document.querySelectorAll('.advent-day').forEach(d => attachTilt(d, 16));

/* ============================================================
   19. SCROLL REVEAL
   ============================================================ */
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
revealEls.forEach(el => io.observe(el));

/* ============================================================
   20. БОНУС: салют при клике по фону
   ============================================================ */
document.addEventListener('click', (e) => {
  if (e.target.closest('button, .advent-day, .bulb, .modal, .timer, .orb, .orb-stage, .scratch-card, .hero-depth, .garland-stage, .snowman-stage, .snowman-svg, .snowman-nose, .snowman-hat, .snowman-scarf, .cold-drink-btn')) return;
  launchFireworkBurst(e.clientX, e.clientY, 24);
});