// Motion. Everything on the page is complete and readable without this file.
// It does nothing for visitors whose device asks for less movement.
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (calm.matches || !('IntersectionObserver' in window)) return;
  root.classList.add('motion');

  // Headline: words rise one after another.
  const h1 = document.querySelector('h1');
  const words = h1.textContent.trim().split(/\s+/);
  h1.setAttribute('aria-label', words.join(' '));
  h1.replaceChildren(...words.flatMap((word, i) => {
    const outer = document.createElement('span');
    const inner = document.createElement('span');
    outer.className = 'word';
    outer.setAttribute('aria-hidden', 'true');
    inner.textContent = word;
    inner.style.animationDelay = `${i * 45}ms`;
    outer.append(inner);
    return [outer, ' '];
  }));

  // What the preacher says: words appear at about speaking speed.
  const said = document.querySelector('.said');
  said.setAttribute('aria-label', said.textContent);
  said.replaceChildren(...said.textContent.split(' ').flatMap((word, i) => {
    const span = document.createElement('span');
    span.textContent = word;
    span.setAttribute('aria-hidden', 'true');
    span.style.transitionDelay = `${300 + i * 210}ms`;
    return [span, ' '];
  }));

  // Play once, when seen.
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('play');
    seen.unobserve(e.target);
  }), { threshold: .3 });
  document.querySelectorAll('.church, .chart').forEach((el) => seen.observe(el));

  // Scattered figures become a chart as the visitor scrolls.
  const scene = document.querySelector('.scene');
  const field = scene.querySelector('.figures');
  const heights = [2, 3, 3, 4, 4, 5, 6, 7];
  const random = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(2026);
  const cells = heights.flatMap((h, col) => Array.from({ length: h }, (_, row) => {
    const el = document.createElement('span');
    el.textContent = String(Math.floor(100 + random() * 899));
    if (col === heights.length - 1) el.className = 'last';
    field.append(el);
    return { el, col, row, x: random(), y: random(), turn: random() * 70 - 35, wait: random() * .3 };
  }));
  const frame = document.querySelector('.window');
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const ease = (t) => t * t * (3 - 2 * t);
  let box;
  const measure = () => {
    const W = field.clientWidth, H = field.clientHeight;
    const gap = W < 600 ? 4 : 8;
    const w = Math.min(132, (W - gap * 7) / 8);
    const h = Math.min(78, (H - gap * 6) / 7);
    box = { W, H, gap, w, h, left: (W - w * 8 - gap * 7) / 2 };
    cells.forEach(({ el }) => { el.style.width = `${w}px`; el.style.height = `${h}px`; });
  };
  const draw = () => {
    waiting = false;
    const r = scene.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) {
      const p = clamp(-r.top / (r.height - innerHeight));
      scene.style.setProperty('--after', clamp((p - .5) * 5));
      scene.style.setProperty('--before', 1 - clamp((p - .35) * 6));
      cells.forEach((c) => {
        const t = ease(clamp((p * 1.35 - c.wait) / .75));
        const x = c.x * (box.W - box.w) * (1 - t) + (box.left + c.col * (box.w + box.gap)) * t;
        const y = c.y * (box.H - box.h) * (1 - t) + (box.H - box.h - c.row * (box.h + box.gap)) * t;
        c.el.style.transform = `translate(${x}px, ${y}px) rotate(${c.turn * (1 - t)}deg)`;
        c.el.style.setProperty('--t', t);
      });
    }
    const f = frame.parentElement.getBoundingClientRect();
    if (f.top < innerHeight && f.bottom > 0) frame.style.transform = `translateX(${(1 - ease(clamp((innerHeight - f.top) / (innerHeight * .85)))) * 22}%)`;
  };
  let waiting = false;
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
  measure();
  draw();
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { measure(); ask(); });
  calm.addEventListener('change', () => location.reload());
})();
