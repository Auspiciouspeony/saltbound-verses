// Combat juice: salt-spray particle bursts and a soft screen shake, spawned
// from engine events in main.js. Pure DOM, no assets, respects shot-mode
// (particles freeze mid-burst so screenshots catch the impact).

export function burst(el, colors, count = 14, power = 90) {
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height * 0.38;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.6;
    const dist = power * (0.45 + Math.random() * 0.75);
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.background = colors[i % colors.length];
    p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(angle) * dist - 34}px`);
    const size = 4 + Math.random() * 7;
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    document.body.appendChild(p);
    if (!document.body.classList.contains('shot-mode')) setTimeout(() => p.remove(), 780);
  }
}

export function shakeScreen(big = false) {
  const app = document.getElementById('app');
  if (!app || document.body.classList.contains('shot-mode')) return;
  app.classList.remove('shake', 'shake-big');
  void app.offsetWidth;
  app.classList.add(big ? 'shake-big' : 'shake');
  setTimeout(() => app.classList.remove('shake', 'shake-big'), 420);
}
