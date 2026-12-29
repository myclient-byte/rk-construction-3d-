// Connects page scroll to the 3D world. Loads after the first paint and never blocks reading.
const root = document.documentElement;
const route = document.getElementById('route')!, canvas = document.getElementById('world') as HTMLCanvasElement;
const stops = [...route.querySelectorAll<HTMLElement>('.stop')], links = [...route.querySelectorAll<HTMLAnchorElement>('.rail a')];
const volt = document.getElementById('volt')!, list = route.querySelector<HTMLElement>('.rail ol')!;

async function start() {
  let world: any;
  const phone = () => innerWidth <= 760 || innerWidth / innerHeight < .9, touch = matchMedia('(pointer: coarse)').matches;
  try {
    const { createWorld } = await import('../world/world.js');
    world = createWorld(canvas, { mobile: touch || innerWidth <= 760 });
  } catch { root.classList.remove('gl'); return; }

  let marks: number[] = [], W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, touch ? 1.75 : 2), at = -1, seen = -1;
  const drift = [0, 0], aim = [0, 0];
  const lay = () => {
    const y0 = route.getBoundingClientRect().top + scrollY;
    // on phones the sign sits at the foot of each stop, so the stop "arrives" a little later
    marks = stops.map((s, i) => y0 + s.offsetTop + (i ? s.offsetHeight * (phone() ? .62 : .5) : innerHeight / 2));
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (Math.abs(w - W) > 1 || Math.abs(h - H) > 1) { W = w; H = h; fit(); }
  };
  const frame = (s: number) => { const k = Math.min(1, s); return phone() ? [0, -.2 + .35 * k] : [(W / H < 1.25 ? -.1 : -.13) * k, .19 * (1 - k)]; };
  const fit = () => { const px = W * H * dpr * dpr, cap = touch ? 2.4e6 : 5.2e6; const [x, y] = frame(Math.max(at, 0)); world.size(W, H, px > cap ? dpr * Math.sqrt(cap / px) : dpr, x, y); };
  const target = () => {
    const y = scrollY + innerHeight / 2; if (y <= marks[0]) return 0;
    for (let i = 0; i < marks.length - 1; i++) if (y < marks[i + 1]) return i + (y - marks[i]) / (marks[i + 1] - marks[i]);
    return marks.length - 1;
  };
  const label = (s: number) => {
    list.style.setProperty('--p', String(s / (stops.length - 1)));
    const n = Math.round(s); if (n === seen) return; seen = n;
    links.forEach((a, i) => { a.classList.toggle('on', i <= n); i === n ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'); });
    volt.textContent = links[n].dataset.volt!; root.classList.toggle('moving', n > 0);
  };

  let on = true, last = 0, cost = 0, frames = 0, idle = 0;
  const tick = (now: number) => {
    if (!on) return; requestAnimationFrame(tick);
    const to = target(), moving = at < 0 || Math.abs(to - at) > .0008 || Math.abs(aim[0] - drift[0]) + Math.abs(aim[1] - drift[1]) > .01;
    if (!moving && (idle = (idle + 1) % 2)) return;            // half rate when nothing but the pulse moves
    const dt = Math.min(now - last, 80); last = now;
    const ease = 1 - Math.exp(-dt / 130); at = at < 0 ? to : at + (to - at) * ease; drift[0] += (aim[0] - drift[0]) * ease * .5; drift[1] += (aim[1] - drift[1]) * ease * .5;
    world.shift(...frame(at)); world.go(at, drift); world.draw(now / 1000); label(at);
    if (!root.classList.contains('live')) root.classList.add('live');
    // trade sharpness for smoothness on slower devices
    if (moving && dt < 80) { cost += dt; if (++frames === 30) { const avg = cost / 30; if (avg > 24 && dpr > .8) { dpr = Math.max(.8, dpr * .8); fit(); } cost = frames = 0; } }
  };
  const run = (v: boolean) => { if (v === on) return; on = v; if (v) { last = performance.now(); requestAnimationFrame(tick); } };
  lay(); requestAnimationFrame(tick);
  let inView = true; new IntersectionObserver(([e]) => { inView = e.isIntersecting; run(inView && !document.hidden); }, { rootMargin: '80px' }).observe(route);
  document.addEventListener('visibilitychange', () => run(inView && !document.hidden));
  new ResizeObserver(lay).observe(route); addEventListener('resize', lay);
  if (!touch) addEventListener('pointermove', e => { aim[0] = e.clientX / innerWidth - .5; aim[1] = .5 - e.clientY / innerHeight; }, { passive: true });
  canvas.addEventListener('webglcontextlost', () => { on = false; root.classList.remove('gl', 'live'); });
}
// Wake the 3D view on the first sign of interest, or once the page has been quiet for a moment.
if (root.classList.contains('gl')) {
  const wake = ['scroll', 'pointermove', 'touchstart', 'keydown']; let begun = false;
  const go = () => { if (begun) return; begun = true; wake.forEach(e => removeEventListener(e, go)); start(); };
  const arm = () => { wake.forEach(e => addEventListener(e, go, { passive: true, once: true })); if (scrollY > 40) go(); setTimeout(() => ('requestIdleCallback' in window ? requestIdleCallback(go) : go()), 1800); };
  document.readyState === 'complete' ? arm() : addEventListener('load', arm, { once: true });
}
