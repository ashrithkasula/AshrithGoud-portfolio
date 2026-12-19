
/* =========================================
   ASHRITH GOUD - PORTFOLIO JAVASCRIPT
========================================= */

// ELEMENTS
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

function resetPageScroll() {
  if (!window.location.hash) {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto"
    });
  }
}

window.addEventListener("pageshow", () => {
  resetPageScroll();
});
const canvas = document.getElementById("bg");
const ctx = canvas ? canvas.getContext("2d", { alpha: true }) : null;

const progress = document.getElementById("progress");
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
const backTop = document.getElementById("backTop");
const year = document.getElementById("year");

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

// POINTER
const pointer = {
  x: -1000,
  y: -1000,
  active: false
};

// ANIMATION VARIABLES
let width = 0;
let height = 0;
let particles = [];
let ripples = [];
let lastScroll = window.scrollY;
let scrollVelocity = 0;

// =========================================
// 1. CANVAS BACKGROUND
// =========================================

function resizeCanvas() {

  if (!canvas || !ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.min(
    105,
    Math.max(35, Math.floor(width * height / 13500))
  );

  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - .5) * .42,
    vy: (Math.random() - .5) * .42,
    depth: .35 + Math.random() * .65,
    radius: .8 + Math.random() * 1.5,
    hue: Math.random() > .68 ? 270 : 188
  }));

}

// =========================================
// 2. SCROLL PROGRESS
// =========================================

function setProgress() {

  if (!progress) return;

  const max =
    document.documentElement.scrollHeight - window.innerHeight;

  const amount = max > 0
    ? (window.scrollY / max) * 100
    : 0;

  progress.style.width = `${amount}%`;

}

// =========================================
// 3. PARTICLE BURST
// =========================================

function burst(x, y) {

  ripples.push({
    x,
    y,
    radius: 2,
    alpha: .9
  });

  particles.forEach(p => {

    const dx = p.x - x;
    const dy = p.y - y;

    const d = Math.hypot(dx, dy);

    if (d > 1 && d < 190) {

      const force = (1 - d / 190) * 2.8;

      p.vx += dx / d * force;
      p.vy += dy / d * force;

    }

  });

}

// =========================================
// 4. DRAW PARTICLES
// =========================================

function draw() {

  if (!ctx || !canvas) return;

  const currentScroll = window.scrollY;

  const delta = currentScroll - lastScroll;

  lastScroll = currentScroll;

  scrollVelocity += (delta - scrollVelocity) * .12;

  ctx.clearRect(0, 0, width, height);

  // UPDATE PARTICLES

  particles.forEach(p => {

    p.x += p.vx +
      (pointer.active ? (p.x - pointer.x) * -.0005 : 0);

    p.y += p.vy - scrollVelocity * .002 * p.depth;

    p.vx *= .994;
    p.vy *= .994;

    p.vx += (Math.random() - .5) * .012;
    p.vy += (Math.random() - .5) * .012;

    if (p.x < -10) p.x = width + 10;
    if (p.x > width + 10) p.x = -10;

    if (p.y < -10) p.y = height + 10;
    if (p.y > height + 10) p.y = -10;

  });

  // CONNECT PARTICLES

  const energy = Math.min(
    1,
    Math.abs(scrollVelocity) / 35
  );

  for (let i = 0; i < particles.length; i++) {

    const a = particles[i];

    for (let j = i + 1; j < particles.length; j++) {

      const b = particles[j];

      const d = Math.hypot(
        a.x - b.x,
        a.y - b.y
      );

      if (d < 115) {

        ctx.strokeStyle =
          `rgba(50, ${170 + energy * 55}, 255, ${(1 - d / 115) * (.11 + energy * .2)})`;

        ctx.lineWidth = .7;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

      }

    }

    if (pointer.active) {

      const d = Math.hypot(
        a.x - pointer.x,
        a.y - pointer.y
      );

      if (d < 155) {

        ctx.strokeStyle =
          `rgba(185, 105, 255, ${(1 - d / 155) * .45})`;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.stroke();

      }

    }

  }

  // DRAW PARTICLES

  particles.forEach(p => {

    ctx.beginPath();

    ctx.fillStyle =
      p.hue === 270 ? "#b879ff" : "#42dfff";

    ctx.globalAlpha = .42 + p.depth * .45;

    ctx.shadowBlur = 10;
    ctx.shadowColor = ctx.fillStyle;

    ctx.arc(
      p.x,
      p.y,
      p.radius,
      0,
      Math.PI * 2
    );

    ctx.fill();

  });

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;

  // DRAW RIPPLE EFFECTS

  ripples = ripples.filter(r => r.alpha > .02);

  ripples.forEach(r => {

    r.radius += 4.2;
    r.alpha *= .955;

    ctx.beginPath();

    ctx.arc(
      r.x,
      r.y,
      r.radius,
      0,
      Math.PI * 2
    );

    ctx.strokeStyle =
      `rgba(34, 211, 238, ${r.alpha})`;

    ctx.lineWidth = 1.5;

    ctx.stroke();

  });

  requestAnimationFrame(draw);

}

// START BACKGROUND

if (!reduceMotion && canvas && ctx) {

  resizeCanvas();
  draw();

}

// RESIZE EVENT

window.addEventListener("resize", () => {

  if (!reduceMotion) {
    resizeCanvas();
  }

}, { passive: true });

// =========================================
// 5. MOUSE INTERACTIONS
// =========================================

window.addEventListener("pointermove", e => {

  if (e.pointerType !== "mouse") return;

  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.active = true;

}, { passive: true });

window.addEventListener("pointerleave", () => {

  pointer.active = false;

}, { passive: true });

window.addEventListener("pointerdown", e => {

  if (e.pointerType === "mouse" && !reduceMotion) {
    burst(e.clientX, e.clientY);
  }

}, { passive: true });

// =========================================
// 6. SCROLL EVENTS
// =========================================

window.addEventListener("scroll", () => {

  setProgress();

  if (backTop) {

    backTop.classList.toggle(
      "show",
      window.scrollY > 450
    );

  }

}, { passive: true });

setProgress();

// =========================================
// 7. FOOTER YEAR
// =========================================

if (year) {

  year.textContent = new Date().getFullYear();

}

// =========================================
// 8. MOBILE NAVIGATION
// =========================================

if (menuToggle && nav) {

  menuToggle.addEventListener("click", () => {

    const open = nav.classList.toggle("open");

    menuToggle.setAttribute(
      "aria-expanded",
      String(open)
    );

    menuToggle.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation"
    );

    menuToggle.textContent = open ? "✕" : "☰";

  });

  // CLOSE MENU AFTER CLICKING A LINK

  nav.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

      nav.classList.remove("open");

      menuToggle.setAttribute(
        "aria-expanded",
        "false"
      );

      menuToggle.setAttribute(
        "aria-label",
        "Open navigation"
      );

      menuToggle.textContent = "☰";

    });

  });

  // CLOSE MENU WHEN CLICKING OUTSIDE

  document.addEventListener("click", e => {

    if (
      nav.classList.contains("open") &&
      !nav.contains(e.target) &&
      !menuToggle.contains(e.target)
    ) {

      nav.classList.remove("open");

      menuToggle.setAttribute(
        "aria-expanded",
        "false"
      );

      menuToggle.textContent = "☰";

    }

  });

}

// =========================================
// 9. BACK TO TOP
// =========================================

if (backTop) {

  backTop.addEventListener("click", () => {

    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth"
    });

  });

}

// =========================================
// 10. SCROLL REVEAL ANIMATIONS
// =========================================

const revealElements =
  document.querySelectorAll(".reveal");

// MOBILE: SHOW CONTENT IMMEDIATELY

if (window.matchMedia("(max-width: 700px)").matches) {

  revealElements.forEach(el => {
    el.classList.add("visible");
  });

}

// DESKTOP: USE INTERSECTION OBSERVER

else if ("IntersectionObserver" in window && !reduceMotion) {

  const observer = new IntersectionObserver(entries => {

    entries.forEach(entry => {

      if (entry.isIntersecting) {

        entry.target.classList.add("visible");

        observer.unobserve(entry.target);

      }

    });

  }, {
    threshold: 0.05,
    rootMargin: "0px 0px 30px 0px"
  });

  revealElements.forEach(el => {

    observer.observe(el);

  });

}

// FALLBACK

else {

  revealElements.forEach(el => {

    el.classList.add("visible");

  });

}

// =========================================
// 11. MOBILE VISIBILITY SAFETY
// =========================================

function ensureMobileVisibility() {

  if (window.innerWidth <= 700) {

    revealElements.forEach(el => {

      el.classList.add("visible");

    });

  }

}

window.addEventListener(
  "resize",
  ensureMobileVisibility,
  { passive: true }
);

// INITIAL CHECK

ensureMobileVisibility();

console.log("Ashrith Goud Portfolio loaded successfully!");
