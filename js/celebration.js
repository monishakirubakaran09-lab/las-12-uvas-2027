/**
 * Ambient celestial starfield + floating particles, plus subtle New Year confetti.
 */
export function initStarfield(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let width = 0;
  let height = 0;
  let rafId = null;
  let stars = [];
  let motes = [];

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const starCount = Math.min(130, Math.max(55, Math.floor((width * height) / 11000)));
    stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.45 + 0.35,
      baseAlpha: Math.random() * 0.5 + 0.18,
      speed: Math.random() * 0.018 + 0.006,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() > 0.72 ? '#E8CD91' : Math.random() > 0.5 ? '#EBC9E8' : '#FFFFFF',
    }));

    const moteCount = Math.min(20, Math.max(10, Math.floor(width / 80)));
    motes = Array.from({ length: moteCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.2 + 1.2,
      vy: -(Math.random() * 0.16 + 0.06),
      vx: (Math.random() - 0.5) * 0.12,
      alpha: Math.random() * 0.18 + 0.06,
    }));
  };

  let tick = 0;
  const draw = () => {
    tick += 1;
    ctx.clearRect(0, 0, width, height);

    for (const s of stars) {
      const alpha = s.baseAlpha + Math.sin(tick * s.speed + s.phase) * 0.22;
      ctx.globalAlpha = Math.max(0.06, Math.min(0.9, alpha));
      ctx.fillStyle = s.hue;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const m of motes) {
      m.y += m.vy;
      m.x += m.vx;
      if (m.y < -10) {
        m.y = height + 10;
        m.x = Math.random() * width;
      }
      if (m.x < -10) m.x = width + 10;
      if (m.x > width + 10) m.x = -10;

      ctx.globalAlpha = m.alpha;
      ctx.fillStyle = '#BFA0E8';
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    rafId = window.requestAnimationFrame(draw);
  };

  resize();
  window.addEventListener('resize', resize);
  draw();

  return () => {
    window.removeEventListener('resize', resize);
    if (rafId) window.cancelAnimationFrame(rafId);
  };
}

/**
 * Refined celestial confetti burst (champagne gold, lavender, lilac, dusty pink).
 */
export function startCelebrationConfetti(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const palette = ['#E8CD91', '#BFA0E8', '#E6D7F5', '#EBC9E8', '#FFFFFF'];
  let width = window.innerWidth;
  let height = window.innerHeight;
  let rafId = null;

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  window.addEventListener('resize', resize);

  const pieces = Array.from({ length: 85 }, () => ({
    x: Math.random() * width,
    y: -Math.random() * height * 0.9,
    w: Math.random() * 7 + 3,
    h: Math.random() * 4 + 2,
    vy: Math.random() * 1.45 + 0.65,
    vx: (Math.random() - 0.5) * 0.7,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.04,
    color: palette[Math.floor(Math.random() * palette.length)],
    alpha: Math.random() * 0.55 + 0.35,
  }));

  const loop = () => {
    ctx.clearRect(0, 0, width, height);
    for (const p of pieces) {
      p.y += p.vy;
      p.x += p.vx + Math.sin(p.angle) * 0.25;
      p.angle += p.spin;
      if (p.y > height + 20) {
        p.y = -15;
        p.x = Math.random() * width;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    rafId = window.requestAnimationFrame(loop);
  };

  loop();

  return () => {
    window.removeEventListener('resize', resize);
    if (rafId) window.cancelAnimationFrame(rafId);
  };
}
