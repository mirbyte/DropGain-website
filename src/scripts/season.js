function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isDecember(date = new Date()) {
  return date.getMonth() === 11;
}

function isEuropeWinter(date = new Date()) {
  const month = date.getMonth();
  return month === 11 || month <= 1;
}

function flakeCount(w, h) {
  return Math.min(64, Math.max(28, Math.round((w * h) / 28000)));
}

function makeFlake(w, h, scatter) {
  return {
    x: Math.random() * w,
    y: scatter ? Math.random() * h : -8,
    r: 0.7 + Math.random() * 1.3,
    speed: 14 + Math.random() * 18,
    drift: 8 + Math.random() * 14,
    phase: Math.random() * Math.PI * 2,
    sway: 0.4 + Math.random() * 0.7,
    opacity: 0.22 + Math.random() * 0.28,
  };
}

function initSnow(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let rafId = 0;
  let lastTime = 0;
  let flakes = [];
  let width = 0;
  let height = 0;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nextCount = flakeCount(width, height);
    if (flakes.length < nextCount) {
      while (flakes.length < nextCount) flakes.push(makeFlake(width, height, true));
    } else if (flakes.length > nextCount) {
      flakes.length = nextCount;
    }
  }

  function draw(now) {
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    for (const flake of flakes) {
      flake.phase += dt * flake.sway;
      flake.y += flake.speed * dt;
      flake.x += Math.sin(flake.phase) * flake.drift * dt;

      if (flake.y > height + 6) {
        Object.assign(flake, makeFlake(width, height, false));
      } else if (flake.x < -6) {
        flake.x = width + 6;
      } else if (flake.x > width + 6) {
        flake.x = -6;
      }

      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(214, 232, 238, ${flake.opacity})`;
      ctx.fill();
    }

    rafId = requestAnimationFrame(draw);
  }

  resize();
  rafId = requestAnimationFrame(draw);
  window.addEventListener('resize', resize);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', resize);
  };
}

export function initSeason() {
  if (isDecember()) {
    document.documentElement.classList.add('season-december');
  }

  if (!isEuropeWinter()) return () => {};

  document.documentElement.classList.add('season-winter');
  if (prefersReducedMotion()) return () => {};

  const canvas = document.createElement('canvas');
  canvas.className = 'snow-bg-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  return initSnow(canvas);
}
